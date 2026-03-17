import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header/Header'
import Background from '../components/Background/Background'
import ChildSelector from '../components/ChildSelector/ChildSelector'
import ChildProfileView from '../components/ChildProfileView/ChildProfileView'
import AddChildModal from '../components/AddChildModal/AddChildModal'
import SettingsModal from '../components/SettingsModal/SettingsModal'
import './Dashboard.css'

const DashboardPage = () => {
  const [user, setUser] = useState(null)
  const [children, setChildren] = useState([])
  const [selectedChild, setSelectedChild] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [doctors, setDoctors] = useState([])
  const [assignDoctorModal, setAssignDoctorModal] = useState(null)
  const [assigning, setAssigning] = useState(false)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userStr = localStorage.getItem('user')
    const user = userStr ? JSON.parse(userStr) : null
    if (!token) {
      navigate('/sign-in')
      return
    }
    if (user && user.role === 'doctor') {
      navigate('/doctor/dashboard')
      return
    }

    fetchUserData()
    fetchChildren()
    fetchDoctors()
  }, [navigate])

  const fetchDoctors = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/doctor/list', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setDoctors(Array.isArray(data) ? data : [])
      } else {
        setDoctors([])
      }
    } catch (error) {
      console.error('Error fetching doctors:', error)
      setDoctors([])
    }
  }

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/user/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/sign-in')
        return
      }
      if (response.ok) {
        const userData = await response.json()
        setUser(userData)
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Error fetching user:', error)
      setUser(null)
    }
  }

  const fetchChildren = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/children', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/sign-in')
        return
      }
      if (response.ok) {
        const childrenData = await response.json()
        const childrenArray = Array.isArray(childrenData) ? childrenData : (childrenData?.children || [])
        setChildren(childrenArray)
        setSelectedChild((prev) => {
          if (childrenArray.length === 0) return null
          const found = childrenArray.find((c) => String(c.id) === String(prev?.id))
          return found !== undefined ? found : childrenArray[0]
        })
      } else {
        setChildren([])
        setSelectedChild(null)
      }
    } catch (error) {
      console.error('Error fetching children:', error)
      setChildren([])
      setSelectedChild(null)
    } finally {
      setLoading(false)
    }
  }

  const handleAddChild = async (newChild) => {
    console.log('✅ Child added to dashboard:', newChild)
    // Refresh children list from server to ensure consistency
    await fetchChildren()
    // Select the newly added child
    setSelectedChild(newChild)
  }

  // Helper function to compare IDs (handles string/number conversion)
  const idsMatch = (id1, id2) => {
    return id1 === id2 || id1 === parseInt(id2) || parseInt(id1) === id2 || String(id1) === String(id2)
  }

  const handleDeleteChild = async (childId) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/children/${childId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        // Remove child from state - handle both string and number IDs
        const updatedChildren = children.filter(child => !idsMatch(child.id, childId))
        setChildren(updatedChildren)
        if (selectedChild && idsMatch(selectedChild.id, childId)) {
          setSelectedChild(updatedChildren.length > 0 ? updatedChildren[0] : null)
        }
      } else {
        // Fallback: remove from local state
        const updatedChildren = children.filter(child => !idsMatch(child.id, childId))
        setChildren(updatedChildren)
        if (selectedChild && idsMatch(selectedChild.id, childId)) {
          setSelectedChild(updatedChildren.length > 0 ? updatedChildren[0] : null)
        }
      }
    } catch (error) {
      console.error('Error deleting child:', error)
      // Fallback: remove from local state
      const updatedChildren = children.filter(child => !idsMatch(child.id, childId))
      setChildren(updatedChildren)
      if (selectedChild && idsMatch(selectedChild.id, childId)) {
        setSelectedChild(updatedChildren.length > 0 ? updatedChildren[0] : null)
      }
    }
  }

  const handleOpenChildMode = () => {
    if (selectedChild) {
      navigate(`/child-mode/${selectedChild.id}`)
    }
  }

  const handleConnectDoctorToChild = async (doctorId, childId) => {
    setAssigning(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId: Number(doctorId), childId })
      })
      if (response.ok) {
        setAssignDoctorModal(null)
      } else {
        const data = await response.json().catch(() => ({}))
        alert(data.message || 'Could not connect. Please try again.')
      }
    } catch (error) {
      console.error(error)
      alert('Something went wrong. Please try again.')
    } finally {
      setAssigning(false)
    }
  }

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

  if (!user) {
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
              <h1>Welcome back, {user.name || 'Parent'} 💛</h1>
              <p className="dashboard-subtitle">Manage your children's emotional well-being</p>
            </div>
            <div className="header-actions">
              <button
                type="button"
                className="btn btn-primary conversations-header-btn"
                onClick={() => navigate('/conversations')}
              >
                💬 Conversations
              </button>
              <button 
                className="settings-btn"
                onClick={() => setShowSettingsModal(true)}
                title="Settings"
              >
                ⚙️
              </button>
            </div>
          </div>

          {/* Available doctors - connect your kids */}
          <section className="available-doctors-section">
            <h2>Available doctors</h2>
            <p className="available-doctors-subtitle">Connect your children with a doctor or therapist. Then start a conversation from Conversations.</p>
            {doctors.length === 0 ? (
              <p className="available-doctors-empty">No doctors registered yet.</p>
            ) : (
              <div className="available-doctors-grid">
                {doctors.map((doc) => (
                  <div key={doc.id} className="available-doctor-card">
                    <div className="available-doctor-info">
                      <span className="available-doctor-name">👩‍⚕️ {doc.name}</span>
                      <span className="available-doctor-email">{doc.email}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setAssignDoctorModal({ doctor: doc })}
                    >
                      Connect to my child
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Always show ChildSelector - it includes the "Add Child" button */}
          <ChildSelector
            children={children}
            selectedChild={selectedChild}
            onSelectChild={setSelectedChild}
            onAddChild={() => setShowAddModal(true)}
          />

          {/* Show child profile if a child is selected */}
          {selectedChild ? (
            <ChildProfileView
              child={selectedChild}
              onOpenChildMode={handleOpenChildMode}
              onDeleteChild={handleDeleteChild}
            />
          ) : children.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👶</div>
              <h2>No children yet</h2>
              <p>Click the "Add Child" card above to add your first child and start tracking their emotional well-being.</p>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">👶</div>
              <h2>Select a child</h2>
              <p>Select a child from above to view their emotional analytics.</p>
            </div>
          )}
        </div>
      </main>

      <AddChildModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAddChild={handleAddChild}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />

      {/* Assign doctor to child modal */}
      {assignDoctorModal && (
        <div className="modal-overlay" onClick={() => !assigning && setAssignDoctorModal(null)}>
          <div className="modal-content assign-doctor-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Connect with {assignDoctorModal.doctor.name}</h2>
              <button type="button" className="modal-close" onClick={() => !assigning && setAssignDoctorModal(null)}>×</button>
            </div>
            <p className="assign-doctor-hint">Choose which child to connect to this doctor:</p>
            {children.length === 0 ? (
              <p className="assign-doctor-no-children">Add a child first from the dashboard.</p>
            ) : (
              <div className="assign-doctor-children">
                {children.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    className="btn btn-primary assign-doctor-child-btn"
                    onClick={() => handleConnectDoctorToChild(assignDoctorModal.doctor.id, child.id)}
                    disabled={assigning}
                  >
                    {assigning ? 'Connecting...' : `Connect to ${child.name}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardPage
