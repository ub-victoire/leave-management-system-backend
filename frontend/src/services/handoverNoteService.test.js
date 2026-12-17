import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from '../api/api'
import {
  createHandoverNote,
  deleteHandoverNote,
  getEmployeeHandoverNotes,
} from './handoverNoteService'

vi.mock('../api/api', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('handover note service', () => {
  beforeEach(() => vi.clearAllMocks())

  it('sends the leave request ID as a query parameter', () => {
    const note = { taskName: 'Payroll', estimatedHours: 2 }
    createHandoverNote('request-id', note)

    expect(api.post).toHaveBeenCalledWith('/handover-notes/save', note, {
      params: { leaveRequestId: 'request-id' },
    })
  })

  it('loads and deletes employee handover notes', () => {
    getEmployeeHandoverNotes('EMP-0042')
    deleteHandoverNote('note-id')

    expect(api.get).toHaveBeenCalledWith('/handover-notes/employee/EMP-0042')
    expect(api.delete).toHaveBeenCalledWith('/handover-notes/delete/note-id')
  })
})
