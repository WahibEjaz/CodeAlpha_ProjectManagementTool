import { ArrowCounterClockwise, SignOut } from '@phosphor-icons/react'
import { Link, useNavigate } from 'react-router-dom'
import { demoStore } from '../store/demo'
import { useSession } from '../store/session'

export function Logo() {
  return (
    <span className="flex items-center gap-3 text-xl font-bold">
      <img src="/favicon.svg" alt="" width="32" height="32" />
      TaskFlow
    </span>
  )
}

export default function Header() {
  const { user, isDemo, leave } = useSession()
  const navigate = useNavigate()

  return (
    <header className="border-b border-gray-700 bg-gray-800">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
        <Link to="/" className="rounded-lg"><Logo /></Link>
        <div className="flex items-center gap-2">
          <span className="mr-2 hidden text-sm text-gray-300 sm:inline">{isDemo ? 'Demo, saved in this browser' : user.name}</span>
          {isDemo && <button type="button" className="btn btn-quiet" onClick={() => { demoStore.reset(); navigate('/') }}><ArrowCounterClockwise size={18} /> Reset</button>}
          <button type="button" className="btn btn-quiet" onClick={() => { navigate('/login'); leave() }}><SignOut size={18} /> {isDemo ? 'Leave' : 'Sign out'}</button>
        </div>
      </div>
    </header>
  )
}
