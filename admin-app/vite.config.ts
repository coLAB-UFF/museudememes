import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import fs from 'fs'

// O dashboard é publicado em /museudememes/admin/. O editor (Sveltia) fica em /admin/editor/,
// por isso o build nunca esvazia a pasta de saída.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/museudememes/admin/' : '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      // Só em dev: serve as imagens do site (publicadas em /museudememes/...) a partir da raiz do repositório
      name: 'serve-site-assets',
      configureServer(server) {
        server.middlewares.use('/museudememes', (req, res, next) => {
          const rel = decodeURIComponent((req.url ?? '').split('?')[0])
          if (!/^\/(assets|images_static|frames)\//.test(rel)) return next()
          const file = path.resolve(__dirname, '..', '.' + rel)
          if (!file.startsWith(path.resolve(__dirname, '..')) || !fs.existsSync(file)) return next()
          res.setHeader('Content-Type', file.endsWith('.png') ? 'image/png' : file.endsWith('.webp') ? 'image/webp' : 'application/octet-stream')
          fs.createReadStream(file).pipe(res)
        })
      },
    },
  ],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: { outDir: process.env.OUT_DIR ?? 'dist', emptyOutDir: false },
  server: { port: parseInt(process.env.PORT ?? '5173') },
}))
