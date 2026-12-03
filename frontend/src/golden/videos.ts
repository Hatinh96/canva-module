/**
 * Videos of the CMS library (Kho tệp; an advertiser's Tệp của tôi) as clips of a design.
 *
 * A design keeps `cms-video:<asset id>` for the clip and `cms-poster:<asset id>` for its still. The CMS answers each
 * clip with a signed address of this origin under `/content/providers/…` (`GET /v1/designs/media/{id}/video`): the web
 * server streams the file with byte ranges, so the editor's `<video>` seeks without downloading it all, and the
 * exporter reads its frames without a cross-origin taint. The library keeps no still of a video, so the poster is drawn
 * here from a frame of the clip. The clip's sound is read from the same file (`audioUrl`): the editor decodes its
 * audio track for the mix; a clip without one, or a file over 25 MB, stays silent.
 */
import type { AssetRef, VideoService } from '@/types/adapter'
import type { Page, StockVideoPage, VideoInfo } from '@/types/api'
import { CmsError, apiBase, selectionHeaders } from './api'
import { sendToLibrary } from './library'
import { acceptLibraryScheme } from '@/editor/librarySources'

export const VIDEO_SCHEME = 'cms-video:'
export const POSTER_SCHEME = 'cms-poster:'
// A clip of the library and its sound are kept by id; the editor asks `resolveLibraryVideoSrc` for the address.
acceptLibraryScheme(VIDEO_SCHEME)
/** What the CMS answers per page of `GET /v1/designs/media?kind=video`. */
const PAGE = 60
/** A signed address lasts a day; it is asked again well before. */
const ADDRESS_MS = 12 * 60 * 60 * 1000
/** Where in a clip its still is taken, ms (a first frame is often black). */
const POSTER_AT_MS = 500
/** The editor decodes a clip's sound from the whole file; past this (its audio limit, 25 MB) the clip is placed silent. */
export const MAX_SOUND_FILE_BYTES = 25 * 1024 * 1024

export interface LibraryVideo {
  id: string
  name: string
  contentType: string
  width: number | null
  height: number | null
  bytes: number
  durationMs: number | null
  createdAt: string
}

const root = (advertiserId: string | null) => (advertiserId ? '/v1/ad-portal/designs/media' : '/v1/designs/media')
const idOf = (src: string, scheme: string): string | null => {
  if (!src.startsWith(scheme)) return null
  const id = src.slice(scheme.length)
  return /^[0-9a-f-]{36}$/i.test(id) ? id : null
}
export const videoIdOf = (src: string) => idOf(src, VIDEO_SCHEME)
export const posterIdOf = (src: string) => idOf(src, POSTER_SCHEME)

async function call(advertiserId: string | null, path: string): Promise<Response> {
  let response: Response
  try {
    response = await fetch(apiBase() + path, { credentials: 'include', headers: { Accept: 'application/json', ...selectionHeaders(!advertiserId) } })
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

/** The editor's asset for one library video: ready at once (the library holds it as it plays on screens). */
export function clipRef(file: Pick<LibraryVideo, 'id' | 'name' | 'width' | 'height' | 'durationMs' | 'bytes'>): AssetRef {
  const url = `${VIDEO_SCHEME}${file.id}`
  const poster = `${POSTER_SCHEME}${file.id}`
  return {
    id: file.id,
    url,
    thumbUrl: poster,
    width: file.width ?? 1920,
    height: file.height ?? 1080,
    name: file.name,
    kind: 'video',
    video: { status: 'ready', error: '', posterUrl: poster, audioUrl: file.bytes > 0 && file.bytes <= MAX_SOUND_FILE_BYTES ? url : '', durationMs: file.durationMs ?? 0, fps: 30, filmstrip: null },
  }
}

/** Addresses asked for in this tab, by asset id, with when they were asked. */
const addresses = new Map<string, { at: number; url: Promise<string> }>()

/** The same-origin address of a library video. */
export function videoAddress(advertiserId: string | null, id: string, now = Date.now()): Promise<string> {
  const known = addresses.get(id)
  if (known && now - known.at < ADDRESS_MS) return known.url
  const url = call(advertiserId, `${root(advertiserId)}/${encodeURIComponent(id)}/video`).then(async (response) => {
    const answer = (await response.json()) as { url?: unknown }
    // Only a path of this origin under the library's content: never another host.
    if (typeof answer.url !== 'string' || !answer.url.startsWith('/content/providers/') || answer.url.startsWith('//')) throw new CmsError(502, 'bad_address', 'CMS trả địa chỉ video không hợp lệ.')
    return answer.url
  })
  url.catch(() => addresses.delete(id))
  addresses.set(id, { at: now, url })
  return url
}

/** Stills drawn in this tab, by asset id. */
const posters = new Map<string, Promise<string>>()

/** A still of the clip at `POSTER_AT_MS` (or its middle when shorter), as an object URL of a JPEG. */
function drawPoster(address: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    video.muted = true
    video.preload = 'auto'
    video.playsInline = true
    const done = (error?: unknown) => {
      video.removeAttribute('src')
      video.load()
      if (error) reject(error instanceof Error ? error : new Error('Không đọc được video.'))
    }
    video.onerror = () => done(new Error('Không đọc được video.'))
    video.onloadedmetadata = () => {
      const seconds = Number.isFinite(video.duration) && video.duration > 0 ? Math.min(POSTER_AT_MS / 1000, video.duration / 2) : 0
      video.currentTime = seconds
    }
    video.onseeked = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = video.videoWidth || 1920
        canvas.height = video.videoHeight || 1080
        canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height)
        canvas.toBlob((blob) => {
          if (blob) resolve(URL.createObjectURL(blob))
          else reject(new Error('Không vẽ được ảnh của video.'))
          done()
        }, 'image/jpeg', 0.85)
      } catch (error) {
        done(error)
      }
    }
    video.src = address
  })
}

/** A `cms-video:` or `cms-poster:` source as a URL of this origin; null for anything else. */
export function resolveLibraryVideoSrc(advertiserId: string | null, src: string): Promise<string> | null {
  const clip = videoIdOf(src)
  if (clip) return videoAddress(advertiserId, clip)
  const id = posterIdOf(src)
  if (!id) return null
  let poster = posters.get(id)
  if (!poster) {
    poster = videoAddress(advertiserId, id).then(drawPoster)
    poster.catch(() => posters.delete(id))
    posters.set(id, poster)
  }
  return poster
}

/** The length and size of a local video file, read by the browser (for a clip just sent to the library). */
function probe(file: File): Promise<{ width: number; height: number; durationMs: number }> {
  return new Promise((resolve) => {
    const video = document.createElement('video')
    const url = URL.createObjectURL(file)
    const end = (value: { width: number; height: number; durationMs: number }) => {
      URL.revokeObjectURL(url)
      resolve(value)
    }
    video.preload = 'metadata'
    video.onloadedmetadata = () => end({ width: video.videoWidth, height: video.videoHeight, durationMs: Number.isFinite(video.duration) ? Math.round(video.duration * 1000) : 0 })
    video.onerror = () => end({ width: 0, height: 0, durationMs: 0 })
    video.src = url
  })
}

/**
 * The Videos tool over the library: its clips, newest first, and a file sent from the tool goes into the library
 * like any upload (MP4 or WebM; the CMS checks it). There is no stock of videos.
 */
export function libraryVideos(advertiserId: string | null): VideoService {
  const seen = new Map<string, AssetRef>()
  const info: VideoInfo = { enabled: true, max_upload_bytes: 2 * 1024 * 1024 * 1024, max_duration_ms: 3 * 60 * 60 * 1000, providers: [], all: [], default: 'all' } as VideoInfo
  return {
    info: async () => info,
    async list(page: number): Promise<Page<AssetRef>> {
      const offset = Math.max(0, (Math.max(1, page) - 1) * PAGE)
      const answer = (await (await call(advertiserId, `${root(advertiserId)}?${new URLSearchParams({ kind: 'video', offset: String(offset) })}`)).json()) as { files: LibraryVideo[]; more: boolean }
      const results = answer.files.map((file) => {
        const ref = clipRef(file)
        seen.set(ref.id, ref)
        return ref
      })
      return { count: offset + results.length + (answer.more ? 1 : 0), next: answer.more ? String(page + 1) : null, previous: page > 1 ? String(page - 1) : null, results }
    },
    async get(id: string): Promise<AssetRef> {
      const known = seen.get(id)
      if (known) return known
      throw new CmsError(404, 'not_found', 'Không thấy video này trong Kho tệp.')
    },
    async upload(file: File, options): Promise<AssetRef> {
      const type = file.type.split(';')[0]
      if (type !== 'video/mp4' && type !== 'video/webm') throw new CmsError(415, 'unsupported', 'Kho tệp nhận video MP4 hoặc WebM.')
      const [id, size] = await Promise.all([sendToLibrary(advertiserId, file, file.name, options?.onProgress), probe(file)])
      const ref = clipRef({ id, name: file.name, width: size.width || null, height: size.height || null, durationMs: size.durationMs || null, bytes: file.size })
      seen.set(id, ref)
      return ref
    },
    async search(): Promise<StockVideoPage> {
      return { configured: false, provider: 'all', total: 0, next_page: null, results: [] } as unknown as StockVideoPage
    },
    async importVideo(): Promise<AssetRef> {
      throw new CmsError(400, 'no_stock', 'Designer không có kho video có sẵn.')
    },
  }
}
