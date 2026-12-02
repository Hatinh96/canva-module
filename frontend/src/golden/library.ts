/**
 * Exported pictures and videos go into the CMS library (Kho tệp; an advertiser's Tệp của tôi) through the CMS's
 * own upload routes: reserve (`POST /v1/uploads`), send the bytes (whole, or 4 MB parts when the CMS says the
 * upload is resumable), finalize, and for the staff ask the CMS to check the file (`/v1/media/verify`).
 */
import { CmsError, apiBase, selectionHeaders } from './api'

/** What the CMS library plays: the types its upload accepts. */
const LIBRARY_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/webm'])
const PART_BYTES = 4 * 1024 * 1024

export interface Channel {
  id: string
  name: string
}

/**
 * The channels a staff file can go into, when the CMS needs one chosen: empty when a channel is already selected
 * (in the CMS or in the address) or the organization has no channels.
 */
export async function channelsToChoose(): Promise<Channel[]> {
  if (selectionHeaders(true)['X-Golden-Channel-Id']) return []
  try {
    const response = await fetch(apiBase() + '/v1/channels', { credentials: 'include', headers: { Accept: 'application/json', ...selectionHeaders(false) } })
    if (!response.ok) return []
    const answer = (await response.json()) as { channels?: { id?: unknown; name?: unknown }[] }
    return (answer.channels ?? []).flatMap((c) => (typeof c.id === 'string' && typeof c.name === 'string' ? [{ id: c.id, name: c.name }] : []))
  } catch {
    return []
  }
}

export const libraryTakes = (blob: Blob): boolean => LIBRARY_TYPES.has(blob.type.split(';')[0])

async function sha256Hex(blob: Blob): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Sends one exported file to the library and answers the id the CMS gave it. `onProgress` gets 0..1. */
export async function sendToLibrary(advertiserId: string | null, blob: Blob, name: string, onProgress?: (fraction: number) => void, channelId?: string | null): Promise<string> {
  const root = advertiserId ? '/v1/ad-portal/uploads' : '/v1/uploads'
  const type = blob.type.split(';')[0]
  // A file of the staff belongs to one channel: the one chosen in the dialog, else the CMS's selection.
  const headers = () => ({ ...selectionHeaders(!advertiserId), ...(!advertiserId && channelId ? { 'X-Golden-Channel-Id': channelId } : {}) })

  async function call(method: string, path: string, body?: unknown, raw?: Blob): Promise<Response> {
    let response: Response
    try {
      response = await fetch(apiBase() + path, {
        method,
        credentials: 'include',
        headers: { Accept: 'application/json', ...(raw ? { 'Content-Type': type } : body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers() },
        body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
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
    throw new CmsError(response.status, code, message)
  }

  onProgress?.(0)
  const digestSha256 = await sha256Hex(blob)
  const reservation = (await (
    await call('POST', root, { ...(advertiserId ? { advertiserId } : {}), kind: 'media', name, contentType: type, bytes: blob.size, digestSha256, idempotencyKey: crypto.randomUUID() })
  ).json()) as { uploadId: string; resumable?: boolean }
  const upload = `${root}/${encodeURIComponent(reservation.uploadId)}`
  try {
    if (reservation.resumable) {
      const checkpoint = (await (await call('GET', `${upload}/status`)).json()) as { offset?: number; state?: string }
      let offset = checkpoint.state === 'prepared' && Number.isSafeInteger(checkpoint.offset) ? (checkpoint.offset as number) : checkpoint.state === 'uploaded' ? blob.size : 0
      while (offset < blob.size) {
        const end = Math.min(blob.size, offset + PART_BYTES)
        await call('PUT', `${upload}/chunk?offset=${offset}`, undefined, blob.slice(offset, end, type))
        offset = end
        onProgress?.((offset / blob.size) * 0.95)
      }
    } else {
      await call('PUT', `${upload}/bytes`, undefined, blob)
      onProgress?.(0.95)
    }
    const made = (await (await call('POST', `${upload}/finalize`, { idempotencyKey: crypto.randomUUID() })).json()) as { assetId: string }
    // The staff's library shows a file as ready once the CMS has checked it; the check is the CMS's own job and
    // a failure of this request does not undo the upload.
    if (!advertiserId) await call('POST', '/v1/media/verify', { assetIds: [made.assetId], idempotencyKey: crypto.randomUUID() }).catch(() => undefined)
    onProgress?.(1)
    return made.assetId
  } catch (error) {
    // Free the space the reservation holds; the refusal itself is what the person is told.
    await call('POST', `${upload}/cancel`, {}).catch(() => undefined)
    throw error
  }
}
