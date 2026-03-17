import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../ChildProfileView/ChildProfileView.css'

/**
 * Modal that shows only Teta (chatbot) conversations for one child.
 * Keeps Teta conversations clearly split from parent–doctor conversations.
 */
const DoctorTetaModal = ({ isOpen, onClose, child }) => {
  const navigate = useNavigate()
  const [tetaSummary, setTetaSummary] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isOpen || !child?.id) return
    setLoading(true)
    const token = localStorage.getItem('token')
    fetch(`/api/doctor/children/${child.id}/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (r.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          onClose()
          navigate('/sign-in')
          return null
        }
        return r.ok ? r.json() : null
      })
      .then((data) => {
        setTetaSummary(Array.isArray(data?.tetaSummary) ? data.tetaSummary : [])
      })
      .catch(() => setTetaSummary([]))
      .finally(() => setLoading(false))
  }, [isOpen, child?.id, onClose, navigate])

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content doctor-teta-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>💬 Teta conversations – {child?.name || 'Child'}</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <p className="doctor-teta-modal-hint">
          Chats between this child and Teta in Child Mode. This is separate from your conversations with the parent.
        </p>
        {loading ? (
          <div className="loading">Loading…</div>
        ) : (
          <div className="teta-summary-card teta-summary-card-standalone">
            {tetaSummary.length === 0 ? (
              <p className="teta-summary-empty">
                No Teta conversations yet for this child. They will appear here when the child uses the chat in Child Mode.
              </p>
            ) : (
              <div className="teta-summary-list">
                {tetaSummary.slice(-30).reverse().map((entry, index) => (
                  <div key={index} className="teta-summary-entry">
                    <div className="teta-summary-bubble teta-user">
                      <span className="teta-summary-label">Child</span>
                      <p>{entry.message}</p>
                    </div>
                    <div className="teta-summary-bubble teta-teta">
                      <span className="teta-summary-label">Teta</span>
                      <p>{entry.reply || '—'}</p>
                    </div>
                    {entry.createdAt && (
                      <div className="teta-summary-date">
                        {new Date(entry.createdAt).toLocaleString()}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="doctor-teta-modal-actions">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default DoctorTetaModal
