/**
 * Chuyển một bố cục của trang Biên tập cũ trong CMS (`VideoProgram`, lưu trong trình duyệt) thành một thiết kế. Nhờ đó
 * "Sửa bố cục" của một danh sách phát mở được trong Designer và trang Biên tập cũ không còn cần nữa.
 *
 * Biên tập cũ có một dòng thời gian chung, mỗi lớp có lúc hiện và lúc ẩn. Designer chia theo trang: chỉ video có giờ riêng
 * trong trang, chữ và hình ở suốt trang. Nên dòng thời gian được cắt thành trang tại mỗi lúc có lớp hiện ra hoặc ẩn đi;
 * mỗi trang giữ các lớp đang hiện trong khoảng đó, video chạy tiếp từ đúng chỗ của nó. Hai video mờ chồng thành chuyển
 * trang "mờ dần". Không dùng React, không gọi mạng.
 */
import { SCHEMA_VERSION, type DocPage, type DoryDocument } from '@/types/document'
import { mediaSrc } from './media'
import { POSTER_SCHEME, VIDEO_SCHEME } from './videos'

export interface OldLayer {
  id: string
  name: string
  kind: 'video' | 'image' | 'text' | 'shape' | 'qr'
  x: number
  y: number
  width: number
  height: number
  startMs: number
  endMs: number
  assetId?: string
  fit?: 'contain' | 'cover'
  trimMs?: number
  volume?: number
  text?: string
  color?: string
  fontSize?: number
  bold?: boolean
  italic?: boolean
  align?: 'left' | 'center' | 'right'
  background?: string
  radius?: number
  opacity?: number
  locked?: boolean
  hidden?: boolean
  fadeInMs?: number
  fadeOutMs?: number
  font?: 'sans' | 'serif' | 'display' | 'mono'
  plate?: string
  outline?: string
  lineHeight?: number
  form?: 'rect' | 'ellipse' | 'triangle' | 'star'
  rotate?: 90 | 180 | 270
  angle?: number
  flipH?: boolean
  flipV?: boolean
  page?: string
}

export interface OldProgram {
  name: string
  width: number
  height: number
  durationMs: number
  background: string
  layers: OldLayer[]
  pages?: { id: string; name: string; durationMs: number; fadeMs?: number }[]
}

/** Cỡ thật và độ dài của tệp Kho tệp mà bố cục dùng; thiếu thì coi là 1920 × 1080. */
export type OldAssets = Record<string, { width?: number | null; height?: number | null; durationMs?: number | null }>

const MIN_PAGE_MS = 1000
const MAX_PAGE_MS = 600_000
const FONTS: Record<NonNullable<OldLayer['font']>, string> = {
  sans: '"Be Vietnam Pro", sans-serif',
  serif: '"Lora", serif',
  display: '"Oswald", sans-serif',
  mono: '"Inter", monospace',
}

/** Một bố cục cũ đọc từ JSON: đủ các phần bộ chuyển cần, không tin phần còn lại. */
export function readOldProgram(value: unknown): OldProgram | null {
  if (!value || typeof value !== 'object') return null
  const p = value as Partial<OldProgram>
  const size = (n: unknown): boolean => typeof n === 'number' && Number.isFinite(n) && n >= 16 && n <= 20_000
  if (!size(p.width) || !size(p.height) || typeof p.durationMs !== 'number' || !(p.durationMs > 0) || !Array.isArray(p.layers)) return null
  const number = (n: unknown): boolean => typeof n === 'number' && Number.isFinite(n)
  const layers = p.layers.filter((l): l is OldLayer => !!l && typeof l === 'object' && ['video', 'image', 'text', 'shape', 'qr'].includes(l.kind) && [l.x, l.y, l.width, l.height, l.startMs, l.endMs].every(number) && l.width > 0 && l.height > 0 && l.endMs > l.startMs)
  const pages = Array.isArray(p.pages) ? p.pages.filter((g) => !!g && typeof g.id === 'string' && number(g.durationMs) && g.durationMs > 0) : undefined
  return {
    name: typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 120) : 'Bố cục',
    width: p.width as number,
    height: p.height as number,
    durationMs: p.durationMs,
    background: typeof p.background === 'string' && /^#[0-9a-f]{6}$/i.test(p.background) ? p.background : '#000000',
    layers,
    pages: pages && pages.length > 0 ? pages : undefined,
  }
}

interface Segment {
  startMs: number
  endMs: number
  /** Mờ dần từ trang trước sang trang này, ms; 0 = cắt thẳng. */
  fadeMs: number
}

const isMedia = (l: OldLayer): boolean => (l.kind === 'video' || l.kind === 'image') && !!l.assetId

/**
 * Bỏ phần chồng của hai tệp mờ chồng: tệp trước dừng đúng lúc tệp sau bắt đầu, và chỗ nối được ghi là chuyển trang mờ
 * dần. Trả về các lớp đã chỉnh và những mốc có mờ dần.
 */
function untangleCrossfades(layers: OldLayer[]): { layers: OldLayer[]; fades: Map<number, number> } {
  const fades = new Map<number, number>()
  const out = layers.map((l) => ({ ...l }))
  for (const later of out) {
    if (!isMedia(later) || !later.fadeInMs) continue
    for (const earlier of out) {
      if (earlier === later || !isMedia(earlier) || earlier.startMs >= later.startMs) continue
      if (earlier.endMs > later.startMs && earlier.endMs <= later.startMs + later.fadeInMs + 1) {
        earlier.endMs = later.startMs
        fades.set(later.startMs, later.fadeInMs)
      }
    }
  }
  return { layers: out.filter((l) => l.endMs > l.startMs), fades }
}

/** Các khoảng của dòng thời gian, mỗi khoảng một trang: cắt tại mỗi mốc lớp hiện/ẩn, khoảng dưới 1 giây nhập vào khoảng trước. */
export function programSegments(program: OldProgram, layers: OldLayer[], fades: Map<number, number>): Segment[] {
  const end = program.durationMs
  const marks = new Set<number>([0, end])
  let at = 0
  const pageFades = new Map<number, number>()
  for (const page of program.pages ?? []) {
    if (at > 0 && page.fadeMs) pageFades.set(at, page.fadeMs)
    marks.add(at)
    at += page.durationMs
  }
  for (const l of layers) {
    if (l.hidden) continue
    marks.add(Math.min(end, Math.max(0, l.startMs)))
    marks.add(Math.min(end, Math.max(0, l.endMs)))
  }
  const sorted = [...marks].sort((a, b) => a - b)
  const segments: Segment[] = []
  for (let i = 0; i + 1 < sorted.length; i++) {
    const startMs = sorted[i]
    const endMs = sorted[i + 1]
    const last = segments[segments.length - 1]
    if (endMs - startMs < MIN_PAGE_MS && last) last.endMs = endMs
    else segments.push({ startMs, endMs, fadeMs: fades.get(startMs) ?? pageFades.get(startMs) ?? 0 })
  }
  // Khoảng đầu ngắn hơn 1 giây: nhập vào khoảng sau.
  if (segments.length > 1 && segments[0].endMs - segments[0].startMs < MIN_PAGE_MS) {
    segments[1].startMs = segments[0].startMs
    segments[1].fadeMs = 0
    segments.shift()
  }
  // Một trang dài nhất 10 phút.
  return segments.flatMap((s) => {
    const parts: Segment[] = []
    for (let from = s.startMs; from < s.endMs; from += MAX_PAGE_MS) parts.push({ startMs: from, endMs: Math.min(s.endMs, from + MAX_PAGE_MS), fadeMs: from === s.startMs ? s.fadeMs : 0 })
    return parts
  })
}

let counter = 0
const newId = (): string => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `import-${++counter}-${Date.now()}`)

const base = (l: OldLayer, type: string): Record<string, unknown> => ({
  id: newId(),
  name: l.name || undefined,
  type,
  originX: 'center',
  originY: 'center',
  left: l.x + l.width / 2,
  top: l.y + l.height / 2,
  stroke: null,
  strokeWidth: 0,
  strokeUniform: true,
  scaleX: 1,
  scaleY: 1,
  angle: ((l.angle ?? 0) + (l.rotate ?? 0)) % 360,
  flipX: !!l.flipH,
  flipY: !!l.flipV,
  opacity: Math.min(1, Math.max(0.05, (l.opacity ?? 100) / 100)),
  visible: true,
  ...(l.locked ? { locked: true } : {}),
})

function mediaObject(l: OldLayer, assets: OldAssets, segment: Segment): Record<string, unknown> {
  const id = l.assetId as string
  const natural = { width: Math.max(1, assets[id]?.width ?? 1920), height: Math.max(1, assets[id]?.height ?? 1080) }
  const cover = l.fit === 'cover'
  const scale = cover ? Math.max(l.width / natural.width, l.height / natural.height) : Math.min(l.width / natural.width, l.height / natural.height)
  const object: Record<string, unknown> = {
    ...base(l, 'image'),
    src: l.kind === 'video' ? `${POSTER_SCHEME}${id}` : mediaSrc(id),
    assetId: id,
    width: natural.width,
    height: natural.height,
    cropX: 0,
    cropY: 0,
    scaleX: scale,
    scaleY: scale,
    strokeUniform: false,
  }
  // Lấp đầy: khung của lớp là khung cắt, tệp phủ kín nó.
  if (cover) object.slot = { cx: l.x + l.width / 2, cy: l.y + l.height / 2, width: l.width, height: l.height, angle: object.angle }
  if (l.kind === 'video') {
    const from = Math.max(l.startMs, segment.startMs)
    const to = Math.min(l.endMs, segment.endMs)
    const trimStart = (l.trimMs ?? 0) + (from - l.startMs)
    const source = Math.max(trimStart + (to - from), assets[id]?.durationMs ?? 0)
    const volume = Math.min(1, Math.max(0, (l.volume ?? 0) / 100))
    Object.assign(object, {
      videoSrc: `${VIDEO_SCHEME}${id}`,
      videoDurationMs: source,
      videoStartMs: from - segment.startMs,
      videoTrimStartMs: trimStart,
      videoTrimEndMs: trimStart + (to - from),
      videoLoop: false,
      videoMuted: volume === 0,
      videoVolume: volume === 0 ? 1 : volume,
      videoSpeed: 1,
      // Mờ dần chỉ ở đầu và cuối thật của lớp, không ở chỗ trang cắt nó.
      videoFadeInMs: from === l.startMs && !segment.fadeMs ? (l.fadeInMs ?? 0) : 0,
      videoFadeOutMs: to === l.endMs ? (l.fadeOutMs ?? 0) : 0,
      videoHideBefore: true,
      videoHideAfter: true,
    })
  }
  return object
}

function textObject(l: OldLayer): Record<string, unknown> {
  const text = l.text ?? ''
  const fontSize = Math.max(4, l.fontSize ?? 48)
  const lineHeight = l.lineHeight && l.lineHeight > 0 ? l.lineHeight : 1.2
  const lines = Math.max(1, text.split('\n').length)
  const height = lines * fontSize * lineHeight
  return {
    ...base(l, 'textbox'),
    originX: 'left',
    originY: 'top',
    left: l.x,
    // Chữ đứng giữa khung theo chiều dọc, như Biên tập cũ vẽ.
    top: l.y + Math.max(0, (l.height - height) / 2),
    width: l.width,
    text,
    fontSize,
    fontWeight: l.bold ? 700 : 400,
    fontStyle: l.italic ? 'italic' : 'normal',
    fontFamily: FONTS[l.font ?? 'sans'],
    lineHeight,
    textAlign: l.align ?? 'center',
    fill: l.color ?? '#ffffff',
    textBackgroundColor: l.plate ?? '',
    ...(l.outline ? { stroke: l.outline, strokeWidth: Math.max(1, Math.round(fontSize / 24)), paintFirst: 'stroke' } : {}),
    styles: [],
    splitByGrapheme: false,
  }
}

function shapeObject(l: OldLayer): Record<string, unknown> {
  const fill = l.color ?? '#1780ff'
  const form = l.form ?? 'rect'
  if (form === 'ellipse') return { ...base(l, 'ellipse'), shapeKind: 'ellipse', rx: l.width / 2, ry: l.height / 2, width: l.width, height: l.height, fill }
  if (form === 'triangle') return { ...base(l, 'triangle'), shapeKind: 'triangle', width: l.width, height: l.height, fill }
  if (form === 'star') {
    const points = Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? 0.4 : 1
      const a = (Math.PI * i) / 5 - Math.PI / 2
      return { x: l.width / 2 + (Math.cos(a) * r * l.width) / 2, y: l.height / 2 + (Math.sin(a) * r * l.height) / 2 }
    })
    const xs = points.map((p) => p.x)
    const ys = points.map((p) => p.y)
    const width = Math.max(...xs) - Math.min(...xs)
    const height = Math.max(...ys) - Math.min(...ys)
    return { ...base(l, 'polygon'), points, width, height, top: l.y + (Math.min(...ys) + Math.max(...ys)) / 2, left: l.x + (Math.min(...xs) + Math.max(...xs)) / 2, fill, strokeLineJoin: 'round' }
  }
  const radius = Math.min(l.radius ?? 0, l.width / 2, l.height / 2)
  return { ...base(l, 'rect'), shapeKind: 'rect', rx: radius, ry: radius, width: l.width, height: l.height, fill }
}

function qrObject(l: OldLayer): Record<string, unknown> {
  const side = Math.min(l.width, l.height)
  return { ...base(l, 'image'), qr: { text: l.text || 'https://', fg: l.color ?? '#000000', bg: l.background ?? '#ffffff' }, width: 512, height: 512, cropX: 0, cropY: 0, scaleX: side / 512, scaleY: side / 512, strokeUniform: false }
}

function objectOf(l: OldLayer, assets: OldAssets, segment: Segment): Record<string, unknown> | null {
  if (l.kind === 'video' || l.kind === 'image') return l.assetId ? mediaObject(l, assets, segment) : null
  if (l.kind === 'text') return textObject(l)
  if (l.kind === 'qr') return qrObject(l)
  return shapeObject(l)
}

export interface ImportedProgram {
  title: string
  document: DoryDocument
  /** Những điều không chuyển được y nguyên, để nói cho người dùng. */
  notes: string[]
}

export function programToDocument(program: OldProgram, assets: OldAssets = {}): ImportedProgram {
  const visible = program.layers.filter((l) => !l.hidden)
  const { layers, fades } = untangleCrossfades(visible)
  const segments = programSegments(program, layers, fades)
  const notes: string[] = []
  if (program.layers.length > visible.length) notes.push(`${program.layers.length - visible.length} lớp đang ẩn không được chuyển.`)
  if (layers.some((l) => l.kind !== 'video' && ((l.fadeInMs ?? 0) > 0 || (l.fadeOutMs ?? 0) > 0))) notes.push('Mờ dần của chữ, ảnh và hình không được chuyển; dùng Hiệu ứng động để thêm lại.')
  const pages: DocPage[] = segments.map((segment) => {
    const middle = (segment.startMs + segment.endMs) / 2
    const objects = layers
      // Lớp có mặt ở giữa khoảng thì thuộc trang; video chỉ cần chạm vào khoảng.
      .filter((l) => (l.kind === 'video' ? l.startMs < segment.endMs && l.endMs > segment.startMs : l.startMs <= middle && l.endMs > middle))
      .map((l) => objectOf(l, assets, segment))
      .filter((o): o is Record<string, unknown> => o !== null)
    const page: DocPage = { id: newId(), background: { type: 'solid', color: program.background }, objects: objects as DocPage['objects'], durationSec: Math.max(1, Math.round((segment.endMs - segment.startMs) / 100) / 10) }
    if (segment.fadeMs > 0) page.transition = { preset: 'fade', durationMs: Math.min(3000, Math.max(200, segment.fadeMs)), easing: 'ease-in-out' } as DocPage['transition']
    return page
  })
  if (pages.length === 0) pages.push({ id: newId(), background: { type: 'solid', color: program.background }, objects: [] })
  return { title: program.name, document: { schemaVersion: SCHEMA_VERSION, width: Math.round(program.width), height: Math.round(program.height), unit: 'px', pages }, notes }
}

/* ------------------------------------------------------------------------------------------------
 * Trao tay từ trang CMS: cùng nguồn gốc, nên dùng chung localStorage.
 * ---------------------------------------------------------------------------------------------- */

/** CMS ghi yêu cầu vào đây rồi mở trang Thiết kế; Designer lấy ra một lần khi trang chủ hiện. */
export const IMPORT_KEY = 'golden-designer-import'
/** Danh sách phát nào đã có thiết kế nào (để "Sửa bố cục" lần sau mở lại đúng thiết kế đã sửa). */
export const LINKS_KEY = 'golden-designer-playlists'
const IMPORT_FRESH_MS = 5 * 60_000

export interface ImportRequest {
  program: OldProgram
  assets: OldAssets
  playlistId: string | null
  playlistName: string | null
}

const ID = /^[A-Za-z0-9._:-]{1,80}$/

/** Yêu cầu đang chờ, lấy ra và xóa đi; null khi không có, đã cũ hoặc không đọc được. */
export function takeImportRequest(storage: Pick<Storage, 'getItem' | 'removeItem'> = localStorage, now: number = Date.now()): ImportRequest | null {
  let raw: string | null = null
  try {
    raw = storage.getItem(IMPORT_KEY)
    if (raw !== null) storage.removeItem(IMPORT_KEY)
  } catch {
    return null
  }
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as { at?: unknown; program?: unknown; assets?: unknown; playlistId?: unknown; playlistName?: unknown }
    if (typeof value.at !== 'number' || now - value.at > IMPORT_FRESH_MS || now < value.at - 60_000) return null
    const program = readOldProgram(value.program)
    if (!program) return null
    const assets: OldAssets = {}
    if (value.assets && typeof value.assets === 'object') {
      for (const [id, info] of Object.entries(value.assets as Record<string, { width?: unknown; height?: unknown; durationMs?: unknown }>)) {
        if (!ID.test(id) || !info || typeof info !== 'object') continue
        const positive = (n: unknown): number | null => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : null)
        assets[id] = { width: positive(info.width), height: positive(info.height), durationMs: positive(info.durationMs) }
      }
    }
    return {
      program,
      assets,
      playlistId: typeof value.playlistId === 'string' && ID.test(value.playlistId) ? value.playlistId : null,
      playlistName: typeof value.playlistName === 'string' ? value.playlistName.slice(0, 120) : null,
    }
  } catch {
    return null
  }
}

type Links = Record<string, { designId: string; name: string }>

function readLinks(storage: Pick<Storage, 'getItem'>): Links {
  try {
    const value = JSON.parse(storage.getItem(LINKS_KEY) ?? '{}') as Links
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

/** Thiết kế đã làm cho danh sách phát này, nếu có. */
export function linkedDesign(playlistId: string, storage: Pick<Storage, 'getItem'> = localStorage): string | null {
  const id = readLinks(storage)[playlistId]?.designId
  return typeof id === 'string' && ID.test(id) ? id : null
}

export function linkPlaylist(playlistId: string, designId: string, name: string, storage: Pick<Storage, 'getItem' | 'setItem'> = localStorage): void {
  try {
    storage.setItem(LINKS_KEY, JSON.stringify({ ...readLinks(storage), [playlistId]: { designId, name } }))
  } catch {
    // Không ghi được: lần sau "Sửa bố cục" chuyển lại từ bố cục cũ.
  }
}

/** Danh sách phát mà thiết kế này thuộc về, để hộp "Tệp đã xuất" đề nghị cập nhật đúng danh sách. */
export function playlistOfDesign(designId: string | null, storage: Pick<Storage, 'getItem'> = localStorage): { playlistId: string; name: string } | null {
  if (!designId) return null
  for (const [playlistId, link] of Object.entries(readLinks(storage))) {
    if (link?.designId === designId && ID.test(playlistId)) return { playlistId, name: typeof link.name === 'string' ? link.name : '' }
  }
  return null
}

/**
 * Cỡ thật của mỗi tệp bố cục dùng, đọc từ chính ảnh (hoặc ảnh dừng của video) mà Designer sẽ vẽ: thiết kế ghi cỡ này
 * cùng đối tượng, sai cỡ thì hình bị cắt. Tệp không đọc được giữ cỡ CMS đưa (hoặc 1920 × 1080).
 */
export async function measureProgramAssets(program: OldProgram, known: OldAssets, resolve: (src: string) => Promise<string> | null): Promise<OldAssets> {
  const out: OldAssets = { ...known }
  const wanted = new Map<string, string>()
  for (const l of program.layers) {
    if ((l.kind === 'video' || l.kind === 'image') && l.assetId) wanted.set(l.assetId, l.kind === 'video' ? `${POSTER_SCHEME}${l.assetId}` : mediaSrc(l.assetId))
  }
  await Promise.all(
    [...wanted].map(async ([id, src]) => {
      try {
        const url = await resolve(src)
        if (!url) return
        const size = await new Promise<{ width: number; height: number }>((done, fail) => {
          const image = new Image()
          image.onload = () => done({ width: image.naturalWidth, height: image.naturalHeight })
          image.onerror = () => fail(new Error('unreadable'))
          image.src = url
        })
        if (size.width > 0 && size.height > 0) out[id] = { ...out[id], width: size.width, height: size.height }
      } catch {
        // Giữ cỡ đã biết.
      }
    }),
  )
  return out
}
