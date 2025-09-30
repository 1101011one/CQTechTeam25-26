// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // This will proxy any request starting with /api to your backend server
      '/api': {
        target: 'http://localhost:3001', // Your backend server URL
        changeOrigin: true,
        // Rewrite the path: remove '/api' at the beginning
        rewrite: (path) => path.replace(/^\/api/, ''), 
      },
    },
  },
})