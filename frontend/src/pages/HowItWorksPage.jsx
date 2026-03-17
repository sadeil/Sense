import Header from '../components/Header/Header'
import Background from '../components/Background/Background'
import './Page.css'

const HowItWorksPage = () => {
  return (
    <div className="page">
      <Background />
      <Header />
      <main className="page-content">
        <div className="page-container">
          <h1>How It Works</h1>
          
          <section className="page-section">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h2>Sign Up</h2>
                <p>Create your free account and set up your family profile.</p>
              </div>
            </div>
            
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h2>Track Feelings</h2>
                <p>Use our playful interface to help children express how they're feeling throughout the day.</p>
              </div>
            </div>
            
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h2>Get Insights</h2>
                <p>Receive smart insights and patterns to better understand your child's emotional well-being.</p>
              </div>
            </div>
            
            <div className="step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h2>Support Happier Days</h2>
                <p>Use our tools and resources to support your child's emotional growth and create happier moments together.</p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default HowItWorksPage
