import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from '../api/api'
import {
  createLeaveRequest,
  deleteLeaveRequest,
  getAllLeaveRequests,
  getLeaveRequest,
  getLeaveRequestStats,
  getLeaveRequestsBetween,
  getLeaveRequestsByStatus,
  updateLeaveRequestStatus,
} from './leaveRequestService'

vi.mock('../api/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('leave request reporting services', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('requests leave requests within the selected date range', () => {
    getLeaveRequestsBetween('2026-01-01', '2026-01-31')

    expect(api.get).toHaveBeenCalledWith('/leave-requests/between', {
      params: { start: '2026-01-01', end: '2026-01-31' },
    })
  })

  it('requests leave request counts grouped by status', () => {
    getLeaveRequestStats()

    expect(api.get).toHaveBeenCalledWith('/leave-requests/stats/by-status')
  })

  it('uses the collection, detail, status-filter and CRUD endpoints', () => {
    const request = { days: 2, reason: 'Personal' }
    getAllLeaveRequests()
    getLeaveRequestsByStatus('APPROVED')
    getLeaveRequest('request-id')
    createLeaveRequest(request)
    updateLeaveRequestStatus('request-id', 'IN_REVIEW')
    deleteLeaveRequest('request-id')

    expect(api.get).toHaveBeenNthCalledWith(1, '/leave-requests/all')
    expect(api.get).toHaveBeenNthCalledWith(2, '/leave-requests/by-status', {
      params: { status: 'APPROVED' },
    })
    expect(api.get).toHaveBeenNthCalledWith(3, '/leave-requests/request-id')
    expect(api.post).toHaveBeenCalledWith('/leave-requests/save', request)
    expect(api.patch).toHaveBeenCalledWith('/leave-requests/request-id/status', null, {
      params: { status: 'IN_REVIEW' },
    })
    expect(api.delete).toHaveBeenCalledWith('/leave-requests/delete/request-id')
  })
})
