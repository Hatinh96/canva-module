/**
 * Bảng "Bố cục": chia trang đang mở thành khung, mỗi khung nhận một ảnh hoặc video (bấm khung rồi bấm tệp ở bảng Ảnh
 * hoặc Video). Khung trống không vào bản xuất. Đăng ký vào thanh công cụ khi mô-đun này được nạp cùng trình biên tập.
 */
import { LayoutGrid } from 'lucide-react'
import { registerPanel, useEditor } from '@/editor/extensions'
import { asDory } from '@/editor/engine/objects/dory'
import { createPlaceholder } from '@/editor/engine/objects/factories'
import ed from '@/editor/chrome/ed.module.css'
import { ZONE_LAYOUTS, zoneFrames, type ZoneLayout } from './zones'

const HISTORY = 'Chia vùng'

function Thumb({ layout }: { layout: ZoneLayout }) {
  return (
    <svg width="56" height="32" viewBox="0 0 56 32" fill="none" aria-hidden="true">
      {layout.cells.map((c, i) => (
        <rect key={i} x={c.x * 56 + 1} y={c.y * 32 + 1} width={c.w * 56 - 2} height={c.h * 32 - 2} rx="1" stroke="currentColor" strokeWidth="1.5" fill={i === 0 ? 'currentColor' : 'none'} fillOpacity="0.18" />
      ))}
    </svg>
  )
}

function ZonesPanel() {
  const editor = useEditor()

  const apply = async (layout: ZoneLayout): Promise<void> => {
    const page = editor.pageSizeOf(editor.state.activePageId)
    const frames = zoneFrames(layout, page).map((f, i) => {
      const frame = createPlaceholder({ x: f.cx, y: f.cy }, f.width, f.height)
      asDory(frame).name = `Vùng ${i + 1}`
      return frame
    })
    await editor.insert.add(frames, HISTORY, { announce: `Đã chia ${frames.length} vùng` })
    // Vùng 1 được chọn sẵn: bấm một ảnh hoặc video là nó vào khung này.
    editor.activeView()?.selectObjects([frames[0]])
  }

  return (
    <>
      <p className={ed.sectionTitle}>Chia trang thành vùng</p>
      <div className={ed.shapeGrid}>
        {ZONE_LAYOUTS.map((layout) => (
          <button key={layout.id} type="button" className={ed.shapeBtn} data-testid={`zone-${layout.id}`} onClick={() => void apply(layout)}>
            <Thumb layout={layout} />
            {layout.label}
          </button>
        ))}
      </div>
      <p className={ed.sectionTitle} style={{ fontWeight: 400 }}>
        Bấm một vùng, rồi bấm ảnh hoặc video để đặt vào.
      </p>
    </>
  )
}

registerPanel({
  id: 'golden-zones',
  label: 'Bố cục',
  title: 'Bố cục vùng',
  icon: <LayoutGrid size={20} aria-hidden="true" />,
  order: 47,
  placement: 'drawer',
  component: ZonesPanel,
  requires: ({ state }) => !state.readOnly,
})
