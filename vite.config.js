import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Admin API (T2-T4) runs as plain PHP; proxy it in dev and preview so
// `vite preview` + `php -S` together reproduce production behavior.
// Local PHP server docroot IS api/, so strip the /api prefix;
// in production Apache serves api/ as /api/ and the prefix stays.
const proxy = {
  '/api': {
    target: 'http://127.0.0.1:8099',
    changeOrigin: false,
    rewrite: (path) => path.replace(/^\/api/, ''),
  },
}

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
