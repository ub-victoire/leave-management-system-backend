import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { readError, readMessage } from '../api/api'
import Notice from '../components/Notice'
import PageHeading from '../components/PageHeading'
import {
  deleteLeaveRequest,
  getAllLeaveRequests,
  getLeaveRequestsByStatus,
  updateLeaveRequestStatus,
} from '../services/leaveRequestService'

const statuses = ['SUBMITTED', 'IN_REVIEW', 'APPROVED', 'REJECTED']
const statusStyles = {
  SUBMITTED: 'bg-amber-50 text-amber-800 ring-amber-200',
  IN_REVIEW: 'bg-sky-50 text-sky-800 ring-sky-200',
  APPROVED: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-800 ring-rose-200',
}

function LeaveRequestPage() {
  const location = useLocation()
  const [requests, setRequests] = useState([])
  const [status, setStatus] = useState('All')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(location.state?.message || '')
  const [isError, setIsError] = useState(false)

  async function loadRequests() {
    setLoading(true)
    try {
      const response = status === 'All'
        ? await getAllLeaveRequests()
        : await getLeaveRequestsByStatus(status)
      setRequests(response.data)
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [status])

  async function handleStatusChange(id, nextStatus) {
    try {
      const response = await updateLeaveRequestStatus(id, nextStatus)
      setMessage(readMessage(response.data))
      setIsError(false)
      await loadRequests()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this leave request?')) return
    try {
      const response = await deleteLeaveRequest(id)
      setMessage(readMessage(response.data))
      setIsError(false)
      await loadRequests()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  return (
    <>
      <PageHeading
        title="Leave requests"
        description="Review requests and track their approval status."
        action={
          <Link to="/leave-requests/new" className="button-primary">
            + New leave request
          </Link>
        }
      />
      <Notice message={message} error={isError} />
      <div className="mb-4 max-w-xs">
        <label className="field-label" htmlFor="status-filter">Filter by status</label>
        <select
          id="status-filter"
          className="form-control"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="All">All</option>
          {statuses.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </div>
      {loading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Start date</th>
                <th>Employee</th>
                <th>Manager</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td className="font-medium">
                    <Link to={`/leave-requests/${request.id}`} className="text-indigo-700 hover:text-indigo-900">
                      {request.startDate}
                    </Link>
                  </td>
                  <td>{request.employee?.firstName} {request.employee?.lastName}</td>
                  <td>{request.manager?.firstName} {request.manager?.lastName}</td>
                  <td>{request.days}</td>
                  <td>{request.reason}</td>
                  <td>
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[request.status]}`}>
                      {request.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex min-w-48 flex-wrap gap-2">
                      {request.status === 'SUBMITTED' && (
                        <>
                          <button className="button-secondary" onClick={() => handleStatusChange(request.id, 'IN_REVIEW')}>
                            IN_REVIEW
                          </button>
                          <button className="button-danger" onClick={() => handleStatusChange(request.id, 'REJECTED')}>
                            REJECTED
                          </button>
                        </>
                      )}
                      {request.status === 'IN_REVIEW' && (
                        <>
                          <button className="button-secondary" onClick={() => handleStatusChange(request.id, 'APPROVED')}>
                            APPROVED
                          </button>
                          <button className="button-danger" onClick={() => handleStatusChange(request.id, 'REJECTED')}>
                            REJECTED
                          </button>
                        </>
                      )}
                      <button className="button-danger" onClick={() => handleDelete(request.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-500">
                    No leave requests found.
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

export default LeaveRequestPage
