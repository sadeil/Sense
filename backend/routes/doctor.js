import express from 'express'
import { verifyToken, requireDoctor } from '../middleware/auth.js'
import { getUsers } from '../data/users.js'
import { getChildren } from '../data/children.js'
import { getAssignmentsByDoctor } from '../data/assignments.js'
import { getTetaHistoryByChildId } from '../data/tetaHistory.js'

const router = express.Router()

// Same emotion data shape as parent's /api/children/:id/emotions — deterministic per child so each child has a different summary
function getMockEmotionDataForChild(childId) {
  const id = typeof childId === 'string' ? parseInt(childId, 10) || 0 : Number(childId) || 0
  const seed = Math.abs(id * 9301 + 49297) % 1000
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const emotions = ['happy', 'sad', 'anxious', 'excited']
  const bases = [
    [40 + (seed % 25), 10 + (seed % 15), 20 + (seed % 20), 8 + (seed % 12)],
    [35 + ((seed + 7) % 30), 12 + ((seed + 3) % 18), 25 + ((seed + 11) % 15), 5 + ((seed + 5) % 10)],
    [50 + ((seed + 13) % 20), 8 + ((seed + 17) % 10), 15 + ((seed + 19) % 18), 10 + ((seed + 2) % 15)],
    [45 + ((seed + 23) % 18), 15 + ((seed + 31) % 12), 18 + ((seed + 37) % 22), 7 + ((seed + 41) % 8)]
  ]
  const setIdx = Math.abs(id) % 4
  const raw = bases[setIdx]
  const total = raw.reduce((s, n) => s + n, 0)
  const weekly = {}
  let sum = 0
  emotions.forEach((e, i) => {
    const pct = Math.round((raw[i] / total) * 100)
    weekly[e] = pct
    sum += pct
  })
  if (sum !== 100 && emotions.length) weekly[emotions[0]] = (weekly[emotions[0]] || 0) + (100 - sum)
  const dominant = ['Happy', 'Sad', 'Anxious', 'Excited'][setIdx]
  const stressLevel = 20 + (seed % 55)
  const weeklyTrend = days.map((day, i) => ({
    day,
    value: 50 + (seed % 40) + ((id + i * 7) % 15)
  }))
  const alerts = stressLevel > 50
    ? [{ type: 'warning', message: 'Stress level elevated this week', date: new Date().toISOString() }]
    : (seed % 3 === 0 ? [{ type: 'info', message: 'Emotional patterns stable', date: new Date().toISOString() }] : [])
  return {
    weekly,
    stressLevel,
    dominantEmotion: dominant,
    alerts,
    weeklyTrend
  }
}

// Doctor: get my profile (name, etc.)
router.get('/me', verifyToken, requireDoctor, (req, res) => {
  try {
    const users = getUsers()
    const user = users.find(u => u.id == req.userId)
    if (!user) return res.status(404).json({ message: 'Doctor not found' })
    const { password, ...profile } = user
    res.json(profile)
  } catch (error) {
    console.error('Error fetching doctor:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Doctor: get ALL children (with parent name + whether assigned to this doctor)
router.get('/children', verifyToken, requireDoctor, (req, res) => {
  try {
    const users = getUsers()
    const children = getChildren()
    const assignments = getAssignmentsByDoctor(req.userId)
    const assignedChildIds = new Set(assignments.map(a => String(a.childId)))
    const list = children.map(child => {
      const parent = users.find(u => u.id == child.parentId)
      return {
        ...child,
        parentName: parent ? parent.name : null,
        assignedToMe: assignedChildIds.has(String(child.id))
      }
    })
    res.json(list)
  } catch (error) {
    console.error('Error fetching doctor children:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// List all doctors (for parent to assign) - must be before /children/:childId
router.get('/list', verifyToken, (req, res) => {
  try {
    const users = getUsers()
    const doctors = users.filter(u => u.role === 'doctor').map(({ id, name, email }) => ({ id, name, email }))
    res.json(doctors)
  } catch (error) {
    console.error('Error listing doctors:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Doctor: get one child's full profile + emotion data (only if assigned to this doctor)
router.get('/children/:childId/profile', verifyToken, requireDoctor, (req, res) => {
  try {
    const { childId } = req.params
    const users = getUsers()
    const children = getChildren()
    const assignments = getAssignmentsByDoctor(req.userId)
    const isAssigned = assignments.some(a => String(a.childId) === String(childId))
    if (!isAssigned) {
      return res.status(403).json({ message: 'You are not assigned to this child' })
    }
    const child = children.find(c => String(c.id) === String(childId))
    if (!child) return res.status(404).json({ message: 'Child not found' })
    const parent = users.find(u => u.id == child.parentId)
    const emotionData = getMockEmotionDataForChild(child.id)
    const tetaSummary = getTetaHistoryByChildId(childId).slice(-50).map((e) => ({
      message: e.message,
      reply: e.reply,
      createdAt: e.createdAt,
    }))
    res.json({
      child: { ...child, parentName: parent ? parent.name : null },
      emotionData,
      tetaSummary,
    })
  } catch (error) {
    console.error('Error fetching child profile:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
