import Header from '../components/Header/Header'
import Background from '../components/Background/Background'
import './Page.css'

const ForParentsPage = () => {
  return (
    <div className="page">
      <Background />
      <Header />
      <main className="page-content">
        <div className="page-container">
          <h1>For Parents</h1>
          
          <section className="page-section">
            <h2>Why Sense?</h2>
            <p>
              Understanding your child's emotions can be challenging. Sense makes it easier by 
              providing a gentle, child-friendly way to track feelings and gain insights into 
              your child's emotional patterns.
            </p>
          </section>
          
          <section className="page-section">
            <h2>Features for Families</h2>
            <ul className="feature-list">
              <li>Simple, playful interface that children love</li>
              <li>Smart insights and emotional pattern recognition</li>
              <li>Privacy-focused design to keep your family's data safe</li>
              <li>Resources and tips for supporting emotional well-being</li>
              <li>Easy-to-understand reports and summaries</li>
            </ul>
          </section>
          
          <section className="page-section">
            <h2>Get Started Today</h2>
            <p>
              Join thousands of families who are using Sense to better understand and support 
              their children's emotional well-being.
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}

export default ForParentsPage
