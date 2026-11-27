import { useEffect, useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { extractApiError, profileApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function HrProfilePage() {
  const { refreshUser } = useAuth()
  const { showToast } = useToast()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    companyName: '',
    designation: '',
    companyWebsite: '',
    companyLocation: '',
    companyDescription: '',
    phone: '',
  })

  useEffect(() => {
    profileApi
      .get()
      .then((data) => {
        const hp = data.hrProfile || {}
        setForm({
          name: data.name || '',
          email: data.email || '',
          companyName: hp.companyName || '',
          designation: hp.designation || '',
          companyWebsite: hp.companyWebsite || '',
          companyLocation: hp.companyLocation || '',
          companyDescription: hp.companyDescription || '',
          phone: hp.phone || '',
        })
      })
      .catch((err) => showToast(extractApiError(err, 'Failed to load HR profile.'), 'error'))
      .finally(() => setLoading(false))
  }, [showToast])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await profileApi.updateHr({
        name: form.name,
        companyName: form.companyName,
        designation: form.designation,
        companyWebsite: form.companyWebsite,
        companyLocation: form.companyLocation,
        companyDescription: form.companyDescription,
        phone: form.phone,
      })
      await refreshUser()
      showToast('HR & Company profile updated!', 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update profile.'), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading HR profile..." />

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">HR & Company Profile</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your recruiter identity and company details.</p>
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email (Read-only)</label>
            <input
              type="email"
              disabled
              value={form.email}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
            <input
              type="text"
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Designation</label>
            <input
              type="text"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              placeholder="e.g. Technical Recruiter"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company Location</label>
            <input
              type="text"
              value={form.companyLocation}
              onChange={(e) => setForm({ ...form, companyLocation: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company Website</label>
            <input
              type="url"
              value={form.companyWebsite}
              onChange={(e) => setForm({ ...form, companyWebsite: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Company Description</label>
          <textarea
            rows={3}
            value={form.companyDescription}
            onChange={(e) => setForm({ ...form, companyDescription: e.target.value })}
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
