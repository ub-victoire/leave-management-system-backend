import api from '../api/api'

export const getAllLeaveTypes = () => api.get('/leave-types/all')
export const createLeaveType = (data) => api.post('/leave-types/save', data)
export const updateLeaveType = (id, data) => api.put(`/leave-types/update/${id}`, data)
export const deleteLeaveType = (id) => api.delete(`/leave-types/delete/${id}`)
