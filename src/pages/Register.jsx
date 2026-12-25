import { Link, useLocation } from 'react-router-dom'
import AccountForm from '../components/AccountForm'

// Somebody who opens an invitation signs in first and then comes back to it
export default function Register() {
  const { pathname, state } = useLocation()
  const next = state?.next ?? (pathname.startsWith('/join/') ? pathname : '/')

  return (
    <AccountForm key="register" title="Create an account" button="Create account" isNew next={next}>
      <Link to="/login" state={{ next }} className="py-2 text-blue-300 hover:underline">I already have an account</Link>
    </AccountForm>
  )
}
