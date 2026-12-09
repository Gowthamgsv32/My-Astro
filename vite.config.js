import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Relative base so the build works on GitHub Pages (served from /My-Astro/).
export default defineConfig({
  plugins: [react()],
  base: './',
})
