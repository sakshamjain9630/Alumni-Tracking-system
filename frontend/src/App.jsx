import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Login from './pages/Login.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import AlumniDashboard from './pages/AlumniDashboard.jsx'
import Events from './pages/Events.jsx'

function useAuth() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [role, setRole] = useState(localStorage.getItem('role'))
  return { token, role, setToken, setRole }
}

function Nav() {
  const navigate = useNavigate()
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login')
  }
  return (
    <div className="w-full bg-white shadow-sm sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link to="/" className="font-semibold">ATS</Link>
        <div className="flex-1" />
        <Link className="text-sm" to="/events">Events</Link>
        <button className="text-sm" onClick={logout}>Logout</button>
      </div>
    </div>
  )
}

function ProtectedRoute({ children, roles }) {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')
  if (!token) return <Navigate to="/login" replace />
  if (roles && !roles.includes(role)) return <Navigate to="/" replace />
  return (
    <div>
      <Nav />
      <div className="max-w-6xl mx-auto px-4 py-6">{children}</div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* <Route path="/admin" element={<ProtectedRoute roles={["Admin"]}><AdminDashboard /></ProtectedRoute>} /> */}
      <Route path="/admin" element={<AdminDashboard /> } />
      {/* <Route path="/alumni" element={<ProtectedRoute roles={["Alumni","Admin"]}><AlumniDashboard /></ProtectedRoute>} /> */}
      <Route path="/alumni" element={<AlumniDashboard /> } />
      <Route path="/events" element={<ProtectedRoute roles={["Alumni","Admin"]}><Events /></ProtectedRoute>} />
      <Route path="/" element={<Navigate to="/events" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}


