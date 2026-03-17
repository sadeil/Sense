import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frontendRoot = path.resolve(__dirname)

export default defineConfig({
  plugins: [react()],
  resolve: {
    // So chatbot/front (outside frontend root) resolves React deps from frontend node_modules
    alias: {
      'react': path.join(frontendRoot, 'node_modules/react'),
      'react-dom': path.join(frontendRoot, 'node_modules/react-dom'),
      'react-router-dom': path.join(frontendRoot, 'node_modules/react-router-dom')
    }
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
