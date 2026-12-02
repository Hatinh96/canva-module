/**
 * The Vite dev server the template tools run on. It borrows an installed Doory checkout for `node_modules`, the editor
 * sources and the built font catalogue (read only; nothing is written there): set DOORY_FRONTEND to its `frontend/`.
 * Without it, the `frontend/` this folder is in is used (after `npm ci` and `python scripts/build-catalog.py`).
 */
import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const here = dirname(fileURLToPath(import.meta.url))
export const root = resolve(here, '..') // frontend/templates-golden
export const app = resolve(process.env.DOORY_FRONTEND ?? join(root, '..'))
export const need = createRequire(join(app, 'package.json'))

export async function startServer(port) {
  const { createServer } = await import(pathToFileURL(join(dirname(need.resolve('vite/package.json')), 'dist/node/index.js')).href)
  const react = (await import(pathToFileURL(need.resolve('@vitejs/plugin-react')).href)).default
  const catalog = join(app, 'public', 'catalog')
  if (!existsSync(join(catalog, 'fonts', 'index.json'))) throw new Error(`No font catalogue in ${catalog}`)
  const readFonts = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [])
  const extra = readFonts(join(root, 'fonts', 'index.json'))
  const shipped = readFonts(join(catalog, 'fonts', 'index.json')).filter((f) => !extra.some((e) => e.family === f.family))
  const fontIndex = JSON.stringify([...shipped, ...extra]).replace(/"url":"fonts\//g, '"url":"/__catalog/fonts/')
  const send = (res, type, body) => {
    res.setHeader('content-type', type)
    res.end(body)
  }
  const files = (dir, pattern, type) => (req, res, next) => {
    const name = (req.url ?? '').split('?')[0].replace(/^\//, '')
    if (!pattern.test(name) || !existsSync(join(dir, name))) return next()
    send(res, type, readFileSync(join(dir, name)))
  }
  const server = await createServer({
    root: app,
    configFile: false,
    logLevel: 'warn',
    cacheDir: join(tmpdir(), `golden-templates-vite-${port}`),
    plugins: [
      react(),
      {
        name: 'golden-templates',
        configureServer(s) {
          s.middlewares.use('/__fonts/catalog.json', (_req, res) => send(res, 'application/json', fontIndex))
          s.middlewares.use('/__catalog/fonts', (req, res, next) => {
            const name = (req.url ?? '').split('?')[0].replace(/^\//, '')
            if (!/^[a-z0-9-]+\/[a-z0-9-]+\.woff2$/.test(name)) return next()
            const own = join(root, 'fonts', name)
            send(res, 'font/woff2', readFileSync(existsSync(own) ? own : join(catalog, 'fonts', name)))
          })
          s.middlewares.use('/media/templates/photos', files(join(root, 'photos'), /^[a-z0-9-]+\.webp$/, 'image/webp'))
          s.middlewares.use('/media/templates/photos', files(join(app, '..', 'backend', 'data', 'templates', 'photos'), /^[a-z0-9-]+\.webp$/, 'image/webp'))
          s.middlewares.use('/__documents', files(join(root, 'documents'), /^[a-z0-9-]+\.json$/, 'application/json'))
          s.middlewares.use('/__page', (req, res, next) => {
            const name = (req.url ?? '').split('?')[0].replace(/^\//, '')
            if (!/^(harness|editor)$/.test(name)) return next()
            const entry = `/@fs/${join(here, name === 'harness' ? 'harness.ts' : 'editor.tsx').replace(/\\/g, '/')}`
            const html = `<!doctype html><html lang="vi"><head><meta charset="UTF-8"><title>Golden templates</title></head><body><div id="root"></div><script type="module" src="${entry}"></script></body></html>`
            void s.transformIndexHtml(`/__page/${name}`, html).then((out) => send(res, 'text/html', out))
          })
        },
      },
    ],
    resolve: {
      alias: { '@': join(app, 'src') },
      // This folder may live outside the installed checkout: resolve its packages from that checkout.
      dedupe: ['react', 'react-dom', 'fabric'],
    },
    optimizeDeps: { entries: [], include: ['fabric', 'react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'mp4-muxer', 'webm-muxer', 'gifenc'] },
    server: { port, strictPort: true, host: '127.0.0.1', fs: { allow: [app, join(app, '..'), root] } },
  })
  await server.listen()
  return server
}
