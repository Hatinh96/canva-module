/**
 * Pictures of the CMS library (Kho tệp; an advertiser's Tệp của tôi) inside a design. The library's own links
 * point at the CMS content host, which a canvas may not read back, so a page holding them could not be exported.
 * A design keeps `cms-media:<asset id>` instead, and the Designer reads the picture through the CMS
 * (`GET /v1/designs/media/{id}`, same origin) each time it opens it.
 */
import type { Asset, Page } from '@/types/api'
import { CmsError, apiBase, selectionHeaders } from './api'

export const MEDIA_SCHEME = 'cms-media:'
/** What the CMS answers per page of `GET /v1/designs/media`. */
export const MEDIA_PAGE = 60

export interface LibraryPicture {
  id: string
  name: string
  contentType: string
  width: number | null
  height: number | null
  bytes: number
  createdAt: string
}

const root = (advertiserId: string | null) => (advertiserId ? '/v1/ad-portal/designs/media' : '/v1/designs/media')

export const mediaSrc = (id: string): string => `${MEDIA_SCHEME}${id}`
export function mediaIdOf(src: string): string | null {
  if (!src.startsWith(MEDIA_SCHEME)) return null
  const id = src.slice(MEDIA_SCHEME.length)
  return /^[0-9a-f-]{36}$/i.test(id) ? id : null
}

async function call(advertiserId: string | null, path: string): Promise<Response> {
  let response: Response
  try {
    response = await fetch(apiBase() + path, { credentials: 'include', headers: { Accept: 'application/json, image/*', ...selectionHeaders(!advertiserId) } })
  } catch {
    throw new CmsError(0, 'network', 'Không kết nối được CMS. Kiểm tra mạng rồi thử lại.')
  }
  if (response.ok) return response
  let message = `CMS trả lời ${response.status}.`
  let code = 'error'
  try {
    const answer = (await response.json()) as { error?: unknown; message?: unknown }
    if (typeof answer.error === 'string') code = answer.error
    if (typeof answer.message === 'string' && answer.message) message = answer.message
  } catch {
    /* not JSON */
  }
  throw new CmsError(response.status, code, message)
}

/** The library as the editor's "your images" list: page 1 is the newest `MEDIA_PAGE` pictures. */
export async function listLibraryPictures(advertiserId: string | null, page: number, q?: string): Promise<Page<Asset>> {
  const offset = Math.max(0, (Math.max(1, page) - 1) * MEDIA_PAGE)
  const query = new URLSearchParams({ offset: String(offset) })
  if (q?.trim()) query.set('q', q.trim())
  const answer = (await (await call(advertiserId, `${root(advertiserId)}?${query}`)).json()) as { files: LibraryPicture[]; more: boolean }
  const results = answer.files.map(
    (file): Asset => ({
      id: file.id,
      kind: 'image',
      name: file.name,
      url: mediaSrc(file.id),
      thumb_url: mediaSrc(file.id),
      width: file.width ?? 0,
      height: file.height ?? 0,
      size: file.bytes,
      mime: file.contentType,
      tags: [],
      attribution: null,
      created_at: file.createdAt,
    } as Asset),
  )
  return { count: offset + results.length + (answer.more ? 1 : 0), next: answer.more ? String(page + 1) : null, previous: page > 1 ? String(page - 1) : null, results }
}

/** Object URLs of the pictures read in this tab, by asset id: one read per picture. */
const read = new Map<string, Promise<string>>()

/** A `cms-media:` source as an object URL of this origin; anything else unchanged. */
export function resolveLibrarySrc(advertiserId: string | null, src: string): Promise<string> | null {
  const id = mediaIdOf(src)
  if (!id) return null
  let url = read.get(id)
  if (!url) {
    url = call(advertiserId, `${root(advertiserId)}/${encodeURIComponent(id)}`).then(async (response) => URL.createObjectURL(await response.blob()))
    // A failed read is tried again next time.
    url.catch(() => read.delete(id))
    read.set(id, url)
  }
  return url
}
