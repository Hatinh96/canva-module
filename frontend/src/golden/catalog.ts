/**
 * The Designer's catalogues (fonts, elements, templates, size presets), read from the static files of
 * `catalog/` beside the page (`public/catalog/`, written by `scripts/build-catalog.py`). There is no Doory server
 * behind the Designer, so searching, filtering and paging happen here, the way Doory's API does them
 * (`backend/apps/{fonts,elements,gallery}/filters.py`). Every file is read once and kept in memory.
 */
import type { EditorServices } from '@/types/adapter'
import type { ElementItem, ElementPack, ElementQuery, FontFamily, FontQuery, Page, TemplateCategory, TemplateDetail, TemplateQuery, TemplateSummary } from '@/types/api'
import type { DoryDocument } from '@/types/document'

/** Doory's page sizes (`backend/apps/core/pagination.py`). */
const PAGE_SIZE = 24
const MAX_PAGE_SIZE = 100
const MAX_SEARCH_WORDS = 8
/** Where a template document says its starter photos are (see `resolveCatalogSrc`). */
const TEMPLATE_PHOTOS = '/media/templates/photos/'

/**
 * The CMS serves everything under /assets/ as never-changing files, so a release names both the page
 * (`d-<commit>.html`) and its catalogue folder (`catalog-<commit>`) after the build. Elsewhere it is `catalog`.
 */
const CATALOG_DIR = (() => {
  const build = typeof location === 'undefined' ? null : /[/]d-([0-9a-f]{12})[.]html$/.exec(location.pathname)
  return build ? `catalog-${build[1]}` : 'catalog'
})()

/** The address of a catalogue file: relative to the page, so the folder works wherever the CMS serves the Designer. */
export function catalogUrl(path: string): string {
  return new URL(`${CATALOG_DIR}/${path}`, document.baseURI).href
}

const files = new Map<string, Promise<unknown>>()

/** A JSON file of the catalogue, fetched once; a failed read is forgotten so the panel's "Retry" asks again. */
function read<T>(path: string): Promise<T> {
  let file = files.get(path)
  if (!file) {
    file = fetch(catalogUrl(path), { credentials: 'same-origin' }).then((response) => {
      if (!response.ok) throw new Error(`catalog/${path}: HTTP ${response.status}`)
      return response.json() as Promise<unknown>
    })
    files.set(path, file)
    file.catch(() => files.delete(path))
  }
  return file as Promise<T>
}

const forget: Array<() => void> = []

/** Computes `load()` once and keeps the result (not a failure). */
function once<T>(load: () => Promise<T>): () => Promise<T> {
  let value: Promise<T> | null = null
  forget.push(() => (value = null))
  return () => {
    if (!value) {
      value = load()
      value.catch(() => (value = null))
    }
    return value
  }
}

function paginate<T>(rows: readonly T[], query: { page?: number; page_size?: number }): Page<T> {
  const size = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(query.page_size ?? PAGE_SIZE)))
  const page = Math.max(1, Math.floor(query.page ?? 1))
  const start = (page - 1) * size
  return {
    count: rows.length,
    next: start + size < rows.length ? `?page=${page + 1}` : null,
    previous: page > 1 ? `?page=${page - 1}` : null,
    results: rows.slice(start, start + size),
  }
}

/** Lower-case, accent-free, single-spaced (`backend/apps/elements/search.py`): "Biểu Đồ" finds "bieu do". */
export function fold(text: string): string {
  return text.normalize('NFKD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim()
}

function words(q: string | undefined): string[] {
  return [...new Set(fold(q ?? '').split(' ').filter(Boolean))].slice(0, MAX_SEARCH_WORDS)
}

/** Sorts by `key` for an `ordering` like `name` or `-name`; rows that compare equal keep their order. */
function ordered<T>(rows: T[], ordering: string | undefined, keys: Record<string, (row: T) => string | number>): T[] {
  const name = ordering?.replace(/^-/, '')
  const key = name ? keys[name] : undefined
  if (!key) return rows
  const sign = ordering?.startsWith('-') ? -1 : 1
  return [...rows].sort((a, b) => {
    const x = key(a)
    const y = key(b)
    return sign * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y)))
  })
}

/* ------------------------------------------------------------------------------------------------ fonts */

const fonts = once(async (): Promise<FontFamily[]> => {
  const rows = await read<Array<FontFamily & { source?: unknown }>>('fonts/index.json')
  return rows.map(({ source: _source, ...font }) => ({
    ...font,
    variants: font.variants.map((variant) => ({ ...variant, url: catalogUrl(variant.url), subsets: variant.subsets?.map((file) => ({ ...file, url: catalogUrl(file.url) })) })),
  }))
})

async function listFonts(query: FontQuery = {}): Promise<Page<FontFamily>> {
  const needle = fold(query.q ?? '')
  const rows = (await fonts()).filter((font) => (!needle || fold(font.family).includes(needle)) && (!query.category || font.category === query.category) && (!query.script || font.scripts.includes(query.script)))
  // The file is in popularity order (the API's default); every other order ends on the family name.
  return paginate(ordered(rows, query.ordering, { popularity: (font) => font.popularity, family: (font) => font.family }), query)
}

/* --------------------------------------------------------------------------------------------- elements */

interface IndexedElement {
  item: ElementItem
  name: string
  /** ` tag one tag two `: padded, so ` tag ` matches a whole tag. */
  tags: string
}

const packs = once(async (): Promise<ElementPack[]> => (await read<ElementPack[]>('elements/packs.json')).map((pack) => ({ ...pack, thumbnail_url: pack.thumbnail_url ? catalogUrl(pack.thumbnail_url) : null })))

const elements = once(async (): Promise<IndexedElement[]> =>
  (await read<ElementItem[]>('elements/items.json')).map((item) => ({ item: { ...item, svg_url: catalogUrl(item.svg_url) }, name: fold(item.name), tags: ` ${item.tags.map(fold).join(' ')} ` })),
)

/** How well one search word matches (`_word_score` of `search.py`); 0: not at all. */
function wordScore(row: IndexedElement, word: string): number {
  if (row.name === word) return 300
  if (row.name.startsWith(word)) return 200
  if (row.name.includes(` ${word}`)) return 150
  if (row.name.includes(word)) return 100
  if (row.tags.includes(` ${word} `)) return 60
  if (row.tags.includes(` ${word}`)) return 40
  if (row.tags.includes(word)) return 20
  return 0
}

async function listElements(query: ElementQuery = {}): Promise<Page<ElementItem>> {
  const search = words(query.q)
  const phrase = search.join(' ')
  const found: Array<{ row: IndexedElement; score: number; index: number }> = []
  ;(await elements()).forEach((row, index) => {
    const { item } = row
    if ((query.pack && item.pack.slug !== query.pack) || (query.kind && item.kind !== query.kind) || (query.style && item.style !== query.style)) return
    let score = 0
    for (const word of search) {
      const points = wordScore(row, word)
      if (points === 0) return
      score += points
    }
    if (search.length > 1) score += row.name === phrase ? 1000 : row.name.startsWith(phrase) ? 500 : row.name.includes(phrase) ? 150 : 0
    found.push({ row, score, index })
  })
  const ordering = query.ordering ?? (search.length > 0 ? 'relevance' : undefined)
  if (ordering === 'relevance') found.sort((a, b) => b.score - a.score || a.row.name.length - b.row.name.length || a.index - b.index)
  // The file is in pack order (`sort_order`, also what stands in for `created_at`: the catalogue has no dates).
  else if (ordering === '-sort_order' || ordering === '-created_at') found.reverse()
  else if (ordering === 'name' || ordering === '-name') found.sort((a, b) => (ordering === 'name' ? 1 : -1) * a.row.item.name.localeCompare(b.row.item.name) || a.index - b.index)
  return paginate(found.map((entry) => entry.row.item), query)
}

/* -------------------------------------------------------------------------------------------- templates */

interface TemplateRow extends TemplateSummary {
  description: string
}
interface TemplateIndex {
  categories: TemplateCategory[]
  templates: TemplateRow[]
}

const templateIndex = once(async (): Promise<TemplateIndex> => {
  const index = await read<{ categories: TemplateCategory[]; templates: Array<TemplateRow & { fonts?: unknown; photos?: unknown }> }>('templates/index.json')
  return {
    categories: index.categories,
    templates: index.templates.map(({ fonts: _fonts, photos: _photos, ...row }) => ({ ...row, thumbnail_url: row.thumbnail_url ? catalogUrl(row.thumbnail_url) : null })),
  }
})

const summary = ({ description: _description, ...row }: TemplateRow): TemplateSummary => row

async function listTemplates(query: TemplateQuery = {}): Promise<Page<TemplateSummary>> {
  // Every word must be in the title, the description or a tag (`TemplateFilter.filter_q`).
  const search = (query.q ?? '').split(/\s+/).filter(Boolean).slice(0, MAX_SEARCH_WORDS).map(fold)
  const rows = (await templateIndex()).templates.filter((row) => {
    if (query.category && row.category?.slug !== query.category) return false
    if (query.orientation && row.orientation !== query.orientation) return false
    if (query.preset && row.preset !== query.preset) return false
    if (query.featured !== undefined && row.is_featured !== query.featured) return false
    const text = search.length > 0 ? fold([row.title, row.description, ...row.tags].join(' ')) : ''
    return search.every((word) => text.includes(word))
  })
  // Doory's default order: featured first, then the most used, then the newest (the file's own order).
  const sorted = query.ordering
    ? ordered(rows, query.ordering, { title: (row) => row.title, use_count: (row) => row.use_count, created_at: (row) => row.created_at })
    : [...rows].sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || b.use_count - a.use_count)
  return paginate(sorted.map(summary), query)
}

/**
 * A stored `src` as an address the page can load. Template documents name their starter photos the way Doory serves
 * them (`/media/templates/photos/<name>.webp`); the Designer has them in `catalog/templates/photos/`. A design keeps
 * the name as it is (the editor does not save pictures inside a document beyond 64 KB), so this is asked on every load.
 */
export function resolveCatalogSrc(src: string): string {
  if (!src.startsWith(TEMPLATE_PHOTOS)) return src
  const name = src.slice(TEMPLATE_PHOTOS.length)
  return /^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/.test(name) ? catalogUrl(`templates/photos/${name}`) : src
}

async function getTemplate(slug: string): Promise<TemplateDetail> {
  const row = (await templateIndex()).templates.find((template) => template.slug === slug)
  if (!row) throw new Error(`No template called ${slug}.`)
  // A copy: the editor may change what it is given, and the next use starts from the file again.
  return { ...row, document: structuredClone(await read<DoryDocument>(`templates/${row.slug}.json`)) }
}

/* ------------------------------------------------------------------------------------------------ whole */

/** The size presets as `GET /size-presets/` answers them (the tree of `backend/data/size_presets.json`). */
export function sizePresetTree(): Promise<unknown> {
  return read<unknown>('size-presets.json')
}

export const catalogFonts: EditorServices['fonts'] = { list: listFonts }

export const catalogElements: EditorServices['elements'] = { packs, list: listElements }

export const catalogTemplates: EditorServices['templates'] = {
  categories: async () => (await templateIndex()).categories,
  list: listTemplates,
  get: getTemplate,
}

/** Tests: forget everything read so far. */
export function resetCatalogForTests(): void {
  files.clear()
  for (const reset of forget) reset()
}
