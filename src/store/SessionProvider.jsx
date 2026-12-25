import { useEffect, useState } from 'react'
import { DEMO } from '../config'
import { demoStore, DEMO_USER } from './demo'
import { SessionContext } from './session'

const KEY = 'taskflow-mode' // 'demo', 'account' or nothing

function savedMode() {
  try {
    const mode = localStorage.getItem(KEY)
    return mode === 'demo' && !DEMO ? null : mode
  } catch { return null }
}

// Firebase is big, so it only loads for people who need it
const firebase = () => import('./firebase')

export default function SessionProvider({ children }) {
  const [mode, setMode] = useState(savedMode)
  const [account, setAccount] = useState(undefined) // undefined until Firebase has answered

  const remember = next => {
    try { if (next) localStorage.setItem(KEY, next); else localStorage.removeItem(KEY) } catch { /* storage is off */ }
    setMode(next)
  }

  useEffect(() => {
    if (mode === 'demo') return
    let stop
    let left = false
    firebase()
      .then(({ watchAccount }) => { if (!left) stop = watchAccount(setAccount) })
      .catch(() => setAccount(null)) // offline
    return () => { left = true; stop?.() }
  }, [mode])

  const isDemo = mode === 'demo'

  const session = {
    isDemo,
    user: isDemo ? DEMO_USER : account?.user,
    store: isDemo ? demoStore : account?.store,
    waiting: mode === 'account' && account === undefined,
    startDemo: () => remember('demo'),
    signIn: async details => { await (await firebase()).signIn(details); remember('account') },
    signUp: async details => { await (await firebase()).signUp(details); remember('account') },
    sendReset: async email => (await firebase()).sendReset(email),
    leave: async () => {
      if (!isDemo) await (await firebase()).leave()
      remember(null)
    },
  }

  return <SessionContext value={session}>{children}</SessionContext>
}
