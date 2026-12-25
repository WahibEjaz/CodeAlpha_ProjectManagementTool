import { Link, useLocation } from 'react-router-dom'
import AccountForm from '../components/AccountForm'

// Somebody who opens an invitation signs in first and then comes back to it
export default function Login() {
  const { pathname, state } = useLocation()
  const next = state?.next ?? (pathname.startsWith('/join/') ? pathname : '/')

  return (
    <AccountForm key="login" title="Sign in" button="Sign in" next={next}>
      <Link to="/register" state={{ next }} className="py-2 text-blue-300 hover:underline">Create an account</Link>
    </AccountForm>
  )
}
