import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2, Save } from 'lucide-react'
import { extractApiError, jobsApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function HrJobFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    title: '',
    companyName: user?.companyName || '',
    location: '',
    employmentType: 'FULL_TIME',
    experienceRequired: '',
    minExperienceYears: 0,
    skillsInput: '',
    description: '',
    responsibilities: '',
    qualifications: '',
    salaryRange: '',
    applicationDeadline: '',
    status: 'ACTIVE',
  })

  useEffect(() => {
    if (!isEdit) return
    jobsApi
      .getById(id)
      .then((job) => {
        setForm({
          title: job.title || '',
          companyName: job.companyName || '',
          location: job.location || '',
          employmentType: job.employmentType || 'FULL_TIME',
          experienceRequired: job.experienceRequired || '',
          minExperienceYears: job.minExperienceYears ?? 0,
          skillsInput: (job.requiredSkills || []).join(', '),
          description: job.description || '',
          responsibilities: job.responsibilities || '',
          qualifications: job.qualifications || '',
          salaryRange: job.salaryRange || '',
          applicationDeadline: job.applicationDeadline || '',
          status: job.status || 'ACTIVE',
        })
      })
      .catch((err) => showToast(extractApiError(err, 'Failed to load job details.'), 'error'))
      .finally(() => setLoading(false))
  }, [id, isEdit, showToast])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const requiredSkills = form.skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload = {
      title: form.title,
      companyName: form.companyName,
      location: form.location,
      employmentType: form.employmentType,
      experienceRequired: form.experienceRequired,
      minExperienceYears: Number(form.minExperienceYears || 0),
      requiredSkills,
      description: form.description,
      responsibilities: form.responsibilities,
      qualifications: form.qualifications,
      salaryRange: form.salaryRange,
      applicationDeadline: form.applicationDeadline || null,
      status: form.status,
    }

    try {
      if (isEdit) {
        await jobsApi.update(id, payload)
        showToast('Job posting updated!', 'success')
      } else {
        await jobsApi.create(payload)
        showToast('Job posting created!', 'success')
      }
      navigate('/hr/jobs')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to save job posting.'), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading job editor..." />

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <button
        onClick={() => navigate('/hr/jobs')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Manage Jobs
      </button>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">{isEdit ? 'Edit Job Posting' : 'Create Job Posting'}</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Provide clear required skills and job details for accurate RAG compatibility scoring.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Senior Java Backend Engineer"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name *</label>
            <input
              type="text"
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location *</label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Bengaluru, India (Hybrid)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Employment Type *</label>
            <select
              value={form.employmentType}
              onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white outline-none focus:border-indigo-500"
            >
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="REMOTE">Remote</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Experience Required *</label>
            <input
              type="text"
              required
              value={form.experienceRequired}
              onChange={(e) => setForm({ ...form, experienceRequired: e.target.value })}
              placeholder="e.g. 2-4 years"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Minimum Experience (Years)</label>
            <input
              type="number"
              min="0"
              max="30"
              value={form.minExperienceYears}
              onChange={(e) => setForm({ ...form, minExperienceYears: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Salary Range (Optional)</label>
            <input
              type="text"
              value={form.salaryRange}
              onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
              placeholder="e.g. ₹14L - ₹22L / year"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Application Deadline</label>
            <input
              type="date"
              value={form.applicationDeadline}
              onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Required Skills (Comma-separated for deterministic 60% skills scoring)
          </label>
          <input
            type="text"
            value={form.skillsInput}
            onChange={(e) => setForm({ ...form, skillsInput: e.target.value })}
            placeholder="Java, Spring Boot, MySQL, Hibernate, Docker, REST API"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Job Description *</label>
          <textarea
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the role, architecture, and impact..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Responsibilities</label>
          <textarea
            rows={3}
            value={form.responsibilities}
            onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Qualifications</label>
          <textarea
            rows={3}
            value={form.qualifications}
            onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/hr/jobs')}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isEdit ? 'Save Changes' : 'Publish Job'}
          </button>
        </div>
      </form>
    </div>
  )
}
