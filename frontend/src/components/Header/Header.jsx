import { Link, useNavigate } from 'react-router-dom'
import './Header.css'

const Header = () => {
  const navigate = useNavigate()
  const isLoggedIn = typeof window !== 'undefined' && !!localStorage.getItem('token')

  const handleSignOut = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <span className="logo-icon">⭐</span>
          <span className="logo-text">Sense</span>
        </Link>
        
        <nav className="nav">
          <Link to="/about" className="nav-link">About</Link>
          <Link to="/how-it-works" className="nav-link">How it Works</Link>
          <Link to="/for-parents" className="nav-link">For Parents</Link>
          <Link to="/help" className="nav-link">Help</Link>
        </nav>
        
        {isLoggedIn ? (
          <div className="header-auth">
            <Link to="/dashboard" className="header-dashboard-link">Dashboard</Link>
            <button type="button" className="header-sign-in-btn" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        ) : (
          <Link to="/sign-in" className="header-sign-in-btn">
            Sign In
          </Link>
        )}
      </div>
    </header>
  )
}

export default Header
