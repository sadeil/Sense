import express from 'express'
import { verifyToken } from '../middleware/auth.js'
import { getUsers } from '../data/users.js'

const router = express.Router()

// Get current user profile
router.get('/me', verifyToken, (req, res) => {
  try {
    const users = getUsers()
    const user = users.find(u => u.id == req.userId)
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    
    // Don't send password - return user object directly
    const { password, ...userWithoutPassword } = user
    res.json(userWithoutPassword)
  } catch (error) {
    console.error('Error fetching user:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
