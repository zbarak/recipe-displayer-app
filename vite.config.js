import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const LOCAL_DATA_ROOT = path.resolve(__dirname, '..', 'my-recipe-data')

function localRecipeDataPlugin() {
  return {
    name: 'local-recipe-data',
    configureServer(server) {
      server.middlewares.use('/__local-recipe-data', (req, res, next) => {
        if (!req.url || req.method !== 'GET') return next()
        const rawRel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '')
        const resolved = path.resolve(LOCAL_DATA_ROOT, rawRel)

        // Prevent directory traversal outside ../my-recipe-data
        if (!resolved.startsWith(LOCAL_DATA_ROOT + path.sep) && resolved !== LOCAL_DATA_ROOT) {
          res.statusCode = 403
          res.end('Forbidden')
          return
        }

        if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
          res.statusCode = 404
          res.end('Not found')
          return
        }

        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(fs.readFileSync(resolved, 'utf-8'))
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localRecipeDataPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
