import { Link } from 'react-router-dom'
import AccountForm from '../components/AccountForm'

export default function Login() {
  return (
    <AccountForm key="login" title="Sign in" button="Sign in">
      <Link to="/register" className="py-2 text-blue-300 hover:underline">Create an account</Link>
    </AccountForm>
  )
}
