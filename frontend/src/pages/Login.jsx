import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
      navigate(user.role === 'dashboard_user' ? '/tv' : '/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-board-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl text-board-accent tracking-widest mb-2">
            SHOWROOM FLIGHT BOARD
          </h1>
          <p className="text-board-text/60 font-board text-sm">
            Vehicle Departure & Arrival Management System
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-board-panel border border-board-border rounded-lg p-8 space-y-4"
        >
          {error && (
            <div className="bg-red-900/30 border border-red-500/50 text-red-300 px-4 py-2 rounded text-sm">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs uppercase tracking-wider text-board-text/60 mb-1">
              Username
            </label>
            <input
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-board-text/60 mb-1">
              Password
            </label>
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

        <div className="mt-6 text-center text-xs text-board-text/40 font-board space-y-1">
          <p>Demo accounts:</p>
          <p>dashboard / dashboard123 (TV view)</p>
          <p>controller / controller123 (full access)</p>
          <p>uploader / uploader123 (upload only)</p>
        </div>
      </div>
    </div>
  )
}
