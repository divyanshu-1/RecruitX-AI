import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import ProtectedRoute from './routes/ProtectedRoute'
import PublicLayout from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'
import LoadingSpinner from './components/LoadingSpinner'

import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import JobsPage from './pages/JobsPage'
import JobDetailsPage from './pages/JobDetailsPage'

import CandidateDashboardPage from './pages/candidate/CandidateDashboardPage'
import CandidateProfilePage from './pages/candidate/CandidateProfilePage'
import CandidateResumesPage from './pages/candidate/CandidateResumesPage'
import CandidateAnalysisPage from './pages/candidate/CandidateAnalysisPage'
import CandidateApplicationsPage from './pages/candidate/CandidateApplicationsPage'

import HrDashboardPage from './pages/hr/HrDashboardPage'
import HrProfilePage from './pages/hr/HrProfilePage'
import HrJobsPage from './pages/hr/HrJobsPage'
import HrJobFormPage from './pages/hr/HrJobFormPage'
import HrApplicantsPage from './pages/hr/HrApplicantsPage'
import HrApplicantDetailPage from './pages/hr/HrApplicantDetailPage'

function PublicJobsOrDashboard({ detail = false }) {
  const { user, loading } = useAuth()
  const { id } = useParams()

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading..." />
  }
  if (user?.role === 'CANDIDATE') {
    return <Navigate to={detail ? `/candidate/jobs/${id}` : '/candidate/jobs'} replace />
  }
  if (user?.role === 'HR') {
    return <Navigate to={detail ? `/hr/explore-jobs/${id}` : '/hr/explore-jobs'} replace />
  }
  return detail ? <JobDetailsPage /> : <JobsPage />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/jobs" element={<PublicJobsOrDashboard />} />
              <Route path="/jobs/:id" element={<PublicJobsOrDashboard detail />} />
            </Route>

            {/* Candidate protected routes (persistent fixed sidebar) */}
            <Route element={<ProtectedRoute allowedRoles={['CANDIDATE']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/candidate/dashboard" element={<CandidateDashboardPage />} />
                <Route path="/candidate/jobs" element={<JobsPage />} />
                <Route path="/candidate/jobs/:id" element={<JobDetailsPage />} />
                <Route path="/candidate/profile" element={<CandidateProfilePage />} />
                <Route path="/candidate/resumes" element={<CandidateResumesPage />} />
                <Route path="/candidate/analysis" element={<CandidateAnalysisPage />} />
                <Route path="/candidate/applications" element={<CandidateApplicationsPage />} />
              </Route>
            </Route>

            {/* HR / Recruiter protected routes (persistent fixed sidebar) */}
            <Route element={<ProtectedRoute allowedRoles={['HR']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/hr/dashboard" element={<HrDashboardPage />} />
                <Route path="/hr/profile" element={<HrProfilePage />} />
                <Route path="/hr/jobs" element={<HrJobsPage />} />
                <Route path="/hr/jobs/new" element={<HrJobFormPage />} />
                <Route path="/hr/jobs/:id/edit" element={<HrJobFormPage />} />
                <Route path="/hr/jobs/:jobId/applicants" element={<HrApplicantsPage />} />
                <Route path="/hr/applications/:applicationId" element={<HrApplicantDetailPage />} />
                <Route path="/hr/explore-jobs" element={<JobsPage />} />
                <Route path="/hr/explore-jobs/:id" element={<JobDetailsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
