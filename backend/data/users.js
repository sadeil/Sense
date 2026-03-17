// In-memory user storage with file persistence
import { loadUsers, saveUsers } from '../utils/storage.js'

let users = loadUsers()

// Helper to get users array (for reading)
export const getUsers = () => users

// Helper to add a user and save to file
export const addUser = (user) => {
  users.push(user)
  saveUsers(users)
  return user
}

// Helper to update users array and save
export const updateUsers = (newUsers) => {
  users = newUsers
  saveUsers(users)
}

// Export users array directly for backward compatibility
export { users }
