import { HeartPulse } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(username, password)
      const path = user.role === 'admin' ? '/admin' : user.role === 'doctor' ? '/doctor' : '/patient'
      navigate(path)
    } catch {
      setError('Invalid credentials. Try demo: patient1 / patient123')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 to-primary-900 p-12 flex-col justify-between text-white">
        <div className="flex items-center gap-3">
          <HeartPulse className="w-10 h-10" />
          <span className="text-2xl font-bold">MediAssistAI</span>
        </div>
        <div>
          <h2 className="text-4xl font-bold leading-tight mb-4">
            Intelligent Healthcare at Your Fingertips
          </h2>
          <p className="text-primary-100 text-lg">
            AI-powered symptom analysis, medical report summarization, OCR extraction,
            appointment prioritization, and comprehensive health tracking.
          </p>
        </div>
        <p className="text-primary-200 text-sm">© 2024 MediAssistAI. For educational purposes.</p>
      </div>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8 text-primary-600">
            <HeartPulse className="w-8 h-8" />
            <span className="text-xl font-bold">MediAssistAI</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Welcome back</h1>
          <p className="text-slate-500 mb-8">Sign in to your account</p>
          {error && (
            <div className="mb-4 p-3 bg-rose-50 text-rose-700 rounded-lg text-sm">{error}</div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Username</label>
              <input
                className="input-field"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="patient1"
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className="mt-6 text-center text-slate-500 text-sm">
            No account?{' '}
            <Link to="/register" className="text-primary-600 font-medium hover:underline">
              Register
            </Link>
          </p>
          <div className="mt-8 p-4 bg-slate-50 rounded-lg text-xs text-slate-500 space-y-1">
            <p className="font-medium text-slate-600">Demo accounts:</p>
            <p>Patient: patient1 / patient123</p>
            <p>Doctor: doctor1 / doctor123</p>
            <p>Admin: admin / admin123</p>
          </div>
        </div>
      </div>
    </div>
  )
}
