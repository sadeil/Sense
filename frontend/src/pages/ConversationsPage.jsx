import { useEffect, useState, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Header from '../components/Header/Header'
import Background from '../components/Background/Background'
import './Dashboard.css'

const api = (path, options = {}) => {
  const token = localStorage.getItem('token')
  return fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  })
}

const ConversationsPage = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState([])
  const [selected, setSelected] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [userRole, setUserRole] = useState(null)
  const state = location.state || {}
  const hasOpenedFromState = useRef(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userStr = localStorage.getItem('user')
    const user = userStr ? JSON.parse(userStr) : null
    if (!token) {
      navigate('/sign-in')
      return
    }
    setUserRole(user?.role || 'parent')
    loadConversations()
  }, [navigate])

  useEffect(() => {
    if (hasOpenedFromState.current || !userRole) return
    if (state.childId && state.parentId && state.childName && userRole === 'doctor') {
      hasOpenedFromState.current = true
      openOrCreateConversationAsDoctor(state.parentId, state.childId, state.childName)
    } else if (state.doctorId && state.childId && state.childName && userRole === 'parent') {
      hasOpenedFromState.current = true
      openOrCreateConversationAsParent(state.doctorId, state.childId, state.childName)
    }
  }, [userRole, state.childId, state.parentId, state.doctorId, state.childName])

  const loadConversations = async () => {
    try {
      const res = await api('/api/conversations')
      if (res.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/sign-in')
        return
      }
      if (res.ok) {
        const data = await res.json()
        setConversations(Array.isArray(data) ? data : [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const checkAuth = (res) => {
    if (res.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      navigate('/sign-in')
      return true
    }
    return false
  }

  const openOrCreateConversationAsDoctor = async (parentId, childId, childName) => {
    try {
      const res = await api('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({ parentId, childId })
      })
      if (checkAuth(res)) return
      if (res.ok) {
        const convo = await res.json()
        setSelected({
          id: convo.id,
          childName: convo.childName || childName,
          otherName: convo.parentName,
          parentId: convo.parentId,
          doctorId: convo.doctorId,
          childId: convo.childId
        })
        loadMessages(convo.id)
        loadConversations()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const openOrCreateConversationAsParent = async (doctorId, childId, childName) => {
    try {
      const res = await api('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({ doctorId, childId })
      })
      if (checkAuth(res)) return
      if (res.ok) {
        const convo = await res.json()
        setSelected({
          id: convo.id,
          childName: convo.childName || childName,
          otherName: convo.doctorName,
          parentId: convo.parentId,
          doctorId: convo.doctorId,
          childId: convo.childId
        })
        loadMessages(convo.id)
        loadConversations()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const loadMessages = async (conversationId) => {
    try {
      const res = await api(`/api/conversations/${conversationId}`)
      if (checkAuth(res)) return
      if (res.ok) {
        const data = await res.json()
        setMessages(Array.isArray(data.messages) ? data.messages : [])
      }
    } catch (e) {
      console.error(e)
    }
  }

  const openConversation = (convo) => {
    const otherName = userRole === 'doctor' ? convo.parentName : convo.doctorName
    setSelected({
      id: convo.id,
      childName: convo.childName,
      otherName,
      parentId: convo.parentId,
      doctorId: convo.doctorId,
      childId: convo.childId
    })
    loadMessages(convo.id)
  }

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!selected || !newMessage.trim() || sending) return
    setSending(true)
    try {
      const res = await api(`/api/conversations/${selected.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content: newMessage.trim() })
      })
      if (checkAuth(res)) return
      if (res.ok) {
        const msg = await res.json()
        setMessages((prev) => [...prev, msg])
        setNewMessage('')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSending(false)
    }
  }

  const goBack = () => {
    setSelected(null)
    setMessages([])
    setNewMessage('')
    navigate(userRole === 'doctor' ? '/doctor/dashboard' : '/dashboard', { replace: true })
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

  return (
    <div className="page dashboard-page">
      <Background />
      <Header />
      <main className="dashboard-content conversations-content">
        <div className="dashboard-container">
          <div className="conversations-header">
            <button type="button" className="btn btn-secondary back-btn" onClick={goBack}>
              ← Back
            </button>
            <h1>Conversations</h1>
            <p className="dashboard-subtitle">
              {userRole === 'doctor' ? 'Conversations with parents' : 'Conversations with your child\'s doctor'}
            </p>
          </div>

          <div className="conversations-layout">
            <div className="conversations-list-panel">
              {conversations.length === 0 && !selected ? (
                <div className="empty-state">
                  <div className="empty-icon">💬</div>
                  <p>No conversations yet.</p>
                  {userRole === 'parent' && (
                    <p>Assign a doctor to a child from the dashboard, then start a conversation.</p>
                  )}
                </div>
              ) : (
                <ul className="conversations-list">
                  {conversations.map((c) => (
                    <li
                      key={c.id}
                      className={`conversation-item ${selected?.id === c.id ? 'active' : ''}`}
                      onClick={() => openConversation(c)}
                    >
                      <span className="conversation-other">
                        {userRole === 'doctor' ? c.parentName : c.doctorName}
                      </span>
                      <span className="conversation-child">Re: {c.childName || 'Child'}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="conversation-detail-panel">
              {selected ? (
                <>
                  <div className="conversation-detail-header">
                    <h2>
                      {selected.otherName} – {selected.childName}
                    </h2>
                  </div>
                  <div className="messages-container">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`message-bubble ${m.senderRole === userRole ? 'mine' : 'theirs'}`}
                      >
                        <div className="message-content">{m.content}</div>
                        <div className="message-meta">
                          {m.senderRole === 'doctor' ? 'Doctor' : 'Parent'} ·{' '}
                          {new Date(m.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={sendMessage} className="message-form">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="message-input"
                      disabled={sending}
                    />
                    <button type="submit" className="btn btn-primary" disabled={sending || !newMessage.trim()}>
                      Send
                    </button>
                  </form>
                </>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">💬</div>
                  <p>Select a conversation or start one from the dashboard.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default ConversationsPage
