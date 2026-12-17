import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from '../api/api'
import {
  addLeaveTypeToManager,
  changeManagerTeam,
  createManager,
  deleteManager,
  getAllManagers,
  getManager,
  updateManager,
} from './managerService'

vi.mock('../api/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('manager service', () => {
  beforeEach(() => vi.clearAllMocks())

  it('uses manager collection and CRUD endpoints', () => {
    const manager = { firstName: 'Ana' }
    getAllManagers()
    getManager('manager-id')
    createManager(manager)
    updateManager('manager-id', manager)
    deleteManager('manager-id')

    expect(api.get).toHaveBeenNthCalledWith(1, '/managers/all')
    expect(api.get).toHaveBeenNthCalledWith(2, '/managers/manager-id')
    expect(api.post).toHaveBeenCalledWith('/managers/save', manager)
    expect(api.put).toHaveBeenCalledWith('/managers/update/manager-id', manager)
    expect(api.delete).toHaveBeenCalledWith('/managers/delete/manager-id')
  })

  it('uses the required methods and parameters for manager assignments', () => {
    addLeaveTypeToManager('manager-id', 'leave-type-id')
    changeManagerTeam('manager-id', 4)

    expect(api.put).toHaveBeenCalledWith('/managers/manager-id/leave-types/leave-type-id')
    expect(api.patch).toHaveBeenCalledWith('/managers/manager-id/team', null, {
      params: { teamNumber: 4 },
    })
  })
})
