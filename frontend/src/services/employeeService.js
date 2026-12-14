import api from '../api/api'

export const getAllEmployees = () => api.get('/employees/all')
export const getEmployeesByLastName = (lastName) =>
  api.get('/employees/by-last-name', { params: { lastName } })
export const getEmployeesOfManager = (managerId) => api.get(`/employees/of-manager/${managerId}`)
export const createEmployee = (data) => api.post('/employees/save', data)
export const updateEmployee = (id, data) => api.put(`/employees/update/${id}`, data)
export const deleteEmployee = (id) => api.delete(`/employees/delete/${id}`)
