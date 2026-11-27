import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  Layers,
  Search,
  Sparkles,
  UploadCloud,
  UserCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import HeroDashboardPreview from '../components/landing/HeroDashboardPreview'
import AiAnalysisShowcase from '../components/landing/AiAnalysisShowcase'

const FEATURES = [
  {
    title: 'AI Resume Analysis',
    desc: 'Evaluate PDF resumes against job descriptions using semantic retrieval and evidence-grounded LLM scoring.',
    icon: FileSearch,
  },
  {
    title: 'Smart Job Matching',
    desc: 'Discover relevant roles filtered by skills, experience requirements, location, and employment type.',
    icon: Search,
  },
  {
    title: 'Resume Insights',
    desc: 'Identify matching skills, partial overlaps, and missing qualifications with page-level resume citations.',
    icon: Sparkles,
  },
  {
    title: 'Recruiter Dashboard',
    desc: 'Create, update, activate, or pause job postings and track pipeline metrics from one centralized view.',
    icon: Layers,
  },
  {
    title: 'Application Tracking',
    desc: 'Monitor every hiring stage from Applied to Selected with full status history and recruiter remarks.',
    icon: ClipboardCheck,
  },
  {
    title: 'Candidate Ranking',
    desc: 'Compare applicants objectively using transparent, weighted compatibility scores rather than guesswork.',
    icon: BarChart3,
  },
]

const CANDIDATE_STEPS = [
  {
    step: '01',
    title: 'Upload Your Resume',
    desc: 'Complete your candidate profile and upload PDF resumes for automatic vector indexing.',
    icon: UploadCloud,
  },
  {
    step: '02',
    title: 'Explore & Analyze Match',
    desc: 'Browse active roles and run AI compatibility checks to see skill matches and gaps.',
    icon: FileSearch,
  },
  {
    step: '03',
    title: 'Apply & Track Progress',
    desc: 'Submit applications in one click and follow status updates in real time.',
    icon: ClipboardCheck,
  },
]

const RECRUITER_STEPS = [
  {
    step: '01',
    title: 'Publish Job Listings',
    desc: 'Define role descriptions, required skills, experience levels, and deadlines.',
    icon: Briefcase,
  },
  {
    step: '02',
    title: 'Review & Score Applicants',
    desc: 'Inspect candidate profiles, download resumes, and rank applicants by compatibility.',
    icon: Award,
  },
  {
    step: '03',
    title: 'Manage Hiring Stages',
    desc: 'Shortlist top candidates, schedule interviews, and record status updates with feedback.',
    icon: UserCheck,
  },
]

export default function LandingPage() {
  const { user } = useAuth()
  const jobsHref =
    user?.role === 'CANDIDATE' ? '/candidate/jobs' : user?.role === 'HR' ? '/hr/explore-jobs' : '/jobs'
  const getStartedHref = user
    ? user.role === 'HR'
      ? '/hr/dashboard'
      : '/candidate/dashboard'
    : '/register'

  return (
    <div>
      {/* Hero Section */}
      <section id="hero" className="bg-white border-b border-slate-200 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                Enterprise Recruitment &amp; Resume Intelligence
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
                Find the Right Talent. Discover the Right Opportunity.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                RecruitX AI simplifies recruitment through intelligent resume analysis, smart job matching and streamlined application management.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  to={jobsHref}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
                >
                  Explore Jobs <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={getStartedHref}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  {user ? 'Go to Dashboard' : 'Get Started'}
                </Link>
              </div>
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" /> Explainable 60/20/10/10 scoring
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" /> Role-based Candidate &amp; HR portals
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroDashboardPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-slate-50 py-16 sm:py-20 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Platform Capabilities</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              Built for Structured, Transparent Hiring
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Every tool candidates and recruiting teams need to evaluate fit, manage pipelines, and move faster.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:border-blue-200 hover:shadow transition-all"
                >
                  <div className="h-10 w-10 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{feature.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white py-16 sm:py-20 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Workflow</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">How It Works</h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Clear three-step workflows tailored for both job seekers and hiring managers.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Candidate Steps */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <h3 className="text-lg font-bold text-slate-900">For Candidates</h3>
                <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  3 Steps
                </span>
              </div>
              <div className="space-y-4">
                {CANDIDATE_STEPS.map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.step} className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4">
                      <div className="h-9 w-9 shrink-0 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-blue-700">STEP {item.step}</span>
                        <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Recruiter Steps */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <h3 className="text-lg font-bold text-slate-900">For Recruiters</h3>
                <span className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
                  3 Steps
                </span>
              </div>
              <div className="space-y-4">
                {RECRUITER_STEPS.map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.step} className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4">
                      <div className="h-9 w-9 shrink-0 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-blue-700">STEP {item.step}</span>
                        <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Preview */}
      <section id="product-preview" className="bg-slate-50 py-16 sm:py-20 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Product Preview</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              Evidence-Grounded Resume Compatibility
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Preview how RecruitX AI evaluates skills, projects, and experience gaps against real job requirements.
            </p>
          </div>
          <AiAnalysisShowcase />
        </div>
      </section>

      {/* Candidate & Recruiter Benefits */}
      <section className="bg-white py-16 sm:py-20 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div id="for-candidates" className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm flex flex-col justify-between gap-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">For Candidates</span>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">Apply with Clarity and Confidence</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Understand exactly how your resume aligns with a role before submitting your application.
                </p>
                <ul className="mt-5 space-y-3 text-sm text-slate-700">
                  {[
                    'Manage multiple PDF resume versions in one secure workspace.',
                    'See matching skills, missing skills, and project relevance clearly.',
                    'Receive actionable suggestions grounded in your resume content.',
                    'Track every status change and HR remark in real time.',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Link
                  to={jobsHref}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  Explore Jobs <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div id="for-recruiters" className="rounded-2xl border border-slate-200 bg-slate-900 text-white p-8 shadow-sm flex flex-col justify-between gap-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-300">For Recruiters</span>
                <h3 className="mt-2 text-2xl font-bold text-white">Shortlist Stronger Fits Faster</h3>
                <p className="mt-2 text-sm text-slate-300">
                  Streamline job management and evaluate applicants using explainable compatibility insights.
                </p>
                <ul className="mt-5 space-y-3 text-sm text-slate-200">
                  {[
                    'Publish, edit, activate, and pause job postings effortlessly.',
                    'Filter and rank applicants automatically by compatibility score.',
                    'Inspect candidate profiles, download PDFs, and review AI breakdowns.',
                    'Update hiring stages with structured status history and remarks.',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-1" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Link
                  to={getStartedHref}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
                >
                  {user ? 'Open Dashboard' : 'Create Recruiter Account'} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-12 sm:px-12 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Your Next Opportunity Starts Here.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
              Browse open roles or create your RecruitX AI account to begin analyzing resumes and managing applications.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to={jobsHref}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                Explore Jobs <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={getStartedHref}
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                {user ? 'Go to Dashboard' : 'Get Started'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
