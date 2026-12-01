/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // En desarrollo, las llamadas a /api van al backend local (sin problemas de CORS).
    proxy: { '/api': 'http://localhost:3000' },
  },
  test: {
    // Los tests del backend se corren aparte, desde server/
    include: ['src/**/*.test.ts'],
  },
})
