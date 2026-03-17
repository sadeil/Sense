import express from 'express'
import { verifyToken, requireDoctor } from '../middleware/auth.js'
import { getChildren } from '../data/children.js'
import { getAssignmentsByDoctor } from '../data/assignments.js'
import { getDrawingsByChild, addDrawing } from '../data/drawings.js'

const router = express.Router()

// POST: save a drawing (from child's iframe — parent token + childId in body)
router.post('/', verifyToken, (req, res) => {
  try {
    const { childId, date, text, image } = req.body
    if (!childId || !image) {
      return res.status(400).json({ message: 'childId and image are required' })
    }
    const children = getChildren()
    const child = children.find((c) => String(c.id) === String(childId))
    if (!child) return res.status(404).json({ message: 'Child not found' })
    if (child.parentId != req.userId && req.userRole !== 'doctor') {
      return res.status(403).json({ message: 'Not authorized to save drawing for this child' })
    }
    const entry = addDrawing({
      childId: child.id,
      date: date || new Date().toLocaleDateString('ar-PS'),
      text: text || '',
      image,
    })
    res.status(201).json(entry)
  } catch (error) {
    console.error('Error saving drawing:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET: list drawings for a child (doctor only, and only if assigned to that child)
router.get('/child/:childId', verifyToken, requireDoctor, (req, res) => {
  try {
    const { childId } = req.params
    const assignments = getAssignmentsByDoctor(req.userId)
    const isAssigned = assignments.some((a) => String(a.childId) === String(childId))
    if (!isAssigned) {
      return res.status(403).json({ message: 'You are not assigned to this child' })
    }
    const list = getDrawingsByChild(childId)
    res.json(list)
  } catch (error) {
    console.error('Error fetching drawings:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
