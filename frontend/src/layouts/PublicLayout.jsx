import { useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BrainCircuit, LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const SECTION_LINKS = [
  { label: 'Home', id: 'hero' },
  { label: 'Features', id: 'features' },
  { label: 'How It Works', id: 'how-it-works' },
  { label: 'For Candidates', id: 'for-candidates' },
  { label: 'For Recruiters', id: 'for-recruiters' },
]

export default function PublicLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isLanding = location.pathname === '/'
  const dashboardHref = user?.role === 'HR' ? '/hr/dashboard' : '/candidate/dashboard'
  const jobsHref =
    user?.role === 'CANDIDATE' ? '/candidate/jobs' : user?.role === 'HR' ? '/hr/explore-jobs' : '/jobs'

  const handleSectionClick = (e, id) => {
    e.preventDefault()
    setMobileOpen(false)
    if (!isLanding) {
      navigate('/')
      setTimeout(() => {
        if (id === 'hero') {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        } else {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
        }
      }, 60)
      return
    }
    if (id === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div className="flex items-center">
              <span className="font-bold text-slate-900 tracking-tight text-lg">RecruitX</span>
              <span className="ml-1.5 text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded">
                AI
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
            {SECTION_LINKS.map((item) => (
              <a
                key={item.id}
                href={`/#${item.id}`}
                onClick={(e) => handleSectionClick(e, item.id)}
                className="hover:text-slate-900 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop Auth Actions */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {user ? (
              <>
                <Link
                  to={dashboardHref}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
                >
                  Dashboard
                </Link>
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-rose-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 text-sm font-medium">
            {SECTION_LINKS.map((item) => (
              <a
                key={item.id}
                href={`/#${item.id}`}
                onClick={(e) => handleSectionClick(e, item.id)}
                className="block py-2 text-slate-700 hover:text-blue-700"
              >
                {item.label}
              </a>
            ))}
            <Link to={jobsHref} onClick={() => setMobileOpen(false)} className="block py-2 text-slate-700 hover:text-blue-700">
              Explore Jobs
            </Link>
            {user ? (
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                <Link
                  to={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg bg-slate-900 text-white font-semibold"
                >
                  Go to Dashboard
                </Link>
                <button
                  onClick={() => {
                    setMobileOpen(false)
                    logout()
                  }}
                  className="w-full text-center py-2 text-rose-600"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg border border-slate-300 text-slate-700"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg bg-blue-600 text-white font-semibold"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 text-slate-600">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <Link to="/" className="inline-flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                  <BrainCircuit className="w-4 h-4" />
                </div>
                <span className="font-bold text-slate-900 text-base">
                  RecruitX <span className="text-blue-700">AI</span>
                </span>
              </Link>
              <p className="text-xs leading-relaxed text-slate-500">
                Enterprise recruitment and resume intelligence platform built for structured job matching and transparent hiring workflows.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">Platform</h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="/#features" onClick={(e) => handleSectionClick(e, 'features')} className="hover:text-slate-900">
                    Features
                  </a>
                </li>
                <li>
                  <a href="/#how-it-works" onClick={(e) => handleSectionClick(e, 'how-it-works')} className="hover:text-slate-900">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="/#product-preview" onClick={(e) => handleSectionClick(e, 'product-preview')} className="hover:text-slate-900">
                    Product Preview
                  </a>
                </li>
                <li>
                  <Link to={jobsHref} className="hover:text-slate-900">
                    Explore Jobs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">Candidates</h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link to={jobsHref} className="hover:text-slate-900">
                    Browse Active Jobs
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-slate-900">
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-slate-900">
                    Candidate Login
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">Recruiters</h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link to="/register" className="hover:text-slate-900">
                    Create HR Account
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-slate-900">
                    Recruiter Login
                  </Link>
                </li>
                <li>
                  <a href="/#for-recruiters" onClick={(e) => handleSectionClick(e, 'for-recruiters')} className="hover:text-slate-900">
                    Recruiter Benefits
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>&copy; {new Date().getFullYear()} RecruitX AI. All rights reserved.</p>
            <p>Intelligent Resume Analysis &amp; Recruitment Management</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
