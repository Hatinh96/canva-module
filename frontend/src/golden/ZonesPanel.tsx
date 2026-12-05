/**
 * Bảng "Bố cục": chia trang đang mở thành khung, mỗi khung nhận một ảnh hoặc video (bấm khung rồi bấm tệp ở bảng Ảnh
 * hoặc Video). Khung trống không vào bản xuất. Đăng ký vào thanh công cụ khi mô-đun này được nạp cùng trình biên tập.
 */
import { useEffect, useRef, useState } from 'react'
import { LayoutGrid } from 'lucide-react'
import { registerPanel, useDocument, useEditor, useEditorState } from '@/editor/extensions'
import { describeVideoFailure } from '@/editor/dialogs/video/failure'
import { downloadFiles } from '@/editor/engine/export/exporter'
import { hostOf } from '@/editor/engine/export/video/formats'
import { defaultVideoOptions } from '@/editor/engine/export/video/options'
import { asDory } from '@/editor/engine/objects/dory'
import { createPlaceholder } from '@/editor/engine/objects/factories'
import ed from '@/editor/chrome/ed.module.css'
import { WALL_GRIDS, announceWallExport, tileFitsScreen, tileSize, wallPageSize, wallTiles } from './wall'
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

/**
 * Màn ghép: chọn số cột × hàng, rồi xuất mỗi ô một MP4. Các ô đi qua hộp "Tệp đã xuất" như mọi bản xuất, nơi chúng
 * được lưu vào Kho tệp và CMS hỏi màn nào nhận ô nào. Tiếng của thiết kế chỉ vào ô 1, để các màn không vang chồng nhau.
 */
function WallSection() {
  const editor = useEditor()
  const doc = useDocument()
  const activePageId = useEditorState((s) => s.activePageId)
  const [grid, setGrid] = useState<readonly [number, number] | null>(null)
  const [work, setWork] = useState<{ tile: number; fraction: number } | null>(null)
  const [problem, setProblem] = useState('')
  const abort = useRef<AbortController | null>(null)
  useEffect(() => () => abort.current?.abort(), [])

  const page = editor.pageSizeOf(activePageId)
  const tile = grid ? tileSize(page, grid[0], grid[1]) : null
  const fits = grid ? tileFitsScreen(page, grid[0], grid[1]) : true
  const better = grid ? wallPageSize(page, grid[0], grid[1]) : null

  const run = async (): Promise<void> => {
    if (!grid) return
    const [columns, rows] = grid
    const controller = new AbortController()
    abort.current = controller
    setProblem('')
    try {
      const { runVideoExport } = await import('@/editor/engine/export/video/pipeline')
      const title = editor.state.title
      const pages = editor.state.doc.pages.map((p, index) => ({ page: p, index }))
      const files: { blob: Blob; filename: string }[] = []
      let durationMs = 0
      for (const t of wallTiles(columns, rows)) {
        setWork({ tile: t.number, fraction: 0 })
        const result = await runVideoExport({
          host: hostOf(editor),
          document: editor.state.doc,
          pages,
          options: { ...defaultVideoOptions('mp4'), audio: t.number === 1, region: t.region },
          title: `${title} - o ${t.number}`,
          signal: controller.signal,
          onProgress: (progress) => setWork({ tile: t.number, fraction: progress.fraction }),
        })
        if (controller.signal.aborted) return
        durationMs = Math.max(durationMs, Math.round(result.durationMs))
        files.push({ blob: result.blob, filename: result.filename })
      }
      announceWallExport(files, { columns, rows, name: title, durationMs })
      downloadFiles(files)
    } catch (error) {
      const failure = describeVideoFailure(error)
      if (failure) setProblem(failure.message)
    } finally {
      if (abort.current === controller) abort.current = null
      setWork(null)
    }
  }

  const count = grid ? grid[0] * grid[1] : 0
  return (
    <>
      <p className={ed.sectionTitle}>Màn ghép: mỗi màn một phần</p>
      <div className={ed.shapeGrid}>
        {WALL_GRIDS.map(([columns, rows]) => (
          <button key={`${columns}x${rows}`} type="button" className={ed.shapeBtn} data-testid={`wall-${columns}x${rows}`} aria-pressed={grid?.[0] === columns && grid[1] === rows} disabled={work !== null} onClick={() => setGrid([columns, rows])}>
            <svg width="56" height="32" viewBox="0 0 56 32" fill="none" aria-hidden="true">
              {wallTiles(columns, rows).map((t) => (
                <rect key={t.number} x={t.region.x * 56 + 1} y={t.region.y * 32 + 1} width={t.region.w * 56 - 2} height={t.region.h * 32 - 2} rx="1" stroke="currentColor" strokeWidth="1.5" />
              ))}
            </svg>
            {columns} × {rows}
          </button>
        ))}
      </div>
      {grid && tile && better && (
        <>
          <p className={ed.sectionTitle} style={{ fontWeight: 400 }} data-testid="wall-info">
            {doc.pages.length > 1 ? `${doc.pages.length} trang · ` : ''}Mỗi ô {tile.width} × {tile.height}.{fits ? '' : ` Chưa đúng tỉ lệ màn 16:9; trang ${better.width} × ${better.height} thì vừa.`}
          </p>
          {!fits && (
            <button type="button" className={ed.shapeBtn} style={{ width: '100%', flexDirection: 'row', justifyContent: 'center' }} data-testid="wall-resize" disabled={work !== null} onClick={() => editor.pages.resize(better.width, better.height, 'magic')}>
              Đổi trang thành {better.width} × {better.height}
            </button>
          )}
          {work ? (
            <button type="button" className={ed.shapeBtn} style={{ width: '100%', flexDirection: 'row', justifyContent: 'center' }} data-testid="wall-cancel" onClick={() => abort.current?.abort()}>
              Đang xuất ô {work.tile}/{count} · {Math.round(work.fraction * 100)}% · Dừng
            </button>
          ) : (
            <button type="button" className={ed.shapeBtn} style={{ width: '100%', flexDirection: 'row', justifyContent: 'center' }} data-testid="wall-export" onClick={() => void run()}>
              Xuất {count} ô (MP4)
            </button>
          )}
          {problem && (
            <p className={ed.sectionTitle} style={{ fontWeight: 400 }} role="alert">
              {problem}
            </p>
          )}
        </>
      )}
    </>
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
      <WallSection />
    </>
  )
}

registerPanel({
  id: 'golden-zones',
  label: 'Bố cục',
  title: 'Bố cục và màn ghép',
  icon: <LayoutGrid size={20} aria-hidden="true" />,
  order: 47,
  placement: 'drawer',
  component: ZonesPanel,
  requires: ({ state }) => !state.readOnly,
})
