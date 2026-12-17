import { describe, expect, it, vi } from 'vitest'
import api from '../api/api'
import { getDashboardSummary } from './dashboardService'

vi.mock('../api/api', () => ({
  default: {
    get: vi.fn(),
  },
}))

describe('dashboard service', () => {
  it('loads aggregate dashboard totals from the backend', () => {
    getDashboardSummary()

    expect(api.get).toHaveBeenCalledWith('/dashboard/summary')
  })
})
