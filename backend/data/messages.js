import { loadMessages, saveMessages } from '../utils/storage.js'

let messages = loadMessages()

export const getMessages = () => messages

export const getMessagesByConversationId = (conversationId) =>
  messages.filter(m => m.conversationId === conversationId || String(m.conversationId) === String(conversationId))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

export const addMessage = (conversationId, senderId, senderRole, content) => {
  const id = messages.length ? Math.max(...messages.map(m => m.id)) + 1 : 1
  const msg = {
    id,
    conversationId,
    senderId,
    senderRole,
    content: String(content).trim(),
    createdAt: new Date().toISOString()
  }
  messages.push(msg)
  saveMessages(messages)
  return msg
}
