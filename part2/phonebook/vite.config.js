import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // json-server (part 2) and the Express backend (part 3) both listen on 3001
    proxy: { '/api': 'http://localhost:3001' },
  },
})
