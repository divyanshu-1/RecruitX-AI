import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  CheckCircle2,
  PlusCircle,
  Sparkles,
  Users,
  Video,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { dashboardApi, extractApiError } from '../../services/api'
import { formatDate, formatEnumLabel, scoreColorClass } from '../../utils/formatters'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'

export default function HrDashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    dashboardApi
      .hr()
      .then(setData)
      .catch((err) => setError(extractApiError(err, 'Failed to load HR dashboard.')))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner text="Loading HR recruiter dashboard..." />
  if (error) return <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">{error}</div>
  if (!data) return null

  const statCards = [
    { label: 'Active Jobs', value: `${data.activeJobs} / ${data.totalJobs}`, icon: Briefcase, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Applicants', value: data.totalApplicants, icon: Users, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Shortlisted / Interview', value: data.shortlistedCount + data.interviewCount, icon: Video, color: 'bg-amber-50 text-amber-600' },
    { label: 'Selected Candidates', value: data.selectedCount, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
  ]

  const chartData = Object.entries(data.statusBreakdown || {}).map(([status, count]) => ({
    status: formatEnumLabel(status),
    count,
  }))

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">HR Recruitment Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Monitor job postings, applicant pipeline, and AI RAG compatibility rankings.
          </p>
        </div>
        <Link
          to="/hr/jobs/new"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm"
        >
          <PlusCircle className="w-4 h-4" /> Post New Job
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{s.label}</span>
                <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${s.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">{s.value}</p>
            </div>
          )
        })}
      </div>

      {/* Pipeline Chart & Recent Jobs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Hiring Pipeline Breakdown</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Your Recent Job Postings</h2>
            <Link to="/hr/jobs" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              Manage All
            </Link>
          </div>
          {data.recentJobs.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No jobs posted yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{job.title}</p>
                    <p className="text-xs text-slate-500">
                      {job.location} • {job.applicantCount} applicants
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={job.status} />
                    <Link
                      to={`/hr/jobs/${job.id}/applicants`}
                      className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:border-indigo-300"
                    >
                      Applicants
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Applicants */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 mb-4">Recent Applicants</h2>
        {data.recentApplicants.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No applications received yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="pb-2.5">Candidate</th>
                  <th className="pb-2.5">Applied Role</th>
                  <th className="pb-2.5">AI Score</th>
                  <th className="pb-2.5">Status</th>
                  <th className="pb-2.5">Applied</th>
                  <th className="pb-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentApplicants.map((app) => (
                  <tr key={app.id}>
                    <td className="py-3 font-semibold text-slate-900">{app.candidateName}</td>
                    <td className="py-3 text-slate-600">{app.jobTitle}</td>
                    <td className="py-3">
                      {app.compatibilityScore != null ? (
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${scoreColorClass(app.compatibilityScore)}`}>
                          {Math.round(app.compatibilityScore)}%
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                          <Sparkles className="w-3 h-3" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-3 text-xs text-slate-500">{formatDate(app.appliedAt)}</td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/hr/applications/${app.id}`}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
