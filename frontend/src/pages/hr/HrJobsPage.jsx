import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Edit3, PlusCircle, Power, Users } from 'lucide-react'
import { extractApiError, jobsApi } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { formatDate, formatEnumLabel } from '../../utils/formatters'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import StatusBadge from '../../components/StatusBadge'

export default function HrJobsPage() {
  const { showToast } = useToast()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  const loadJobs = () => {
    setLoading(true)
    jobsApi
      .listHrJobs({ page: 0, size: 50 })
      .then((res) => setJobs(res.content || []))
      .catch((err) => showToast(extractApiError(err, 'Failed to load your jobs.'), 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadJobs()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggleStatus = async (job) => {
    const nextStatus = job.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    try {
      const updated = await jobsApi.updateStatus(job.id, nextStatus)
      setJobs((prev) => prev.map((j) => (j.id === job.id ? updated : j)))
      showToast(`Job "${job.title}" marked ${nextStatus}.`, 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update job status.'), 'error')
    }
  }

  if (loading) return <LoadingSpinner text="Loading your job postings..." />

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Job Postings</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create, edit, activate/deactivate roles, and review ranked applicants.
          </p>
        </div>
        <Link
          to="/hr/jobs/new"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm"
        >
          <PlusCircle className="w-4 h-4" /> Create Job
        </Link>
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs created yet"
          description="Publish your first open role to begin receiving applications and AI compatibility rankings."
          action={
            <Link
              to="/hr/jobs/new"
              className="inline-block rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Create First Job
            </Link>
          }
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Job Title</th>
                  <th className="px-4 py-3">Location & Type</th>
                  <th className="px-4 py-3">Deadline</th>
                  <th className="px-4 py-3">Applicants</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{job.title}</p>
                      <p className="text-xs text-slate-500">{job.companyName} • v{job.version}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <p>{job.location}</p>
                      <p className="text-slate-400">{formatEnumLabel(job.employmentType)}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{formatDate(job.applicationDeadline)}</td>
                    <td className="px-4 py-3.5">
                      <Link
                        to={`/hr/jobs/${job.id}/applicants`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <Users className="w-3.5 h-3.5" /> {job.applicantCount}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/hr/jobs/${job.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </Link>
                        <button
                          onClick={() => toggleStatus(job)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                            job.status === 'ACTIVE'
                              ? 'border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100'
                              : 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                          {job.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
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
