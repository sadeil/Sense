import express from 'express'
import { verifyToken } from '../middleware/auth.js'
import { getUsers } from '../data/users.js'
import { getChildren } from '../data/children.js'
import {
  getConversations,
  getConversationById,
  getOrCreateConversation,
  getConversationsForUser
} from '../data/conversations.js'
import { getMessagesByConversationId, addMessage } from '../data/messages.js'
import { getAssignmentsByChild } from '../data/assignments.js'

const router = express.Router()

function canAccessConversation(convo, userId, role) {
  if (role === 'doctor') return convo.doctorId == userId
  return convo.parentId == userId
}

// List my conversations (with other party name and child name)
router.get('/', verifyToken, (req, res) => {
  try {
    const users = getUsers()
    const children = getChildren()
    const list = getConversationsForUser(req.userId, req.userRole)
    const withNames = list.map(c => {
      const parent = users.find(u => u.id == c.parentId)
      const doctor = users.find(u => u.id == c.doctorId)
      const child = c.childId ? children.find(ch => String(ch.id) === String(c.childId)) : null
      return {
        id: c.id,
        parentId: c.parentId,
        doctorId: c.doctorId,
        childId: c.childId,
        parentName: parent ? parent.name : null,
        doctorName: doctor ? doctor.name : null,
        childName: child ? child.name : null,
        createdAt: c.createdAt
      }
    })
    res.json(withNames)
  } catch (error) {
    console.error('Error listing conversations:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get or create a conversation (parent or doctor can create)
router.post('/', verifyToken, (req, res) => {
  try {
    const { doctorId, childId } = req.body
    const users = getUsers()
    const children = getChildren()
    if (req.userRole === 'parent') {
      if (!doctorId || !childId) return res.status(400).json({ message: 'doctorId and childId required' })
      const child = children.find(c => String(c.id) === String(childId) && c.parentId == req.userId)
      if (!child) return res.status(404).json({ message: 'Child not found' })
      const assignments = getAssignmentsByChild(childId)
      if (!assignments.some(a => a.doctorId == doctorId)) {
        return res.status(403).json({ message: 'Doctor not assigned to this child' })
      }
      const convo = getOrCreateConversation(req.userId, Number(doctorId), childId)
      const doctor = users.find(u => u.id == convo.doctorId)
      return res.json({
        ...convo,
        doctorName: doctor ? doctor.name : null,
        childName: child.name
      })
    }
    if (req.userRole === 'doctor') {
      const { parentId } = req.body
      if (!parentId || !childId) return res.status(400).json({ message: 'parentId and childId required' })
      const child = children.find(c => String(c.id) === String(childId))
      if (!child) return res.status(404).json({ message: 'Child not found' })
      const assignments = getAssignmentsByChild(childId)
      if (!assignments.some(a => a.doctorId == req.userId)) {
        return res.status(403).json({ message: 'Not assigned to this child' })
      }
      const convo = getOrCreateConversation(Number(parentId), req.userId, childId)
      const parent = users.find(u => u.id == convo.parentId)
      return res.json({
        ...convo,
        parentName: parent ? parent.name : null,
        childName: child.name
      })
    }
    res.status(403).json({ message: 'Invalid role' })
  } catch (error) {
    console.error('Error creating conversation:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get one conversation with messages
router.get('/:id', verifyToken, (req, res) => {
  try {
    const convo = getConversationById(req.params.id)
    if (!convo) return res.status(404).json({ message: 'Conversation not found' })
    if (!canAccessConversation(convo, req.userId, req.userRole)) {
      return res.status(403).json({ message: 'Not authorized' })
    }
    const users = getUsers()
    const children = getChildren()
    const parent = users.find(u => u.id == convo.parentId)
    const doctor = users.find(u => u.id == convo.doctorId)
    const child = convo.childId ? children.find(c => String(c.id) === String(convo.childId)) : null
    const messages = getMessagesByConversationId(convo.id)
    res.json({
      ...convo,
      parentName: parent ? parent.name : null,
      doctorName: doctor ? doctor.name : null,
      childName: child ? child.name : null,
      messages
    })
  } catch (error) {
    console.error('Error fetching conversation:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Send a message
router.post('/:id/messages', verifyToken, (req, res) => {
  try {
    const convo = getConversationById(req.params.id)
    if (!convo) return res.status(404).json({ message: 'Conversation not found' })
    if (!canAccessConversation(convo, req.userId, req.userRole)) {
      return res.status(403).json({ message: 'Not authorized' })
    }
    const { content } = req.body
    if (!content || !String(content).trim()) {
      return res.status(400).json({ message: 'Message content is required' })
    }
    const msg = addMessage(convo.id, req.userId, req.userRole, content)
    res.status(201).json(msg)
  } catch (error) {
    console.error('Error sending message:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
