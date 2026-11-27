import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Building2, Calendar, MapPin, Search, SlidersHorizontal, Sparkles } from 'lucide-react'
import { jobsApi, extractApiError } from '../services/api'
import { formatDate, formatEnumLabel } from '../utils/formatters'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'

export default function JobsPage() {
  const { user } = useAuth()
  const jobsBasePath = user?.role === 'CANDIDATE' ? '/candidate/jobs' : user?.role === 'HR' ? '/hr/explore-jobs' : '/jobs'
  const [jobsData, setJobsData] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [q, setQ] = useState('')
  const [location, setLocation] = useState('')
  const [skill, setSkill] = useState('')
  const [employmentType, setEmploymentType] = useState('')
  const [maxExperience, setMaxExperience] = useState('')
  const [page, setPage] = useState(0)

  const fetchJobs = async (targetPage = page) => {
    setLoading(true)
    setError('')
    try {
      const params = { page: targetPage, size: 9 }
      if (q.trim()) params.q = q.trim()
      if (location.trim()) params.location = location.trim()
      if (skill.trim()) params.skill = skill.trim()
      if (employmentType) params.employmentType = employmentType
      if (maxExperience !== '') params.maxExperience = Number(maxExperience)
      const res = await jobsApi.listPublic(params)
      setJobsData(res)
    } catch (err) {
      setError(extractApiError(err, 'Failed to load job listings.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs(page)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])

  const handleSearch = (e) => {
    e.preventDefault()
    if (page !== 0) {
      setPage(0)
    } else {
      fetchJobs(0)
    }
  }

  const clearFilters = () => {
    setQ('')
    setLocation('')
    setSkill('')
    setEmploymentType('')
    setMaxExperience('')
    setPage(0)
    setTimeout(() => fetchJobs(0), 0)
  }

  return (
    <div className={`${user ? '' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8'} space-y-6`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Explore Open Positions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse active jobs, inspect skill requirements, and run AI RAG compatibility checks.
          </p>
        </div>
        {user?.role === 'CANDIDATE' && (
          <Link
            to="/candidate/analysis"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
          >
            <Sparkles className="w-4 h-4" /> Go to Resume Analyzer
          </Link>
        )}
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, company, keywords..."
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-500 outline-none"
            />
          </div>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g. Bengaluru, Remote)"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 outline-none"
          />
          <input
            type="text"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            placeholder="Skill (e.g. Java, Python, React)"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 outline-none"
          />
          <select
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-indigo-500 outline-none"
          >
            <option value="">All Job Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="REMOTE">Remote</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERNSHIP">Internship</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <SlidersHorizontal className="w-4 h-4 text-slate-400" />
            <span>Max Experience (yrs):</span>
            <input
              type="number"
              min="0"
              max="30"
              value={maxExperience}
              onChange={(e) => setMaxExperience(e.target.value)}
              placeholder="Any"
              className="w-20 rounded-lg border border-slate-300 px-2.5 py-1 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Reset
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">{error}</div>
      )}

      {loading ? (
        <LoadingSpinner text="Fetching active job postings..." />
      ) : jobsData.content.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching jobs found"
          description="Try broadening your search keywords, location, or experience filters."
          action={
            <button
              onClick={clearFilters}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="text-xs font-medium text-slate-500">
            Showing {jobsData.content.length} of {jobsData.totalElements} active positions
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobsData.content.map((job) => (
              <div
                key={job.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      {formatEnumLabel(job.employmentType)}
                    </span>
                    {job.alreadyApplied && (
                      <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Applied
                      </span>
                    )}
                  </div>

                  <Link to={`${jobsBasePath}/${job.id}`} className="block mt-3 group">
                    <h2 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {job.title}
                    </h2>
                  </Link>

                  <div className="mt-2 space-y-1 text-xs text-slate-500">
                    <p className="flex items-center gap-1.5 font-medium text-slate-700">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" /> {job.companyName}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> {job.location} • {job.experienceRequired}
                    </p>
                    {job.applicationDeadline && (
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" /> Deadline: {formatDate(job.applicationDeadline)}
                      </p>
                    )}
                  </div>

                  <p className="mt-3 text-xs text-slate-600 line-clamp-3 leading-relaxed">{job.description}</p>

                  {job.requiredSkills?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {job.requiredSkills.slice(0, 5).map((s, idx) => (
                        <span
                          key={idx}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {s}
                        </span>
                      ))}
                      {job.requiredSkills.length > 5 && (
                        <span className="text-[11px] text-slate-400">+{job.requiredSkills.length - 5}</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">{job.salaryRange || 'Competitive'}</span>
                  <Link
                    to={`${jobsBasePath}/${job.id}`}
                    className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {jobsData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-slate-600 px-2">
                Page {page + 1} of {jobsData.totalPages}
              </span>
              <button
                disabled={jobsData.last}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
