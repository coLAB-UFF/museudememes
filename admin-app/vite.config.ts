import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// O dashboard é publicado em /museudememes/admin/. O editor (Sveltia) fica em /admin/editor/,
// por isso o build nunca esvazia a pasta de saída.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/museudememes/admin/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: { outDir: process.env.OUT_DIR ?? 'dist', emptyOutDir: false },
  server: { port: parseInt(process.env.PORT ?? '5173') },
}))
