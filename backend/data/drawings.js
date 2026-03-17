import { loadDrawings, saveDrawings } from '../utils/storage.js'

let drawings = loadDrawings()

const idMatch = (a, b) => a === b || String(a) === String(b) || Number(a) === Number(b)

export const getDrawingsByChild = (childId) =>
  drawings.filter((d) => idMatch(d.childId, childId))

export const addDrawing = ({ childId, date, text, image }) => {
  const id = drawings.length ? Math.max(...drawings.map((d) => d.id)) + 1 : 1
  const entry = {
    id,
    childId: typeof childId === 'number' ? childId : Number(childId) || childId,
    date: date || new Date().toLocaleDateString('ar-PS'),
    text: text || '',
    image: image || null,
    createdAt: new Date().toISOString(),
  }
  drawings.push(entry)
  saveDrawings(drawings)
  return entry
}
