import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DATA_DIR = path.join(__dirname, '../data')
const USERS_FILE = path.join(DATA_DIR, 'users.json')
const CHILDREN_FILE = path.join(DATA_DIR, 'children.json')
const ASSIGNMENTS_FILE = path.join(DATA_DIR, 'assignments.json')
const CONVERSATIONS_FILE = path.join(DATA_DIR, 'conversations.json')
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json')
const TETA_HISTORY_FILE = path.join(DATA_DIR, 'teta_history.json')
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json')
const DRAWINGS_FILE = path.join(DATA_DIR, 'drawings.json')

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

// Load users from file
export const loadUsers = () => {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf8')
      const users = JSON.parse(data).map(u => ({ ...u, role: u.role || 'parent' }))
      console.log(`✅ Loaded ${users.length} user(s) from file`)
      return users
    } else {
      console.log('📝 No users file found, starting with empty array')
    }
  } catch (error) {
    console.error('❌ Error loading users:', error)
  }
  return []
}

// Save users to file
export const saveUsers = (users) => {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8')
    console.log(`💾 Saved ${users.length} user(s) to file`)
    return true
  } catch (error) {
    console.error('❌ Error saving users:', error)
    return false
  }
}

// Load children from file
export const loadChildren = () => {
  try {
    if (fs.existsSync(CHILDREN_FILE)) {
      const data = fs.readFileSync(CHILDREN_FILE, 'utf8')
      const children = JSON.parse(data)
      console.log(`✅ Loaded ${children.length} child(ren) from file`)
      return children
    } else {
      console.log('📝 No children file found, starting with empty array')
    }
  } catch (error) {
    console.error('❌ Error loading children:', error)
  }
  return []
}

// Save children to file
export const saveChildren = (children) => {
  try {
    fs.writeFileSync(CHILDREN_FILE, JSON.stringify(children, null, 2), 'utf8')
    console.log(`💾 Saved ${children.length} child(ren) to file`)
    return true
  } catch (error) {
    console.error('❌ Error saving children:', error)
    return false
  }
}

// Assignments (doctorId, childId)
export const loadAssignments = () => {
  try {
    if (fs.existsSync(ASSIGNMENTS_FILE)) {
      const data = fs.readFileSync(ASSIGNMENTS_FILE, 'utf8')
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('❌ Error loading assignments:', error)
  }
  return []
}

export const saveAssignments = (assignments) => {
  try {
    fs.writeFileSync(ASSIGNMENTS_FILE, JSON.stringify(assignments, null, 2), 'utf8')
    return true
  } catch (error) {
    console.error('❌ Error saving assignments:', error)
    return false
  }
}

// Conversations (parentId, doctorId, childId)
export const loadConversations = () => {
  try {
    if (fs.existsSync(CONVERSATIONS_FILE)) {
      const data = fs.readFileSync(CONVERSATIONS_FILE, 'utf8')
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('❌ Error loading conversations:', error)
  }
  return []
}

export const saveConversations = (conversations) => {
  try {
    fs.writeFileSync(CONVERSATIONS_FILE, JSON.stringify(conversations, null, 2), 'utf8')
    return true
  } catch (error) {
    console.error('❌ Error saving conversations:', error)
    return false
  }
}

// Messages (conversationId, senderId, senderRole, content, createdAt)
export const loadMessages = () => {
  try {
    if (fs.existsSync(MESSAGES_FILE)) {
      const data = fs.readFileSync(MESSAGES_FILE, 'utf8')
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('❌ Error loading messages:', error)
  }
  return []
}

export const saveMessages = (messages) => {
  try {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8')
    return true
  } catch (error) {
    console.error('❌ Error saving messages:', error)
    return false
  }
}

// Teta (chatbot) conversation history per child: [{ childId, userId, message, reply, createdAt }]
export const loadTetaHistory = () => {
  try {
    if (fs.existsSync(TETA_HISTORY_FILE)) {
      const data = fs.readFileSync(TETA_HISTORY_FILE, 'utf8')
      const parsed = JSON.parse(data)
      return Array.isArray(parsed) ? parsed : []
    }
  } catch (error) {
    console.error('❌ Error loading teta history:', error)
  }
  return []
}

export const saveTetaHistory = (entries) => {
  try {
    fs.writeFileSync(TETA_HISTORY_FILE, JSON.stringify(entries, null, 2), 'utf8')
    return true
  } catch (error) {
    console.error('❌ Error saving teta history:', error)
    return false
  }
}

// Sessions: parent requests, doctor accepts with date/time, parent confirms, child sees
export const loadSessions = () => {
  try {
    if (fs.existsSync(SESSIONS_FILE)) {
      const data = fs.readFileSync(SESSIONS_FILE, 'utf8')
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('❌ Error loading sessions:', error)
  }
  return []
}

export const saveSessions = (sessions) => {
  try {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf8')
    return true
  } catch (error) {
    console.error('❌ Error saving sessions:', error)
    return false
  }
}

// Drawings: Magic Ball / الكرة السحرية — per child, for doctor view
export const loadDrawings = () => {
  try {
    if (fs.existsSync(DRAWINGS_FILE)) {
      const data = fs.readFileSync(DRAWINGS_FILE, 'utf8')
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('❌ Error loading drawings:', error)
  }
  return []
}

export const saveDrawings = (drawings) => {
  try {
    fs.writeFileSync(DRAWINGS_FILE, JSON.stringify(drawings, null, 2), 'utf8')
    return true
  } catch (error) {
    console.error('❌ Error saving drawings:', error)
    return false
  }
}
