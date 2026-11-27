import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Download,
  FileText,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import { extractApiError, resumesApi } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { formatBytes, formatDateTime } from '../../utils/formatters'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import StatusBadge from '../../components/StatusBadge'

export default function CandidateResumesPage() {
  const { showToast } = useToast()
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [parentResumeId, setParentResumeId] = useState('')
  const [previewResume, setPreviewResume] = useState(null)

  const loadResumes = () => {
    setLoading(true)
    resumesApi
      .myResumes()
      .then(setResumes)
      .catch((err) => showToast(extractApiError(err, 'Failed to load resumes.'), 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadResumes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) {
      showToast('Please select a PDF file.', 'error')
      return
    }
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      showToast('Only PDF (.pdf) files are allowed.', 'error')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Maximum PDF file size is 5 MB.', 'error')
      return
    }

    setUploading(true)
    try {
      const created = await resumesApi.upload(file, title.trim(), parentResumeId || null)
      showToast(`Resume indexed (${created.chunkCount} chunks in ChromaDB)!`, 'success')
      setFile(null)
      setTitle('')
      setParentResumeId('')
      e.target.reset()
      loadResumes()
    } catch (err) {
      showToast(extractApiError(err, 'Failed to upload and process resume.'), 'error')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume and its ChromaDB vector embeddings?')) return
    try {
      await resumesApi.delete(id)
      showToast('Resume deleted.', 'success')
      if (previewResume?.id === id) setPreviewResume(null)
      loadResumes()
    } catch (err) {
      showToast(extractApiError(err, 'Could not delete resume.'), 'error')
    }
  }

  const handleDownload = async (resume) => {
    try {
      const blob = await resumesApi.downloadBlob(resume.id)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = resume.originalFileName || 'resume.pdf'
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      showToast(extractApiError(err, 'Failed to download PDF.'), 'error')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Resume Management</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Upload PDF resumes (max 5 MB). Each resume is extracted via PyMuPDF, chunked, embedded, and stored in ChromaDB.
        </p>
      </div>

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <UploadCloud className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-slate-900">
            {parentResumeId ? 'Upload Updated Resume Version' : 'Upload New PDF Resume'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resume Title (Optional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Java Backend Resume"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Update Existing Version (Optional)</label>
            <select
              value={parentResumeId}
              onChange={(e) => setParentResumeId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white outline-none focus:border-indigo-500"
            >
              <option value="">New standalone resume (v1)</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  New version of: {r.title} (current v{r.version})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">PDF File (max 5 MB)</label>
            <input
              type="file"
              accept="application/pdf,.pdf"
              required
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-indigo-700"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Extracting & Indexing in ChromaDB...
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4" /> Upload & Index Resume
              </>
            )}
          </button>
        </div>
      </form>

      {/* Resume List */}
      {loading ? (
        <LoadingSpinner text="Loading your resumes..." />
      ) : resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes uploaded yet"
          description="Upload a PDF resume above to start analyzing your compatibility with open roles."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {resumes.map((r) => (
            <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900">{r.title}</h3>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                        v{r.version}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{r.originalFileName} • {formatBytes(r.fileSizeBytes)}</p>
                  </div>
                  <StatusBadge status={r.processingStatus} />
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 border border-slate-100 p-2.5 text-center text-xs">
                  <div>
                    <p className="text-slate-400">Pages</p>
                    <p className="font-semibold text-slate-800">{r.pageCount ?? '—'}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">RAG Chunks</p>
                    <p className="font-semibold text-slate-800">{r.chunkCount ?? '—'}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Uploaded</p>
                    <p className="font-semibold text-slate-800">{formatDateTime(r.createdAt).split(',')[0]}</p>
                  </div>
                </div>

                {r.processingError && (
                  <p className="mt-2 text-xs text-rose-600 bg-rose-50 rounded-lg p-2">{r.processingError}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewResume(previewResume?.id === r.id ? null : r)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {previewResume?.id === r.id ? 'Hide Preview' : 'Text Preview'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(r)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setParentResumeId(String(r.id))}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    title="Upload a newer version"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> New Ver
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {r.vectorIndexed && (
                    <Link
                      to={`/candidate/analysis?resumeId=${r.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Analyze
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Delete resume"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {previewResume?.id === r.id && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 whitespace-pre-line max-h-48 overflow-y-auto">
                  {r.extractedTextPreview || 'No preview available.'}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
