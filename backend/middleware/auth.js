import jwt from 'jsonwebtoken'

export const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) {
    return res.status(401).json({ message: 'No token provided' })
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production')
    req.userId = decoded.userId
    req.userRole = decoded.role || 'parent'
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' })
  }
}

export const requireDoctor = (req, res, next) => {
  if (req.userRole !== 'doctor') {
    return res.status(403).json({ message: 'Doctor access required' })
  }
  next()
}

export const requireParent = (req, res, next) => {
  if (req.userRole !== 'parent') {
    return res.status(403).json({ message: 'Parent access required' })
  }
  next()
}
