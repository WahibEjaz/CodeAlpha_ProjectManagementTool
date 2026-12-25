import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DEMO } from '../config'
import { useSession } from '../store/session'
import { Logo } from './Header'

const MESSAGES = {
  'auth/invalid-credential': 'The email or password is wrong.',
  'auth/user-not-found': 'The email or password is wrong.',
  'auth/wrong-password': 'The email or password is wrong.',
  'auth/invalid-email': 'That is not a valid email address.',
  'auth/email-already-in-use': 'There is already an account with this email. Sign in instead.',
  'auth/weak-password': 'Use at least 8 characters for the password.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes, then try again.',
  'auth/network-request-failed': 'You seem to be offline. Check your connection and try again.',
}

const explain = error => MESSAGES[error.code] ?? 'That did not work. Try again in a moment.'

// The sign in page and the sign up page share this form. `next` is where to go afterwards.
export default function AccountForm({ title, button, isNew = false, next, children }) {
  const session = useSession()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const set = event => setForm(f => ({ ...f, [event.target.name]: event.target.value }))

  useEffect(() => { document.title = `${title} | TaskFlow` }, [title])

  const attempt = async action => {
    setError('')
    setNote('')
    setBusy(true)
    try { return await action() } catch (problem) { setError(explain(problem)) } finally { setBusy(false) }
  }

  const submit = event => {
    event.preventDefault()
    attempt(async () => {
      await (isNew ? session.signUp(form) : session.signIn(form))
      navigate(next, { replace: true })
    })
  }

  const reset = () => {
    if (!form.email) { setError('Enter your email first, then press this again.'); return }
    attempt(async () => {
      await session.sendReset(form.email)
      setNote('If that email has an account, a reset link is on its way.')
    })
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-4 py-10">
      <Logo />

      <section className="rounded-xl border border-gray-700 bg-gray-800 p-6">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 mb-5 text-gray-300">{next === '/' ? 'Plan your projects on boards, alone or with your team.' : 'You are invited to a board. After this you can join it.'}</p>
        {error && <p role="alert" className="mb-4 rounded-lg bg-red-950 p-3 text-red-200">{error}</p>}
        {note && <p role="status" className="mb-4 rounded-lg bg-green-950 p-3 text-green-200">{note}</p>}
        <form onSubmit={submit} className="space-y-4">
          {isNew && (
            <label className="block">
              <span className="label">Name</span>
              <input name="name" autoComplete="name" className="input" value={form.name} onChange={set} required />
            </label>
          )}
          <label className="block">
            <span className="label">Email</span>
            <input name="email" type="email" autoComplete="email" className="input" value={form.email} onChange={set} required />
          </label>
          <label className="block">
            <span className="label">Password{isNew && ', at least 8 characters'}</span>
            <input name="password" type="password" autoComplete={isNew ? 'new-password' : 'current-password'} minLength={isNew ? 8 : undefined} className="input" value={form.password} onChange={set} required />
          </label>
          <button type="submit" className="btn btn-main w-full" disabled={busy}>{busy ? 'One moment' : button}</button>
        </form>
        <div className="mt-4 flex flex-wrap justify-between gap-x-4 text-sm text-gray-300">
          {children}
          {!isNew && <button type="button" className="py-2 text-blue-300 hover:underline" disabled={busy} onClick={reset}>Forgot your password?</button>}
        </div>
      </section>

      {DEMO && !isNew && next === '/' && (
        <section aria-label="Demo account" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1 text-sm text-gray-300">
          <p><b className="text-white">Demo account</b><br />Sample boards, saved in your browser.</p>
          <button type="button" className="btn btn-quiet" onClick={() => { session.startDemo(); navigate('/', { replace: true }) }}>Open the demo</button>
        </section>
      )}
    </main>
  )
}
