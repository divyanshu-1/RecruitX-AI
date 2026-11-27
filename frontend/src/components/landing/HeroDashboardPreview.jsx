import { Briefcase, CheckCircle2, FileText, Users } from 'lucide-react'

export default function HeroDashboardPreview() {
  const jobs = [
    { title: 'Senior Backend Engineer', company: 'NovaCloud Systems', applicants: 14, match: '89%' },
    { title: 'Full-Stack React Developer', company: 'Apex Software', applicants: 9, match: '84%' },
  ]

  const applicants = [
    { name: 'Aarav Mehta', score: '90%', status: 'Shortlisted', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { name: 'Riya Kulkarni', score: '83%', status: 'Interview', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
    { name: 'Karan Patel', score: '76%', status: 'Under Review', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  ]

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden">
      {/* Window Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="ml-2 text-xs font-medium text-slate-600">RecruitX AI · Workspace Overview</span>
        </div>
        <span className="text-[11px] font-medium text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded">
          Sample Preview
        </span>
      </div>

      <div className="p-5 space-y-4">
        {/* Top Metrics */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-medium">Compatibility</span>
              <FileText className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <p className="mt-1 text-xl font-bold text-slate-900">89%</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-medium">Active Jobs</span>
              <Briefcase className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <p className="mt-1 text-xl font-bold text-slate-900">12</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-medium">Applicants</span>
              <Users className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <p className="mt-1 text-xl font-bold text-slate-900">48</p>
          </div>
        </div>

        {/* Job Listings Summary */}
        <div className="rounded-xl border border-slate-200 p-3.5 space-y-2.5">
          <p className="text-xs font-semibold text-slate-900">Active Job Listings</p>
          {jobs.map((job) => (
            <div
              key={job.title}
              className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 border border-slate-100 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">{job.title}</p>
                <p className="text-[11px] text-slate-500">{job.company} · {job.applicants} applicants</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-semibold text-blue-700 shrink-0">
                <CheckCircle2 className="w-3 h-3" /> {job.match} fit
              </span>
            </div>
          ))}
        </div>

        {/* Applicant Insights */}
        <div className="rounded-xl border border-slate-200 p-3.5">
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-xs font-semibold text-slate-900">Ranked Applicant Insights</p>
            <span className="text-[11px] text-slate-500">By Compatibility</span>
          </div>
          <div className="space-y-2">
            {applicants.map((a) => (
              <div key={a.name} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-0">
                <span className="font-medium text-slate-800">{a.name}</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{a.score}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${a.badge}`}>
                    {a.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

