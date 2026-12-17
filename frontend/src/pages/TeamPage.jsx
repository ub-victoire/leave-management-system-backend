import { useEffect, useState } from 'react'
import { readError, readMessage } from '../api/api'
import Notice from '../components/Notice'
import PageHeading from '../components/PageHeading'
import {
  createTeam,
  deleteTeam,
  getAllTeams,
  getFreeTeams,
  updateTeam,
} from '../services/teamService'

const emptyForm = { teamNumber: '', name: '' }

function TeamPage() {
  const [teams, setTeams] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  async function loadTeams(loadFree = false) {
    try {
      const response = loadFree ? await getFreeTeams() : await getAllTeams()
      setTeams(response.data)
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  function showTeams(loadFree = false) {
    setLoading(true)
    loadTeams(loadFree)
  }

  useEffect(() => {
    loadTeams()
  }, [])

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function startEdit(team) {
    setEditingId(team.id)
    setForm({ teamNumber: String(team.teamNumber), name: team.name })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const data = { ...form, teamNumber: Number(form.teamNumber) }
    try {
      const response = editingId
        ? await updateTeam(editingId, data)
        : await createTeam(data)
      setMessage(readMessage(response.data))
      setIsError(false)
      cancelEdit()
      setLoading(true)
      await loadTeams()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this team?')) return
    try {
      const response = await deleteTeam(id)
      setMessage(readMessage(response.data))
      setIsError(false)
      setLoading(true)
      await loadTeams()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  return (
    <>
      <PageHeading title="Teams" description="View all teams or the teams without an assigned manager." />
      <Notice message={message} error={isError} />
      <div className="mb-4 flex flex-wrap gap-2">
        <button className="button-secondary" onClick={() => showTeams()}>
          All teams
        </button>
        <button className="button-secondary" onClick={() => showTeams(true)}>
          Free teams
        </button>
      </div>
      <div className="mb-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          {editingId ? 'Edit team' : 'Add team'}
        </h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-[1fr_2fr_auto_auto] sm:items-end">
          <label>
            <span className="field-label">Team number</span>
            <input
              className="form-control"
              type="number"
              name="teamNumber"
              value={form.teamNumber}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            <span className="field-label">Name</span>
            <input className="form-control" name="name" value={form.name} onChange={handleChange} required />
          </label>
          <button type="submit" className="button-primary">
            {editingId ? 'Update' : 'Save'}
          </button>
          {editingId && (
            <button type="button" className="button-secondary" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </form>
      </div>
      {loading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Team number</th>
                <th>Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((team) => (
                <tr key={team.id}>
                  <td>{team.teamNumber}</td>
                  <td className="font-medium">{team.name}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="button-secondary" onClick={() => startEdit(team)}>
                        Edit
                      </button>
                      <button className="button-danger" onClick={() => handleDelete(team.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {teams.length === 0 && (
                <tr>
                  <td colSpan="3" className="py-8 text-center text-slate-500">
                    No teams found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

export default TeamPage
