import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header/Header'
import Background from '../components/Background/Background'
import DoctorChildProfileModal from '../components/DoctorChildProfileModal/DoctorChildProfileModal'
import DoctorTetaModal from '../components/DoctorTetaModal/DoctorTetaModal'
import DoctorSessionsModal from '../components/DoctorSessionsModal/DoctorSessionsModal'
import './Dashboard.css'

const DoctorDashboardPage = () => {
  const [doctor, setDoctor] = useState(null)
  const [children, setChildren] = useState([])
  const [loading, setLoading] = useState(true)
  const [profileChild, setProfileChild] = useState(null)
  const [tetaChild, setTetaChild] = useState(null)
  const [drawingChild, setDrawingChild] = useState(null) // State for Magic Ball Modal
  const [drawingList, setDrawingList] = useState([]) // Drawings for selected child (from API)
  const [drawingListLoading, setDrawingListLoading] = useState(false)
  const [showSessionsModal, setShowSessionsModal] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userStr = localStorage.getItem('user')
    const user = userStr ? JSON.parse(userStr) : null
    if (!token) {
      navigate('/sign-in')
      return
    }
    if (user && user.role !== 'doctor') {
      navigate('/dashboard')
      return
    }
    fetchDoctor()
    fetchChildren()
  }, [navigate])

  const fetchDoctor = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/doctor/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/sign-in')
        return
      }
      if (response.ok) {
        const data = await response.json()
        setDoctor(data)
      } else {
        if (response.status === 403) {
          navigate('/dashboard')
          return
        }
        setDoctor(null)
      }
    } catch (error) {
      console.error('Error fetching doctor:', error)
      setDoctor(null)
    }
  }

  const fetchChildren = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/doctor/children', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/sign-in')
        return
      }
      if (response.ok) {
        const data = await response.json()
        setChildren(Array.isArray(data) ? data : [])
      } else {
        setChildren([])
      }
    } catch (error) {
      console.error('Error fetching children:', error)
      setChildren([])
    } finally {
      setLoading(false)
    }
  }

  const openConversation = (child) => {
    navigate('/conversations', { state: { childId: child.id, parentId: child.parentId, childName: child.name } })
  }

  const openProfile = (child) => {
    setProfileChild(child)
  }

  // Fetch drawings from API when doctor opens Drawing Analysis modal for a child
  useEffect(() => {
    if (!drawingChild?.id) {
      setDrawingList([])
      return
    }
    setDrawingListLoading(true)
    const token = localStorage.getItem('token')
    fetch(`/api/drawings/child/${drawingChild.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => setDrawingList(Array.isArray(list) ? list : []))
      .catch(() => setDrawingList([]))
      .finally(() => setDrawingListLoading(false))
  }, [drawingChild?.id])

  if (loading) {
    return (
      <div className="page">
        <Background />
        <Header />
        <main className="page-content">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading...</p>
          </div>
        </main>
      </div>
    )
  }

  if (!doctor) {
    return (
      <div className="page">
        <Background />
        <Header />
        <main className="page-content">
          <div className="loading-container">
            <p>Unable to load your account. Please sign in again.</p>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/sign-in')}>
              Sign In
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="page dashboard-page">
      <Background />
      <Header />
      <main className="dashboard-content">
        <div className="dashboard-container">
          <div className="dashboard-header">
            <div className="welcome-section">
              <h1>Welcome, {doctor.name} 👩‍⚕️</h1>
              <p className="dashboard-subtitle">Your assigned children and conversations with parents</p>
            </div>
            <div className="header-actions">
              <button
                type="button"
                className="btn btn-primary doctor-sessions-header-btn"
                onClick={() => setShowSessionsModal(true)}
                title="View and accept session requests"
              >
                📅 View sessions
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/conversations')}
                title="Conversations between you and parents"
              >
                💬 Conversations with parents
              </button>
            </div>
          </div>

          <div className="doctor-children-section">
            <h2>All children</h2>
            <p className="doctor-children-hint">Every child in the system. Message parent only for children assigned to you.</p>
            {children.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">👶</div>
                <p>No children in the system yet.</p>
              </div>
            ) : (
              <div className="doctor-children-grid">
                {children.map((child) => (
                  <div key={child.id} className="doctor-child-card">
                    <div className="doctor-child-info">
                      <span className="doctor-child-name">{child.name}</span>
                      {child.age != null && (
                        <span className="doctor-child-meta">Age: {child.age}</span>
                      )}
                      {child.parentName && (
                        <span className="doctor-child-parent">Parent: {child.parentName}</span>
                      )}
                      {child.assignedToMe && (
                        <span className="doctor-child-badge">Assigned to you</span>
                      )}
                    </div>
                    {child.assignedToMe ? (
                      <div className="doctor-child-card-actions">
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => openProfile(child)}
                        >
                          View profile & feelings
                        </button>
                        <button
                          type="button"
                          className="btn btn-teta"
                          onClick={() => setTetaChild(child)}
                          title="View this child's chats with Teta"
                        >
                          💬 Teta chats
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ background: '#f59e0b', color: 'white', borderColor: '#f59e0b' }}
                          onClick={() => setDrawingChild(child)}
                          title="View Magic Ball Drawings & Analysis"
                        >
                          🎨 Drawing Analysis
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => openConversation(child)}
                        >
                          Message parent
                        </button>
                      </div>
                    ) : (
                      <span className="doctor-child-not-assigned">Not assigned — parent can connect from dashboard</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* --- DRAWING ANALYSIS MODAL (DOCTOR ONLY) --- */}
      {drawingChild && (
        <div className="modal-overlay" onClick={() => setDrawingChild(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ background: '#f8fafc', width: '100%', maxWidth: '700px', maxHeight: '85vh', borderRadius: '24px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }} dir="rtl">
            
            <div style={{ padding: '1.5rem', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, color: '#b45309', fontSize: '1.5rem' }}>🎨 تحليلات الكرة السحرية لـ {drawingChild.name}</h2>
              <button onClick={() => setDrawingChild(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748b' }}>✖</button>
            </div>

            <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {drawingListLoading ? (
                <div style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>جاري التحميل...</div>
              ) : drawingList.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>لا توجد رسومات محفوظة لهذا الطفل حتى الآن.</div>
              ) : (
                drawingList.map((analysis) => (
                  <div key={analysis.id} style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', display: 'flex', gap: '1.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                    
                    {/* TEXT CONTENT */}
                    <div style={{ flex: 1 }}>
                      <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{analysis.date}</div>
                      <h3 style={{ margin: '0 0 0.5rem 0', color: '#d97706', fontSize: '1.2rem' }}>تحليل الأخصائي النفسي (AI):</h3>
                      <p style={{ margin: 0, color: '#334155', lineHeight: 1.7, fontSize: '1rem', whiteSpace: 'pre-wrap' }}>{analysis.text}</p>
                    </div>

                    {/* REAL DRAWING IMAGE */}
                    <div style={{ width: '150px', height: '150px', flexShrink: 0, border: '2px solid #e2e8f0', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: '#f1f5f9' }}>
                      <img 
                        src={`data:image/jpeg;base64,${analysis.image}`} 
                        alt="Child Drawing" 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                    </div>

                  </div>
                ))
              )}
            </div>
            
          </div>
        </div>
      )}

      <DoctorChildProfileModal
        isOpen={!!profileChild}
        onClose={() => setProfileChild(null)}
        child={profileChild}
        onMessageParent={openConversation}
      />

      <DoctorTetaModal
        isOpen={!!tetaChild}
        onClose={() => setTetaChild(null)}
        child={tetaChild}
      />

      <DoctorSessionsModal
        isOpen={showSessionsModal}
        onClose={() => setShowSessionsModal(false)}
      />
    </div>
  )
}

export default DoctorDashboardPage