import api from '../api/api'

export const getAllTeams = () => api.get('/teams/all')
export const getFreeTeams = () => api.get('/teams/free')
export const createTeam = (data) => api.post('/teams/save', data)
export const updateTeam = (id, data) => api.put(`/teams/update/${id}`, data)
export const deleteTeam = (id) => api.delete(`/teams/delete/${id}`)
