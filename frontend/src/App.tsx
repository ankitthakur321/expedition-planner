import { Routes, Route, Navigate } from 'react-router-dom'
import { useTheme } from './hooks/useTheme'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/expedition/Dashboard'
import ExpeditionDetail from './pages/expedition/ExpeditionDetail'

const isAuthenticated = (): boolean => !!localStorage.getItem('jwt_token')

function PrivateRoute({ children }: { children: React.ReactNode }) {
  return isAuthenticated() ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  const { theme, toggle } = useTheme()

  return (
    <Routes>
      <Route path="/login"    element={<Login theme={theme} toggleTheme={toggle} />} />
      <Route path="/register" element={<Register theme={theme} toggleTheme={toggle} />} />
      <Route path="/" element={
        <PrivateRoute>
          <Dashboard theme={theme} toggleTheme={toggle} />
        </PrivateRoute>
      } />
      <Route path="/expedition/:id" element={
        <PrivateRoute>
          <ExpeditionDetail theme={theme} toggleTheme={toggle} />
        </PrivateRoute>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}