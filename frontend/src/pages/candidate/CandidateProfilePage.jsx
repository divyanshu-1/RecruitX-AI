import { useEffect, useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { extractApiError, profileApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function CandidateProfilePage() {
  const { refreshUser } = useAuth()
  const { showToast } = useToast()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    headline: '',
    phone: '',
    location: '',
    yearsOfExperience: '',
    skillsSummary: '',
    educationSummary: '',
    portfolioUrl: '',
    linkedinUrl: '',
    bio: '',
  })

  useEffect(() => {
    profileApi
      .get()
      .then((data) => {
        const cp = data.candidateProfile || {}
        setForm({
          name: data.name || '',
          email: data.email || '',
          headline: cp.headline || '',
          phone: cp.phone || '',
          location: cp.location || '',
          yearsOfExperience: cp.yearsOfExperience ?? '',
          skillsSummary: cp.skillsSummary || '',
          educationSummary: cp.educationSummary || '',
          portfolioUrl: cp.portfolioUrl || '',
          linkedinUrl: cp.linkedinUrl || '',
          bio: cp.bio || '',
        })
      })
      .catch((err) => showToast(extractApiError(err, 'Failed to load profile.'), 'error'))
      .finally(() => setLoading(false))
  }, [showToast])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await profileApi.updateCandidate({
        name: form.name,
        headline: form.headline,
        phone: form.phone,
        location: form.location,
        yearsOfExperience: form.yearsOfExperience === '' ? null : Number(form.yearsOfExperience),
        skillsSummary: form.skillsSummary,
        educationSummary: form.educationSummary,
        portfolioUrl: form.portfolioUrl,
        linkedinUrl: form.linkedinUrl,
        bio: form.bio,
      })
      await refreshUser()
      showToast('Candidate profile updated!', 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update profile.'), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading profile..." />

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Candidate Profile</h1>
        <p className="text-sm text-slate-500 mt-0.5">Keep your personal details and career summary up to date for recruiters.</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Read-only)</label>
            <input
              type="email"
              disabled
              value={form.email}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Professional Headline</label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              placeholder="e.g. Full-Stack Java & React Developer"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Pune, India"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 9876543210"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Years of Experience</label>
            <input
              type="number"
              min="0"
              max="50"
              value={form.yearsOfExperience}
              onChange={(e) => setForm({ ...form, yearsOfExperience: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/in/..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Portfolio / GitHub URL</label>
            <input
              type="url"
              value={form.portfolioUrl}
              onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              placeholder="https://github.com/..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Core Skills Summary</label>
          <input
            type="text"
            value={form.skillsSummary}
            onChange={(e) => setForm({ ...form, skillsSummary: e.target.value })}
            placeholder="Java, Spring Boot, React, MySQL, Python, Docker"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Education Summary</label>
          <input
            type="text"
            value={form.educationSummary}
            onChange={(e) => setForm({ ...form, educationSummary: e.target.value })}
            placeholder="B.Tech in Computer Science (2024)"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Bio / About</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Write a brief overview of your background and goals..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Profile
          </button>
        </div>
      </form>
    </div>
  )
}
