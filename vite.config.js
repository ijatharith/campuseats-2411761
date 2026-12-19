import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Week 8: Vitest settings. jsdom gives tests a fake browser (document, window).
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.js'],
  },
})
