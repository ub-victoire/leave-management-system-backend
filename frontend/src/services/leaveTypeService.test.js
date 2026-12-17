import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from '../api/api'
import {
  createLeaveType,
  deleteLeaveType,
  getAllLeaveTypes,
  updateLeaveType,
} from './leaveTypeService'

vi.mock('../api/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('leave type service', () => {
  beforeEach(() => vi.clearAllMocks())

  it('uses the leave type collection and CRUD endpoints', () => {
    const leaveType = { name: 'Annual Leave' }
    getAllLeaveTypes()
    createLeaveType(leaveType)
    updateLeaveType('leave-type-id', leaveType)
    deleteLeaveType('leave-type-id')

    expect(api.get).toHaveBeenCalledWith('/leave-types/all')
    expect(api.post).toHaveBeenCalledWith('/leave-types/save', leaveType)
    expect(api.put).toHaveBeenCalledWith('/leave-types/update/leave-type-id', leaveType)
    expect(api.delete).toHaveBeenCalledWith('/leave-types/delete/leave-type-id')
  })
})
