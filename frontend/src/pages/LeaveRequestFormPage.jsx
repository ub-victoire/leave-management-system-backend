import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { readError, readMessage } from '../api/api'
import Notice from '../components/Notice'
import PageHeading from '../components/PageHeading'
import { getAllEmployees } from '../services/employeeService'
import { getAllManagers } from '../services/managerService'
import { createLeaveRequest } from '../services/leaveRequestService'

const emptyForm = {
  employeeId: '',
  managerId: '',
  startDate: '',
  days: '',
  reason: '',
}

function LeaveRequestFormPage() {
  const [employees, setEmployees] = useState([])
  const [managers, setManagers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    async function loadOptions() {
      setLoading(true)
      try {
        const [employeeResponse, managerResponse] = await Promise.all([
          getAllEmployees(),
          getAllManagers(),
        ])
        setEmployees(employeeResponse.data)
        setManagers(managerResponse.data)
      } catch (error) {
        setMessage(readError(error))
        setIsError(true)
      } finally {
        setLoading(false)
      }
    }

    loadOptions()
  }, [])

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      const response = await createLeaveRequest({
        startDate: form.startDate,
        days: Number(form.days),
        reason: form.reason,
        employee: { id: form.employeeId },
        manager: { id: form.managerId },
      })
      const successMessage = readMessage(response.data)
      setMessage(successMessage)
      setIsError(false)
      navigate('/leave-requests', { state: { message: successMessage } })
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  return (
    <>
      <PageHeading
        title="New leave request"
        description="Choose an employee, manager and the requested leave dates."
        action={<Link to="/leave-requests" className="button-secondary">Back to leave requests</Link>}
      />
      <Notice message={message} error={isError} />
      {loading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : (
        <form onSubmit={handleSubmit} className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="block">
            <span className="field-label">Employee</span>
            <select className="form-control" name="employeeId" value={form.employeeId} onChange={handleChange} required>
              <option value="">Choose an employee</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.firstName} {employee.lastName} ({employee.staffNumber})
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">Manager</span>
            <select className="form-control" name="managerId" value={form.managerId} onChange={handleChange} required>
              <option value="">Choose a manager</option>
              {managers.map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {manager.firstName} {manager.lastName}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              <span className="field-label">Start date</span>
              <input className="form-control" type="date" name="startDate" value={form.startDate} onChange={handleChange} required />
            </label>
            <label>
              <span className="field-label">Days</span>
              <input className="form-control" type="number" min="1" name="days" value={form.days} onChange={handleChange} required />
            </label>
          </div>
          <label className="block">
            <span className="field-label">Reason</span>
            <textarea className="form-control min-h-28" name="reason" value={form.reason} onChange={handleChange} required />
          </label>
          <button type="submit" className="button-primary">Submit request</button>
        </form>
      )}
    </>
  )
}

export default LeaveRequestFormPage
