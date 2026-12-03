/**
 * The catalogue services against the real files of `public/catalog/` (written by `scripts/build-catalog.py`): the
 * page's `fetch` is served from the folder, as the CMS web serves it beside `designer.html`.
 */
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { http } from '@/lib/api/client'
import { buildCatalogue } from '@/lib/sizePresets/catalogue'
import { catalogElements, catalogFonts, catalogTemplates, catalogUrl, fold, resetCatalogForTests, resolveCatalogSrc } from './catalog'
import { installOfflineApi } from './offline'

const ROOT = `${resolve(process.cwd(), 'public')}/`
const TYPES: Record<string, string> = { json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2' }

/** What went to the network (everything the Designer did not answer in the page). */
const requested: string[] = []

async function serve(input: RequestInfo | URL): Promise<Response> {
  const url = new URL(input instanceof Request ? input.url : String(input), document.baseURI)
  requested.push(url.pathname)
  if (!url.pathname.startsWith('/catalog/')) return new Response('<!doctype html>', { status: 404 })
  try {
    const body = await readFile(ROOT + decodeURIComponent(url.pathname.slice(1)))
    return new Response(new Uint8Array(body), { headers: { 'Content-Type': TYPES[url.pathname.split('.').pop() ?? ''] ?? 'application/octet-stream' } })
  } catch {
    return new Response('', { status: 404 })
  }
}

const original = window.fetch

/** Doory's five families and the sixteen of `templates-golden/fonts/`. */
const FAMILIES = ['Anton', 'Baloo 2', 'Bangers', 'Be Vietnam Pro', 'Caveat', 'Charm', 'Dancing Script', 'Fraunces', 'Great Vibes', 'Inter', 'Lobster', 'Lora', 'Montserrat', 'Nunito', 'Oswald', 'Pacifico', 'Patrick Hand', 'Paytone One', 'Playfair Display', 'Plus Jakarta Sans', 'Quicksand']

beforeAll(() => {
  window.fetch = vi.fn(serve) as typeof fetch
  installOfflineApi()
})
afterAll(() => {
  window.fetch = original
})
beforeEach(() => {
  requested.length = 0
  resetCatalogForTests()
})

describe('catalogue: elements', () => {
  it('lists the packs with a preview and a licence', async () => {
    const packs = await catalogElements.packs()
    // The Golden sticker packs, then the open-licence packs, then Doory's.
    const slugs = packs.map((pack) => pack.slug)
    expect(slugs.slice(0, 8).every((slug) => slug.startsWith('golden-'))).toBe(true)
    expect(slugs.slice(8, 11)).toEqual(['open-fluent-emoji', 'open-tabler-outline', 'open-phosphor-fill'])
    expect(slugs.slice(11)).toEqual(['basic-shapes', 'lines-dividers', 'frames-masks', 'arrows-callouts', 'backgrounds-patterns', 'frames-badges', 'dividers-borders', 'speech-bubbles', 'social-media', 'sale-promo', 'charts', 'doodle-accents'])
    for (const pack of packs) {
      expect(pack.license).toBe(pack.slug.startsWith('golden-') ? 'LicenseRef-Golden-CMS' : pack.slug.startsWith('open-') ? 'MIT' : 'CC0-1.0')
      expect(pack.thumbnail_url).toMatch(/^http:\/\/localhost(:\d+)?\/catalog\/elements\/.+\.svg$/)
    }
    expect(packs.reduce((total, pack) => total + pack.element_count, 0)).toBe((await catalogElements.list({ page_size: 1 })).count)
  })

  it('pages through every element once, in pack order', async () => {
    const seen = new Set<string>()
    let page = 1
    for (;;) {
      const answer = await catalogElements.list({ page, page_size: 36 })
      for (const item of answer.results) seen.add(item.id)
      if (!answer.next) break
      expect(answer.results).toHaveLength(36)
      page += 1
    }
    expect(seen.size).toBe(1422) // 220 Golden, 630 open-licence, 572 Doory
    expect((await catalogElements.list({ page: 99 })).results).toEqual([])
  })

  it('filters by pack and kind, and each file is an SVG', async () => {
    const lines = await catalogElements.list({ kind: 'line', page_size: 100 })
    expect(lines.count).toBe(80)
    expect(new Set(lines.results.map((item) => item.pack.slug))).toEqual(new Set(['lines-dividers', 'dividers-borders']))
    const charts = await catalogElements.list({ pack: 'charts', page_size: 100 })
    expect(charts.count).toBe(46)
    const svg = await (await fetch(charts.results[0].svg_url)).text()
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true)
    expect(charts.results[0].width).toBeGreaterThan(0)
  })

  it('searches names and tags, best match first, without accents or case', async () => {
    const hearts = await catalogElements.list({ q: 'HeArt' })
    expect(hearts.count).toBeGreaterThan(0)
    expect(hearts.results[0].name).toBe('Heart')
    for (const item of hearts.results) expect(fold(`${item.name} ${item.tags.join(' ')}`)).toContain('heart')
    expect((await catalogElements.list({ q: 'arrow right' })).results[0].name).toMatch(/^Arrow Right/)
    expect((await catalogElements.list({ q: 'zzzz' })).count).toBe(0)
    expect((await catalogElements.list({ q: 'heart', pack: 'charts' })).count).toBe(0)
  })
})

describe('catalogue: templates', () => {
  it('lists the categories that have templates', async () => {
    const categories = await catalogTemplates.categories()
    expect(categories.reduce((total, category) => total + category.template_count, 0)).toBe(206)
    expect(categories.every((category) => category.template_count > 0)).toBe(true)
  })

  it('lists, filters and searches the templates', async () => {
    const all = await catalogTemplates.list({ page_size: 100 }) // 100 is the most a page holds
    expect(all.count).toBe(206) // 196 Golden, then Doory's 10
    const slugs: string[] = []
    for (let page = 1; ; page += 1) {
      const answer = await catalogTemplates.list({ page, page_size: 100 })
      slugs.push(...answer.results.map((template) => template.slug))
      if (!answer.next) break
    }
    expect(new Set(slugs).size).toBe(206)
    expect(all.results[0].is_featured).toBe(true)
    const doory = ['modern-pitch-deck', 'serif-quote-card', 'bold-sale-announcement']
    for (const slug of doory) expect(slugs.indexOf(slug)).toBeGreaterThanOrEqual(196)
    expect(all.results.every((template) => template.thumbnail_url?.endsWith(`/catalog/templates/thumbs/${template.slug}.webp`))).toBe(true)
    expect('description' in all.results[0]).toBe(false)
    expect((await catalogTemplates.list({ category: 'social-media' })).count).toBe(3)
    expect((await catalogTemplates.list({ orientation: 'square', page_size: 100 })).results.map((template) => template.slug)).toEqual(expect.arrayContaining(['bold-sale-announcement', 'serif-quote-card']))
    expect((await catalogTemplates.list({ q: 'pitch investor' })).results.map((template) => template.slug)).toEqual(['modern-pitch-deck'])
    expect((await catalogTemplates.list({ page: 35, page_size: 6 })).results).toHaveLength(2)
  })

  it('gives a template whose photos resolve to files of the catalogue', async () => {
    const deck = await catalogTemplates.get('modern-pitch-deck')
    expect(deck.document.pages).toHaveLength(3)
    expect(deck.page_count).toBe(3)
    const photos = JSON.stringify(deck.document).match(/\/media\/templates\/photos\/[a-z0-9-]+\.webp/g) ?? []
    expect(photos).toEqual(['/media/templates/photos/deck-architecture.webp'])
    const address = resolveCatalogSrc(photos[0] ?? '')
    expect(address).toBe(catalogUrl('templates/photos/deck-architecture.webp'))
    expect((await fetch(address)).headers.get('Content-Type')).toBe('image/webp')
    for (const other of ['data:image/png;base64,AAAA', 'https://example.test/a.png', '/media/templates/photos/../x.webp', '/media/uploads/a.webp']) expect(resolveCatalogSrc(other)).toBe(other)
    // The next use starts from the file again, whatever the editor did to the first copy.
    deck.document.pages.length = 0
    expect((await catalogTemplates.get('modern-pitch-deck')).document.pages).toHaveLength(3)
    await expect(catalogTemplates.get('no-such-template')).rejects.toThrow()
  })
})

describe('catalogue: fonts', () => {
  it('lists the bundled families with files that exist', async () => {
    const fonts = await catalogFonts.list({ page_size: 40 })
    expect(fonts.results.map((font) => font.family).sort()).toEqual(FAMILIES)
    for (const font of fonts.results) {
      expect(font.variants.length).toBeGreaterThan(0)
      for (const variant of font.variants) {
        expect(variant.url).toBe(variant.subsets?.[0].url)
        for (const file of variant.subsets ?? []) expect(font.unicode_ranges?.[file.subset]).toMatch(/^U\+/)
      }
      expect((await fetch(font.variants[0].url)).ok).toBe(true)
    }
  })

  it('filters by name, category and script', async () => {
    expect((await catalogFonts.list({ q: 'inter' })).results.map((font) => font.family)).toEqual(['Inter'])
    expect((await catalogFonts.list({ category: 'handwriting' })).results.map((font) => font.family).sort()).toEqual(['Caveat', 'Charm', 'Dancing Script', 'Great Vibes', 'Pacifico', 'Patrick Hand'])
    expect((await catalogFonts.list({ script: 'vietnamese' })).results.map((font) => font.family).sort()).toEqual(FAMILIES.filter((family) => family !== 'Caveat'))
    expect((await catalogFonts.list({ script: 'thai' })).count).toBe(0)
  })
})

describe("Doory's direct server calls, answered in the page", () => {
  it('serves the size presets to the size picker', async () => {
    const catalogue = buildCatalogue(await http.get<unknown>('/size-presets/'))
    expect(catalogue?.presets.length).toBeGreaterThan(1000)
    expect(requested).toEqual(['/catalog/size-presets.json'])
  })

  it('keeps pinned sizes in the browser and offers no font weights to download', async () => {
    await expect(http.get('/size-presets/mine/')).rejects.toMatchObject({ status: 401 })
    expect(await http.get('/fonts/weights/', { query: { family: 'Inter' } })).toEqual({ enabled: false, weights: [] })
    await expect(http.post('/fonts/weights/', { json: { family: 'Inter', weight: 700, style: 'normal' } })).rejects.toMatchObject({ status: 404, code: 'not_found' })
    expect(requested).toEqual([])
  })

  it('answers the catalogue routes and an empty audio library', async () => {
    expect((await http.get<{ count: number }>('/elements/', { query: { kind: 'frame', page_size: 5 } })).count).toBe(69)
    expect(await http.get<unknown[]>('/template-categories/')).toHaveLength(30)
    expect((await http.get<{ slug: string }>('/templates/serif-quote-card/')).slug).toBe('serif-quote-card')
    await expect(http.get('/templates/nothing/')).rejects.toMatchObject({ status: 404 })
    expect((await http.get<{ features: { stock_photos: boolean } }>('/config/')).features.stock_photos).toBe(false)
    expect(await (await fetch('/media/audio/index.json')).json()).toMatchObject({ schema: 1, tracks: [] })
  })

  it('leaves every other address to the network', async () => {
    expect((await fetch('/api/v1/designs/')).status).toBe(404)
    expect((await fetch('/v1/designs')).status).toBe(404)
    expect((await fetch(catalogUrl('index.json'))).ok).toBe(true)
    expect(requested).toEqual(['/api/v1/designs/', '/v1/designs', '/catalog/index.json'])
  })
})
