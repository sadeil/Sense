import Header from '../components/Header/Header'
import Background from '../components/Background/Background'
import './Page.css'

const HelpPage = () => {
  return (
    <div className="page">
      <Background />
      <Header />
      <main className="page-content">
        <div className="page-container">
          <h1>Help & Support</h1>
          
          <section className="page-section">
            <h2>Frequently Asked Questions</h2>
            
            <div className="faq-item">
              <h3>How do I get started?</h3>
              <p>Simply click "Get Started" on the homepage to create your free account. Follow the setup wizard to configure your family profile.</p>
            </div>
            
            <div className="faq-item">
              <h3>Is my data secure?</h3>
              <p>Yes! We take privacy seriously. All data is encrypted and stored securely. We never share your information with third parties.</p>
            </div>
            
            <div className="faq-item">
              <h3>Can I use Sense for multiple children?</h3>
              <p>Absolutely! You can create profiles for multiple children and track their feelings separately.</p>
            </div>
            
            <div className="faq-item">
              <h3>How do I contact support?</h3>
              <p>You can reach our support team at support@sense.app or use the contact form below.</p>
            </div>
          </section>
          
          <section className="page-section">
            <h2>Contact Us</h2>
            <p>Have a question or need help? We're here for you!</p>
            <p>Email: support@sense.app</p>
          </section>
        </div>
      </main>
    </div>
  )
}

export default HelpPage
