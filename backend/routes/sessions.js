import express from 'express'
import { verifyToken, requireDoctor, requireParent } from '../middleware/auth.js'
import { getUsers } from '../data/users.js'
import { getChildren } from '../data/children.js'
import { getAssignmentsByChild, getAssignmentsByDoctor } from '../data/assignments.js'
import {
  getSessions,
  getSessionById,
  getSessionsByParent,
  getSessionsByDoctor,
  getSessionsByChild,
  getUpcomingSessionForChild,
  createSession,
  doctorAcceptSession,
  parentAcceptSession,
  cancelSession
} from '../data/sessions.js'

const router = express.Router()

// Enrich session with names for API responses
function enrich(session) {
  const users = getUsers()
  const children = getChildren()
  const doctor = users.find(u => u.id == session.doctorId)
  const parent = users.find(u => u.id == session.parentId)
  const child = children.find(c => String(c.id) === String(session.childId))
  return {
    ...session,
    doctorName: doctor ? doctor.name : null,
    parentName: parent ? parent.name : null,
    childName: child ? child.name : null
  }
}

// Parent: request a session for a child (with a doctor assigned to that child)
router.post('/', verifyToken, requireParent, (req, res) => {
  try {
    const { childId, doctorId, notes } = req.body
    if (!childId || !doctorId) {
      return res.status(400).json({ message: 'childId and doctorId are required' })
    }
    const children = getChildren()
    const child = children.find(c => String(c.id) === String(childId) && c.parentId == req.userId)
    if (!child) return res.status(404).json({ message: 'Child not found' })
    const assignments = getAssignmentsByChild(childId)
    if (!assignments.some(a => String(a.doctorId) === String(doctorId))) {
      return res.status(400).json({ message: 'This doctor is not assigned to this child' })
    }
    const session = createSession({
      parentId: req.userId,
      childId: child.id,
      doctorId: Number(doctorId),
      notes: notes || null
    })
    res.status(201).json(enrich(session))
  } catch (error) {
    console.error('Error creating session:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Parent: list sessions for my children
router.get('/parent', verifyToken, requireParent, (req, res) => {
  try {
    const list = getSessionsByParent(req.userId).map(enrich)
    res.json(list)
  } catch (error) {
    console.error('Error fetching parent sessions:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Doctor: list sessions for me (requested + scheduled)
router.get('/doctor', verifyToken, requireDoctor, (req, res) => {
  try {
    const list = getSessionsByDoctor(req.userId).map(enrich)
    res.json(list)
  } catch (error) {
    console.error('Error fetching doctor sessions:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get upcoming session for a child (for child mode; parent or child token via parent)
router.get('/child/:childId/upcoming', verifyToken, (req, res) => {
  try {
    const { childId } = req.params
    const children = getChildren()
    const child = children.find(c => String(c.id) === String(childId))
    if (!child) return res.status(404).json({ message: 'Child not found' })
    if (child.parentId != req.userId && req.userRole !== 'doctor') {
      return res.status(403).json({ message: 'Not authorized' })
    }
    const session = getUpcomingSessionForChild(childId)
    if (!session) return res.json(null)
    res.json(enrich(session))
  } catch (error) {
    console.error('Error fetching upcoming session:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Doctor: accept session (set date and time)
router.patch('/:sessionId/accept-doctor', verifyToken, requireDoctor, (req, res) => {
  try {
    const { sessionId } = req.params
    const { scheduledDate, scheduledTime } = req.body
    if (!scheduledDate || !scheduledTime) {
      return res.status(400).json({ message: 'scheduledDate and scheduledTime are required' })
    }
    const updated = doctorAcceptSession(Number(sessionId), req.userId, {
      scheduledDate: String(scheduledDate).slice(0, 10),
      scheduledTime: String(scheduledTime).slice(0, 5)
    })
    if (!updated) {
      return res.status(400).json({ message: 'Session not found or already processed' })
    }
    res.json(enrich(updated))
  } catch (error) {
    console.error('Error accepting session:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Parent: accept (confirm) the session after doctor set date/time
router.patch('/:sessionId/accept-parent', verifyToken, requireParent, (req, res) => {
  try {
    const { sessionId } = req.params
    const updated = parentAcceptSession(Number(sessionId), req.userId)
    if (!updated) {
      return res.status(400).json({ message: 'Session not found or already confirmed' })
    }
    res.json(enrich(updated))
  } catch (error) {
    console.error('Error confirming session:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Cancel session (parent or doctor)
router.patch('/:sessionId/cancel', verifyToken, (req, res) => {
  try {
    const { sessionId } = req.params
    const updated = cancelSession(Number(sessionId), req.userId, req.userRole)
    if (!updated) {
      return res.status(400).json({ message: 'Session not found or not authorized to cancel' })
    }
    res.json(enrich(updated))
  } catch (error) {
    console.error('Error cancelling session:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
