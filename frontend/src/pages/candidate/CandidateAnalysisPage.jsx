import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { History, Loader2, RefreshCw, Sparkles } from 'lucide-react'
import { extractApiError, jobsApi, resumesApi } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, scoreColorClass } from '../../utils/formatters'
import LoadingSpinner from '../../components/LoadingSpinner'
import AnalysisReportView from '../../components/AnalysisReportView'

export default function CandidateAnalysisPage() {
  const { showToast } = useToast()
  const [searchParams] = useSearchParams()

  const [resumes, setResumes] = useState([])
  const [jobs, setJobs] = useState([])
  const [history, setHistory] = useState([])
  const [selectedResumeId, setSelectedResumeId] = useState(searchParams.get('resumeId') || '')
  const [selectedJobId, setSelectedJobId] = useState(searchParams.get('jobId') || '')
  const [currentReport, setCurrentReport] = useState(null)

  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)

  useEffect(() => {
    Promise.all([
      resumesApi.myResumes(),
      jobsApi.listPublic({ page: 0, size: 50 }),
      resumesApi.myAnalyses(),
    ])
      .then(([resList, jobsPage, analysesList]) => {
        const indexed = resList.filter((r) => r.vectorIndexed)
        setResumes(indexed)
        setJobs(jobsPage.content || [])
        setHistory(analysesList || [])
        if (!searchParams.get('resumeId') && indexed.length > 0) {
          setSelectedResumeId(String(indexed[0].id))
        }
        if (!searchParams.get('jobId') && jobsPage.content?.length > 0) {
          setSelectedJobId(String(jobsPage.content[0].id))
        }
        if (analysesList?.length > 0) {
          setCurrentReport(analysesList[0])
        }
      })
      .catch((err) => showToast(extractApiError(err, 'Failed to load analyzer data.'), 'error'))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const runAnalysis = async (forceRefresh = false) => {
    if (!selectedResumeId || !selectedJobId) {
      showToast('Please select both an indexed resume and a target job.', 'error')
      return
    }
    setAnalyzing(true)
    try {
      const report = await resumesApi.analyze({
        resumeId: Number(selectedResumeId),
        jobId: Number(selectedJobId),
        forceRefresh,
      })
      setCurrentReport(report)
      showToast(
        report.cached ? 'Loaded cached compatibility analysis!' : 'RAG compatibility analysis completed!',
        'success'
      )
      const updatedHistory = await resumesApi.myAnalyses()
      setHistory(updatedHistory)
    } catch (err) {
      showToast(extractApiError(err, 'RAG analysis failed. Check AI service and GEMINI_API_KEY.'), 'error')
    } finally {
      setAnalyzing(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading AI RAG Resume Analyzer..." />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI RAG Resume Intelligence</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Retrieves the top 5 semantic chunks from ChromaDB using the job description and generates an evidence-grounded compatibility report.
        </p>
      </div>

      {/* Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">1. Select Indexed Resume</label>
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white outline-none focus:border-indigo-500"
            >
              <option value="">-- Choose a resume --</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} (v{r.version} • {r.chunkCount} chunks)
                </option>
              ))}
            </select>
            {resumes.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">No indexed resumes found. Please upload a PDF in My Resumes first.</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">2. Select Target Job</label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white outline-none focus:border-indigo-500"
            >
              <option value="">-- Choose a job --</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} — {j.companyName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={analyzing || !selectedResumeId || !selectedJobId}
            onClick={() => runAnalysis(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Re-run Fresh (Bypass Cache)
          </button>
          <button
            type="button"
            disabled={analyzing || !selectedResumeId || !selectedJobId}
            onClick={() => runAnalysis(false)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 shadow-sm"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Retrieving Chunks & Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Analyze Compatibility
              </>
            )}
          </button>
        </div>
      </div>

      {/* Previous Analyses Selector */}
      {history.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <History className="w-4 h-4 text-slate-500" />
            <h2 className="text-sm font-bold text-slate-900">Previous Analyses ({history.length})</h2>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {history.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentReport(item)}
                className={`shrink-0 text-left rounded-xl border px-3.5 py-2.5 transition-all min-w-[230px] ${
                  currentReport?.id === item.id
                    ? 'border-indigo-500 bg-indigo-50/70'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 truncate">{item.jobTitle}</span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${scoreColorClass(item.overallScore)}`}>
                    {Math.round(item.overallScore)}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.resumeTitle} (v{item.resumeVersion})</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{formatDateTime(item.createdAt)}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Report */}
      {currentReport && <AnalysisReportView analysis={currentReport} />}
    </div>
  )
}
