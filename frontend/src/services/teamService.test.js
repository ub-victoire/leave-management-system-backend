import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from '../api/api'
import {
  createTeam,
  deleteTeam,
  getAllTeams,
  getFreeTeams,
  updateTeam,
} from './teamService'

vi.mock('../api/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('team service', () => {
  beforeEach(() => vi.clearAllMocks())

  it('uses the team collection, free-team and CRUD endpoints', () => {
    const team = { teamNumber: 4, name: 'Operations' }
    getAllTeams()
    getFreeTeams()
    createTeam(team)
    updateTeam('team-id', team)
    deleteTeam('team-id')

    expect(api.get).toHaveBeenNthCalledWith(1, '/teams/all')
    expect(api.get).toHaveBeenNthCalledWith(2, '/teams/free')
    expect(api.post).toHaveBeenCalledWith('/teams/save', team)
    expect(api.put).toHaveBeenCalledWith('/teams/update/team-id', team)
    expect(api.delete).toHaveBeenCalledWith('/teams/delete/team-id')
  })
})
