/**
 * Chatbot API route — mounts at /api/chatbot. Uses logic from chatbot/back.
 * Also records Teta exchanges for doctor summary (no change to Teta logic).
 */
import express from 'express'
import { verifyToken } from './middleware/auth.js'
import { getChildren } from './data/children.js'
import { addTetaEntry } from './data/tetaHistory.js'
import { getReply } from '../chatbot/back/chatLogic.js'

const router = express.Router()

router.post('/message', verifyToken, async (req, res) => {
  try {
    const { childId, message } = req.body
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Message is required' })
    }
    let childName = ''
    if (childId) {
      const children = getChildren()
      const child = children.find(c => c.parentId == req.userId && (String(c.id) === String(childId) || c.id == childId))
      if (child) childName = child.name || ''
    }
    const reply = await getReply(String(message).trim(), childName)
    if (childId) {
      try {
        addTetaEntry(childId, req.userId, String(message).trim(), reply)
      } catch (_) {
        // ignore storage errors; don't affect response
      }
    }
    res.json({ reply })
  } catch (error) {
    console.error('Chatbot error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Record-only: for when Teta runs in the frontend (e.g. OpenRouter) so the doctor can still see conversations.
// Does not call getReply; only saves to teta history.
router.post('/record', verifyToken, (req, res) => {
  try {
    const { childId, message, reply } = req.body
    if (!childId || !message || !String(message).trim()) {
      return res.status(400).json({ message: 'childId and message are required' })
    }
    const children = getChildren()
    const child = children.find(
      (c) => c.parentId == req.userId && (String(c.id) === String(childId) || c.id == childId)
    )
    if (!child) {
      return res.status(403).json({ message: 'Not authorized to record for this child' })
    }
    addTetaEntry(childId, req.userId, String(message).trim(), reply != null ? String(reply) : '')
    res.status(201).json({ ok: true })
  } catch (error) {
    console.error('Chatbot record error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
