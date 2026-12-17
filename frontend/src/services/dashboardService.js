import api from '../api/api'

export const getDashboardSummary = () => api.get('/dashboard/summary')
