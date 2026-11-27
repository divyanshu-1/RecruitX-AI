import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  Loader2,
  MapPin,
  Send,
  Sparkles,
} from 'lucide-react'
import { applicationsApi, extractApiError, jobsApi, resumesApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatDate, formatEnumLabel } from '../utils/formatters'
import LoadingSpinner from '../components/LoadingSpinner'
import StatusBadge from '../components/StatusBadge'

export default function JobDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [job, setJob] = useState(null)
  const [resumes, setResumes] = useState([])
  const [selectedResumeId, setSelectedResumeId] = useState('')
  const [coverNote, setCoverNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    jobsApi
      .getById(id)
      .then((data) => {
        if (!active) return
        setJob(data)
        if (user?.role === 'CANDIDATE') {
          return resumesApi.myResumes().then((resList) => {
            if (!active) return
            const indexed = resList.filter((r) => r.vectorIndexed)
            setResumes(resList)
            if (indexed.length > 0) setSelectedResumeId(String(indexed[0].id))
            else if (resList.length > 0) setSelectedResumeId(String(resList[0].id))
          })
        }
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Unable to load job details.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, user?.role])

  const handleApply = async (e) => {
    e.preventDefault()
    if (!selectedResumeId) {
      showToast('Please upload and select a resume before applying.', 'error')
      return
    }
    setApplying(true)
    try {
      await applicationsApi.apply({
        jobId: Number(id),
        resumeId: Number(selectedResumeId),
        coverNote,
      })
      showToast('Application submitted successfully!', 'success')
      setJob((prev) => ({ ...prev, alreadyApplied: true }))
    } catch (err) {
      showToast(extractApiError(err, 'Failed to submit application.'), 'error')
    } finally {
      setApplying(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading job details..." />
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">{error}</div>
      </div>
    )
  }
  if (!job) return null

  return (
    <div className={`${user ? '' : 'mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8'} space-y-6 animate-fade-in`}>
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Job Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {formatEnumLabel(job.employmentType)}
              </span>
              <StatusBadge status={job.status} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
              <span className="flex items-center gap-1.5 font-medium text-slate-800">
                <Building2 className="w-4 h-4 text-slate-400" /> {job.companyName}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400" /> {job.location}
              </span>
              {job.applicationDeadline && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" /> Apply by {formatDate(job.applicationDeadline)}
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs">
              <div>
                <p className="text-slate-400">Experience</p>
                <p className="font-semibold text-slate-800 mt-0.5">{job.experienceRequired}</p>
              </div>
              <div>
                <p className="text-slate-400">Compensation</p>
                <p className="font-semibold text-slate-800 mt-0.5">{job.salaryRange || 'Not disclosed'}</p>
              </div>
              <div>
                <p className="text-slate-400">Posted</p>
                <p className="font-semibold text-slate-800 mt-0.5">{formatDate(job.createdAt)}</p>
              </div>
            </div>

            {job.requiredSkills?.length > 0 && (
              <div className="mt-5">
                <h2 className="text-sm font-bold text-slate-900 mb-2">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 space-y-5 text-sm text-slate-700 leading-relaxed">
              <div>
                <h2 className="text-base font-bold text-slate-900 mb-1.5">Job Description</h2>
                <p className="whitespace-pre-line">{job.description}</p>
              </div>
              {job.responsibilities && (
                <div>
                  <h2 className="text-base font-bold text-slate-900 mb-1.5">Key Responsibilities</h2>
                  <p className="whitespace-pre-line">{job.responsibilities}</p>
                </div>
              )}
              {job.qualifications && (
                <div>
                  <h2 className="text-base font-bold text-slate-900 mb-1.5">Qualifications</h2>
                  <p className="whitespace-pre-line">{job.qualifications}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Side Action Panel */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sticky top-24">
            {!user ? (
              <div className="text-center space-y-3">
                <h3 className="font-bold text-slate-900">Interested in this role?</h3>
                <p className="text-xs text-slate-500">
                  Sign in as a candidate to run an AI RAG compatibility check and submit your application.
                </p>
                <Link
                  to="/login"
                  className="block w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Sign In to Apply
                </Link>
              </div>
            ) : user.role === 'HR' ? (
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900">Recruiter View</h3>
                <p className="text-xs text-slate-500">
                  You are signed in as HR. Manage your own job listings and applicants from your HR workspace.
                </p>
                <Link
                  to="/hr/jobs"
                  className="block w-full text-center rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Go to Manage Jobs
                </Link>
              </div>
            ) : job.alreadyApplied ? (
              <div className="text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900">Already Applied</h3>
                <p className="text-xs text-slate-500">You have submitted an application for this position.</p>
                <Link
                  to="/candidate/applications"
                  className="block w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Track Application
                </Link>
                <Link
                  to={`/candidate/analysis?jobId=${job.id}`}
                  className="block w-full rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  View / Run RAG Analysis
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">Apply for this Job</h3>
                  <Link
                    to={`/candidate/analysis?jobId=${job.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Check AI Match
                  </Link>
                </div>

                {resumes.length === 0 ? (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-2">
                    <p className="font-semibold">No Resume Uploaded Yet</p>
                    <p>Upload a PDF resume first so you can analyze your match and apply.</p>
                    <Link
                      to="/candidate/resumes"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
                    >
                      <FileText className="w-3.5 h-3.5" /> Upload Resume
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleApply} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Select Resume</label>
                      <select
                        required
                        value={selectedResumeId}
                        onChange={(e) => setSelectedResumeId(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white outline-none focus:border-indigo-500"
                      >
                        {resumes.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.title} (v{r.version})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Cover Note (Optional)</label>
                      <textarea
                        rows={3}
                        value={coverNote}
                        onChange={(e) => setCoverNote(e.target.value)}
                        placeholder="Briefly highlight why you're a great fit..."
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={applying || job.status !== 'ACTIVE'}
                      className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {applying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      Submit Application
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
