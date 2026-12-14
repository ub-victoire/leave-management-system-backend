import api from '../api/api'

export const getAllManagers = () => api.get('/managers/all')
export const getManager = (id) => api.get(`/managers/${id}`)
export const createManager = (data) => api.post('/managers/save', data)
export const updateManager = (id, data) => api.put(`/managers/update/${id}`, data)
export const addLeaveTypeToManager = (managerId, leaveTypeId) =>
  api.put(`/managers/${managerId}/leave-types/${leaveTypeId}`)
export const changeManagerTeam = (managerId, teamNumber) =>
  api.patch(`/managers/${managerId}/team`, null, { params: { teamNumber } })
export const deleteManager = (id) => api.delete(`/managers/delete/${id}`)
