import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './DoctorSessionsModal.css'

const DoctorSessionsModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [acceptingId, setAcceptingId] = useState(null)
  const [scheduleForm, setScheduleForm] = useState({}) // { [sessionId]: { date, time } }

  useEffect(() => {
    if (!isOpen) return
    setLoading(true)
    const token = localStorage.getItem('token')
    fetch('/api/sessions/doctor', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        if (r.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          onClose()
          navigate('/sign-in')
          return null
        }
        return r.ok ? r.json() : []
      })
      .then((list) => setSessions(Array.isArray(list) ? list : []))
      .catch(() => setSessions([]))
      .finally(() => setLoading(false))
  }, [isOpen, onClose, navigate])

  const setSchedule = (sessionId, field, value) => {
    setScheduleForm((prev) => ({
      ...prev,
      [sessionId]: { ...(prev[sessionId] || {}), [field]: value }
    }))
  }

  const handleAcceptSession = async (sessionId) => {
    const form = scheduleForm[sessionId] || {}
    const scheduledDate = form.date || ''
    const scheduledTime = form.time || ''
    if (!scheduledDate || !scheduledTime) {
      alert('Please choose both date and time for the session.')
      return
    }
    setAcceptingId(sessionId)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/sessions/${sessionId}/accept-doctor`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ scheduledDate, scheduledTime })
      })
      if (res.ok) {
        const updated = await res.json()
        setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
        setScheduleForm((prev) => {
          const next = { ...prev }
          delete next[sessionId]
          return next
        })
      } else {
        const data = await res.json().catch(() => ({}))
        alert(data.message || 'Could not set session time.')
      }
    } catch (e) {
      console.error(e)
      alert('Something went wrong.')
    } finally {
      setAcceptingId(null)
    }
  }

  if (!isOpen) return null

  const requested = sessions.filter((s) => s.status === 'requested')
  const scheduledOrConfirmed = sessions.filter((s) => s.status === 'scheduled' || s.status === 'confirmed')

  return (
    <div className="modal-overlay doctor-sessions-overlay" onClick={onClose}>
      <div className="modal-content doctor-sessions-modal" onClick={(e) => e.stopPropagation()}>
        <div className="doctor-sessions-header">
          <h2>📅 Sessions</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <p className="doctor-sessions-hint">
          Parents request sessions for their child. Accept requests by setting the day and time. Once you save, the parent can confirm and the session will appear in the child&apos;s space.
        </p>
        {loading ? (
          <div className="doctor-sessions-loading">Loading sessions…</div>
        ) : (
          <div className="doctor-sessions-body">
            {requested.length > 0 && (
              <section className="doctor-sessions-section">
                <h3>⏳ Pending your response</h3>
                <div className="doctor-sessions-list">
                  {requested.map((s) => (
                    <div key={s.id} className="doctor-session-card doctor-session-requested">
                      <div className="doctor-session-card-main">
                        <span className="doctor-session-child">👶 {s.childName}</span>
                        <span className="doctor-session-parent">Parent: {s.parentName}</span>
                        {s.requestedAt && (
                          <span className="doctor-session-meta">
                            Requested {new Date(s.requestedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <div className="doctor-session-schedule-form">
                        <label>
                          <span>Date</span>
                          <input
                            type="date"
                            value={(scheduleForm[s.id] || {}).date || ''}
                            onChange={(e) => setSchedule(s.id, 'date', e.target.value)}
                            min={new Date().toISOString().slice(0, 10)}
                          />
                        </label>
                        <label>
                          <span>Time</span>
                          <input
                            type="time"
                            value={(scheduleForm[s.id] || {}).time || ''}
                            onChange={(e) => setSchedule(s.id, 'time', e.target.value)}
                          />
                        </label>
                        <button
                          type="button"
                          className="btn btn-primary doctor-session-accept-btn"
                          onClick={() => handleAcceptSession(s.id)}
                          disabled={acceptingId === s.id}
                        >
                          {acceptingId === s.id ? 'Saving…' : '✓ Accept & set time'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {scheduledOrConfirmed.length > 0 && (
              <section className="doctor-sessions-section">
                <h3>✓ Scheduled & confirmed</h3>
                <div className="doctor-sessions-list">
                  {scheduledOrConfirmed.map((s) => (
                    <div key={s.id} className="doctor-session-card doctor-session-scheduled">
                      <span className="doctor-session-child">👶 {s.childName}</span>
                      <span className="doctor-session-parent">Parent: {s.parentName}</span>
                      <span className="doctor-session-datetime">
                        📆 {s.scheduledDate && new Date(s.scheduledDate + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        {s.scheduledTime && ` at ${s.scheduledTime}`}
                      </span>
                      <span className={`doctor-session-status doctor-session-status-${s.status}`}>
                        {s.status === 'confirmed' ? '✓ Parent confirmed' : 'Scheduled'}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {sessions.length === 0 && (
              <div className="doctor-sessions-empty">
                <p>No session requests yet. When a parent requests a session for their child, it will appear here.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default DoctorSessionsModal
