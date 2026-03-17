import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../components/Header/Header'
import Background from '../components/Background/Background'
import './AuthPage.css'

const SignInPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      let data = {}
      try {
        data = await response.json()
      } catch (_) {
        setError('Invalid response from server. Please try again.')
        return
      }

      if (response.ok) {
        localStorage.setItem('token', data.token)
        if (data.user) localStorage.setItem('user', JSON.stringify(data.user))
        navigate(data.user?.role === 'doctor' ? '/doctor/dashboard' : '/dashboard')
      } else {
        setError(data.message || 'Sign in failed. Please try again.')
      }
    } catch (err) {
      setError('An error occurred. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <Background />
      <Header />
      <main className="auth-content">
        <div className="auth-container">
          <h1>Sign In</h1>
          <p className="auth-subtitle">Welcome back! Please sign in to your account.</p>
          
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="your@email.com"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
            </div>
            
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          
          <p className="auth-footer">
            Don't have an account?{' '}
            <Link to="/sign-up" className="auth-link">
              Sign up here
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}

export default SignInPage
