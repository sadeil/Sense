// In-memory child storage with file persistence
import { loadChildren, saveChildren } from '../utils/storage.js'

let children = loadChildren()

// Helper to get children array (for reading)
export const getChildren = () => children

// Helper to add a child and save to file
export const addChild = (child) => {
  children.push(child)
  saveChildren(children)
  return child
}

// Helper to update children array and save
export const updateChildren = (newChildren) => {
  children = newChildren
  saveChildren(children)
}

// Export children array directly for backward compatibility
export { children }
