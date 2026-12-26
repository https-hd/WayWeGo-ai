import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // Arena proxies the app through a generated preview hostname.
    allowedHosts: true,
  },
})
