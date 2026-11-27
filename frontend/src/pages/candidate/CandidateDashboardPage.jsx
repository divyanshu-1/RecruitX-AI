import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  Sparkles,
  Star,
} from 'lucide-react'
import { dashboardApi, extractApiError } from '../../services/api'
import { formatDate, scoreColorClass } from '../../utils/formatters'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'

export default function CandidateDashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    dashboardApi
      .candidate()
      .then(setData)
      .catch((err) => setError(extractApiError(err, 'Failed to load dashboard.')))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner text="Loading candidate dashboard..." />
  if (error) return <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">{error}</div>
  if (!data) return null

  const statCards = [
    { label: 'Total Applications', value: data.totalApplications, icon: Briefcase, color: 'bg-blue-50 text-blue-600' },
    { label: 'Pending / Active', value: data.pendingApplications, icon: Clock, color: 'bg-amber-50 text-amber-600' },
    { label: 'Shortlisted', value: data.shortlistedApplications, icon: Star, color: 'bg-violet-50 text-violet-600' },
    { label: 'Selected', value: data.selectedApplications, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Candidate Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track your applications, uploaded resumes ({data.totalResumes}), and AI RAG analyses ({data.totalAnalyses}).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/candidate/resumes"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileText className="w-4 h-4 text-indigo-600" /> Manage Resumes
          </Link>
          <Link
            to="/candidate/analysis"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm"
          >
            <Sparkles className="w-4 h-4" /> Run RAG Analysis
          </Link>
        </div>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recent Applications</h2>
            <Link to="/candidate/applications" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              View All
            </Link>
          </div>
          {data.recentApplications.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              You haven&apos;t applied to any jobs yet. Explore open roles to get started!
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentApplications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="min-w-0">
                    <Link to={`/candidate/jobs/${app.jobId}`} className="text-sm font-semibold text-slate-900 hover:text-indigo-600 truncate block">
                      {app.jobTitle}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {app.companyName} • Applied {formatDate(app.appliedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {app.compatibilityScore != null && (
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${scoreColorClass(app.compatibilityScore)}`}>
                        {Math.round(app.compatibilityScore)}%
                      </span>
                    )}
                    <StatusBadge status={app.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recommended Jobs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recommended Open Roles</h2>
            <Link to="/candidate/jobs" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              Browse All
            </Link>
          </div>
          {data.recommendedJobs.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No active jobs available right now.</p>
          ) : (
            <div className="space-y-3">
              {data.recommendedJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="min-w-0">
                    <Link to={`/candidate/jobs/${job.id}`} className="text-sm font-semibold text-slate-900 hover:text-indigo-600 truncate block">
                      {job.title}
                    </Link>
                    <p className="text-xs text-slate-500 truncate">
                      {job.companyName} • {job.location} • {job.experienceRequired}
                    </p>
                  </div>
                  <Link
                    to={`/candidate/jobs/${job.id}`}
                    className="shrink-0 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:border-indigo-300"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
