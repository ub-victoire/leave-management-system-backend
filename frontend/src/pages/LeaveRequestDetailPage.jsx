import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { readError, readMessage } from '../api/api'
import Notice from '../components/Notice'
import PageHeading from '../components/PageHeading'
import { createHandoverNote } from '../services/handoverNoteService'
import { getLeaveRequest } from '../services/leaveRequestService'

const emptyForm = { taskName: '', instructions: '', estimatedHours: '' }

function LeaveRequestDetailPage() {
  const { id } = useParams()
  const [leaveRequest, setLeaveRequest] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  useEffect(() => {
    async function loadRequest() {
      setLoading(true)
      try {
        const response = await getLeaveRequest(id)
        setLeaveRequest(response.data)
        setMessage('')
        setIsError(false)
      } catch (error) {
        setMessage(readError(error))
        setIsError(true)
      } finally {
        setLoading(false)
      }
    }

    loadRequest()
  }, [id])

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      const response = await createHandoverNote(id, {
        ...form,
        estimatedHours: Number(form.estimatedHours),
      })
      setMessage(readMessage(response.data))
      setIsError(false)
      setForm(emptyForm)
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  if (loading) return <p className="text-sm text-slate-500">Loading...</p>

  return (
    <>
      <PageHeading
        title="Leave request"
        description="Request details and its handover information."
        action={<Link to="/leave-requests" className="button-secondary">Back to leave requests</Link>}
      />
      <Notice message={message} error={isError} />
      {leaveRequest && (
        <>
          <section className="mb-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <dl className="grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="field-label">Start date</dt>
                <dd className="text-sm text-slate-800">{leaveRequest.startDate}</dd>
              </div>
              <div>
                <dt className="field-label">Status</dt>
                <dd className="text-sm text-slate-800">{leaveRequest.status}</dd>
              </div>
              <div>
                <dt className="field-label">Employee</dt>
                <dd className="text-sm text-slate-800">
                  {leaveRequest.employee?.firstName} {leaveRequest.employee?.lastName}
                </dd>
              </div>
              <div>
                <dt className="field-label">Manager</dt>
                <dd className="text-sm text-slate-800">
                  {leaveRequest.manager?.firstName} {leaveRequest.manager?.lastName}
                </dd>
              </div>
              <div>
                <dt className="field-label">Days</dt>
                <dd className="text-sm text-slate-800">{leaveRequest.days}</dd>
              </div>
              <div>
                <dt className="field-label">Reason</dt>
                <dd className="text-sm text-slate-800">{leaveRequest.reason}</dd>
              </div>
            </dl>
          </section>
          {leaveRequest.status === 'APPROVED' ? (
            <form onSubmit={handleSubmit} className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">Add handover note</h2>
              <label className="block">
                <span className="field-label">Task name</span>
                <input className="form-control" name="taskName" value={form.taskName} onChange={handleChange} required />
              </label>
              <label className="block">
                <span className="field-label">Instructions</span>
                <textarea className="form-control min-h-28" name="instructions" value={form.instructions} onChange={handleChange} required />
              </label>
              <label className="block max-w-xs">
                <span className="field-label">Estimated hours</span>
                <input
                  className="form-control"
                  type="number"
                  min="1"
                  name="estimatedHours"
                  value={form.estimatedHours}
                  onChange={handleChange}
                  required
                />
              </label>
              <button type="submit" className="button-primary">Save handover note</button>
            </form>
          ) : (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Handover notes are only for APPROVED leave requests
            </p>
          )}
          {leaveRequest.employee?.staffNumber && (
            <p className="mt-5 text-sm">
              <Link
                to={`/employees/${encodeURIComponent(leaveRequest.employee.staffNumber)}/handover-notes`}
                className="font-medium text-indigo-700 hover:text-indigo-900"
              >
                See all the handover notes of this employee
              </Link>
            </p>
          )}
        </>
      )}
    </>
  )
}

export default LeaveRequestDetailPage
