import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import Header from '../components/Header/Header'
import Background from '../components/Background/Background'
import './AuthPage.css'

const SignUpPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'parent',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (location.state?.role === 'doctor') {
      setFormData((f) => ({ ...f, role: 'doctor' }))
    }
  }, [location.state])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone || undefined,
          role: formData.role,
        }),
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
        setError(data.message || 'Sign up failed. Please try again.')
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
          <h1>{formData.role === 'doctor' ? 'Create Therapist Account' : 'Create Parent Account'}</h1>
          <p className="auth-subtitle">
            {formData.role === 'doctor' ? 'Join as a therapist to support families.' : 'Start supporting your little star today.'}
          </p>
          
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>I am</label>
              <div className="role-toggle">
                <button
                  type="button"
                  className={`role-btn ${formData.role === 'parent' ? 'active' : ''}`}
                  onClick={() => setFormData(f => ({ ...f, role: 'parent' }))}
                >
                  Parent
                </button>
                <button
                  type="button"
                  className={`role-btn ${formData.role === 'doctor' ? 'active' : ''}`}
                  onClick={() => setFormData(f => ({ ...f, role: 'doctor' }))}
                >
                  Doctor / Therapist
                </button>
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="name">Your name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Your name"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="your@email.com"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="phone">Phone <span className="optional">(optional)</span></label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="At least 6 characters"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Confirm your password"
              />
            </div>
            
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          
          <p className="auth-footer">
            Already have an account?{' '}
            <Link to="/sign-in" className="auth-link">
              Sign in here
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}

export default SignUpPage
