import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2, Search, Sparkles, Users } from 'lucide-react'
import { applicationsApi, extractApiError, jobsApi } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { formatDate, scoreColorClass } from '../../utils/formatters'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import StatusBadge from '../../components/StatusBadge'

const STATUS_OPTIONS = ['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED']

export default function HrApplicantsPage() {
  const { jobId } = useParams()
  const { showToast } = useToast()

  const [job, setJob] = useState(null)
  const [applicants, setApplicants] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [minScore, setMinScore] = useState('')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('score')
  const [analyzingId, setAnalyzingId] = useState(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const params = { sortBy }
      if (statusFilter) params.status = statusFilter
      if (minScore !== '') params.minScore = Number(minScore)
      if (search.trim()) params.search = search.trim()

      const [jobRes, appRes] = await Promise.all([
        jobsApi.getById(jobId),
        applicationsApi.hrJobApplicants(jobId, params),
      ])
      setJob(jobRes)
      setApplicants(appRes)
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load applicants.'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, statusFilter, sortBy])

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const updated = await applicationsApi.hrUpdateStatus(applicationId, { status: newStatus })
      setApplicants((prev) => prev.map((a) => (a.id === applicationId ? updated : a)))
      showToast('Applicant status updated.', 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update status.'), 'error')
    }
  }

  const handleRunAnalysis = async (applicationId) => {
    setAnalyzingId(applicationId)
    try {
      const analysis = await applicationsApi.hrAnalyzeApplicant(applicationId, false)
      showToast(`Compatibility score computed: ${Math.round(analysis.overallScore)}%`, 'success')
      loadData()
    } catch (err) {
      showToast(extractApiError(err, 'Failed to analyze candidate resume.'), 'error')
    } finally {
      setAnalyzingId(null)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Link to="/hr/jobs" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600">
        <ArrowLeft className="w-4 h-4" /> Back to Manage Jobs
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Applicants {job ? `for ${job.title}` : ''}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Filter, rank by AI RAG compatibility score, run missing analyses, and update hiring stages.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate name or email..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white outline-none focus:border-indigo-500"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="0"
          max="100"
          value={minScore}
          onChange={(e) => setMinScore(e.target.value)}
          placeholder="Min Score %"
          className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white outline-none focus:border-indigo-500"
        >
          <option value="score">Rank by Compatibility Score</option>
          <option value="newest">Sort by Newest</option>
        </select>

        <button
          type="button"
          onClick={loadData}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          Filter
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading ranked applicants..." />
      ) : applicants.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching applicants"
          description="No applications match the selected filters yet."
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Rank & Candidate</th>
                  <th className="px-4 py-3">Resume</th>
                  <th className="px-4 py-3">AI Score</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Applied</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applicants.map((app, index) => (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                          #{index + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">{app.candidateName}</p>
                          <p className="text-xs text-slate-500">{app.candidateEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{app.resumeTitle}</td>
                    <td className="px-4 py-3.5">
                      {app.compatibilityScore != null ? (
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${scoreColorClass(app.compatibilityScore)}`}>
                          {Math.round(app.compatibilityScore)}%
                        </span>
                      ) : (
                        <button
                          onClick={() => handleRunAnalysis(app.id)}
                          disabled={analyzingId === app.id}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          {analyzingId === app.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                          Score via AI
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={app.status} />
                        <select
                          aria-label="Update status"
                          value={app.status}
                          onChange={(e) => handleStatusChange(app.id, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs outline-none focus:border-indigo-500"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{formatDate(app.appliedAt)}</td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        to={`/hr/applications/${app.id}`}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
