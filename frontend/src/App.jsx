import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import AboutPage from './pages/AboutPage'
import HowItWorksPage from './pages/HowItWorksPage'
import ForParentsPage from './pages/ForParentsPage'
import HelpPage from './pages/HelpPage'
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'
import ParentDashboard from './pages/DashboardPage'
import DoctorDashboardPage from './pages/DoctorDashboardPage'
import ChildModePage from './pages/ChildModePage'
import KidsActivitiesPage from './pages/KidsActivitiesPage'
import ConversationsPage from './pages/ConversationsPage'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/for-parents" element={<ForParentsPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
        <Route path="/dashboard" element={<ParentDashboard />} />
        <Route path="/doctor/dashboard" element={<DoctorDashboardPage />} />
        <Route path="/conversations" element={<ConversationsPage />} />
        <Route path="/child-mode/:childId" element={<ChildModePage />} />
        <Route path="/child-mode/:childId/activities" element={<KidsActivitiesPage />} />
      </Routes>
    </Router>
  )
}

export default App
