import api from '../api/api'

export const createHandoverNote = (leaveRequestId, data) =>
  api.post('/handover-notes/save', data, { params: { leaveRequestId } })
export const getEmployeeHandoverNotes = (staffNumber) =>
  api.get(`/handover-notes/employee/${staffNumber}`)
export const deleteHandoverNote = (id) => api.delete(`/handover-notes/delete/${id}`)
