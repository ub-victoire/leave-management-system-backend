import api from '../api/api'

export const getAllLeaveRequests = () => api.get('/leave-requests/all')
export const getLeaveRequestsByStatus = (status) =>
  api.get('/leave-requests/by-status', { params: { status } })
export const getLeaveRequest = (id) => api.get(`/leave-requests/${id}`)
export const createLeaveRequest = (data) => api.post('/leave-requests/save', data)
export const updateLeaveRequestStatus = (id, status) =>
  api.patch(`/leave-requests/${id}/status`, null, { params: { status } })
export const deleteLeaveRequest = (id) => api.delete(`/leave-requests/delete/${id}`)
