import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * `vite preview` servindo cada rota pelo SEU index.html, como a Vercel faz.
 *
 * O prerender escreve uma página por rota (dist/en/index.html,
 * dist/es/projetos/index.html…). Sem este ajuste, o preview responde a `/en`
 * com o dist/index.html português (o fallback de SPA dele), o JavaScript
 * hidrata em inglês por cima e o console acusa o erro #418 de hidratação —
 * um problema que só existiria no preview, mas que esconderia um de verdade.
 */
const routeIndexes = () => ({
  name: 'lzdev-route-indexes',
  configurePreviewServer(server) {
    const dist = server.config.build.outDir
    server.middlewares.use((req, _res, next) => {
      const [path, query = ''] = req.url.split('?')
      if (path !== '/' && !/\.[a-z0-9]+$/i.test(path)) {
        const file = join(dist, decodeURIComponent(path), 'index.html')
        if (existsSync(file) && statSync(file).isFile()) {
          req.url = `${path.replace(/\/$/, '')}/index.html${query ? `?${query}` : ''}`
        }
      }
      next()
    })
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), routeIndexes()],
  build: {
    target: 'es2022',
    cssMinify: 'lightningcss',
  },
})
