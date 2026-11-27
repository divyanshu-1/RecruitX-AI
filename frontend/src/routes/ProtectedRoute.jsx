import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

export default function ProtectedRoute({ allowedRoles }) {
  const { user, token, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner fullScreen text="Verifying session..." />
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const redirectPath = user.role === 'HR' ? '/hr/dashboard' : '/candidate/dashboard'
    return <Navigate to={redirectPath} replace />
  }

  return <Outlet />
}
