import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Download,
  Loader2,
  Mail,
  MapPin,
  RefreshCw,
  Sparkles,
  User,
} from 'lucide-react'
import { applicationsApi, extractApiError, resumesApi } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, remarkColorClass } from '../../utils/formatters'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'
import AnalysisReportView from '../../components/AnalysisReportView'

const STATUS_OPTIONS = ['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED']

export default function HrApplicantDetailPage() {
  const { applicationId } = useParams()
  const { showToast } = useToast()

  const [detail, setDetail] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [statusInput, setStatusInput] = useState('UNDER_REVIEW')
  const [remarks, setRemarks] = useState('')

  const loadDetail = async () => {
    setLoading(true)
    try {
      const [appData, histData] = await Promise.all([
        applicationsApi.hrApplicantDetail(applicationId),
        applicationsApi.history(applicationId),
      ])
      setDetail(appData)
      setStatusInput(appData.status)
      setHistory(histData)
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load applicant details.'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDetail()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applicationId])

  const handleAnalyze = async (forceRefresh = false) => {
    setAnalyzing(true)
    try {
      const report = await applicationsApi.hrAnalyzeApplicant(applicationId, forceRefresh)
      setDetail((prev) => ({
        ...prev,
        compatibilityScore: report.overallScore,
        latestAnalysisId: report.id,
        analysis: report,
      }))
      showToast('RAG compatibility analysis complete!', 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to run RAG analysis.'), 'error')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleUpdateStatus = async (e) => {
    e.preventDefault()
    setUpdatingStatus(true)
    try {
      const updated = await applicationsApi.hrUpdateStatus(applicationId, {
        status: statusInput,
        remarks: remarks.trim(),
      })
      setDetail(updated)
      setRemarks('')
      const histData = await applicationsApi.history(applicationId)
      setHistory(histData)
      showToast('Application status updated!', 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update status.'), 'error')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleDownloadResume = async () => {
    try {
      const blob = await resumesApi.downloadBlob(detail.resumeId)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = detail.resumeFileName || 'candidate_resume.pdf'
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      showToast(extractApiError(err, 'Failed to download candidate PDF.'), 'error')
    }
  }

  if (loading) return <LoadingSpinner text="Loading applicant profile & compatibility..." />
  if (!detail) return null

  const cp = detail.candidateProfile || {}

  return (
    <div className="space-y-6 animate-fade-in">
      <Link
        to={`/hr/jobs/${detail.jobId}/applicants`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Applicants for {detail.jobTitle}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Candidate Summary */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">{detail.candidateName}</h1>
                <p className="text-sm text-indigo-600 font-medium">{cp.headline || 'Candidate Applicant'}</p>
                <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {detail.candidateEmail}</span>
                  {cp.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {cp.location}</span>}
                </div>
              </div>
            </div>
            <StatusBadge status={detail.status} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs">
            <div>
              <p className="text-slate-400">Experience</p>
              <p className="font-semibold text-slate-800 mt-0.5">
                {cp.yearsOfExperience != null ? `${cp.yearsOfExperience} years` : 'Not specified'}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Education</p>
              <p className="font-semibold text-slate-800 mt-0.5">{cp.educationSummary || 'Not specified'}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-slate-400">Profile Skills Summary</p>
              <p className="font-medium text-slate-700 mt-0.5">{cp.skillsSummary || 'Not specified'}</p>
            </div>
          </div>

          {detail.coverNote && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Candidate Cover Note</h3>
              <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3.5 border border-slate-200">{detail.coverNote}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={handleDownloadResume}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-4 h-4 text-indigo-600" /> Download PDF ({detail.resumeTitle})
            </button>
            <button
              onClick={() => handleAnalyze(Boolean(detail.analysis))}
              disabled={analyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {analyzing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : detail.analysis ? (
                <RefreshCw className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {detail.analysis ? 'Refresh RAG Compatibility Analysis' : 'Run RAG Compatibility Analysis'}
            </button>
          </div>
        </div>

        {/* Status Update & History */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
          <form onSubmit={handleUpdateStatus} className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Update Hiring Status</h2>
            <select
              value={statusInput}
              onChange={(e) => setStatusInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white outline-none focus:border-indigo-500"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Optional interview notes or feedback..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={updatingStatus}
              className="w-full rounded-xl bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {updatingStatus ? 'Updating...' : 'Save Status Update'}
            </button>
          </form>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Status Timeline</h3>
            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {history.map((h) => (
                <div key={h.id} className="rounded-lg bg-slate-50 border border-slate-100 p-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={h.newStatus} />
                    <span className="text-[10px] text-slate-400">{formatDateTime(h.changedAt)}</span>
                  </div>
                  {h.remarks && (
                    <p className={`mt-1.5 rounded-lg p-2 border ${remarkColorClass(h.remarks, h.newStatus)}`}>
                      {h.remarks}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Compatibility Analysis Section */}
      {detail.analysis ? (
        <AnalysisReportView analysis={detail.analysis} />
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Sparkles className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
          <h3 className="font-bold text-slate-900">Compatibility Analysis Not Yet Generated</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Click &ldquo;Run RAG Compatibility Analysis&rdquo; above to retrieve the top 5 semantic chunks from this candidate&apos;s resume and score them against your job requirements.
          </p>
        </div>
      )}
    </div>
  )
}
