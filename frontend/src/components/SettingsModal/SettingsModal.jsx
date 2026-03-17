import './SettingsModal.css'
import { useNavigate } from 'react-router-dom'

const SettingsModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate()

  const handleSignOut = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    onClose()
    navigate('/')
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Settings</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="settings-content">
          <div className="settings-section">
            <h3>Account Settings</h3>
            <div className="settings-item">
              <span>Email Notifications</span>
              <label className="toggle">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
            <div className="settings-item">
              <span>Weekly Reports</span>
              <label className="toggle">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
          </div>

          <div className="settings-section">
            <h3>Privacy</h3>
            <div className="settings-item">
              <span>Data Sharing</span>
              <label className="toggle">
                <input type="checkbox" />
                <span className="slider"></span>
              </label>
            </div>
          </div>

          <div className="settings-section">
            <h3>Account</h3>
            <button className="settings-action-btn">Change Password</button>
            <button className="settings-action-btn">Edit Profile</button>
            <button className="settings-action-btn danger" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsModal
