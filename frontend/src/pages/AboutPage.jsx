import Header from '../components/Header/Header'
import Background from '../components/Background/Background'
import './Page.css'

const AboutPage = () => {
  return (
    <div className="page">
      <Background />
      <Header />
      <main className="page-content">
        <div className="page-container">
          <h1>About Sense</h1>
          <p className="page-intro">
            Sense is a gentle, friendly space designed to help families understand and support children's emotional well-being.
          </p>
          
          <section className="page-section">
            <h2>Our Mission</h2>
            <p>
              We believe that every child's feelings matter. Our mission is to create a safe, 
              supportive environment where families can better understand their children's emotions 
              and build stronger, happier connections.
            </p>
          </section>
          
          <section className="page-section">
            <h2>What We Do</h2>
            <p>
              Through smart insights and a playful, child-friendly design, Sense helps families 
              track, understand, and respond to children's feelings. We support happier days—one 
              moment at a time.
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}

export default AboutPage
