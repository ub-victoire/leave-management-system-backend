import { useEffect, useState } from 'react'
import Notice from '../components/Notice'
import PageHeading from '../components/PageHeading'
import { readError, readMessage } from '../api/api'
import {
  createLeaveType,
  deleteLeaveType,
  getAllLeaveTypes,
  updateLeaveType,
} from '../services/leaveTypeService'

const emptyForm = { name: '' }

function LeaveTypePage() {
  const [leaveTypes, setLeaveTypes] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  async function loadLeaveTypes() {
    try {
      const response = await getAllLeaveTypes()
      setLeaveTypes(response.data)
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLeaveTypes()
  }, [])

  function startEdit(leaveType) {
    setEditingId(leaveType.id)
    setForm({ name: leaveType.name })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      const response = editingId
        ? await updateLeaveType(editingId, form)
        : await createLeaveType(form)
      setMessage(readMessage(response.data))
      setIsError(false)
      cancelEdit()
      setLoading(true)
      await loadLeaveTypes()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this leave type?')) return
    try {
      const response = await deleteLeaveType(id)
      setMessage(readMessage(response.data))
      setIsError(false)
      setLoading(true)
      await loadLeaveTypes()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  return (
    <>
      <PageHeading title="Leave types" description="Manage the kinds of leave employees can request." />
      <Notice message={message} error={isError} />
      <div className="mb-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          {editingId ? 'Edit leave type' : 'Add leave type'}
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="field-label">Name</span>
            <input
              className="form-control"
              name="name"
              value={form.name}
              onChange={(event) => setForm({ name: event.target.value })}
              required
            />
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
                <th>Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaveTypes.map((leaveType) => (
                <tr key={leaveType.id}>
                  <td className="font-medium">{leaveType.name}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="button-secondary" onClick={() => startEdit(leaveType)}>
                        Edit
                      </button>
                      <button className="button-danger" onClick={() => handleDelete(leaveType.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {leaveTypes.length === 0 && (
                <tr>
                  <td colSpan="2" className="py-8 text-center text-slate-500">
                    No leave types found.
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

export default LeaveTypePage
