import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { readError, readMessage } from '../api/api'
import Notice from '../components/Notice'
import PageHeading from '../components/PageHeading'
import { getEmployeesOfManager } from '../services/employeeService'
import { getAllLeaveTypes } from '../services/leaveTypeService'
import {
  addLeaveTypeToManager,
  changeManagerTeam,
  getManager,
} from '../services/managerService'
import { getFreeTeams } from '../services/teamService'

function ManagerDetailPage() {
  const { id } = useParams()
  const [manager, setManager] = useState(null)
  const [employees, setEmployees] = useState([])
  const [leaveTypes, setLeaveTypes] = useState([])
  const [freeTeams, setFreeTeams] = useState([])
  const [leaveTypeId, setLeaveTypeId] = useState('')
  const [teamNumber, setTeamNumber] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  async function loadManager() {
    const [managerResponse, employeeResponse] = await Promise.all([
      getManager(id),
      getEmployeesOfManager(id),
    ])
    setManager(managerResponse.data)
    setEmployees(employeeResponse.data)
  }

  useEffect(() => {
    async function loadPage() {
      setLoading(true)
      try {
        const [managerResponse, employeeResponse, leaveTypeResponse, teamResponse] = await Promise.all([
          getManager(id),
          getEmployeesOfManager(id),
          getAllLeaveTypes(),
          getFreeTeams(),
        ])
        setManager(managerResponse.data)
        setEmployees(employeeResponse.data)
        setLeaveTypes(leaveTypeResponse.data)
        setFreeTeams(teamResponse.data)
      } catch (error) {
        setMessage(readError(error))
        setIsError(true)
      } finally {
        setLoading(false)
      }
    }

    loadPage()
  }, [id])

  async function handleAddLeaveType() {
    if (!leaveTypeId) return
    try {
      const response = await addLeaveTypeToManager(id, leaveTypeId)
      setMessage(readMessage(response.data))
      setIsError(false)
      await loadManager()
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  async function handleChangeTeam() {
    if (!teamNumber) return
    try {
      const response = await changeManagerTeam(id, Number(teamNumber))
      setMessage(readMessage(response.data))
      setIsError(false)
      await loadManager()
      const responseTeams = await getFreeTeams()
      setFreeTeams(responseTeams.data)
    } catch (error) {
      setMessage(readError(error))
      setIsError(true)
    }
  }

  if (loading) return <p className="text-sm text-slate-500">Loading...</p>

  return (
    <>
      <PageHeading
        title={manager ? `${manager.firstName} ${manager.lastName}` : 'Manager details'}
        description="Manager profile, assigned employees and team permissions."
        action={
          <Link to="/managers" className="button-secondary">
            Back to managers
          </Link>
        }
      />
      <Notice message={message} error={isError} />
      {manager && (
        <>
          <section className="mb-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <dl className="grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="field-label">Email</dt>
                <dd className="text-sm text-slate-800">{manager.email}</dd>
              </div>
              <div>
                <dt className="field-label">Team</dt>
                <dd className="text-sm text-slate-800">{manager.team?.teamNumber ?? '-'}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="field-label">Leave types</dt>
                <dd className="text-sm text-slate-800">
                  {manager.leaveTypes?.map((type) => type.name).join(', ') || '-'}
                </dd>
              </div>
            </dl>
          </section>
          <section className="mb-7 grid gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 font-semibold text-slate-900">Add leave type</h2>
              <div className="flex flex-col gap-3 sm:flex-row">
                <select
                  className="form-control"
                  value={leaveTypeId}
                  onChange={(event) => setLeaveTypeId(event.target.value)}
                >
                  <option value="">Choose a leave type</option>
                  {leaveTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
                <button className="button-primary" onClick={handleAddLeaveType}>
                  Add leave type
                </button>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 font-semibold text-slate-900">Change team</h2>
              <div className="flex flex-col gap-3 sm:flex-row">
                <select
                  className="form-control"
                  value={teamNumber}
                  onChange={(event) => setTeamNumber(event.target.value)}
                >
                  <option value="">Choose a free team</option>
                  {freeTeams.map((team) => (
                    <option key={team.id} value={team.teamNumber}>
                      Team {team.teamNumber} - {team.name}
                    </option>
                  ))}
                </select>
                <button className="button-primary" onClick={handleChangeTeam}>
                  Change team
                </button>
              </div>
            </div>
          </section>
          <section>
            <h2 className="mb-3 text-lg font-semibold text-slate-900">Employees of this manager</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Staff number</th>
                    <th>Email</th>
                    <th>Job title</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.firstName} {employee.lastName}</td>
                      <td>{employee.staffNumber}</td>
                      <td>{employee.email}</td>
                      <td>{employee.jobTitle}</td>
                    </tr>
                  ))}
                  {employees.length === 0 && (
                    <tr>
                      <td colSpan="4" className="py-8 text-center text-slate-500">
                        No employees assigned.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  )
}

export default ManagerDetailPage
