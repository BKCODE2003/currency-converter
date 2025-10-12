import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Dev proxy: maps /api/rates?base=usd to
// https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api/rates': {
        target: 'https://cdn.jsdelivr.net',
        changeOrigin: true,
        rewrite: (path) => {
          // path is like /api/rates?base=usd -> we need /npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json
          return path.replace(
            /^\/api\/rates\?base=(.+)$/i,
            '/npm/@fawazahmed0/currency-api@latest/v1/currencies/$1.json'
          )
        },
      },
    },
  },
})
