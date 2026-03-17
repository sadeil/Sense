import { loadConversations, saveConversations } from '../utils/storage.js'

let conversations = loadConversations()

export const getConversations = () => conversations

export const getConversationById = (id) =>
  conversations.find(c => c.id === id || String(c.id) === String(id))

export const getOrCreateConversation = (parentId, doctorId, childId) => {
  const existing = conversations.find(
    c => c.parentId == parentId && c.doctorId == doctorId && String(c.childId) === String(childId)
  )
  if (existing) return existing
  const id = conversations.length ? Math.max(...conversations.map(c => c.id)) + 1 : 1
  const convo = {
    id,
    parentId,
    doctorId,
    childId: childId || null,
    createdAt: new Date().toISOString()
  }
  conversations.push(convo)
  saveConversations(conversations)
  return convo
}

export const getConversationsForUser = (userId, role) => {
  if (role === 'doctor') return conversations.filter(c => c.doctorId == userId)
  return conversations.filter(c => c.parentId == userId)
}
