import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 65000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hiresense_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('hiresense_token')
      localStorage.removeItem('hiresense_user')
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
        window.dispatchEvent(new Event('hiresense:unauthorized'))
      }
    }
    return Promise.reject(error)
  }
)

export function extractApiError(err, fallback = 'Something went wrong. Please try again.') {
  if (!err) return fallback
  const data = err.response?.data
  if (data?.fieldErrors) {
    const firstMsg = Object.values(data.fieldErrors)[0]
    if (firstMsg) return firstMsg
  }
  if (data?.message) {
    if (/<!doctype\s+html|<html/i.test(data.message)) {
      return 'AI service is waking up on Render. Please wait a few seconds and try again.'
    }
    return data.message
  }
  if (err.code === 'ECONNABORTED') return 'Request timed out while waking up the AI service. Please retry.'
  if (err.message === 'Network Error') return 'Unable to connect to backend server.'
  return fallback
}

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
}

export const profileApi = {
  get: () => api.get('/profile').then((r) => r.data),
  updateCandidate: (payload) => api.put('/profile/candidate', payload).then((r) => r.data),
  updateHr: (payload) => api.put('/profile/hr', payload).then((r) => r.data),
}

export const jobsApi = {
  listPublic: (params) => api.get('/jobs', { params }).then((r) => r.data),
  getById: (id) => api.get(`/jobs/${id}`).then((r) => r.data),
  listHrJobs: (params) => api.get('/hr/jobs', { params }).then((r) => r.data),
  create: (payload) => api.post('/hr/jobs', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/hr/jobs/${id}`, payload).then((r) => r.data),
  updateStatus: (id, status) => api.patch(`/hr/jobs/${id}/status`, { status }).then((r) => r.data),
}

export const resumesApi = {
  upload: (file, title, parentResumeId) => {
    const formData = new FormData()
    formData.append('file', file)
    if (title) formData.append('title', title)
    if (parentResumeId) formData.append('parentResumeId', parentResumeId)
    return api.post('/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    }).then((r) => r.data)
  },
  myResumes: () => api.get('/resumes/my').then((r) => r.data),
  getById: (id) => api.get(`/resumes/${id}`).then((r) => r.data),
  downloadBlob: (id) => api.get(`/resumes/${id}/download`, { responseType: 'blob' }).then((r) => r.data),
  delete: (id) => api.delete(`/resumes/${id}`).then((r) => r.data),
  analyze: (payload) => api.post('/resumes/analyze', payload, { timeout: 120000 }).then((r) => r.data),
  myAnalyses: () => api.get('/resumes/analyses/my').then((r) => r.data),
  getAnalysis: (id) => api.get(`/resumes/analysis/${id}`).then((r) => r.data),
}

export const applicationsApi = {
  apply: (payload) => api.post('/applications', payload).then((r) => r.data),
  myApplications: () => api.get('/applications/my').then((r) => r.data),
  history: (id) => api.get(`/applications/${id}/history`).then((r) => r.data),
  hrJobApplicants: (jobId, params) => api.get(`/hr/jobs/${jobId}/applicants`, { params }).then((r) => r.data),
  hrApplicantDetail: (applicationId) => api.get(`/hr/applications/${applicationId}`).then((r) => r.data),
  hrUpdateStatus: (applicationId, payload) => api.patch(`/hr/applications/${applicationId}/status`, payload).then((r) => r.data),
  hrAnalyzeApplicant: (applicationId, forceRefresh = false) =>
    api.post(`/hr/applications/${applicationId}/analyze`, null, { params: { forceRefresh }, timeout: 120000 }).then((r) => r.data),
}

export const dashboardApi = {
  candidate: () => api.get('/candidate/dashboard').then((r) => r.data),
  hr: () => api.get('/hr/dashboard').then((r) => r.data),
}

export default api
