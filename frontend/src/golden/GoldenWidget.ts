/**
 * Khối tiện ích trên trang (xem widgets.ts): một khung chữ nhật tự vẽ hình xem trước của tiện ích. Chữ không bị kéo
 * méo khi đổi cỡ khung (vẽ theo cỡ thật của khung, không theo tỉ lệ phóng). Loại `golden-widget` giữ `widget` khi lưu.
 * Khối không vào bản xuất (engine/render.ts; ảnh thu nhỏ của trang thì có) và không có tay xoay (engine/objects/controls.ts): Player vẽ khung thẳng.
 */
import { classRegistry, Rect } from 'fabric'
import { registerObjectKind } from '@/editor/extensions'
import { WIDGET_KIND_ID, readWidget, widgetLabel, widgetWords, type WidgetSpec } from './widgets'

const FONT = 'Nunito, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'

/** Phông trình duyệt vẽ thay cho phông của hộp phát (sans-serif, serif, monospace, sans-serif-condensed của Android). */
const FACE: Record<WidgetSpec['style']['font'], string> = {
  sans: FONT,
  serif: 'Georgia, "Times New Roman", serif',
  mono: 'ui-monospace, Consolas, "Courier New", monospace',
  condensed: '"Roboto Condensed", "Arial Narrow", sans-serif',
}

function roundedPath(ctx: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, radius: number): void {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2))
  ctx.beginPath()
  ctx.moveTo(left + r, top)
  ctx.arcTo(left + width, top, left + width, top + height, r)
  ctx.arcTo(left + width, top + height, left, top + height, r)
  ctx.arcTo(left, top + height, left, top, r)
  ctx.arcTo(left, top, left + width, top, r)
  ctx.closePath()
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, weight: number, wanted: number, maxWidth: number, face = FONT): number {
  ctx.font = `${weight} ${wanted}px ${face}`
  const width = ctx.measureText(text).width
  return width > maxWidth && width > 0 ? Math.max(6, (wanted * maxWidth) / width) : wanted
}

/** Ba ô góc và vài chấm: đủ để nhận ra mã QR, không phải mã thật (mã thật do Player vẽ từ địa chỉ). */
function paintQr(ctx: CanvasRenderingContext2D, x: number, y: number, side: number): void {
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(x, y, side, side)
  const cell = side / 21
  ctx.fillStyle = '#111111'
  const eye = (cx: number, cy: number): void => {
    ctx.fillRect(x + cx * cell, y + cy * cell, 7 * cell, 7 * cell)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(x + (cx + 1) * cell, y + (cy + 1) * cell, 5 * cell, 5 * cell)
    ctx.fillStyle = '#111111'
    ctx.fillRect(x + (cx + 2) * cell, y + (cy + 2) * cell, 3 * cell, 3 * cell)
  }
  eye(1, 1)
  eye(13, 1)
  eye(1, 13)
  for (let row = 0; row < 19; row++) {
    for (let col = 0; col < 19; col++) {
      const inEye = (row < 8 && (col < 8 || col > 11)) || (row > 11 && col < 8)
      if (!inEye && (row * 7 + col * 13 + ((row * col) % 5)) % 3 === 0) ctx.fillRect(x + (col + 1) * cell, y + (row + 1) * cell, cell, cell)
    }
  }
}

/** Vẽ hình xem trước vào khung `width` × `height` có tâm ở gốc toạ độ. */
export function paintWidget(ctx: CanvasRenderingContext2D, spec: WidgetSpec, width: number, height: number, outline = true): void {
  const left = -width / 2
  const top = -height / 2
  const { style } = spec
  ctx.save()
  ctx.globalAlpha *= style.opacity / 100
  // Bo góc theo cạnh ngắn; mã QR giữ góc vuông (nền trắng là vùng trống của mã). Nội dung bị cắt theo khung, như Player.
  const face = FACE[style.font] ?? FONT
  const k = style.textScale / 100
  roundedPath(ctx, left, top, width, height, spec.kind === 'qr' ? 0 : (Math.min(width, height) * style.radius) / 100)
  ctx.clip()
  if (style.plate === 'solid') {
    ctx.save()
    ctx.globalAlpha *= style.plateOpacity / 100
    ctx.fillStyle = style.plateColor
    ctx.fillRect(left, top, width, height)
    ctx.restore()
  }
  const pad = Math.min(width, height) * 0.12
  ctx.fillStyle = style.color
  ctx.textBaseline = 'middle'
  if (style.plate !== 'solid') {
    // Chữ trắng trên trang sáng vẫn đọc được, như bóng chữ Player vẽ trên video.
    ctx.shadowColor = 'rgba(0,0,0,0.55)'
    ctx.shadowBlur = Math.max(2, height * 0.06)
  }
  if (spec.kind === 'qr') {
    const caption = widgetWords(spec)
    const side = Math.min(width, caption ? height * 0.82 : height)
    ctx.shadowColor = 'transparent'
    paintQr(ctx, -side / 2, top, side)
    if (caption) {
      const size = fitFont(ctx, caption, 600, height * 0.12, width)
      ctx.font = `600 ${size}px ${FONT}`
      ctx.textAlign = 'center'
      ctx.fillStyle = style.color
      ctx.fillText(caption, 0, top + side + (height - side) / 2)
    }
  } else if (spec.kind === 'ticker') {
    const words = widgetWords(spec)
    ctx.font = `600 ${Math.max(6, height * 0.55 * k)}px ${face}`
    ctx.textAlign = 'left'
    ctx.fillText(words, left + pad, 0)
  } else {
    const words = widgetWords(spec)
    const size = fitFont(ctx, words, 700, height * 0.58 * k, width - 2 * pad, face)
    ctx.font = `700 ${size}px ${face}`
    ctx.textAlign = 'center'
    ctx.fillText(words, 0, 0)
  }
  ctx.restore()
  if (!outline) return
  // Viền đứt: chỉ để thấy khung trong trình thiết kế.
  ctx.save()
  ctx.setLineDash([6, 4])
  ctx.lineWidth = 1.5
  ctx.strokeStyle = 'rgba(23, 86, 214, 0.75)'
  ctx.strokeRect(left, top, width, height)
  ctx.restore()
}

export class GoldenWidget extends Rect {
  static override type = 'GoldenWidget'

  declare widget: WidgetSpec

  constructor(options: Record<string, unknown> = {}) {
    super({ ...options, fill: 'transparent', stroke: null, strokeWidth: 0, rx: 0, ry: 0, objectCaching: false })
    const spec = readWidget(options.widget)
    if (spec) this.widget = spec
  }

  override _render(ctx: CanvasRenderingContext2D): void {
    const spec = readWidget(this.widget)
    if (!spec) return
    const scaling = this.getObjectScaling()
    const sx = Math.abs(scaling.x) || 1
    const sy = Math.abs(scaling.y) || 1
    ctx.save()
    ctx.scale(1 / sx, 1 / sy)
    // Viền đứt chỉ có trên trang đang sửa; ảnh thu nhỏ của trang (canvas tĩnh) không vẽ viền.
    paintWidget(ctx, spec, this.width * sx, this.height * sy, typeof (this.canvas as { getActiveObject?: unknown } | undefined)?.getActiveObject === 'function')
    ctx.restore()
  }
}

classRegistry.setClass(GoldenWidget)

registerObjectKind({
  id: WIDGET_KIND_ID,
  label: 'Tiện ích',
  // Trên mọi loại có sẵn (QR là 100): một khối tiện ích không bao giờ bị coi là hình khối thường.
  priority: 110,
  matches: (o) => readWidget(o.widget) !== null,
  extraProps: ['widget'],
  hydrate(obj) {
    const spec = readWidget((obj as { widget?: unknown }).widget)
    const named = obj as { name?: string }
    if (spec && !named.name) named.name = widgetLabel[spec.kind]
  },
})
