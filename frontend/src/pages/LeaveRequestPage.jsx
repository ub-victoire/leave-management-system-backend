import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { readError, readMessage } from '../api/api'
import Notice from '../components/Notice'
import PageHeading from '../components/PageHeading'
import {
  deleteLeaveRequest,
  getAllLeaveRequests,
  getLeaveRequestsBetween,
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
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [appliedDateRange, setAppliedDateRange] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(location.state?.message || '')
  const [isError, setIsError] = useState(false)

  const loadRequests = useCallback(async () => {
    try {
      const response = appliedDateRange
        ? await getLeaveRequestsBetween(appliedDateRange.start, appliedDateRange.end)
        : status === 'All'
          ? await getAllLeaveRequests()
          : await getLeaveRequestsByStatus(status)
      setRequests(response.data)
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }, [appliedDateRange, status])

  useEffect(() => {
    loadRequests()
  }, [loadRequests])

  function handleStatusFilterChange(event) {
    setLoading(true)
    setStatus(event.target.value)
    setAppliedDateRange(null)
  }

  function handleDateRangeChange(event) {
    setDateRange({ ...dateRange, [event.target.name]: event.target.value })
  }

  function handleDateRangeSubmit(event) {
    event.preventDefault()
    if (!dateRange.start || !dateRange.end) {
      setMessage('Choose both a start date and an end date.')
      setIsError(true)
      return
    }
    if (dateRange.start > dateRange.end) {
      setMessage('Start date must be on or before end date.')
      setIsError(true)
      return
    }

    setMessage('')
    setIsError(false)
    setLoading(true)
    setAppliedDateRange({ ...dateRange })
  }

  function clearDateRange() {
    setLoading(true)
    setAppliedDateRange(null)
  }

  async function handleStatusChange(id, nextStatus) {
    setLoading(true)
    try {
      const response = await updateLeaveRequestStatus(id, nextStatus)
      setMessage(readMessage(response.data))
      setIsError(false)
      await loadRequests()
    } catch (error) {
      setLoading(false)
      setMessage(readError(error))
      setIsError(true)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this leave request?')) return
    setLoading(true)
    try {
      const response = await deleteLeaveRequest(id)
      setMessage(readMessage(response.data))
      setIsError(false)
      await loadRequests()
    } catch (error) {
      setLoading(false)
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
          onChange={handleStatusFilterChange}
          disabled={Boolean(appliedDateRange)}
        >
          <option value="All">All</option>
          {statuses.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </div>
      <form onSubmit={handleDateRangeSubmit} className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end">
        <label>
          <span className="field-label">From date</span>
          <input
            className="form-control"
            type="date"
            name="start"
            value={dateRange.start}
            onChange={handleDateRangeChange}
            required
          />
        </label>
        <label>
          <span className="field-label">To date</span>
          <input
            className="form-control"
            type="date"
            name="end"
            value={dateRange.end}
            onChange={handleDateRangeChange}
            required
          />
        </label>
        <button type="submit" className="button-secondary">Show date range</button>
        {appliedDateRange && (
          <button
            type="button"
            className="button-secondary"
            onClick={clearDateRange}
          >
            Clear date range
          </button>
        )}
      </form>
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
