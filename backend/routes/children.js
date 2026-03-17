import express from 'express'
import jwt from 'jsonwebtoken'
import { getUsers } from '../data/users.js'
import { getChildren, addChild, updateChildren } from '../data/children.js'

const router = express.Router()

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production')
    req.userId = decoded.userId
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' })
  }
}

// Get all children for the authenticated parent
router.get('/', verifyToken, (req, res) => {
  try {
    const children = getChildren()
    const userChildren = children.filter(c => c.parentId == req.userId)
    // Return array directly, not wrapped in object
    res.json(userChildren)
  } catch (error) {
    console.error('Error fetching children:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get a specific child
router.get('/:id', verifyToken, (req, res) => {
  try {
    const children = getChildren()
    // Support both string and number IDs
    const childId = req.params.id
    const child = children.find(c => {
      // Flexible ID matching
      const cId = c.id
      const pId = childId
      return (
        cId === pId || 
        cId === parseInt(pId) || 
        parseInt(cId) === pId ||
        String(cId) === String(pId)
      ) && c.parentId == req.userId
    })
    
    if (!child) {
      return res.status(404).json({ message: 'Child not found' })
    }
    
    // Return child object directly
    res.json(child)
  } catch (error) {
    console.error('Error fetching child:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Create a new child
router.post('/', verifyToken, (req, res) => {
  try {
    const { name, age, gender, avatar } = req.body
    const trimmedName = typeof name === 'string' ? name.trim() : ''

    if (!trimmedName || age === undefined || age === null || age === '') {
      return res.status(400).json({ message: 'Name and age are required' })
    }

    const ageNum = parseInt(age, 10)
    if (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      return res.status(400).json({ message: 'Age must be a valid number between 0 and 120' })
    }

    const children = getChildren()
    // Generate unique ID - handle both string and number IDs
    const maxId = children.length > 0 
      ? Math.max(...children.map(c => {
          const id = typeof c.id === 'string' ? parseInt(c.id) || 0 : c.id
          return typeof id === 'number' ? id : parseInt(id) || 0
        }))
      : 0
    const newChild = {
      id: maxId + 1,
      parentId: req.userId,
      name: trimmedName,
      age: ageNum,
      gender: (gender && String(gender).trim()) || null,
      avatar: (avatar && String(avatar).trim()) || '🧸',
      createdAt: new Date().toISOString()
    }

    // Save child to file
    addChild(newChild)
    // Return child object directly
    res.status(201).json(newChild)
  } catch (error) {
    console.error('Error creating child:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Update a child
router.put('/:id', verifyToken, (req, res) => {
  try {
    const children = getChildren()
    const childIndex = children.findIndex(
      c => (c.id == req.params.id || String(c.id) === String(req.params.id)) && c.parentId == req.userId
    )

    if (childIndex === -1) {
      return res.status(404).json({ message: 'Child not found' })
    }

    const { name, age, gender, avatar } = req.body
    children[childIndex] = {
      ...children[childIndex],
      ...(name && { name }),
      ...(age && { age: parseInt(age) }),
      ...(gender !== undefined && { gender }),
      ...(avatar && { avatar }),
      updatedAt: new Date().toISOString()
    }

    // Save updated children to file
    updateChildren(children)
    res.json({ child: children[childIndex] })
  } catch (error) {
    console.error('Error updating child:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete a child
router.delete('/:id', verifyToken, (req, res) => {
  try {
    const children = getChildren()
    const childId = req.params.id
    const childIndex = children.findIndex(c => {
      // Flexible ID matching
      const cId = c.id
      const pId = childId
      return (
        cId === pId || 
        cId === parseInt(pId) || 
        parseInt(cId) === pId ||
        String(cId) === String(pId)
      ) && c.parentId == req.userId
    })

    if (childIndex === -1) {
      return res.status(404).json({ message: 'Child not found' })
    }

    children.splice(childIndex, 1)
    // Save updated children to file
    updateChildren(children)
    res.json({ message: 'Child deleted successfully' })
  } catch (error) {
    console.error('Error deleting child:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Deterministic mock emotion data per child (so each child has a different summary)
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

// Get emotion data for a child
router.get('/:id/emotions', verifyToken, (req, res) => {
  try {
    const children = getChildren()
    const childId = req.params.id
    const child = children.find(c => {
      const cId = c.id
      const pId = childId
      return (
        cId === pId ||
        cId === parseInt(pId) ||
        parseInt(cId) === pId ||
        String(cId) === String(pId)
      ) && c.parentId == req.userId
    })

    if (!child) {
      return res.status(404).json({ message: 'Child not found' })
    }

    const emotionData = getMockEmotionDataForChild(child.id)
    res.json(emotionData)
  } catch (error) {
    console.error('Error fetching emotions:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
