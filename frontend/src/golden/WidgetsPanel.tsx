/**
 * Bảng "Tiện ích" và thanh thuộc tính của khối tiện ích (widgets.ts, GoldenWidget.ts). Bấm một ô để đặt khối lên
 * trang; chọn khối để sửa nội dung và màu; "Phát lên màn" lưu bản thiết kế rồi gửi các khối của trang đang mở cho
 * trang CMS, nơi chọn màn nhận và tạo Lớp phủ. CMS báo lại lớp phủ của từng khối và khối ghi nhớ nó: lần phát sau sửa
 * lớp phủ cũ. Đăng ký khi mô-đun này được nạp cùng trình biên tập.
 */
import { useState } from 'react'
import type { FabricObject } from 'fabric'
import { CloudSun, Clock3, LayoutDashboard, MoveHorizontal, QrCode, Send, Type } from 'lucide-react'
import { Segmented, Slider, Switch, registerPanel, registerToolbarSection, useDocument, useEditor, useEditorState, useSelection, type EditorEngine } from '@/editor/extensions'
import { ColorTool } from '@/editor/chrome/ColorTool'
import { PopoverTool, ToolButton } from '@/editor/toolbar/parts'
import ed from '@/editor/chrome/ed.module.css'
import styles from '@/editor/toolbar/sections/sections.module.css'
import { EMBED_TYPE, isEmbedded, tell } from './embed'
import { GoldenWidget } from './GoldenWidget'
import { openDesign } from './openDesign'
import { WIDGET_FONTS, WIDGET_KIND_ID, WIDGET_KINDS, WIDGET_OPACITY, WIDGET_PLATE_OPACITY, WIDGET_QR, WIDGET_RADIUS, WIDGET_TEXT_MAX, WIDGET_TEXT_SCALE, WIDGET_TICKER, widgetFontLabel, linkWidgets, newWidget, readWidget, startFrame, widgetHint, widgetLabel, widgetsNews, type WidgetKind, type WidgetSpec } from './widgets'

const HISTORY = 'Thêm tiện ích'
const ICON: Record<WidgetKind, typeof CloudSun> = { weather: CloudSun, clock: Clock3, ticker: MoveHorizontal, text: Type, qr: QrCode }

/** The editor of this tab, kept for the CMS's answer: it arrives after the dialog there closes, with any panel shut. */
let engine: EditorEngine | null = null

function addWidget(editor: EditorEngine, kind: WidgetKind): void {
  const frame = startFrame(kind, editor.pageSizeOf(editor.state.activePageId))
  const block = new GoldenWidget({ left: frame.cx, top: frame.cy, width: frame.width, height: frame.height, originX: 'center', originY: 'center', widget: newWidget(kind) })
  ;(block as FabricObject & { name?: string }).name = widgetLabel[kind]
  void editor.insert.add([block], HISTORY, { announce: `Đã thêm ${widgetLabel[kind]}` })
}

/** Lưu thay đổi cuối rồi gửi các khối của trang đang mở cho CMS. Trả về lời báo khi không gửi được. */
async function publish(editor: EditorEngine): Promise<string> {
  engine = editor
  if (!isEmbedded()) return 'Mở Thiết kế trong CMS để phát lên màn.'
  if (!openDesign.id) return 'Chưa mở thiết kế nào.'
  try {
    if (editor.persistence.isDirty()) await editor.persistence.saveNow()
  } catch {
    return 'Chưa lưu được thiết kế. Thử lại sau.'
  }
  const news = widgetsNews(editor.getDocument(), editor.state.activePageId, { id: openDesign.id, title: openDesign.title })
  if (!news || news.widgets.length === 0) return 'Trang này chưa có khối tiện ích nào.'
  tell(news)
  return ''
}

/** CMS báo lại sau khi tạo lớp phủ: ghi lớp phủ vào từng khối, thay đổi này tự lưu như mọi thay đổi khác. */
function onCmsAnswer(event: MessageEvent): void {
  if (event.origin !== location.origin || event.source !== window.parent || !engine) return
  const data = event.data as { type?: unknown; widgets?: { designId?: unknown; linked?: unknown; archived?: unknown } } | null
  if (!data || data.type !== EMBED_TYPE || !data.widgets || data.widgets.designId !== openDesign.id) return
  const id = (value: unknown): value is string => typeof value === 'string' && /^[A-Za-z0-9._:-]{1,80}$/.test(value)
  const linked = (Array.isArray(data.widgets.linked) ? data.widgets.linked : []).filter((l): l is { id: string; overlayId: string } => !!l && id((l as { id?: unknown }).id) && id((l as { overlayId?: unknown }).overlayId))
  const archived = (Array.isArray(data.widgets.archived) ? data.widgets.archived : []).filter(id)
  const doc = engine.getDocument()
  const next = linkWidgets(doc, linked, archived)
  if (next !== doc) engine.applyDocument(next, { label: 'Ghi lớp phủ của khối' })
}
if (typeof window !== 'undefined') window.addEventListener('message', onCmsAnswer)

function PublishButton({ primary }: { primary?: boolean }) {
  const editor = useEditor()
  const [note, setNote] = useState('')
  const go = (): void => void publish(editor).then(setNote)
  if (!primary) {
    return (
      <ToolButton label={note || 'Phát lên màn: chọn màn nhận ở CMS'} featured onClick={go} testId="gd-widget-publish">
        <Send size={16} aria-hidden="true" />
      </ToolButton>
    )
  }
  return (
    <>
      <button type="button" className={`${ed.btn} ${ed.primary}`} style={{ width: '100%' }} data-testid="gd-widgets-publish" onClick={go}>
        Phát lên màn
      </button>
      {note && (
        <p className={ed.sectionTitle} style={{ fontWeight: 400 }} role="alert">
          {note}
        </p>
      )}
    </>
  )
}

function WidgetsPanel() {
  const editor = useEditor()
  const doc = useDocument()
  const pageId = useEditorState((s) => s.activePageId)
  const blocks = (doc.pages.find((p) => p.id === pageId)?.objects ?? []).map((o) => readWidget(o.widget)).filter((w): w is WidgetSpec => w !== null)
  const sent = blocks.filter((w) => w.overlayId).length
  return (
    <>
      <p className={ed.sectionTitle}>Thêm khối sống</p>
      <div className={ed.shapeGrid}>
        {WIDGET_KINDS.map((kind) => {
          const Icon = ICON[kind]
          return (
            <button key={kind} type="button" className={ed.shapeBtn} title={widgetHint[kind]} data-testid={`gd-widget-${kind}`} onClick={() => addWidget(editor, kind)}>
              <Icon size={22} aria-hidden="true" />
              {widgetLabel[kind]}
            </button>
          )
        })}
      </div>
      <p className={ed.sectionTitle} style={{ fontWeight: 400 }}>
        Khối sống không in vào hình xuất: Player tự vẽ và cập nhật trên màn. Số trong khung là số mẫu.
      </p>
      <p className={ed.sectionTitle}>Trang này: {blocks.length} khối{sent > 0 ? ` · ${sent} đã phát` : ''}</p>
      <PublishButton primary />
    </>
  )
}

/** Sửa khối đang chọn và ghi một bước hoàn tác; các lần sửa liền nhau của cùng một ô gộp lại. */
function useWidget(): { spec: WidgetSpec | null; change(field: string, next: (spec: WidgetSpec) => WidgetSpec): void } {
  const editor = useEditor()
  const sel = useSelection()
  const spec = readWidget(sel.objects[0]?.widget)
  const change = (field: string, next: (spec: WidgetSpec) => WidgetSpec): void => {
    const live = editor.selectedObjects()[0] as (FabricObject & { widget?: unknown }) | undefined
    const now = live ? readWidget(live.widget) : null
    if (!live || !now) return
    live.widget = next(now)
    live.dirty = true
    live.canvas?.requestRenderAll()
    editor.commitActive({ label: 'Sửa tiện ích', coalesceKey: `golden-widget:${sel.ids[0]}:${field}` })
  }
  return { spec, change }
}

function TextField({ label, value, max, rows, onDone }: { label: string; value: string; max: number; rows?: number; onDone(value: string): void }) {
  const [text, setText] = useState(value)
  const [seen, setSeen] = useState(value)
  if (value !== seen) {
    setSeen(value)
    setText(value)
  }
  return (
    <>
      <div className={ed.propLabel}>{label}</div>
      <textarea className={styles.textInput} style={rows === 1 ? { minHeight: 36, resize: 'none' } : undefined} rows={rows ?? 4} value={text} maxLength={max} aria-label={label} onChange={(e) => setText(e.target.value)} onBlur={() => text !== value && onDone(text)} />
    </>
  )
}

function WidgetSection() {
  const { spec, change } = useWidget()
  if (!spec) return null
  const p = spec.params
  const params = (field: string, patch: WidgetSpec['params']): void => change(field, (s) => ({ ...s, params: { ...s.params, ...patch } }))
  const style = (field: string, patch: Partial<WidgetSpec['style']>): void => change(field, (s) => ({ ...s, style: { ...s.style, ...patch } }))
  return (
    <>
      <span className={ed.textButton} style={{ pointerEvents: 'none' }}>{widgetLabel[spec.kind]}</span>
      {spec.kind === 'clock' && (
        <>
          <Segmented label="Kiểu giờ" value={p.format === '12h' ? '12h' : '24h'} options={[{ value: '24h', label: '24 giờ' }, { value: '12h', label: '12 giờ' }]} onChange={(format) => params('format', { format })} />
          <Switch label="Ngày" checked={p.showDate === true} onChange={(showDate) => params('date', { showDate })} />
        </>
      )}
      {spec.kind === 'text' && (
        <PopoverTool label="Chữ của nhãn" trigger={<span className={ed.textButton}>Chữ</span>} width={288} testId="gd-widget-text">
          <TextField label="Một dòng chữ" value={p.text ?? ''} max={WIDGET_TEXT_MAX} rows={1} onDone={(text) => params('text', { text: text.replace(/\s+/g, ' ') })} />
        </PopoverTool>
      )}
      {spec.kind === 'ticker' && (
        <PopoverTool label="Các dòng chữ chạy" trigger={<span className={ed.textButton}>Dòng chữ</span>} width={320} testId="gd-widget-lines">
          <TextField label={`Mỗi dòng một tin, tối đa ${WIDGET_TICKER.maxLines} dòng`} value={(p.lines ?? []).join('\n')} max={WIDGET_TICKER.maxLines * (WIDGET_TICKER.maxLine + 1)} onDone={(text) => params('lines', { lines: text.split('\n').slice(0, WIDGET_TICKER.maxLines).map((line) => [...line].slice(0, WIDGET_TICKER.maxLine).join('')) })} />
          <Slider label="Tốc độ" value={p.speed ?? 3} min={WIDGET_TICKER.minSpeed} max={WIDGET_TICKER.maxSpeed} display={['Rất chậm', 'Chậm', 'Vừa', 'Nhanh', 'Rất nhanh'][(p.speed ?? 3) - 1]} onChange={(speed) => params('speed', { speed })} />
        </PopoverTool>
      )}
      {spec.kind === 'qr' && (
        <PopoverTool label="Địa chỉ mã QR mở ra" trigger={<span className={ed.textButton}>Địa chỉ</span>} width={320} testId="gd-widget-qr">
          <TextField label="Địa chỉ https" value={p.url ?? ''} max={WIDGET_QR.maxUrl} rows={2} onDone={(url) => params('url', { url: url.trim() })} />
          <TextField label="Lời mời quét" value={p.caption ?? ''} max={WIDGET_QR.maxCaption} rows={1} onDone={(caption) => params('caption', { caption: caption.replace(/\s+/g, ' ') })} />
        </PopoverTool>
      )}
      {spec.kind === 'weather' && <span className={ed.textButton} style={{ pointerEvents: 'none', fontWeight: 400 }} title="Nguồn thời tiết của địa điểm được chọn ở bước Phát lên màn">Nguồn: chọn khi phát</span>}
      <ColorTool label="Màu chữ" value={{ type: 'solid', color: spec.style.color }} testId="gd-widget-color" onChange={(fill) => (fill.type === 'solid' && /^#[0-9a-f]{6}$/i.test(fill.color) ? style('color', { color: fill.color }) : undefined)} />
      <Switch label="Nền" checked={spec.style.plate === 'solid'} onChange={(on) => style('plate', { plate: on ? 'solid' : 'none' })} />
      {spec.style.plate === 'solid' && (
        <ColorTool label="Màu nền" value={{ type: 'solid', color: spec.style.plateColor }} testId="gd-widget-plate" onChange={(fill) => (fill.type === 'solid' && /^#[0-9a-f]{6}$/i.test(fill.color) ? style('plateColor', { plateColor: fill.color }) : undefined)} />
      )}
      <PopoverTool label="Phông, cỡ chữ, bo góc, độ đậm" trigger={<span className={ed.textButton}>Kiểu</span>} width={328} testId="gd-widget-style">
        {spec.kind !== 'qr' && (
          <>
            <Segmented label="Phông" value={spec.style.font} options={WIDGET_FONTS.map((value) => ({ value, label: widgetFontLabel[value] }))} onChange={(font) => style('font', { font })} />
            <Slider label="Cỡ chữ" value={spec.style.textScale} min={WIDGET_TEXT_SCALE.min} max={WIDGET_TEXT_SCALE.max} display={`${spec.style.textScale}%`} onChange={(textScale) => style('textScale', { textScale })} />
            <Slider label="Bo góc" value={spec.style.radius} min={WIDGET_RADIUS.min} max={WIDGET_RADIUS.max} display={`${spec.style.radius}%`} onChange={(radius) => style('radius', { radius })} />
          </>
        )}
        {spec.style.plate === 'solid' && (
          <Slider label="Độ đậm nền" value={spec.style.plateOpacity} min={WIDGET_PLATE_OPACITY.min} max={WIDGET_PLATE_OPACITY.max} display={`${spec.style.plateOpacity}%`} onChange={(plateOpacity) => style('plateOpacity', { plateOpacity })} />
        )}
        <Slider label="Độ đậm cả khối" value={spec.style.opacity} min={WIDGET_OPACITY.min} max={WIDGET_OPACITY.max} display={`${spec.style.opacity}%`} onChange={(opacity) => style('opacity', { opacity })} />
      </PopoverTool>
      <PublishButton />
    </>
  )
}

registerPanel({
  id: 'golden-widgets',
  label: 'Tiện ích',
  title: 'Tiện ích trên màn',
  icon: <LayoutDashboard size={20} aria-hidden="true" />,
  order: 48,
  placement: 'drawer',
  component: WidgetsPanel,
  // Lớp phủ là việc của nhân viên CMS: cổng nhà quảng cáo không có bảng này.
  requires: ({ state }) => !state.readOnly && !new URLSearchParams(location.search).get('advertiser'),
})

registerToolbarSection({ id: 'golden-widget', order: 10, appliesTo: (sel) => sel.ids.length === 1 && sel.kinds.length === 1 && sel.kinds[0] === WIDGET_KIND_ID, component: WidgetSection })
