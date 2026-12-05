/**
 * Golden CMS store of the Designer. The Designer has no server of its own: designs are kept by the CMS
 * (`/v1/designs` for the organization's staff, `/v1/ad-portal/designs` for an advertiser's login), and the
 * person is whoever is signed in to the CMS in this browser (the CMS session cookie, same origin).
 */
import type { DoryDocument } from '@/types/document'
import { type BrandStore, createCmsBrand, createMemoryBrand } from './brand'

export interface DesignSummary {
  id: string
  title: string
  width: number
  height: number
  pageCount: number
  revision: number
  advertiserId: string | null
  channelId: string | null
  hasThumbnail: boolean
  createdAt: string
  updatedAt: string
}
export interface DesignList {
  designs: DesignSummary[]
  limits: { maxDesigns: number; maxDocumentBytes: number }
}
export interface DesignInput {
  title: string
  document: DoryDocument
  /** Base64 of a PNG, JPEG or WebP picture of the first page. */
  thumbnail?: string
}

/** A refusal of the CMS: its HTTP status, its code (`conflict`, `not_found`, `design_too_large`, …) and its own wording. */
export class CmsError extends Error {
  readonly status: number
  readonly code: string
  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'CmsError'
    this.status = status
    this.code = code
  }
}

export interface DesignStore {
  /** Set for an advertiser's login: the advertiser new designs are made for. */
  readonly advertiserId: string | null
  /** The brand kits of the same owner (`brand.ts`). */
  readonly brand: BrandStore
  list(): Promise<DesignList>
  get(id: string): Promise<{ design: DesignSummary; document: DoryDocument }>
  create(input: DesignInput): Promise<{ design: DesignSummary; document: DoryDocument }>
  save(id: string, expectedRevision: number, input: DesignInput): Promise<DesignSummary>
  remove(id: string): Promise<void>
  /** The picture of the first page as an object URL, or null when the design has none. The caller revokes it. */
  thumbnail(id: string): Promise<string | null>
  /** The same picture as bytes (a copy of the design takes it along), or null. */
  picture(id: string): Promise<Blob | null>
}

interface CmsWindow {
  __GOLDEN_CMS_CONFIG__?: { apiBaseUrl?: string }
}

export function apiBase(): string {
  return ((window as unknown as CmsWindow).__GOLDEN_CMS_CONFIG__?.apiBaseUrl ?? '').replace(/\/+$/, '')
}

/** The organization and channel the CMS web has selected in this browser (the keys of `cms-organization.ts`). */
export function selectionHeaders(withChannel: boolean): Record<string, string> {
  const headers: Record<string, string> = {}
  try {
    const organization = localStorage.getItem('golden-cms-organization-id')
    if (organization) headers['X-Golden-Organization-Id'] = organization
    // The CMS opens the Designer in a new tab and names the channel in the address; a tab opened by hand has only
    // what this browser tab remembers.
    const named = new URLSearchParams(location.search).get('channel')
    const channel = !withChannel ? null : named && /^[0-9a-f-]{36}$/i.test(named) ? named : sessionStorage.getItem(`golden-cms-channel:${organization ?? ''}`)
    if (channel) headers['X-Golden-Channel-Id'] = channel
  } catch {
    /* storage blocked: the CMS answers for the login's only organization */
  }
  return headers
}

const NO_SESSION = 'Phiên đăng nhập CMS đã hết. Mở CMS, đăng nhập lại rồi quay lại trang này.'

/** The store over HTTP. `advertiserId` set = the advertiser portal's routes. */
export function createCmsStore(advertiserId: string | null): DesignStore {
  const root = advertiserId ? '/v1/ad-portal/designs' : '/v1/designs'
  const headers = () => selectionHeaders(!advertiserId)

  async function call(method: string, path: string, body?: unknown): Promise<Response> {
    let response: Response
    try {
      response = await fetch(apiBase() + path, {
        method,
        credentials: 'include',
        headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers() },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    } catch {
      throw new CmsError(0, 'network', 'Không kết nối được CMS. Kiểm tra mạng rồi thử lại.')
    }
    if (response.ok) return response
    let code = 'error'
    let message = `CMS trả lời ${response.status}.`
    try {
      const answer = (await response.json()) as { error?: unknown; message?: unknown }
      if (typeof answer.error === 'string') code = answer.error
      if (typeof answer.message === 'string' && answer.message) message = answer.message
    } catch {
      /* not JSON (a gateway page) */
    }
    if (response.status === 401) message = NO_SESSION
    throw new CmsError(response.status, code, message)
  }
  const json = async <T>(method: string, path: string, body?: unknown): Promise<T> => (await call(method, path, body)).json() as Promise<T>
  const key = () => crypto.randomUUID()

  return {
    advertiserId,
    brand: createCmsBrand(advertiserId),
    list: () => json<DesignList>('GET', root),
    get: (id) => json('GET', `${root}/${encodeURIComponent(id)}`),
    create: (input) => json('POST', root, { ...input, ...(advertiserId ? { advertiserId } : {}), idempotencyKey: key() }),
    async save(id, expectedRevision, input) {
      const answer = await json<{ design: DesignSummary }>('PUT', `${root}/${encodeURIComponent(id)}`, { ...input, expectedRevision, idempotencyKey: key() })
      return answer.design
    },
    async remove(id) {
      await call('DELETE', `${root}/${encodeURIComponent(id)}`)
    },
    async thumbnail(id) {
      const picture = await this.picture(id)
      return picture && URL.createObjectURL(picture)
    },
    async picture(id) {
      try {
        return await (await call('GET', `${root}/${encodeURIComponent(id)}/thumbnail`)).blob()
      } catch {
        return null
      }
    },
  }
}

/**
 * The same store kept in this tab's memory, for the Vite dev server only (`?mock=1`): the CMS session cookie is
 * not available on localhost. It follows the CMS rules the Designer depends on (revisions, 409 on a stale save).
 */
export function createMemoryStore(advertiserId: string | null): DesignStore {
  const rows = new Map<string, { design: DesignSummary; document: DoryDocument; thumbnail?: string }>()
  const summarize = (id: string, input: DesignInput, revision: number, createdAt: string): DesignSummary => ({
    id,
    title: input.title.trim() || 'Thiết kế chưa đặt tên',
    width: input.document.width,
    height: input.document.height,
    pageCount: input.document.pages.length,
    revision,
    advertiserId,
    channelId: null,
    hasThumbnail: false,
    createdAt,
    updatedAt: new Date().toISOString(),
  })
  const row = (id: string) => {
    const found = rows.get(id)
    if (!found) throw new CmsError(404, 'not_found', 'Không tìm thấy thiết kế.')
    return found
  }
  return {
    advertiserId,
    brand: createMemoryBrand(),
    async list() {
      return { designs: [...rows.values()].map((r) => r.design).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), limits: { maxDesigns: advertiserId ? 50 : 500, maxDocumentBytes: 1_500_000 } }
    },
    async get(id) {
      const found = row(id)
      return { design: found.design, document: structuredClone(found.document) }
    },
    async create(input) {
      const id = crypto.randomUUID()
      const design = { ...summarize(id, input, 1, new Date().toISOString()), hasThumbnail: !!input.thumbnail }
      rows.set(id, { design, document: structuredClone(input.document), thumbnail: input.thumbnail })
      return { design, document: structuredClone(input.document) }
    },
    async save(id, expectedRevision, input) {
      const found = row(id)
      if (found.design.revision !== expectedRevision) throw new CmsError(409, 'conflict', 'Thiết kế đã được lưu ở nơi khác. Tải lại để xem bản mới nhất.')
      const thumbnail = input.thumbnail ?? found.thumbnail
      const design = { ...summarize(id, input, expectedRevision + 1, found.design.createdAt), hasThumbnail: !!thumbnail }
      rows.set(id, { design, document: structuredClone(input.document), thumbnail })
      return design
    },
    async remove(id) {
      row(id)
      rows.delete(id)
    },
    async thumbnail(id) {
      const picture = await this.picture(id)
      return picture && URL.createObjectURL(picture)
    },
    async picture(id) {
      const picture = rows.get(id)?.thumbnail
      return picture ? new Blob([Uint8Array.from(atob(picture), (c) => c.charCodeAt(0))]) : null
    },
  }
}
