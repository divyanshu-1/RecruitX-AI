import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Clock, Eye, Sparkles } from 'lucide-react'
import { applicationsApi, extractApiError } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, remarkColorClass, scoreColorClass } from '../../utils/formatters'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import StatusBadge from '../../components/StatusBadge'

export default function CandidateApplicationsPage() {
  const { showToast } = useToast()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedApp, setSelectedApp] = useState(null)
  const [history, setHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  useEffect(() => {
    applicationsApi
      .myApplications()
      .then(setApplications)
      .catch((err) => showToast(extractApiError(err, 'Failed to load applications.'), 'error'))
      .finally(() => setLoading(false))
  }, [showToast])

  const openTimeline = async (app) => {
    setSelectedApp(app)
    setLoadingHistory(true)
    try {
      const items = await applicationsApi.history(app.id)
      setHistory(items)
    } catch (err) {
      showToast(extractApiError(err, 'Failed to fetch status history.'), 'error')
    } finally {
      setLoadingHistory(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading your applications..." />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Applications & Tracking</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Monitor hiring stages and inspect status update history for every job you applied to.
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications submitted yet"
          description="Browse open jobs, check your RAG compatibility score, and submit your first application."
          action={
            <Link
              to="/candidate/jobs"
              className="inline-block rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Browse Jobs
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Role & Company</th>
                    <th className="px-4 py-3">Resume</th>
                    <th className="px-4 py-3">Match</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Timeline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr
                      key={app.id}
                      className={`hover:bg-slate-50/70 ${selectedApp?.id === app.id ? 'bg-indigo-50/40' : ''}`}
                    >
                      <td className="px-4 py-3.5">
                        <Link to={`/candidate/jobs/${app.jobId}`} className="font-semibold text-slate-900 hover:text-indigo-600">
                          {app.jobTitle}
                        </Link>
                        <p className="text-xs text-slate-500">{app.companyName} • {app.jobLocation}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">{app.resumeTitle}</td>
                      <td className="px-4 py-3.5">
                        {app.compatibilityScore != null ? (
                          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${scoreColorClass(app.compatibilityScore)}`}>
                            {Math.round(app.compatibilityScore)}%
                          </span>
                        ) : (
                          <Link
                            to={`/candidate/analysis?jobId=${app.jobId}&resumeId=${app.resumeId}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                          >
                            <Sparkles className="w-3 h-3" /> Analyze
                          </Link>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => openTimeline(app)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="w-3.5 h-3.5" /> History
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Status History Panel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm h-fit">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-indigo-600" />
              <h2 className="font-bold text-slate-900 text-sm">Status History</h2>
            </div>

            {!selectedApp ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                Select &ldquo;History&rdquo; on any application to inspect its timeline.
              </p>
            ) : loadingHistory ? (
              <LoadingSpinner text="Loading timeline..." />
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <p className="text-xs font-bold text-slate-900">{selectedApp.jobTitle}</p>
                  <p className="text-[11px] text-slate-500">{selectedApp.companyName}</p>
                </div>

                <div className="space-y-3 border-l-2 border-indigo-200 pl-4 ml-2">
                  {history.map((h) => (
                    <div key={h.id} className="relative">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 absolute -left-[21px] top-1" />
                      <div className="flex items-center gap-2">
                        <StatusBadge status={h.newStatus} />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Updated by {h.changedByName} ({h.changedByRole})
                      </p>
                      <p className="text-[11px] text-slate-400">{formatDateTime(h.changedAt)}</p>
                      {h.remarks && (
                        <p className={`mt-1 text-xs rounded-lg p-2 border ${remarkColorClass(h.remarks, h.newStatus)}`}>
                          {h.remarks}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
