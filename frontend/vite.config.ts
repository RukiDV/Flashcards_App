import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // Simulated browser, so React components can render in tests
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
  server: {
    // The GitHub callback URL uses port 5173, so Vite must never pick another port
    port: 5173,
    strictPort: true,
    proxy: {
      // The page calls /api on its own address; Vite forwards it to the backend.
      // For the browser, page and API are one origin: cookies travel automatically
      // and the backend needs no CORS settings.
      '/api': 'http://localhost:3001',
    },
  },
})
