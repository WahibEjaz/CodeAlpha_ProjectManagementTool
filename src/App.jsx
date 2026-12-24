import { Link, Navigate, Route, Routes } from 'react-router-dom'
import BoardsProvider from './store/BoardsProvider'
import SessionProvider from './store/SessionProvider'
import { useSession } from './store/session'
import ProjectBoard from './components/ProjectBoard'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'

function Pages() {
  const { user, store, waiting } = useSession()

  if (waiting) return <p role="status" className="grid min-h-dvh place-items-center text-gray-300">Signing you in</p>

  if (!user) {
    return (
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Login />} />
      </Routes>
    )
  }

  return (
    <BoardsProvider key={user.id} store={store}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/project/:id" element={<ProjectBoard />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/register" element={<Navigate to="/" replace />} />
        <Route path="*" element={
          <main className="grid min-h-dvh place-content-center gap-4 text-center">
            <h1 className="text-2xl font-bold">This page does not exist</h1>
            <Link to="/" className="btn btn-main">Go to my projects</Link>
          </main>
        } />
      </Routes>
    </BoardsProvider>
  )
}

export default function App() {
  return (
    <SessionProvider>
      <Pages />
    </SessionProvider>
  )
}
