import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './ChildProfileView.css'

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

const ChildProfileView = ({ child, onOpenChildMode, onDeleteChild }) => {
  const navigate = useNavigate()
  const [emotionData, setEmotionData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [doctors, setDoctors] = useState([])
  const [assignments, setAssignments] = useState([])
  const [selectedDoctorId, setSelectedDoctorId] = useState('')
  const [assigning, setAssigning] = useState(false)
  const [sessions, setSessions] = useState([])
  const [sessionDoctorId, setSessionDoctorId] = useState('')
  const [requestingSession, setRequestingSession] = useState(false)
  const [acceptingSessionId, setAcceptingSessionId] = useState(null)

  useEffect(() => {
    if (!child?.id) return
    fetchEmotionData()
  }, [child?.id])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return
    fetch('/api/doctor/list', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.ok ? r.json() : [])
      .then((d) => setDoctors(Array.isArray(d) ? d : []))
      .catch(() => setDoctors([]))
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token || !child?.id) return
    fetch(`/api/assignments/child/${child.id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.ok ? r.json() : [])
      .then((d) => setAssignments(Array.isArray(d) ? d : []))
      .catch(() => setAssignments([]))
  }, [child?.id])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return
    fetch('/api/sessions/parent', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.ok ? r.json() : [])
      .then((list) => {
        const arr = Array.isArray(list) ? list : []
        setSessions(arr.filter(s => String(s.childId) === String(child?.id)))
      })
      .catch(() => setSessions([]))
  }, [child?.id])

  const handleAssignDoctor = async () => {
    if (!selectedDoctorId) return
    setAssigning(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId: Number(selectedDoctorId), childId: child.id })
      })
      if (res.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/sign-in')
        return
      }
      if (res.ok) {
        const newAssignment = await res.json()
        setAssignments((prev) => [...prev, newAssignment])
        setSelectedDoctorId('')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setAssigning(false)
    }
  }

  const handleMessageDoctor = (doctorId, doctorName) => {
    navigate('/conversations', { state: { doctorId: Number(doctorId), childId: child.id, childName: child.name, doctorName } })
  }

  const handleRequestSession = async () => {
    if (!sessionDoctorId) return
    setRequestingSession(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ childId: child.id, doctorId: Number(sessionDoctorId) })
      })
      if (res.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/sign-in')
        return
      }
      if (res.ok) {
        const newSession = await res.json()
        setSessions((prev) => [...prev, newSession])
        setSessionDoctorId('')
      } else {
        const data = await res.json().catch(() => ({}))
        alert(data.message || 'Could not request session.')
      }
    } catch (e) {
      console.error(e)
      alert('Something went wrong.')
    } finally {
      setRequestingSession(false)
    }
  }

  const handleAcceptSession = async (sessionId) => {
    setAcceptingSessionId(sessionId)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/sessions/${sessionId}/accept-parent`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const updated = await res.json()
        setSessions((prev) => prev.map(s => s.id === updated.id ? updated : s))
      }
    } catch (e) {
      console.error(e)
    } finally {
      setAcceptingSessionId(null)
    }
  }

  const fetchEmotionData = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/children/${child.id}/emotions`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/sign-in')
        return
      }
      if (response.ok) {
        const data = await response.json()
        setEmotionData(data)
      } else {
        // Mock data for demo
        setEmotionData({
          weekly: {
            happy: 48,
            sad: 12,
            anxious: 30,
            excited: 10
          },
          stressLevel: 35,
          dominantEmotion: 'Happy',
          alerts: [
            {
              type: 'warning',
              message: 'Anxiety increased in the last 4 days',
              date: new Date().toISOString()
            }
          ],
          weeklyTrend: [
            { day: 'Mon', value: 65 },
            { day: 'Tue', value: 70 },
            { day: 'Wed', value: 55 },
            { day: 'Thu', value: 60 },
            { day: 'Fri', value: 75 },
            { day: 'Sat', value: 80 },
            { day: 'Sun', value: 72 }
          ]
        })
      }
    } catch (error) {
      console.error('Error fetching emotion data:', error)
      // Mock data fallback
      setEmotionData({
        weekly: {
          happy: 48,
          sad: 12,
          anxious: 30,
          excited: 10
        },
        stressLevel: 35,
        dominantEmotion: 'Happy',
        alerts: [],
        weeklyTrend: []
      })
    } finally {
      setLoading(false)
    }
  }

  const emotionEmojis = {
    happy: '😊',
    sad: '😔',
    anxious: '😟',
    excited: '🎉',
    angry: '😠',
    calm: '😌'
  }

  if (!child) return null

  if (loading || !emotionData) {
    return <div className="loading">Loading...</div>
  }

  if (!emotionData.weekly) {
    return <div className="loading">Loading emotion data...</div>
  }

  return (
    <div className="child-profile-view">
      <div className="profile-header">
        <div className="profile-title">
          <h2>{child.name} – This Week</h2>
        </div>
        <div className="profile-actions">
          <button className="btn btn-primary" onClick={onOpenChildMode}>
            🟡 Open Child Mode
          </button>
        </div>
      </div>

      {/* Emotional Summary Card */}
      <div className="summary-card">
        <h3>Emotional Summary</h3>
        <div className="emotion-breakdown">
          {emotionData.weekly && Object.entries(emotionData.weekly).map(([emotion, percentage]) => (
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
                ></div>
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

      {/* Stress Indicator */}
      {emotionData.stressLevel !== undefined && (
        <div className="stress-card">
          <h3>Stress Indicator</h3>
          <div className="stress-bar-container">
            <div className="stress-bar">
              <div 
                className="stress-bar-fill"
                style={{ width: `${emotionData.stressLevel}%` }}
              ></div>
            </div>
            <div className="stress-level">{emotionData.stressLevel}%</div>
          </div>
        </div>
      )}

      {/* Weekly Trend Graph */}
      {emotionData.weeklyTrend && emotionData.weeklyTrend.length > 0 && (
        <div className="trend-card">
          <h3>Weekly Mood Trend</h3>
          <div className="trend-graph">
            {emotionData.weeklyTrend.map((point, index) => (
              <div key={index} className="trend-bar-container">
                <div 
                  className="trend-bar"
                  style={{ height: `${point.value}%` }}
                  title={`${point.day}: ${point.value}%`}
                ></div>
                <div className="trend-label">{point.day}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alerts Section */}
      {emotionData.alerts && emotionData.alerts.length > 0 && (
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

      {/* Doctor & conversations */}
      <div className="doctor-card">
        <h3>Doctor / Therapist</h3>
        <div className="doctor-assign">
          <select
            value={selectedDoctorId}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
            className="doctor-select"
          >
            <option value="">Select a doctor to assign</option>
            {doctors.filter((d) => !assignments.some((a) => a.doctorId == d.id)).map((d) => (
              <option key={d.id} value={d.id}>{d.name} ({d.email})</option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleAssignDoctor}
            disabled={!selectedDoctorId || assigning}
          >
            {assigning ? 'Assigning...' : 'Assign'}
          </button>
        </div>
        {assignments.length > 0 && (
          <ul className="assigned-doctors">
            {assignments.map((a) => {
              const doc = doctors.find((d) => d.id == a.doctorId)
              return (
                <li key={a.id} className="assigned-doctor-item">
                  <span>{doc ? doc.name : `Doctor #${a.doctorId}`}</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleMessageDoctor(a.doctorId, doc?.name)}
                  >
                    Message
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        <p className="doctor-hint">Assign a doctor to this child, then start a conversation from here.</p>
      </div>

      {/* Sessions with doctor */}
      <div className="sessions-card doctor-card">
        <h3>📅 Sessions with doctor</h3>
        <p className="sessions-card-hint">Request a session for {child.name}. The doctor will set the date and time, then you can confirm. The session will appear in your child&apos;s space.</p>
        {assignments.length === 0 ? (
          <p className="sessions-no-doctors">Assign a doctor above first, then you can request a session.</p>
        ) : (
          <>
            <div className="sessions-request-row">
              <select
                value={sessionDoctorId}
                onChange={(e) => setSessionDoctorId(e.target.value)}
                className="doctor-select sessions-doctor-select"
              >
                <option value="">Choose doctor for session</option>
                {assignments.map((a) => {
                  const doc = doctors.find((d) => d.id == a.doctorId)
                  return doc ? <option key={a.id} value={doc.id}>{doc.name}</option> : null
                })}
              </select>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleRequestSession}
                disabled={!sessionDoctorId || requestingSession}
              >
                {requestingSession ? 'Requesting...' : 'Request session'}
              </button>
            </div>
            {sessions.length > 0 && (
              <div className="sessions-list">
                <h4 className="sessions-list-title">Sessions for {child.name}</h4>
                {sessions.map((s) => (
                  <div key={s.id} className={`session-item session-${s.status}`}>
                    <div className="session-info">
                      <span className="session-doctor">👩‍⚕️ {s.doctorName || 'Doctor'}</span>
                      <span className="session-status-badge">{s.status}</span>
                      {s.scheduledDate && s.scheduledTime && (
                        <span className="session-datetime">
                          📆 {new Date(s.scheduledDate + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} at {s.scheduledTime}
                        </span>
                      )}
                    </div>
                    {s.status === 'scheduled' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-accept-session"
                        onClick={() => handleAcceptSession(s.id)}
                        disabled={acceptingSessionId === s.id}
                      >
                        {acceptingSessionId === s.id ? 'Confirming...' : '✓ Confirm session'}
                      </button>
                    )}
                    {s.status === 'confirmed' && (
                      <span className="session-confirmed-label">✓ Confirmed — visible in child mode</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Reports Section */}
      <div className="reports-card">
        <h3>Reports</h3>
        <div className="reports-actions">
          <button className="btn btn-secondary">View Detailed Report</button>
          <button className="btn btn-secondary">Download PDF</button>
          <button className="btn btn-secondary">Compare with Last Month</button>
        </div>
      </div>

      {/* Settings Per Child */}
      <div className="child-settings-card">
        <h3>Settings for {child.name}</h3>
        <div className="settings-list">
          <label className="setting-item">
            <input type="checkbox" defaultChecked />
            <span>Camera Permission</span>
          </label>
          <label className="setting-item">
            <input type="checkbox" defaultChecked />
            <span>Daily Monitoring Hours</span>
          </label>
          <button 
            className="btn btn-danger"
            onClick={() => {
              if (window.confirm(`Are you sure you want to delete ${child.name}'s profile?`)) {
                onDeleteChild(child.id)
              }
            }}
          >
            Delete Child Profile
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChildProfileView
