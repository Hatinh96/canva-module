/**
 * Khối tiện ích: thời tiết, đồng hồ, chữ chạy, nhãn chữ, mã QR đặt trên trang như một hình, nhưng KHÔNG in vào bản
 * xuất. Mỗi khối thành một "Lớp phủ" của CMS (cùng `params` và `style` với /v1/overlays): Player tự vẽ và tự cập nhật
 * số liệu trên màn. Tệp này chỉ có phép tính: mô tả khối, chỗ đặt ban đầu, đổi vị trí trên trang sang phần vạn của
 * màn, và gói gửi cho CMS. Lớp vẽ ở GoldenWidget.ts, bảng và thanh thuộc tính ở WidgetsPanel.tsx.
 */
import type { DocObject, DoryDocument } from '@/types/document'

export const WIDGET_KINDS = ['weather', 'clock', 'ticker', 'text', 'qr'] as const
export type WidgetKind = (typeof WIDGET_KINDS)[number]

/** Cùng tên trường với OverlayParams của CMS: CMS chuyển thẳng sang lớp phủ sau khi kiểm. */
export interface WidgetParams {
  url?: string
  caption?: string
  format?: '24h' | '12h'
  showDate?: boolean
  sourceId?: string
  lines?: string[]
  speed?: number
  text?: string
}
/** Phông có sẵn trên hộp phát (Android): không chân, có chân, đều nét, hẹp. */
export const WIDGET_FONTS = ['sans', 'serif', 'mono', 'condensed'] as const
export type WidgetFont = (typeof WIDGET_FONTS)[number]
export const widgetFontLabel: Record<WidgetFont, string> = { sans: 'Không chân', serif: 'Có chân', mono: 'Đều nét', condensed: 'Hẹp' }
export const WIDGET_PLATE_OPACITY = { min: 10, max: 100 } as const
export const WIDGET_RADIUS = { min: 0, max: 50 } as const
export const WIDGET_TEXT_SCALE = { min: 40, max: 100 } as const
export interface WidgetStyle {
  /** 20–100. */
  opacity: number
  plate: 'none' | 'solid'
  plateColor: string
  color: string
  /** 10–100: độ đậm của riêng nền (`opacity` là của cả khối). */
  plateOpacity: number
  /** 0–50: bo góc, tính theo phần trăm cạnh ngắn của khung. Mã QR luôn vuông góc. */
  radius: number
  font: WidgetFont
  /** 40–100: cỡ chữ, theo phần trăm của cỡ lớn nhất còn vừa khung. */
  textScale: number
}
export interface WidgetSpec {
  kind: WidgetKind
  params: WidgetParams
  style: WidgetStyle
  /** Lớp phủ CMS đã tạo từ khối này; có rồi thì lần phát sau sửa lớp phủ đó, không tạo thêm. */
  overlayId?: string
}

export const WIDGET_TYPE = 'goldenwidget'
export const WIDGET_KIND_ID = 'golden-widget'
export const WIDGET_FULL = 10_000
/** Nền trang của thiết kế mở từ trang Tiện ích: tối, thay cho nội dung đang phát bên dưới các khối. */
export const WIDGET_PAGE_COLOUR = '#20242c'
export const WIDGET_TEXT_MAX = 120
/** Mã QR: địa chỉ và dòng mời quét, theo giới hạn của Lớp phủ. */
export const WIDGET_QR = { maxUrl: 500, maxCaption: 60 } as const
export const WIDGET_TICKER = { maxLines: 20, maxLine: 200, minSpeed: 1, maxSpeed: 5 } as const
export const WIDGET_OPACITY = { min: 20, max: 100 } as const

export const widgetLabel: Record<WidgetKind, string> = { weather: 'Thời tiết', clock: 'Đồng hồ', ticker: 'Chạy chữ', text: 'Nhãn chữ', qr: 'Mã QR' }
export const widgetHint: Record<WidgetKind, string> = {
  weather: 'Nhiệt độ, trời, AQI và dự báo theo nơi đặt màn.',
  clock: 'Giờ theo đồng hồ của màn.',
  ticker: 'Dòng chữ chạy ngang, tối đa 20 dòng.',
  text: 'Một dòng chữ đứng yên.',
  qr: 'Mã QR cố định mở một địa chỉ https.',
}

export const isWidgetKind = (value: unknown): value is WidgetKind => typeof value === 'string' && (WIDGET_KINDS as readonly string[]).includes(value)
const colour = (value: unknown, otherwise: string): string => (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : otherwise)
const within = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n))

export function startParams(kind: WidgetKind): WidgetParams {
  switch (kind) {
    case 'qr': return { url: '', caption: '' }
    case 'ticker': return { lines: [''], speed: 3 }
    case 'text': return { text: '' }
    case 'clock': return { format: '24h', showDate: false }
    default: return { sourceId: '' }
  }
}

const whole = (value: unknown, range: { min: number; max: number }, otherwise: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? within(Math.round(value), range.min, range.max) : otherwise

export function startStyle(kind: WidgetKind): WidgetStyle {
  return { opacity: 100, plate: kind === 'ticker' || kind === 'text' ? 'solid' : 'none', plateColor: '#000000', color: '#ffffff', plateOpacity: 100, radius: 0, font: 'sans', textScale: 100 }
}

export const newWidget = (kind: WidgetKind): WidgetSpec => ({ kind, params: startParams(kind), style: startStyle(kind) })

/** Đọc một khối đã lưu: thiếu hoặc sai trường nào thì lấy giá trị mặc định của loại; không phải khối thì null. */
export function readWidget(raw: unknown): WidgetSpec | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as { kind?: unknown; params?: unknown; style?: unknown; overlayId?: unknown }
  if (!isWidgetKind(r.kind)) return null
  const p = (r.params && typeof r.params === 'object' ? r.params : {}) as Record<string, unknown>
  const s = (r.style && typeof r.style === 'object' ? r.style : {}) as Record<string, unknown>
  const base = startStyle(r.kind)
  const text = (value: unknown, max: number): string => (typeof value === 'string' ? [...value].slice(0, max).join('') : '')
  const params: WidgetParams =
    r.kind === 'qr' ? { url: text(p.url, WIDGET_QR.maxUrl), caption: text(p.caption, WIDGET_QR.maxCaption) }
    : r.kind === 'ticker' ? {
        lines: (Array.isArray(p.lines) ? p.lines : ['']).slice(0, WIDGET_TICKER.maxLines).map((line) => text(line, WIDGET_TICKER.maxLine)),
        speed: typeof p.speed === 'number' && Number.isInteger(p.speed) ? within(p.speed, WIDGET_TICKER.minSpeed, WIDGET_TICKER.maxSpeed) : 3,
      }
    : r.kind === 'text' ? { text: text(p.text, WIDGET_TEXT_MAX) }
    : r.kind === 'clock' ? { format: p.format === '12h' ? '12h' : '24h', showDate: p.showDate === true }
    : { sourceId: text(p.sourceId, 80) }
  const spec: WidgetSpec = {
    kind: r.kind,
    params,
    style: {
      opacity: typeof s.opacity === 'number' && Number.isFinite(s.opacity) ? within(Math.round(s.opacity), WIDGET_OPACITY.min, WIDGET_OPACITY.max) : base.opacity,
      plate: s.plate === 'solid' || s.plate === 'none' ? s.plate : base.plate,
      plateColor: colour(s.plateColor, base.plateColor),
      color: colour(s.color, base.color),
      plateOpacity: whole(s.plateOpacity, WIDGET_PLATE_OPACITY, base.plateOpacity),
      radius: whole(s.radius, WIDGET_RADIUS, base.radius),
      font: (WIDGET_FONTS as readonly unknown[]).includes(s.font) ? (s.font as WidgetFont) : base.font,
      textScale: whole(s.textScale, WIDGET_TEXT_SCALE, base.textScale),
    },
  }
  if (typeof r.overlayId === 'string' && /^[A-Za-z0-9._:-]{1,80}$/.test(r.overlayId)) spec.overlayId = r.overlayId
  return spec
}

/** Chữ khối hiện trong trình thiết kế: gần với cái Player vẽ, số liệu là số mẫu. */
export function widgetWords(spec: WidgetSpec): string {
  const p = spec.params
  switch (spec.kind) {
    case 'clock': return (p.format === '12h' ? '10:05 SA' : '10:05') + (p.showDate ? ' · 06/12' : '')
    case 'weather': return '31° · Có mây'
    case 'ticker': return (p.lines ?? []).map((line) => line.trim()).filter(Boolean).join('   •   ') || 'Chạy chữ'
    case 'text': return (p.text ?? '').trim() || 'Nhãn chữ'
    default: return (p.caption ?? '').trim()
  }
}

/** Kích thước (px) và tâm của khối mới trên trang: cùng chỗ bắt đầu với Lớp phủ của CMS. */
export function startFrame(kind: WidgetKind, page: { width: number; height: number }): { cx: number; cy: number; width: number; height: number } {
  const short = Math.min(page.width, page.height)
  // Lề an toàn của Lớp phủ: 3% mỗi chiều của màn (không phải 3% cạnh ngắn cho cả hai chiều).
  const mx = Math.ceil(page.width * 0.03)
  const my = Math.ceil(page.height * 0.03)
  const size = (w: number, h: number) => ({ width: Math.round(Math.min(page.width - 2 * mx, short * w)), height: Math.round(short * h) })
  const at = (corner: 'tl' | 'tr' | 'br', s: { width: number; height: number }) => ({
    ...s,
    cx: corner === 'tl' ? mx + s.width / 2 : page.width - mx - s.width / 2,
    cy: corner === 'br' ? page.height - my - s.height / 2 : my + s.height / 2,
  })
  switch (kind) {
    case 'qr': return at('br', size(0.22, 0.22))
    case 'clock': return at('tr', size(0.32, 0.12))
    case 'weather': return at('tl', size(0.36, 0.16))
    case 'ticker': { const height = Math.round(page.height * 0.08); return { width: page.width, height, cx: page.width / 2, cy: page.height - height / 2 } }
    default: { const s = { width: Math.round(page.width * 0.6), height: Math.round(page.height * 0.1) }; return { ...s, cx: page.width / 2, cy: Math.round(page.height * 0.78) } }
  }
}

/** Khối tiện ích dưới dạng đối tượng của bản thiết kế (trang mới tạo từ trang Tiện ích của CMS có sẵn một khối). */
export function widgetDoc(kind: WidgetKind, page: { width: number; height: number }, id: string): DocObject {
  const f = startFrame(kind, page)
  return { id, type: WIDGET_TYPE, name: widgetLabel[kind], left: f.cx, top: f.cy, width: f.width, height: f.height, originX: 'center', originY: 'center', scaleX: 1, scaleY: 1, angle: 0, widget: newWidget(kind) }
}

export interface WidgetBox { xBp: number; yBp: number; wBp: number; hBp: number }

/**
 * Khung của khối theo phần vạn của trang: phần nằm ngoài trang bị cắt, QR giữ vuông theo cạnh ngắn hơn (tính bằng px).
 * `rect` là khung bao của khối trên trang, px, gốc ở góc trên trái của trang.
 */
export function widgetBox(kind: WidgetKind, rect: { left: number; top: number; width: number; height: number }, page: { width: number; height: number }): WidgetBox | null {
  if (!(page.width > 0) || !(page.height > 0)) return null
  let left = within(rect.left, 0, page.width)
  let top = within(rect.top, 0, page.height)
  let width = within(rect.left + rect.width, 0, page.width) - left
  let height = within(rect.top + rect.height, 0, page.height) - top
  if (!(width > 0) || !(height > 0)) return null
  if (kind === 'qr') {
    const side = Math.min(width, height)
    left += (width - side) / 2
    top += (height - side) / 2
    width = height = side
  }
  const xBp = Math.round((left / page.width) * WIDGET_FULL)
  const yBp = Math.round((top / page.height) * WIDGET_FULL)
  const wBp = Math.min(WIDGET_FULL - xBp, Math.round((width / page.width) * WIDGET_FULL))
  const hBp = Math.min(WIDGET_FULL - yBp, Math.round((height / page.height) * WIDGET_FULL))
  return wBp > 0 && hBp > 0 ? { xBp, yBp, wBp, hBp } : null
}

/** Khung bao (không xoay) của một đối tượng đã lưu: tâm, cỡ và tỉ lệ; khối tiện ích không xoay. */
export function docRect(o: DocObject): { left: number; top: number; width: number; height: number } {
  const n = (key: string, otherwise: number): number => (typeof o[key] === 'number' && Number.isFinite(o[key] as number) ? (o[key] as number) : otherwise)
  const width = Math.abs(n('width', 0) * n('scaleX', 1))
  const height = Math.abs(n('height', 0) * n('scaleY', 1))
  const centred = (key: string): boolean => o[key] === undefined || o[key] === 'center'
  return { left: n('left', 0) - (centred('originX') ? width / 2 : 0), top: n('top', 0) - (centred('originY') ? height / 2 : 0), width, height }
}

export interface WidgetItem { id: string; name: string; kind: WidgetKind; params: WidgetParams; style: WidgetStyle; box: WidgetBox; overlayId?: string }
export interface WidgetsNews {
  open: 'widgets'
  design: { id: string; title: string }
  page: { width: number; height: number }
  widgets: WidgetItem[]
  /** Lớp phủ thiết kế này từng tạo mà nay không còn khối nào dùng: CMS lưu trữ chúng. */
  retired: string[]
}

type Meta = { widgetOverlays?: unknown } | undefined
/** Mọi lớp phủ bản thiết kế này đã tạo (ghi trong `meta`), kể cả của khối đã xóa. */
export function linkedOverlays(doc: DoryDocument): string[] {
  const list = (doc.meta as Meta)?.widgetOverlays
  return Array.isArray(list) ? [...new Set(list.filter((id): id is string => typeof id === 'string' && /^[A-Za-z0-9._:-]{1,80}$/.test(id)))] : []
}

/** Các khối tiện ích của trang đang mở, đủ để CMS tạo lớp phủ. Khối ẩn và khối nằm hẳn ngoài trang bị bỏ qua. */
export function widgetsNews(doc: DoryDocument, pageId: string, design: { id: string; title: string }): WidgetsNews | null {
  const page = doc.pages.find((p) => p.id === pageId)
  if (!page) return null
  const size = { width: page.width ?? doc.width, height: page.height ?? doc.height }
  const widgets: WidgetItem[] = []
  for (const o of page.objects) {
    const spec = readWidget(o.widget)
    if (!spec || o.visible === false) continue
    const box = widgetBox(spec.kind, docRect(o), size)
    if (!box) continue
    widgets.push({ id: o.id, name: typeof o.name === 'string' && o.name.trim() ? o.name.trim().slice(0, 80) : widgetLabel[spec.kind], kind: spec.kind, params: spec.params, style: spec.style, box, ...(spec.overlayId ? { overlayId: spec.overlayId } : {}) })
  }
  const used = new Set(doc.pages.flatMap((p) => p.objects).map((o) => readWidget(o.widget)?.overlayId).filter(Boolean))
  return { open: 'widgets', design, page: size, widgets, retired: linkedOverlays(doc).filter((id) => !used.has(id)) }
}

/**
 * Sau khi CMS tạo xong: ghi lớp phủ của từng khối vào bản thiết kế và bỏ các lớp phủ đã lưu trữ khỏi sổ.
 * Trả về chính `doc` khi không có gì đổi.
 */
export function linkWidgets(doc: DoryDocument, linked: readonly { id: string; overlayId: string }[], archived: readonly string[]): DoryDocument {
  const byId = new Map(linked.map((l) => [l.id, l.overlayId]))
  let changed = false
  const pages = doc.pages.map((page) => {
    let touched = false
    const objects = page.objects.map((o) => {
      const overlayId = byId.get(o.id)
      const spec = overlayId ? readWidget(o.widget) : null
      if (!spec || !overlayId || spec.overlayId === overlayId) return o
      touched = true
      return { ...o, widget: { ...spec, overlayId } }
    })
    if (!touched) return page
    changed = true
    return { ...page, objects }
  })
  const before = linkedOverlays(doc)
  const gone = new Set(archived)
  const after = [...new Set([...before, ...linked.map((l) => l.overlayId)])].filter((id) => !gone.has(id))
  const sameBook = after.length === before.length && after.every((id, i) => id === before[i])
  if (!changed && sameBook) return doc
  return { ...doc, pages, meta: { ...doc.meta, widgetOverlays: after } as DoryDocument['meta'] }
}
