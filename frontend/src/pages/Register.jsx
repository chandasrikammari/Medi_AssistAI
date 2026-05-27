import { HeartPulse } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    role: 'patient',
    phone: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await register(form)
      const path = user.role === 'doctor' ? '/doctor' : '/patient'
      navigate(path)
    } catch (err) {
      const msg = err.response?.data
      setError(typeof msg === 'object' ? JSON.stringify(msg) : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-slate-50">
      <div className="w-full max-w-lg card">
        <div className="flex items-center gap-2 mb-6 text-primary-600">
          <HeartPulse className="w-8 h-8" />
          <span className="text-xl font-bold">Create Account</span>
        </div>
        {error && <div className="mb-4 p-3 bg-rose-50 text-rose-700 rounded-lg text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">First Name</label>
              <input name="first_name" className="input-field" value={form.first_name} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input name="last_name" className="input-field" value={form.last_name} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label className="label">Username</label>
            <input name="username" className="input-field" value={form.username} onChange={handleChange} required />
          </div>
          <div>
            <label className="label">Email</label>
            <input name="email" type="email" className="input-field" value={form.email} onChange={handleChange} required />
          </div>
          <div>
            <label className="label">Password</label>
            <input name="password" type="password" className="input-field" value={form.password} onChange={handleChange} required minLength={8} />
          </div>
          <div>
            <label className="label">Role</label>
            <select name="role" className="input-field" value={form.role} onChange={handleChange}>
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
            </select>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Creating...' : 'Register'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">
          Already have an account? <Link to="/login" className="text-primary-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
