import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { readError, readMessage } from '../api/api'
import Notice from '../components/Notice'
import PageHeading from '../components/PageHeading'
import {
  createEmployee,
  deleteEmployee,
  getAllEmployees,
  getEmployeesByLastName,
  updateEmployee,
} from '../services/employeeService'

const emptyForm = {
  firstName: '',
  lastName: '',
  staffNumber: '',
  email: '',
  jobTitle: '',
}

function EmployeePage() {
  const [employees, setEmployees] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [searchText, setSearchText] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  async function loadEmployees() {
    try {
      const response = await getAllEmployees()
      setEmployees(response.data)
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEmployees()
  }, [])

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function startEdit(employee) {
    setEditingId(employee.id)
    setForm({
      firstName: employee.firstName,
      lastName: employee.lastName,
      staffNumber: employee.staffNumber,
      email: employee.email,
      jobTitle: employee.jobTitle,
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
        ? await updateEmployee(editingId, form)
        : await createEmployee(form)
      setMessage(readMessage(response.data))
      setIsError(false)
      cancelEdit()
      setSearchText('')
      setLoading(true)
      await loadEmployees()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  async function handleSearch(event) {
    event.preventDefault()
    setLoading(true)
    try {
      const response = await getEmployeesByLastName(searchText)
      setEmployees(response.data)
      setMessage('')
      setIsError(false)
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  async function showAll() {
    setSearchText('')
    setLoading(true)
    await loadEmployees()
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this employee?')) return
    try {
      const response = await deleteEmployee(id)
      setMessage(readMessage(response.data))
      setIsError(false)
      setLoading(true)
      await loadEmployees()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  const fields = [
    ['firstName', 'First name'],
    ['lastName', 'Last name'],
    ['staffNumber', 'Staff number'],
    ['email', 'Email'],
    ['jobTitle', 'Job title'],
  ]

  return (
    <>
      <PageHeading title="Employees" description="Maintain employee records and view their handover history." />
      <Notice message={message} error={isError} />
      <div className="mb-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          {editingId ? 'Edit employee' : 'Add employee'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {fields.map(([name, label]) => (
              <label key={name}>
                <span className="field-label">{label}</span>
                <input
                  className="form-control"
                  name={name}
                  type={name === 'email' ? 'email' : 'text'}
                  value={form[name]}
                  onChange={handleChange}
                  required
                />
              </label>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="button-primary">
              {editingId ? 'Update' : 'Save'}
            </button>
            {editingId && (
              <button type="button" className="button-secondary" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
      <form onSubmit={handleSearch} className="mb-4 flex max-w-xl flex-col gap-2 sm:flex-row">
        <input
          className="form-control"
          placeholder="Search by lastName"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <button type="submit" className="button-primary">
          Search
        </button>
        <button type="button" className="button-secondary" onClick={showAll}>
          Show all
        </button>
      </form>
      {loading ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : employees.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
          No employee found
        </p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>First name</th>
                <th>Last name</th>
                <th>Staff number</th>
                <th>Email</th>
                <th>Job title</th>
                <th>History</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr key={employee.id}>
                  <td className="font-medium">{employee.firstName}</td>
                  <td>{employee.lastName}</td>
                  <td>{employee.staffNumber}</td>
                  <td>{employee.email}</td>
                  <td>{employee.jobTitle}</td>
                  <td>
                    <Link
                      to={`/employees/${encodeURIComponent(employee.staffNumber)}/handover-notes`}
                      className="font-medium text-indigo-700 hover:text-indigo-900"
                    >
                      History
                    </Link>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="button-secondary" onClick={() => startEdit(employee)}>
                        Edit
                      </button>
                      <button className="button-danger" onClick={() => handleDelete(employee.id)}>
                        Delete
                      </button>
                    </div>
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

export default EmployeePage
