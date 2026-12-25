import { useEffect, useState } from 'react'
import { UsersThree } from '@phosphor-icons/react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Header from '../components/Header'
import { useBoards, useSession } from '../store/session'

export default function Join() {
  const { owner, id, code } = useParams()
  const { user, isDemo, leave } = useSession()
  const { projects, loading, join } = useBoards()
  const [state, setState] = useState('') // busy or failed

  useEffect(() => { document.title = 'Join a board | TaskFlow' }, [])

  if (!loading && (owner === user.id || projects.some(p => p.id === id))) return <Navigate to={`/project/${id}`} replace />

  const accept = async () => {
    setState('busy')
    // Once the board has arrived, the line above opens it
    try { await join(owner, id, code) } catch { setState('failed') }
  }

  return (
    <>
      <Header />
      <main className="mx-auto grid max-w-md justify-items-center gap-4 px-4 py-16 text-center">
        <UsersThree size={48} weight="duotone" className="text-blue-300" />
        <h1 className="text-2xl font-bold tracking-tight">You are invited to a board</h1>
        {isDemo ? (
          <>
            <p className="text-gray-300">Leave the demo and sign in with your own account to join it.</p>
            <button type="button" className="btn btn-main" onClick={leave}>Leave the demo</button>
          </>
        ) : state === 'failed' ? (
          <>
            <p role="alert" className="text-gray-300">This link does not work any more. Ask the owner of the board for a new one.</p>
            <Link to="/" className="btn btn-main">Go to my projects</Link>
          </>
        ) : (
          <>
            <p className="text-gray-300">The others on the board see your name, {user.name}. You can leave it at any time.</p>
            <button type="button" className="btn btn-main" disabled={state === 'busy'} onClick={accept}>Join the board</button>
          </>
        )}
      </main>
    </>
  )
}
