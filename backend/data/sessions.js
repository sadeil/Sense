import { loadSessions, saveSessions } from '../utils/storage.js'

let sessions = loadSessions()

const idMatch = (a, b) => a === b || String(a) === String(b) || Number(a) === Number(b)

export const getSessions = () => [...sessions]

export const getSessionById = (id) => sessions.find(s => idMatch(s.id, id))

export const getSessionsByParent = (parentId) =>
  sessions.filter(s => idMatch(s.parentId, parentId))

export const getSessionsByDoctor = (doctorId) =>
  sessions.filter(s => idMatch(s.doctorId, doctorId))

export const getSessionsByChild = (childId) =>
  sessions.filter(s => idMatch(s.childId, childId))

/** Get the next upcoming scheduled/confirmed session for a child (today or future) */
export const getUpcomingSessionForChild = (childId) => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const childSessions = getSessionsByChild(childId)
    .filter(s => (s.status === 'scheduled' || s.status === 'confirmed') && s.scheduledDate && s.scheduledTime)
  const withDate = childSessions.map(s => {
    const [y, m, d] = (s.scheduledDate || '').split('-').map(Number)
    const [hh, mm] = (s.scheduledTime || '00:00').split(':').map(Number)
    const sessionDate = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0)
    return { ...s, _sessionDate: sessionDate }
  })
  const upcoming = withDate
    .filter(s => s._sessionDate >= today)
    .sort((a, b) => a._sessionDate - b._sessionDate)
  return upcoming[0] ? (() => { const { _sessionDate, ...rest } = upcoming[0]; return rest; })() : null
}

export const createSession = ({ parentId, childId, doctorId, notes }) => {
  const id = sessions.length ? Math.max(...sessions.map(s => s.id)) + 1 : 1
  const session = {
    id,
    parentId: Number(parentId),
    childId: typeof childId === 'number' ? childId : Number(childId) || childId,
    doctorId: Number(doctorId),
    status: 'requested',
    requestedAt: new Date().toISOString(),
    scheduledDate: null,
    scheduledTime: null,
    acceptedAt: null,
    parentAcceptedAt: null,
    notes: notes || null
  }
  sessions.push(session)
  saveSessions(sessions)
  return session
}

export const doctorAcceptSession = (sessionId, doctorId, { scheduledDate, scheduledTime }) => {
  const s = sessions.find(x => idMatch(x.id, sessionId))
  if (!s) return null
  if (!idMatch(s.doctorId, doctorId)) return null
  if (s.status !== 'requested') return null
  s.status = 'scheduled'
  s.scheduledDate = scheduledDate || null
  s.scheduledTime = scheduledTime || null
  s.acceptedAt = new Date().toISOString()
  saveSessions(sessions)
  return s
}

export const parentAcceptSession = (sessionId, parentId) => {
  const s = sessions.find(x => idMatch(x.id, sessionId))
  if (!s) return null
  if (!idMatch(s.parentId, parentId)) return null
  if (s.status !== 'scheduled') return null
  s.status = 'confirmed'
  s.parentAcceptedAt = new Date().toISOString()
  saveSessions(sessions)
  return s
}

export const cancelSession = (sessionId, userId, role) => {
  const s = sessions.find(x => idMatch(x.id, sessionId))
  if (!s) return null
  if (role === 'doctor' && !idMatch(s.doctorId, userId)) return null
  if (role === 'parent' && !idMatch(s.parentId, userId)) return null
  s.status = 'cancelled'
  saveSessions(sessions)
  return s
}
