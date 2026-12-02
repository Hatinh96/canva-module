/**
 * Opens built templates in the real editor and checks that every object loads: `node templates-golden/tools/open.mjs
 * [--shots <dir>] [--port 5480] [slug …]` (no slug: all of the manifest).
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { need, root, startServer } from './server.mjs'

const args = process.argv.slice(2)
const take = (name) => {
  const at = args.indexOf(name)
  return at < 0 ? null : args.splice(at, 2)[1]
}
const shots = take('--shots')
const port = Number(take('--port') ?? 5480)
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'))
const slugs = args.length ? args : manifest.templates.map((t) => t.slug)
if (shots) mkdirSync(resolve(shots), { recursive: true })

const playwright = await import(pathToFileURL(need.resolve('@playwright/test')).href)
const chromium = playwright.chromium ?? playwright.default.chromium
const server = await startServer(port)
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
let bad = 0
try {
  for (const slug of slugs) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && errors.push(m.text()))
    const want = JSON.parse(readFileSync(join(root, 'documents', `${slug}.json`), 'utf8')).pages[0].objects.length
    await page.goto(`http://127.0.0.1:${port}/__page/editor?slug=${slug}`)
    let got = -1
    try {
      await page.waitForFunction((n) => (window.__engine?.activeView?.()?.canvas.getObjects().length ?? -1) >= n, want, { timeout: 60_000 })
      got = want
    } catch {
      got = await page.evaluate(() => window.__engine?.activeView?.()?.canvas.getObjects().length ?? -1)
    }
    await page.waitForTimeout(800)
    if (shots) await page.screenshot({ path: join(resolve(shots), `${slug}.png`) })
    const ok = got >= want && errors.length === 0
    if (!ok) bad += 1
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${slug}: ${got}/${want} objects${errors.length ? ` — ${errors.slice(0, 3).join(' | ')}` : ''}`)
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
console.log(`${slugs.length - bad}/${slugs.length} opened cleanly`)
process.exit(bad ? 1 : 0)
