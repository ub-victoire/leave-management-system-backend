import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import EmployeeHistoryPage from './pages/EmployeeHistoryPage'
import EmployeePage from './pages/EmployeePage'
import HomePage from './pages/HomePage'
import LeaveRequestDetailPage from './pages/LeaveRequestDetailPage'
import LeaveRequestFormPage from './pages/LeaveRequestFormPage'
import LeaveRequestPage from './pages/LeaveRequestPage'
import LeaveTypePage from './pages/LeaveTypePage'
import ManagerDetailPage from './pages/ManagerDetailPage'
import ManagerPage from './pages/ManagerPage'
import NotFoundPage from './pages/NotFoundPage'
import TeamPage from './pages/TeamPage'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="leave-types" element={<LeaveTypePage />} />
        <Route path="teams" element={<TeamPage />} />
        <Route path="employees" element={<EmployeePage />} />
        <Route path="employees/:staffNumber/handover-notes" element={<EmployeeHistoryPage />} />
        <Route path="managers" element={<ManagerPage />} />
        <Route path="managers/:id" element={<ManagerDetailPage />} />
        <Route path="leave-requests" element={<LeaveRequestPage />} />
        <Route path="leave-requests/new" element={<LeaveRequestFormPage />} />
        <Route path="leave-requests/:id" element={<LeaveRequestDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
