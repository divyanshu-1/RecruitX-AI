import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  BrainCircuit,
  Briefcase,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  Sparkles,
  UserCircle,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const isHr = user?.role === 'HR'

  const navItems = isHr
    ? [
        { to: '/hr/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        {
          to: '/hr/jobs',
          label: 'Manage Jobs',
          icon: Briefcase,
          match: (path) =>
            (path.startsWith('/hr/jobs') && path !== '/hr/jobs/new') ||
            path.startsWith('/hr/applications'),
        },
        { to: '/hr/jobs/new', label: 'Create Job', icon: PlusCircle },
        { to: '/hr/explore-jobs', label: 'Job Board', icon: Search },
        { to: '/hr/profile', label: 'Recruiter Profile', icon: UserCircle },
      ]
    : [
        { to: '/candidate/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/candidate/jobs', label: 'Explore Jobs', icon: Search },
        { to: '/candidate/resumes', label: 'My Resumes', icon: FileText },
        { to: '/candidate/analysis', label: 'Resume Analysis', icon: Sparkles },
        { to: '/candidate/applications', label: 'My Applications', icon: ClipboardList },
        { to: '/candidate/profile', label: 'My Profile', icon: UserCircle },
      ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200 overflow-y-auto">
      <div>
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200 shrink-0">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
              <BrainCircuit className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-900">RecruitX</span>
              <span className="ml-1 text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">AI</span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-indigo-50/70 border border-slate-200 p-3.5 mb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              {isHr ? 'Recruiter' : 'Candidate'}
            </p>
            <p className="text-sm font-bold text-slate-900 truncate mt-0.5">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.companyName || user?.email}</p>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const customActive = item.match ? item.match(location.pathname) : null
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => {
                    const active = customActive !== null ? customActive : isActive
                    return `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>
      </div>

      <div className="p-4 border-t border-slate-200 shrink-0">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30 w-64">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-50 w-64 max-w-[80vw] h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area (offset by fixed sidebar width on lg+) */}
      <div className="flex flex-col min-w-0 min-h-screen lg:pl-64">
        <header className="lg:hidden sticky top-0 z-20 h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-slate-900">RecruitX AI</span>
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
            {user?.role === 'HR' ? 'Recruiter' : user?.role}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
