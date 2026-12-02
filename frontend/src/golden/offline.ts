/**
 * The Designer has no Doory server. A few parts of the editor still ask one directly (`/api/v1/…` through
 * `@/lib/api/client`, and the audio library's `/media/audio/index.json`) instead of through the adapter; on the CMS
 * origin those addresses belong to nobody. `installOfflineApi()` answers them in the page, from the static catalogue
 * where there is one, so nothing is sent and nothing shows an error:
 *
 *   GET /api/v1/size-presets/         the catalogue's size presets (the editor's size picker and "Resize")
 *   *   /api/v1/size-presets/mine/    401: pinned and recent sizes stay in this browser (`sizePresets/choices.ts`)
 *   GET /api/v1/fonts/weights/        no weights to download (the weight menu of the text toolbar)
 *   GET /api/v1/fonts/, /fonts/mine/  the catalogue's fonts; no uploaded fonts
 *   GET /api/v1/elements/…, /templates/…, /template-categories/   the catalogue
 *   GET /api/v1/config/               Doory's defaults: no optional server feature
 *   GET /api/v1/auth/csrf/            nothing to do
 *   GET /media/audio/index.json       an empty audio library
 *
 * Only these addresses on the page's own origin are answered; every other request (the CMS's own `/v1/…` among them)
 * goes to the network untouched. Doory's standalone build never imports this file.
 */
import { DEFAULT_CONFIG } from '@/lib/api/config'
import type { ElementKind, ElementQuery, FontCategory, FontQuery, TemplateQuery } from '@/types/api'
import { catalogElements, catalogFonts, catalogTemplates, sizePresetTree } from './catalog'

const API = '/api/v1'
const AUDIO_CATALOGUE = '/media/audio/index.json'

const json = (body: unknown, status = 200): Response => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
/** Doory's error envelope, so `ApiError` carries a code and never the wording of a stray HTML page. */
const refusal = (status: number, code: string): Response => json({ error: { code, message: 'Not available in the Golden CMS Designer.' } }, status)

const text = (query: URLSearchParams, name: string): string | undefined => query.get(name) || undefined
const whole = (query: URLSearchParams, name: string): number | undefined => {
  const value = Number.parseInt(query.get(name) ?? '', 10)
  return Number.isFinite(value) ? value : undefined
}
const paging = (query: URLSearchParams) => ({ page: whole(query, 'page'), page_size: whole(query, 'page_size') })

/** The answer to `method path?query`, or null when the address is not one of Doory's that the Designer stands in for. */
async function answer(method: string, path: string, query: URLSearchParams): Promise<Response | null> {
  if (path === AUDIO_CATALOGUE) return method === 'GET' ? json({ schema: 1, release: '', tracks: [], packs: [] }) : null
  if (!path.startsWith(`${API}/`)) return null
  const route = path.slice(API.length)
  if (route === '/size-presets/mine/') return refusal(401, 'not_authenticated')
  if (route === '/auth/csrf/') return new Response(null, { status: 204 })
  const known = /^\/(size-presets|fonts|elements|templates|template-categories|config)\//.test(route)
  if (!known) return null
  if (method !== 'GET') return refusal(404, 'not_found')

  if (route === '/size-presets/') return json(await sizePresetTree())
  if (route === '/config/') return json(DEFAULT_CONFIG)
  if (route === '/fonts/weights/') return json({ enabled: false, weights: [] })
  if (route === '/fonts/mine/') return json({ count: 0, next: null, previous: null, results: [] })
  if (route === '/fonts/') {
    return json(await catalogFonts.list({ q: text(query, 'q'), category: text(query, 'category') as FontCategory | undefined, script: text(query, 'script'), ordering: text(query, 'ordering') as FontQuery['ordering'], ...paging(query) }))
  }
  if (route === '/elements/packs/') return json(await catalogElements.packs())
  if (route === '/elements/') {
    return json(
      await catalogElements.list({ q: text(query, 'q'), pack: text(query, 'pack'), kind: text(query, 'kind') as ElementKind | undefined, style: text(query, 'style') as ElementQuery['style'], ordering: text(query, 'ordering') as ElementQuery['ordering'], ...paging(query) }),
    )
  }
  if (route === '/template-categories/') return json(await catalogTemplates.categories())
  if (route === '/templates/') {
    const featured = query.get('featured')
    return json(
      await catalogTemplates.list({
        q: text(query, 'q'),
        category: text(query, 'category'),
        orientation: text(query, 'orientation') as TemplateQuery['orientation'],
        preset: text(query, 'preset'),
        featured: featured === null || featured === '' ? undefined : featured === 'true' || featured === '1',
        ordering: text(query, 'ordering') as TemplateQuery['ordering'],
        ...paging(query),
      }),
    )
  }
  const template = /^\/templates\/([^/]+)\/$/.exec(route)
  if (template) return catalogTemplates.get(decodeURIComponent(template[1])).then(json, () => refusal(404, 'not_found'))
  return refusal(404, 'not_found')
}

let installed = false

/** Wraps `window.fetch` once. Safe to call again. */
export function installOfflineApi(): void {
  if (installed || typeof window === 'undefined' || typeof window.fetch !== 'function') return
  installed = true
  const network = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    let url: URL
    let method: string
    try {
      url = new URL(input instanceof Request ? input.url : String(input), document.baseURI)
      method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase()
    } catch {
      return network(input, init)
    }
    if (url.origin !== window.location.origin || (!url.pathname.startsWith(`${API}/`) && url.pathname !== AUDIO_CATALOGUE)) return network(input, init)
    let response: Response | null
    try {
      response = await answer(method, url.pathname, url.searchParams)
    } catch {
      // A catalogue file that could not be read: what a server that is down would answer.
      response = refusal(503, 'server_error')
    }
    return response ?? network(input, init)
  }
}
