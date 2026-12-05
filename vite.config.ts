import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// base './' -> GitHub Pages altında herhangi bir repo adıyla çalışır (HashRouter ile).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
