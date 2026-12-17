import { useEffect, useState } from 'react'
import { readError } from '../api/api'
import Notice from '../components/Notice'
import { getDashboardSummary } from '../services/dashboardService'
import { getLeaveRequestStats } from '../services/leaveRequestService'

const statusStyles = {
  SUBMITTED: 'border-amber-200 bg-amber-50 text-amber-800',
  IN_REVIEW: 'border-sky-200 bg-sky-50 text-sky-800',
  APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  REJECTED: 'border-rose-200 bg-rose-50 text-rose-800',
}

function HomePage() {
  const [summary, setSummary] = useState(null)
  const [requestStats, setRequestStats] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      try {
        const [summaryResponse, statsResponse] = await Promise.all([
          getDashboardSummary(),
          getLeaveRequestStats(),
        ])

        if (!Array.isArray(statsResponse.data)) {
          throw new Error('The leave request statistics response is invalid.')
        }

        if (active) {
          setSummary(summaryResponse.data)
          setRequestStats(
            statsResponse.data.map(([status, count]) => ({
              status,
              count: Number(count),
            })),
          )
        }
      } catch (error) {
        if (active) {
          setErrorMessage(error.response || error.request ? readError(error) : error.message)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <section className="mb-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 shadow-sm sm:px-10">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
          Leave Management System
        </p>
        <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Welcome to your team leave workspace
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">
          Submit and review leave requests, manage teams and employees, and keep handover information
          in one place.
        </p>
      </section>
      <section aria-labelledby="dashboard-stats-title">
        <div className="mb-4">
          <h2 id="dashboard-stats-title" className="text-xl font-semibold text-slate-900">
            Dashboard statistics
          </h2>
          <p className="mt-1 text-sm text-slate-500">Current totals from the leave management API.</p>
        </div>
        <Notice message={errorMessage} error />
        {loading ? (
          <p className="text-sm text-slate-500">Loading statistics...</p>
        ) : summary ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ['Employees', summary.employees],
                ['Managers', summary.managers],
                ['Free teams', summary.freeTeams],
              ].map(([label, count]) => (
                <article key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{count}</p>
                </article>
              ))}
            </div>
            <div className="mt-8">
              <h3 className="mb-3 text-base font-semibold text-slate-900">Leave requests by status</h3>
              {requestStats.length === 0 ? (
                <p className="rounded-lg border border-slate-200 bg-white px-4 py-5 text-sm text-slate-500">
                  No leave request statistics available.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {requestStats.map(({ status, count }) => (
                    <article
                      key={status}
                      className={`rounded-xl border p-4 ${statusStyles[status] || 'border-slate-200 bg-white text-slate-700'}`}
                    >
                      <p className="text-sm font-medium">{status}</p>
                      <p className="mt-1 text-2xl font-bold">{count}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </section>
    </>
  )
}

export default HomePage
