/**
 * Writes `documents/<slug>.json` and `thumbs/<slug>.webp` from `designs/*.ts`.
 *
 *   node templates-golden/tools/build.mjs [--only <design file>] [--shots <dir>] [--port 5470]
 *
 * With `--only` just that design file is built. A full run (no `--only`) also rewrites `manifest.json` and removes
 * documents no design makes any more. `--shots` writes a PNG of each template (long side 1600) for review.
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { need, root, startServer } from './server.mjs'

const args = process.argv.slice(2)
const option = (name) => {
  const at = args.indexOf(name)
  return at < 0 ? null : args[at + 1]
}
const only = option('--only')
const shots = option('--shots')
const port = Number(option('--port') ?? 5470)

/** Rounds every number to 3 decimals so the JSON does not carry floating point noise. */
const tidy = (v) =>
  typeof v === 'number' ? Math.round(v * 1000) / 1000 : Array.isArray(v) ? v.map(tidy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tidy(x)])) : v
const bytes = (dataUrl) => Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64')

const playwright = await import(pathToFileURL(need.resolve('@playwright/test')).href)
const chromium = playwright.chromium ?? playwright.default.chromium
const server = await startServer(port)
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
let failed = false
try {
  const page = await browser.newPage()
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(`[browser ${m.type()}] ${m.text()}`))
  page.on('pageerror', (e) => console.log(`[browser error] ${e.message}`))
  await page.goto(`http://127.0.0.1:${port}/__page/harness`)
  await page.waitForFunction(() => document.title === 'ready' || document.title.startsWith('failed'), undefined, { timeout: 180_000 })
  if ((await page.title()) !== 'ready') throw new Error(await page.title())
  const { templates, failures } = await page.evaluate((o) => window.__golden.generate(o), only)
  for (const failure of failures) console.log(`FAIL ${failure}`)
  failed = failures.length > 0
  const seen = new Set()
  for (const t of templates) {
    if (!/^[a-z0-9-]+$/.test(t.slug) || seen.has(t.slug)) throw new Error(`Bad or duplicate slug: ${t.slug}`)
    seen.add(t.slug)
  }
  mkdirSync(join(root, 'documents'), { recursive: true })
  mkdirSync(join(root, 'thumbs'), { recursive: true })
  if (shots) mkdirSync(resolve(shots), { recursive: true })
  for (const t of templates) {
    const doc = tidy(t.document)
    writeFileSync(join(root, 'documents', `${t.slug}.json`), `${JSON.stringify(doc)}\n`)
    let quality = 0.82
    let thumb
    do {
      thumb = bytes(await page.evaluate(([d, q]) => window.__golden.render(d, 520, 'image/webp', q), [doc, quality]))
      quality -= 0.08
    } while (thumb.length > 26 * 1024 && quality > 0.3)
    writeFileSync(join(root, 'thumbs', `${t.slug}.webp`), thumb)
    if (shots) writeFileSync(join(resolve(shots), `${t.slug}.png`), bytes(await page.evaluate((d) => window.__golden.render(d, 1600, 'image/png'), doc)))
  }
  console.log(`built ${templates.length} template(s), ${failures.length} failure(s)`)
  if (!only && !failed) {
    const { writeManifest } = await import('./manifest.mjs')
    writeManifest(templates.map((t) => ({ ...t, document: tidy(t.document) })))
    for (const dir of ['documents', 'thumbs']) {
      for (const name of readdirSync(join(root, dir))) if (!seen.has(name.replace(/\.(json|webp)$/, ''))) rmSync(join(root, dir, name))
    }
    console.log('manifest.json written')
  }
} finally {
  await browser.close()
  await server.close()
}
process.exit(failed ? 1 : 0)
