import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Header from '../components/Header/Header'
import Background from '../components/Background/Background'
import Robot from '../components/Robot/Robot'
import Balloon from '../components/Balloon/Balloon'
import './LandingPage.css'
import './LandingPageShapes.css'

const LandingPage = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100
      })
    }
    
    let ticking = false
    const updateScroll = () => {
      const currentScroll = window.scrollY || window.pageYOffset || document.documentElement.scrollTop
      setScrollY(currentScroll)
      ticking = false
    }
    
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll)
        ticking = true
      }
    }
    
    // Initial scroll position
    const initialScroll = window.scrollY || window.pageYOffset || document.documentElement.scrollTop
    setScrollY(initialScroll)
    
    // Listen to scroll on window
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('scroll', handleScroll, { passive: true })
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <div className="landing-page">
      <Background />
      
      {/* Multiple cursor glows for depth */}
      <div 
        className="cursor-glow cursor-glow-1"
        style={{
          left: `${mousePosition.x}%`,
          top: `${mousePosition.y}%`
        }}
      />
      <div 
        className="cursor-glow cursor-glow-2"
        style={{
          left: `${mousePosition.x}%`,
          top: `${mousePosition.y}%`
        }}
      />
      
      {/* Animated particles */}
      <div className="particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <div 
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${10 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>
      
      <Header />
      
      <main className="hero-section">
        <div className="hero-content">
          {/* Animated badge */}
          <div className="hero-badge">
            <span className="badge-icon">✨</span>
            <span className="badge-text">Trusted by thousands of families worldwide</span>
            <span className="badge-sparkle">⭐</span>
          </div>
          
          {/* Main headline with dramatic effect */}
          <div className="headline-wrapper">
            <h1 className="hero-headline">
              <span className="headline-line-1">
                <span className="word word-1">Supporting</span>
                <span className="word word-2">Your</span>
              </span>
              <span className="headline-line-2">
                <span className="word word-3">Little</span>
                <span className="word word-4">Star</span>
                <span className="star-icon-wrapper">
                  <span className="star-icon">💛</span>
                  <span className="star-trail"></span>
                </span>
              </span>
            </h1>
            <div className="headline-glow"></div>
          </div>
          
          {/* Enhanced description */}
          <p className="hero-description">
            <span className="description-highlight">A gentle, intelligent platform</span> that helps families 
            understand and support their children's emotional well-being. With smart insights and a playful, 
            child-friendly design, we create <span className="description-highlight">happier moments</span>—one feeling at a time.
          </p>
          
          {/* Enhanced features */}
          <div className="hero-features">
            <div className="feature-item feature-item-1">
              <div className="feature-icon-wrapper">
                <span className="feature-icon">🧠</span>
                <div className="feature-glow"></div>
              </div>
              <div className="feature-content">
                <span className="feature-title">AI-Powered</span>
                <span className="feature-subtitle">Smart Insights</span>
              </div>
            </div>
            <div className="feature-item feature-item-2">
              <div className="feature-icon-wrapper">
                <span className="feature-icon">🔒</span>
                <div className="feature-glow"></div>
              </div>
              <div className="feature-content">
                <span className="feature-title">100% Secure</span>
                <span className="feature-subtitle">Private & Safe</span>
              </div>
            </div>
            <div className="feature-item feature-item-3">
              <div className="feature-icon-wrapper">
                <span className="feature-icon">💝</span>
                <div className="feature-glow"></div>
              </div>
              <div className="feature-content">
                <span className="feature-title">Made with Love</span>
                <span className="feature-subtitle">For Families</span>
              </div>
            </div>
          </div>
          
          {/* Enhanced CTA buttons */}
          <div className="cta-buttons">
            <Link to="/sign-up" className="btn btn-primary btn-primary-enhanced">
              <span className="btn-bg"></span>
              <span className="btn-content">
                <span className="btn-text">Create Parent Account</span>
                <span className="btn-arrow">→</span>
              </span>
              <span className="btn-shine"></span>
            </Link>
            <Link to="/sign-up" className="btn btn-secondary btn-secondary-enhanced" state={{ role: 'doctor' }}>
              <span className="btn-bg"></span>
              <span className="btn-content">
                <span className="btn-text">I'm a Therapist</span>
              </span>
            </Link>
            <Link to="/sign-in" className="btn btn-ghost-enhanced">
              <span className="btn-text">Sign In</span>
            </Link>
          </div>
          
          {/* Enhanced tagline */}
          <div className="hero-tagline-wrapper">
            <p className="hero-tagline">
              <span className="tagline-text">Built for parents.</span>
              <span className="tagline-text">Designed for children.</span>
              <span className="heart-wrapper">
                <span className="heart">💛</span>
                <span className="heart-glow"></span>
              </span>
            </p>
          </div>
        </div>
        
        {/* Enhanced visuals */}
        <div className="hero-visuals">
          <div className="visuals-container">
            <Robot />
            {/* Pass scrollY to Balloon so it follows scroll */}
            <Balloon scrollY={scrollY} />
            <div className="floating-shapes">
              <div className="shape shape-1"></div>
              <div className="shape shape-2"></div>
              <div className="shape shape-3"></div>
              <div className="shape shape-4"></div>
              <div className="shape shape-5"></div>
            </div>
            <div className="orb orb-1"></div>
            <div className="orb orb-2"></div>
            <div className="orb orb-3"></div>
          </div>
        </div>
      </main>
      
      {/* Enhanced scroll indicator */}
      <div className="scroll-indicator">
        <div className="scroll-arrow">
          <div className="scroll-dot"></div>
        </div>
        <span className="scroll-text">Scroll to explore</span>
      </div>
      
      {/* Decorative elements */}
      <div className="decorative-lines">
        <div className="line line-1"></div>
        <div className="line line-2"></div>
        <div className="line line-3"></div>
      </div>
    </div>
  )
}

export default LandingPage
