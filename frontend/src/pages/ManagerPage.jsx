import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { readError, readMessage } from '../api/api'
import Notice from '../components/Notice'
import PageHeading from '../components/PageHeading'
import {
  createManager,
  deleteManager,
  getAllManagers,
  updateManager,
} from '../services/managerService'

const emptyForm = { firstName: '', lastName: '', email: '' }

function ManagerPage() {
  const [managers, setManagers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  async function loadManagers() {
    try {
      const response = await getAllManagers()
      setManagers(response.data)
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadManagers()
  }, [])

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function startEdit(manager) {
    setEditingId(manager.id)
    setForm({
      firstName: manager.firstName,
      lastName: manager.lastName,
      email: manager.email,
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      const response = editingId
        ? await updateManager(editingId, form)
        : await createManager(form)
      setMessage(readMessage(response.data))
      setIsError(false)
      cancelEdit()
      setLoading(true)
      await loadManagers()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this manager?')) return
    try {
      const response = await deleteManager(id)
      setMessage(readMessage(response.data))
      setIsError(false)
      setLoading(true)
      await loadManagers()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  return (
    <>
      <PageHeading title="Managers" description="Manage managers, their teams and approved leave types." />
      <Notice message={message} error={isError} />
      <div className="mb-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          {editingId ? 'Edit manager' : 'Add manager'}
        </h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-[1fr_1fr_2fr_auto_auto] sm:items-end">
          {[
            ['firstName', 'First name', 'text'],
            ['lastName', 'Last name', 'text'],
            ['email', 'Email', 'email'],
          ].map(([name, label, type]) => (
            <label key={name}>
              <span className="field-label">{label}</span>
              <input
                className="form-control"
                name={name}
                type={type}
                value={form[name]}
                onChange={handleChange}
                required
              />
            </label>
          ))}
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
                <th>First name</th>
                <th>Last name</th>
                <th>Email</th>
                <th>Team</th>
                <th>Leave types</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {managers.map((manager) => (
                <tr key={manager.id}>
                  <td className="font-medium">
                    <Link to={`/managers/${manager.id}`} className="text-indigo-700 hover:text-indigo-900">
                      {manager.firstName}
                    </Link>
                  </td>
                  <td>{manager.lastName}</td>
                  <td>{manager.email}</td>
                  <td>{manager.team ? manager.team.teamNumber : '-'}</td>
                  <td>{manager.leaveTypes?.map((leaveType) => leaveType.name).join(', ') || '-'}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="button-secondary" onClick={() => startEdit(manager)}>
                        Edit
                      </button>
                      <button className="button-danger" onClick={() => handleDelete(manager.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {managers.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-500">
                    No managers found.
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

export default ManagerPage
