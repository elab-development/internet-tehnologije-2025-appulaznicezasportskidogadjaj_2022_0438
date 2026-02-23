import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        // Docker nginx is exposed on host port 80, proxy to that
        target: 'http://localhost',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
