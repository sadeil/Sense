import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getUsers, addUser, updateUsers } from '../data/users.js'

const router = express.Router()

// Sign up
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body
    const userRole = role === 'doctor' ? 'doctor' : 'parent'

    const trimmedName = typeof name === 'string' ? name.trim() : ''
    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

    if (!trimmedName || !trimmedEmail || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' })
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' })
    }

    // Check if user already exists
    const users = getUsers()
    const existingUser = users.find(u => u.email.toLowerCase() === trimmedEmail)
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create new user
    const newUser = {
      id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
      name: trimmedName,
      email: trimmedEmail,
      password: hashedPassword,
      phone: phone || null,
      role: userRole,
      createdAt: new Date().toISOString()
    }

    // Save user to file
    addUser(newUser)

    // Generate token (include role for doctor/parent routes)
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    )

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    })
  } catch (error) {
    console.error('Signup error:', error)
    res.status(500).json({ message: 'Server error during signup' })
  }
})

// Sign in
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body
    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

    if (!trimmedEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const users = getUsers()
    const user = users.find(u => u.email.toLowerCase() === trimmedEmail)
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    // Generate token (include role)
    const userRole = user.role || 'parent'
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: userRole },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    )

    res.json({
      message: 'Sign in successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: userRole
      }
    })
  } catch (error) {
    console.error('Signin error:', error)
    res.status(500).json({ message: 'Server error during signin' })
  }
})

export default router
