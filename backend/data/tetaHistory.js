/**
 * Teta (chatbot) conversation history — for doctor summary only.
 * Does not affect Teta/chatbot logic; only records exchanges after they happen.
 */
import { loadTetaHistory, saveTetaHistory } from '../utils/storage.js'

let entries = loadTetaHistory()
if (!Array.isArray(entries)) entries = []

export const getTetaHistory = () => entries

export const getTetaHistoryByChildId = (childId) =>
  entries
    .filter((e) => String(e.childId) === String(childId))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

export const addTetaEntry = (childId, userId, message, replyPayload) => {
  const replyText =
    typeof replyPayload === 'string'
      ? replyPayload
      : replyPayload?.reply != null
        ? String(replyPayload.reply)
        : ''
  const nextId = entries.length
    ? Math.max(...entries.map((e) => (e && typeof e.id === 'number' ? e.id : 0)), 0) + 1
    : 1
  const entry = {
    id: nextId,
    childId: typeof childId === 'number' ? childId : Number(childId) || childId,
    userId,
    message: String(message).trim(),
    reply: replyText,
    createdAt: new Date().toISOString(),
  }
  entries.push(entry)
  saveTetaHistory(entries)
  return entry
}
