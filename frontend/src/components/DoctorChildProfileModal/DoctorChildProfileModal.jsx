import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../ChildProfileView/ChildProfileView.css'

const emotionEmojis = {
  happy: '😊',
  sad: '😔',
  anxious: '😟',
  excited: '🎉',
  angry: '😠',
  calm: '😌'
}

const getEmotionColor = (emotion) => {
  const colors = {
    happy: '#FFD700',
    sad: '#6B9BD1',
    anxious: '#FF8C42',
    excited: '#FF69B4',
    angry: '#FF4444',
    calm: '#90EE90'
  }
  return colors[emotion] || '#6B9BD1'
}

const DoctorChildProfileModal = ({ isOpen, onClose, child, onMessageParent }) => {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isOpen || !child?.id) return
    setLoading(true)
    const token = localStorage.getItem('token')
    fetch(`/api/doctor/children/${child.id}/profile`, {
      headers: { Authorization: `Bearer ${token}` }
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
        setProfile(data)
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false))
  }, [isOpen, child?.id, onClose, navigate])

  if (!isOpen) return null

  const emotionData = profile?.emotionData
  const tetaSummary = profile?.tetaSummary || []
  const childInfo = profile?.child || child

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content doctor-child-profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{child?.name} – How they&apos;re feeling</h2>
          <button type="button" className="modal-close" onClick={onClose}>×</button>
        </div>
        {childInfo?.parentName && (
          <p className="doctor-profile-parent">Parent: {childInfo.parentName}</p>
        )}
        {loading ? (
          <div className="loading">Loading...</div>
        ) : !profile ? (
          <p className="doctor-profile-error">Could not load profile.</p>
        ) : (
          <div className="doctor-profile-content">
            {/* Emotional Summary */}
            {emotionData?.weekly && (
              <div className="summary-card">
                <h3>Emotional Summary</h3>
                <div className="emotion-breakdown">
                  {Object.entries(emotionData.weekly).map(([emotion, percentage]) => (
                    <div key={emotion} className="emotion-item">
                      <div className="emotion-header">
                        <span className="emotion-emoji">{emotionEmojis[emotion] || '😊'}</span>
                        <span className="emotion-label">{emotion.charAt(0).toUpperCase() + emotion.slice(1)}</span>
                        <span className="emotion-percentage">{percentage}%</span>
                      </div>
                      <div className="emotion-bar">
                        <div
                          className="emotion-bar-fill"
                          style={{ width: `${percentage}%`, backgroundColor: getEmotionColor(emotion) }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                {emotionData.dominantEmotion && (
                  <div className="dominant-emotion">
                    <strong>Dominant Emotion:</strong> {emotionEmojis[emotionData.dominantEmotion.toLowerCase()]} {emotionData.dominantEmotion}
                  </div>
                )}
              </div>
            )}

            {/* Stress */}
            {emotionData?.stressLevel !== undefined && (
              <div className="stress-card">
                <h3>Stress Indicator</h3>
                <div className="stress-bar-container">
                  <div className="stress-bar">
                    <div className="stress-bar-fill" style={{ width: `${emotionData.stressLevel}%` }} />
                  </div>
                  <div className="stress-level">{emotionData.stressLevel}%</div>
                </div>
              </div>
            )}

            {/* Weekly Trend */}
            {emotionData?.weeklyTrend?.length > 0 && (
              <div className="trend-card">
                <h3>Weekly Mood Trend</h3>
                <div className="trend-graph">
                  {emotionData.weeklyTrend.map((point, index) => (
                    <div key={index} className="trend-bar-container">
                      <div className="trend-bar" style={{ height: `${point.value}%` }} title={`${point.day}: ${point.value}%`} />
                      <div className="trend-label">{point.day}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Alerts */}
            {emotionData?.alerts?.length > 0 && (
              <div className="alerts-card">
                <h3>🚨 Alerts</h3>
                {emotionData.alerts.map((alert, index) => (
                  <div key={index} className={`alert-item alert-${alert.type}`}>
                    <span className="alert-icon">⚠️</span>
                    <span className="alert-message">{alert.message}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Split: Teta is separate from parent–doctor conversations */}
            <div className="doctor-profile-section-divider" aria-hidden="true">
              <span>Conversations with Teta (child chat)</span>
            </div>
            <div className="teta-summary-card">
              <h3>💬 Conversations with Teta</h3>
              <p className="teta-summary-card-hint">Chats between this child and Teta in Child Mode. Separate from your messages with the parent.</p>
              {tetaSummary.length === 0 ? (
                <p className="teta-summary-empty">No Teta conversations yet for this child. Conversations appear here when the child uses the chat in Child Mode.</p>
              ) : (
                <div className="teta-summary-list">
                  {tetaSummary.slice(-20).reverse().map((entry, index) => (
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

            {onMessageParent && (
              <div className="doctor-profile-actions">
                <button type="button" className="btn btn-primary" onClick={() => { onClose(); onMessageParent(child); }}>
                  Message parent
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default DoctorChildProfileModal
