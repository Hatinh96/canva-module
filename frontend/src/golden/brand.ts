/**
 * Brand kits (the editor's Brand panel: colours, the fonts of the three text roles, logos) kept by the CMS, so
 * everyone of an organization designs with the same brand: `/v1/designs/brand-kits` for the organization's staff,
 * `/v1/ad-portal/designs/brand-kits` for an advertiser's login (its own kits only).
 *
 * A logo is a picture of the CMS library (`cms-media:<id>`) or, when the library cannot take it (SVG, GIF), a small
 * picture kept inside the kit (`data:image/…`): what `adapter.uploadAsset` answers either way.
 */
import type { EditorAdapter } from '@/types/adapter'
import type { Asset, BrandColor, BrandFont, BrandKit } from '@/types/api'
import { CmsError, apiBase, selectionHeaders } from './api'

export type BrandStore = NonNullable<EditorAdapter['services']['brand']>

/** A logo as the CMS keeps it. */
interface CmsLogo {
  id: string
  name: string
  url: string
  width: number
  height: number
  kind: string
}
/** A kit as the CMS answers it. */
export interface CmsKit {
  id: string
  name: string
  isDefault: boolean
  colors: BrandColor[]
  fonts: BrandFont[]
  logos: CmsLogo[]
  advertiserId: string | null
  createdAt: string
  updatedAt: string
}
/** What a create and a save send. */
export interface CmsKitInput {
  name: string
  isDefault: boolean
  colors: BrandColor[]
  fonts: BrandFont[]
  logos: CmsLogo[]
}

const ROLES: readonly BrandFont['role'][] = ['heading', 'subheading', 'body']
const side = (value: number): number => (Number.isFinite(value) ? Math.min(20_000, Math.max(0, Math.round(value))) : 0)

export function kitFromCms(kit: CmsKit): BrandKit {
  return {
    id: kit.id,
    name: kit.name,
    is_default: kit.isDefault,
    colors: kit.colors.map((c) => ({ id: c.id, name: c.name, hex: c.hex })),
    fonts: kit.fonts.filter((f) => ROLES.includes(f.role)).map((f) => ({ role: f.role, family: f.family })),
    logos: kit.logos.map(
      (l): Asset => ({ id: l.id, kind: l.kind === 'svg' ? 'svg' : 'image', name: l.name, url: l.url, thumb_url: l.url, width: l.width, height: l.height, size: 0, mime: '', tags: [], attribution: null, created_at: '' }),
    ),
    created_at: kit.createdAt,
    updated_at: kit.updatedAt,
  }
}

export function kitToCms(kit: BrandKit): CmsKitInput {
  return {
    name: kit.name.trim(),
    isDefault: kit.is_default,
    colors: kit.colors.map((c) => ({ id: c.id, name: c.name, hex: c.hex })),
    fonts: kit.fonts.map((f) => ({ role: f.role, family: f.family })),
    logos: kit.logos.map((l) => ({ id: l.id, name: l.name, url: l.url, width: side(l.width), height: side(l.height), kind: l.kind === 'svg' ? 'svg' : 'image' })),
  }
}

/** The kits over HTTP. `advertiserId` set = the advertiser portal's routes, and the advertiser a new kit is made for. */
export function createCmsBrand(advertiserId: string | null): BrandStore {
  const root = advertiserId ? '/v1/ad-portal/designs/brand-kits' : '/v1/designs/brand-kits'

  async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
    let response: Response
    try {
      response = await fetch(apiBase() + path, {
        method,
        credentials: 'include',
        headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...selectionHeaders(!advertiserId) },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    } catch {
      throw new CmsError(0, 'network', 'Không kết nối được CMS. Kiểm tra mạng rồi thử lại.')
    }
    if (response.ok) return (await response.json()) as T
    let code = 'error'
    let message = `CMS trả lời ${response.status}.`
    try {
      const answer = (await response.json()) as { error?: unknown; message?: unknown }
      if (typeof answer.error === 'string') code = answer.error
      if (typeof answer.message === 'string' && answer.message) message = answer.message
    } catch {
      /* not JSON (a gateway page) */
    }
    if (response.status === 401) message = 'Phiên đăng nhập CMS đã hết. Mở CMS, đăng nhập lại rồi quay lại trang này.'
    throw new CmsError(response.status, code, message)
  }

  return {
    async list() {
      return (await call<{ kits: CmsKit[] }>('GET', root)).kits.map(kitFromCms)
    },
    async save(kit) {
      const input = kitToCms(kit)
      const answer = kit.id
        ? await call<{ kit: CmsKit }>('PUT', `${root}/${encodeURIComponent(kit.id)}`, input)
        : await call<{ kit: CmsKit }>('POST', root, { ...input, ...(advertiserId ? { advertiserId } : {}), idempotencyKey: crypto.randomUUID() })
      return kitFromCms(answer.kit)
    },
    async remove(id) {
      await call<unknown>('DELETE', `${root}/${encodeURIComponent(id)}`)
    },
  }
}

/**
 * The same kits kept in this tab's memory, for the Vite dev server only (`?mock=1`). It follows the CMS rules the
 * panel depends on: the first kit is the default, and only one kit is.
 */
export function createMemoryBrand(): BrandStore {
  const rows = new Map<string, BrandKit>()
  const copy = (kit: BrandKit): BrandKit => structuredClone(kit)
  return {
    async list() {
      return [...rows.values()].map(copy)
    },
    async save(kit) {
      const now = new Date().toISOString()
      const known = kit.id ? rows.get(kit.id) : undefined
      if (kit.id && !known) throw new CmsError(404, 'not_found', 'Không tìm thấy bộ thương hiệu.')
      const stored: BrandKit = { ...kitFromCms({ ...kitToCms(kit), id: known?.id ?? crypto.randomUUID(), advertiserId: null, createdAt: known?.created_at ?? now, updatedAt: now }), is_default: kit.is_default || (!known && rows.size === 0) }
      if (stored.is_default) for (const [id, other] of rows) rows.set(id, { ...other, is_default: false })
      rows.set(stored.id, stored)
      return copy(stored)
    },
    async remove(id) {
      if (!rows.delete(id)) throw new CmsError(404, 'not_found', 'Không tìm thấy bộ thương hiệu.')
    },
  }
}
