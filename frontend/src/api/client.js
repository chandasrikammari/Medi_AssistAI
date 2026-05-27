import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const client = axios.create({
  baseURL: API_BASE,
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        original._retry = true
        try {
          const { data } = await axios.post(`${API_BASE}/auth/refresh/`, { refresh })
          localStorage.setItem('access_token', data.access)
          original.headers.Authorization = `Bearer ${data.access}`
          return client(original)
        } catch {
          localStorage.clear()
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  },
)

export default client

export const authAPI = {
  login: (data) => client.post('/auth/login/', data),
  register: (data) => client.post('/auth/register/', data),
  profile: () => client.get('/auth/profile/'),
  updateProfile: (data) => client.patch('/auth/profile/', data),
  dashboardStats: () => client.get('/auth/dashboard-stats/'),
  users: () => client.get('/auth/users/'),
}

export const medicalAPI = {
  reports: () => client.get('/reports/'),
  uploadReport: (formData) => client.post('/reports/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteReport: (id) => client.delete(`/reports/${id}/`),
  analyzeSymptoms: (data) => client.post('/symptoms/analyze/', data),
  symptoms: () => client.get('/symptoms/'),
  history: (params) => client.get('/history/', { params }),
  createHistory: (data) => client.post('/history/', data),
  doctors: () => client.get('/doctors/'),
  appointments: () => client.get('/appointments/'),
  createAppointment: (data) => client.post('/appointments/', data),
  updateAppointment: (id, data) => client.patch(`/appointments/${id}/`, data),
  chat: (message) => client.post('/chat/', { message }),
  chatHistory: () => client.get('/chat/history/'),
  clearChat: () => client.delete('/chat/clear/'),
  analytics: () => client.get('/analytics/'),
  pdfReport: (params) => client.get('/pdf-report/', { params, responseType: 'blob' }),
  adminOverview: () => client.get('/admin/overview/'),
}
