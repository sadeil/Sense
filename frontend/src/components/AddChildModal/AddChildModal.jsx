import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AddChildModal.css'

const AddChildModal = ({ isOpen, onClose, onAddChild }) => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    avatar: ''
  })
  const [error, setError] = useState('')

  const avatarOptions = ['👶', '👧', '🧸', '🌟', '💛', '⭐', '🎈', '🦄']

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  const handleAvatarSelect = (avatar) => {
    setFormData({
      ...formData,
      avatar
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (!formData.name.trim()) {
      setError('Please enter a child name')
      return
    }

    if (!formData.age || parseInt(formData.age) < 0 || parseInt(formData.age) > 18) {
      setError('Please enter a valid age (0-18)')
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/children', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          age: parseInt(formData.age),
          gender: formData.gender || undefined,
          avatar: formData.avatar || undefined
        })
      })

      if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/sign-in')
        return
      }

      const data = await response.json()

      if (response.ok) {
        // Backend returns child object directly
        const newChild = data.child || data
        if (onAddChild) {
          onAddChild(newChild)
        }
        setFormData({ name: '', age: '', gender: '', avatar: '' })
        setError('')
        if (onClose) {
          onClose()
        }
      } else {
        setError(data.message || 'Failed to add child. Please try again.')
      }
    } catch (err) {
      setError('An error occurred. Please try again later.')
    }
  }

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      e.preventDefault()
      e.stopPropagation()
      onClose()
    }
  }

  if (!isOpen) {
    return null
  }

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="add-child-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Child</h2>
          <button 
            className="modal-close" 
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              if (onClose) {
                onClose()
              }
            }}
          >
            ×
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="add-child-form">
          <div className="form-group">
            <label htmlFor="name">Child Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter child's name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="age">Age *</label>
            <input
              type="number"
              id="age"
              name="age"
              value={formData.age}
              onChange={handleChange}
              required
              min="0"
              max="18"
              placeholder="Enter age"
            />
          </div>

          <div className="form-group">
            <label htmlFor="gender">Gender</label>
            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="">Select gender (optional)</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Choose Avatar</label>
            <div className="avatar-options">
              {avatarOptions.map((avatar) => (
                <div
                  key={avatar}
                  className={`avatar-option ${formData.avatar === avatar ? 'selected' : ''}`}
                  onClick={() => handleAvatarSelect(avatar)}
                >
                  <span className="avatar-emoji">{avatar}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Add Child
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddChildModal
