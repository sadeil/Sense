import express from 'express'
import { verifyToken, requireParent } from '../middleware/auth.js'
import { getChildren } from '../data/children.js'
import { addAssignment, removeAssignment, getAssignmentsByChild } from '../data/assignments.js'

const router = express.Router()

// Parent: assign a doctor to a child
router.post('/', verifyToken, requireParent, (req, res) => {
  try {
    const { doctorId, childId } = req.body
    if (!doctorId || !childId) {
      return res.status(400).json({ message: 'doctorId and childId are required' })
    }
    const children = getChildren()
    const child = children.find(c => String(c.id) === String(childId) && c.parentId == req.userId)
    if (!child) return res.status(404).json({ message: 'Child not found' })
    const assignment = addAssignment(Number(doctorId), child.id)
    res.status(201).json(assignment)
  } catch (error) {
    console.error('Error creating assignment:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Parent: remove doctor assignment from a child (query: ?doctorId=...)
router.delete('/:childId', verifyToken, requireParent, (req, res) => {
  try {
    const { childId } = req.params
    const doctorId = req.query.doctorId || req.body?.doctorId
    if (!doctorId) return res.status(400).json({ message: 'doctorId is required (query or body)' })
    const children = getChildren()
    const child = children.find(c => String(c.id) === String(childId) && c.parentId == req.userId)
    if (!child) return res.status(404).json({ message: 'Child not found' })
    removeAssignment(Number(doctorId), childId)
    res.json({ message: 'Assignment removed' })
  } catch (error) {
    console.error('Error removing assignment:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get assignments for a child (parent or doctor)
router.get('/child/:childId', verifyToken, (req, res) => {
  try {
    const { childId } = req.params
    const children = getChildren()
    const child = children.find(c => String(c.id) === String(childId))
    if (!child) return res.status(404).json({ message: 'Child not found' })
    const isParent = child.parentId == req.userId
    const assignments = getAssignmentsByChild(childId)
    if (!isParent) {
      const isDoctor = assignments.some(a => a.doctorId == req.userId)
      if (!isDoctor) return res.status(403).json({ message: 'Not authorized' })
    }
    res.json(assignments)
  } catch (error) {
    console.error('Error fetching assignments:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
