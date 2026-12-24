import { Link } from 'react-router-dom'
import AccountForm from '../components/AccountForm'

export default function Register() {
  return (
    <AccountForm key="register" title="Create an account" button="Create account" isNew>
      <Link to="/login" className="py-2 text-blue-300 hover:underline">I already have an account</Link>
    </AccountForm>
  )
}
