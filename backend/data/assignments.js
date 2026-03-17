import { loadAssignments, saveAssignments } from '../utils/storage.js'

let assignments = loadAssignments()

export const getAssignments = () => assignments

const idMatch = (a, b) => a === b || String(a) === String(b) || Number(a) === Number(b)

export const addAssignment = (doctorId, childId) => {
  const d = Number(doctorId)
  const exists = assignments.some(a => idMatch(a.doctorId, d) && idMatch(a.childId, childId))
  if (exists) return assignments.find(a => idMatch(a.doctorId, d) && idMatch(a.childId, childId))
  const id = assignments.length ? Math.max(...assignments.map(a => a.id)) + 1 : 1
  const entry = { id, doctorId: d, childId: typeof childId === 'number' ? childId : Number(childId) || childId, createdAt: new Date().toISOString() }
  assignments.push(entry)
  saveAssignments(assignments)
  return entry
}

export const removeAssignment = (doctorId, childId) => {
  const before = assignments.length
  assignments = assignments.filter(a => !(idMatch(a.doctorId, doctorId) && String(a.childId) === String(childId)))
  if (assignments.length < before) saveAssignments(assignments)
}

export const getAssignmentsByDoctor = (doctorId) =>
  assignments.filter(a => idMatch(a.doctorId, doctorId))

export const getAssignmentsByChild = (childId) =>
  assignments.filter(a => String(a.childId) === String(childId))
