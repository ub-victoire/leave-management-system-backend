import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from '../api/api'
import {
  createEmployee,
  deleteEmployee,
  getAllEmployees,
  getEmployeesByLastName,
  getEmployeesOfManager,
  updateEmployee,
} from './employeeService'

vi.mock('../api/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('employee service', () => {
  beforeEach(() => vi.clearAllMocks())

  it('uses the employee collection and CRUD endpoints', () => {
    const employee = { firstName: 'Ana' }
    getAllEmployees()
    createEmployee(employee)
    updateEmployee('employee-id', employee)
    deleteEmployee('employee-id')

    expect(api.get).toHaveBeenCalledWith('/employees/all')
    expect(api.post).toHaveBeenCalledWith('/employees/save', employee)
    expect(api.put).toHaveBeenCalledWith('/employees/update/employee-id', employee)
    expect(api.delete).toHaveBeenCalledWith('/employees/delete/employee-id')
  })

  it('passes search and manager identifiers to their endpoints', () => {
    getEmployeesByLastName('Uwimana')
    getEmployeesOfManager('manager-id')

    expect(api.get).toHaveBeenNthCalledWith(1, '/employees/by-last-name', {
      params: { lastName: 'Uwimana' },
    })
    expect(api.get).toHaveBeenNthCalledWith(2, '/employees/of-manager/manager-id')
  })
})
