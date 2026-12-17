import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { readError, readMessage } from '../api/api'
import Notice from '../components/Notice'
import PageHeading from '../components/PageHeading'
import {
  deleteHandoverNote,
  getEmployeeHandoverNotes,
} from '../services/handoverNoteService'

function EmployeeHistoryPage() {
  const { staffNumber } = useParams()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const loadNotes = useCallback(async () => {
    try {
      const response = await getEmployeeHandoverNotes(staffNumber)
      setNotes(response.data)
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }, [staffNumber])

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  async function handleDelete(id) {
    if (!window.confirm('Delete this handover note?')) return
    try {
      const response = await deleteHandoverNote(id)
      setMessage(readMessage(response.data))
      setIsError(false)
      setLoading(true)
      await loadNotes()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  return (
    <>
      <PageHeading
        title={`Handover notes · ${staffNumber}`}
        description="Work coverage notes saved for this employee."
        action={<Link to="/employees" className="button-secondary">Back to employees</Link>}
      />
      <Notice message={message} error={isError} />
      {loading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : notes.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
          No handover note yet
        </p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Written date</th>
                <th>Task name</th>
                <th>Instructions</th>
                <th>Estimated hours</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {notes.map((note) => (
                <tr key={note.id}>
                  <td>{note.writtenDate}</td>
                  <td className="font-medium">{note.taskName}</td>
                  <td>{note.instructions}</td>
                  <td>{note.estimatedHours}</td>
                  <td>
                    <button className="button-danger" onClick={() => handleDelete(note.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

export default EmployeeHistoryPage
