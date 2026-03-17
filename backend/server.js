import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.js'
import userRoutes from './routes/user.js'
import childrenRoutes from './routes/children.js'
import doctorRoutes from './routes/doctor.js'
import assignmentsRoutes from './routes/assignments.js'
import conversationsRoutes from './routes/conversations.js'
import sessionsRoutes from './routes/sessions.js'
import drawingsRoutes from './routes/drawings.js'
import chatbotRoutes from './chatbotRouter.js'

dotenv.config()

// Data storage is automatically initialized when data modules are imported
// The data/users.js and data/children.js files load from files on import

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/user', userRoutes)
app.use('/api/children', childrenRoutes)
app.use('/api/doctor', doctorRoutes)
app.use('/api/assignments', assignmentsRoutes)
app.use('/api/conversations', conversationsRoutes)
app.use('/api/sessions', sessionsRoutes)
app.use('/api/drawings', drawingsRoutes)
app.use('/api/chatbot', chatbotRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Sense API is running',
    timestamp: new Date().toISOString(),
    version: '1.0'
  })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ 
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err.message : undefined 
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Please kill the process using this port or use a different port.`)
    console.error('To kill the process, run: netstat -ano | findstr :5000')
    console.error('Then kill the PID: taskkill /PID <PID> /F')
  } else {
    console.error('Server error:', err)
  }
  process.exit(1)
})
