/**
 * Bảng "Bố cục": chia trang đang mở thành khung, mỗi khung nhận một ảnh hoặc video (bấm khung rồi bấm tệp ở bảng Ảnh
 * hoặc Video). Khung trống không vào bản xuất. Đăng ký vào thanh công cụ khi mô-đun này được nạp cùng trình biên tập.
 */
import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import { createPortal } from 'react-dom'
import { LayoutGrid } from 'lucide-react'
import { NumberField, registerPanel, useDocument, useEditor, useEditorState } from '@/editor/extensions'
import { describeVideoFailure } from '@/editor/dialogs/video/failure'
import { downloadFiles } from '@/editor/engine/export/exporter'
import { hostOf } from '@/editor/engine/export/video/formats'
import { defaultVideoOptions } from '@/editor/engine/export/video/options'
import { asDory } from '@/editor/engine/objects/dory'
import { createPlaceholder } from '@/editor/engine/objects/factories'
import ed from '@/editor/chrome/ed.module.css'
import { WALL_GRIDS, WALL_MAX_COLUMNS, WALL_MAX_ROWS, WALL_MAX_TILES, announceWallExport, WALL_MAX_GAP, isWallGrid, tileFitsScreen, wallMetrics, wallPageSize, wallTileOutput, wallTileResolution, wallGaps, wallTiles, wallTilesOn } from './wall'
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

const ROW: React.CSSProperties = { width: '100%', flexDirection: 'row', justifyContent: 'center' }
const HATCH = 'repeating-linear-gradient(45deg, rgba(3,41,96,0.75) 0 4px, rgba(255,255,255,0.55) 4px 8px)'
const PICKED: React.CSSProperties = { borderColor: '#1780ff', boxShadow: 'inset 0 0 0 1px #1780ff', color: '#1780ff' }

/**
 * Đường chia và số ô của màn ghép, vẽ ngay trên trang đang mở: thấy trước màn nào nhận phần nào. Chỉ để xem, không
 * nhận chuột, không vào bản xuất. Bám theo trang khi cuộn và thu phóng; phần ra ngoài vùng làm việc bị cắt.
 */
function WallOverlay({ pageId, columns, rows, gap }: { pageId: string; columns: number; rows: number; gap: number }) {
  const editor = useEditor()
  const clipRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const size = editor.pageSizeOf(pageId)
  useEffect(() => {
    let raf = 0
    const place = (): void => {
      const clip = clipRef.current
      const frame = frameRef.current
      const scroller = document.querySelector<HTMLElement>('[data-workspace-bg]')
      const rect = editor.view.pageRect(pageId)
      if (clip && frame) {
        if (scroller && rect) {
          const box = scroller.getBoundingClientRect()
          clip.style.left = `${box.left}px`
          clip.style.top = `${box.top}px`
          clip.style.width = `${box.width}px`
          clip.style.height = `${box.height}px`
          frame.style.left = `${rect.left - box.left}px`
          frame.style.top = `${rect.top - box.top}px`
          frame.style.width = `${rect.width}px`
          frame.style.height = `${rect.height}px`
          frame.style.fontSize = `${Math.max(11, Math.min(40, Math.min(rect.width / columns, rect.height / rows) / 4))}px`
          clip.hidden = false
        } else clip.hidden = true
      }
      raf = requestAnimationFrame(place)
    }
    raf = requestAnimationFrame(place)
    return () => cancelAnimationFrame(raf)
  }, [editor, pageId, columns, rows])
  return createPortal(
    <div ref={clipRef} hidden aria-hidden="true" data-testid="wall-overlay" style={{ position: 'fixed', overflow: 'hidden', pointerEvents: 'none', zIndex: 5 }}>
      <div ref={frameRef} style={{ position: 'absolute', outline: '2px solid #1780ff' }}>
        {gap > 0 &&
          wallGaps(size, columns, rows, gap).map((g, i) => (
            <div key={`gap-${i}`} data-testid="wall-gap" style={{ position: 'absolute', left: `${g.x * 100}%`, top: `${g.y * 100}%`, width: `${g.w * 100}%`, height: `${g.h * 100}%`, background: HATCH }} />
          ))}
        {wallTilesOn(size, columns, rows, gap).map((t) => (
          <div key={t.number} style={{ position: 'absolute', left: `${t.region.x * 100}%`, top: `${t.region.y * 100}%`, width: `${t.region.w * 100}%`, height: `${t.region.h * 100}%`, boxSizing: 'border-box', border: '1px dashed #1780ff' }}>
            <span style={{ position: 'absolute', left: 6, top: 6, minWidth: '1.6em', padding: '0 0.35em', lineHeight: 1.6, textAlign: 'center', fontWeight: 600, color: '#fff', background: '#032960', borderRadius: 2, opacity: 0.9 }}>{t.number}</span>
          </div>
        ))}
      </div>
    </div>,
    document.body,
  )
}

/**
 * Màn ghép: chọn số cột × hàng (ô có sẵn hoặc tự nhập, tới 10 cột, 24 màn), rồi xuất mỗi ô một MP4. Các ô đi qua hộp
 * "Tệp đã xuất" như mọi bản xuất, nơi chúng được lưu vào Kho tệp và CMS hỏi màn nào nhận ô nào. Tiếng của thiết kế chỉ
 * vào ô 1, để các màn không vang chồng nhau.
 */
function WallSection() {
  const editor = useEditor()
  const doc = useDocument()
  const activePageId = useEditorState((s) => s.activePageId)
  const [grid, setGrid] = useState<readonly [number, number] | null>(null)
  // Ô tự nhập: 5 × 2 (mười màn) cho tới khi người dùng đổi; bấm "Chia" hoặc sửa số là dùng ngay.
  const [custom, setCustom] = useState<readonly [number, number]>([5, 2])
  const useCustom = (next: readonly [number, number]): void => {
    setCustom(next)
    setGrid(next)
  }
  // Khe giữa hai màn, theo phần bề ngang một màn (0 = không bù viền).
  const [gap, setGap] = useState(0)
  const [work, setWork] = useState<{ tile: number; fraction: number } | null>(null)
  const [problem, setProblem] = useState('')
  const abort = useRef<AbortController | null>(null)
  useEffect(() => () => abort.current?.abort(), [])

  const page = editor.pageSizeOf(activePageId)
  const valid = grid ? isWallGrid(grid[0], grid[1]) : false
  const fits = grid && valid ? tileFitsScreen(page, grid[0], grid[1], gap) : true
  const better = grid && valid ? wallPageSize(page, grid[0], grid[1], gap) : null
  // Cùng một lưới có thể là màn ngang hoặc màn dọc: đưa cả hai, cỡ đoán trước đứng đầu.
  const other = grid && valid && better ? wallPageSize(page, grid[0], grid[1], gap, better.width / grid[0] > better.height / grid[1] ? 'portrait' : 'landscape') : null
  const output = grid && valid ? wallTileOutput(page, grid[0], grid[1], gap) : null
  const count = grid ? grid[0] * grid[1] : 0
  // Các trang khác cỡ trang đang mở sẽ bị cắt lệch: báo trước khi xuất.
  const mixed = doc.pages.some((p) => { const s = editor.pageSizeOf(p.id); return s.width !== page.width || s.height !== page.height })

  const run = async (): Promise<void> => {
    if (!grid || !valid) return
    const [columns, rows] = grid
    const controller = new AbortController()
    abort.current = controller
    setProblem('')
    try {
      const { runVideoExport } = await import('@/editor/engine/export/video/pipeline')
      const title = editor.state.title
      const pages = editor.state.doc.pages.map((p, index) => ({ page: p, index }))
      const resolution = wallTileResolution(page, columns, rows, gap)
      const files: { blob: Blob; filename: string }[] = []
      let durationMs = 0
      for (const t of wallTilesOn(page, columns, rows, gap)) {
        setWork({ tile: t.number, fraction: 0 })
        const result = await runVideoExport({
          host: hostOf(editor),
          document: editor.state.doc,
          pages,
          options: { ...defaultVideoOptions('mp4'), resolution, audio: t.number === 1, region: t.region },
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

  const customPicked = grid !== null && grid[0] === custom[0] && grid[1] === custom[1]
  return (
    <>
      <p className={ed.sectionTitle}>Màn ghép: mỗi màn một phần</p>
      <div className={ed.shapeGrid}>
        {WALL_GRIDS.map(([columns, rows]) => {
          const picked = grid?.[0] === columns && grid[1] === rows
          return (
            <button key={`${columns}x${rows}`} type="button" className={ed.shapeBtn} style={picked ? PICKED : undefined} data-testid={`wall-${columns}x${rows}`} aria-pressed={picked} disabled={work !== null} onClick={() => setGrid(picked ? null : [columns, rows])}>
              <svg width="56" height="32" viewBox="0 0 56 32" fill="none" aria-hidden="true">
                {wallTiles(columns, rows).map((t) => (
                  <rect key={t.number} x={t.region.x * 56 + 1} y={t.region.y * 32 + 1} width={t.region.w * 56 - 2} height={t.region.h * 32 - 2} rx="1" stroke="currentColor" strokeWidth="1.5" />
                ))}
              </svg>
              {columns} × {rows}
            </button>
          )
        })}
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '4px 0' }} data-testid="wall-custom">
        <NumberField label="Cột" showLabel value={custom[0]} min={1} max={WALL_MAX_COLUMNS} scrub={false} width={88} hint={`1 đến ${WALL_MAX_COLUMNS} cột`} disabled={work !== null} onChange={(v) => useCustom([Math.round(v), custom[1]])} />
        <NumberField label="Hàng" showLabel value={custom[1]} min={1} max={WALL_MAX_ROWS} scrub={false} width={88} hint={`1 đến ${WALL_MAX_ROWS} hàng`} disabled={work !== null} onChange={(v) => useCustom([custom[0], Math.round(v)])} />
        <button type="button" className={ed.shapeBtn} style={{ ...(customPicked ? PICKED : {}), flex: 1, flexDirection: 'row', justifyContent: 'center', minHeight: 32 }} data-testid="wall-custom-apply" aria-pressed={customPicked} disabled={work !== null} onClick={() => setGrid(customPicked ? null : custom)}>
          Chia {custom[0]} × {custom[1]}
        </button>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '0 0 4px' }}>
        <NumberField label="Khe viền" showLabel value={Math.round(gap * 1000) / 10} min={0} max={WALL_MAX_GAP * 100} step={0.1} decimals={1} suffix="%" scrub={false} width={132} hint="Khe giữa hai màn, theo % bề ngang một màn. Ví dụ màn rộng 1210 mm, khe 12 mm: 1 %" disabled={work !== null} onChange={(v) => setGap(Math.min(WALL_MAX_GAP, Math.max(0, v / 100)))} />
        <span style={{ fontSize: 12, opacity: 0.75 }}>{gap > 0 && grid && valid ? `≈ ${Math.round(wallMetrics(page, grid[0], grid[1], gap).gapPx)} px trên trang` : 'bù viền giữa hai màn'}</span>
      </div>
      {grid && !valid && (
        <p className={ed.sectionTitle} style={{ fontWeight: 400 }} role="alert">
          Màn ghép cần 2 đến {WALL_MAX_TILES} màn.
        </p>
      )}
      {grid && valid && better && output && (
        <>
          <WallOverlay pageId={activePageId} columns={grid[0]} rows={grid[1]} gap={gap} />
          <p className={ed.sectionTitle} style={{ fontWeight: 400 }} data-testid="wall-info">
            {count} màn{doc.pages.length > 1 ? ` · ${doc.pages.length} trang` : ''} · mỗi tệp {output.width} × {output.height}.{fits ? '' : ` Ô chưa đúng tỉ lệ màn 16:9 nên lên màn sẽ có viền; chọn màn ngang hoặc màn dọc để đổi trang cho vừa.`}
            {gap > 0 ? ' Phần hình sau khe viền (gạch chéo) không màn nào phát.' : ''}
            {mixed ? ' Các trang khác cỡ nhau: đặt cùng cỡ để ô cắt đúng.' : ''}
          </p>
          {!fits && other && (
            <div style={{ display: 'flex', gap: 6 }}>
              {[better, other].map((size, index) => {
                const wide = size.width / grid[0] > size.height / grid[1]
                return (
                  <button key={wide ? 'landscape' : 'portrait'} type="button" className={ed.shapeBtn} style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', minHeight: 32 }} data-testid={index === 0 ? 'wall-resize' : 'wall-resize-alt'} title={`Đổi trang thành ${size.width} × ${size.height} cho màn ${wide ? 'ngang' : 'dọc'}`} disabled={work !== null} onClick={() => editor.pages.resize(size.width, size.height, 'magic')}>
                    {wide ? 'Ngang' : 'Dọc'} {size.width} × {size.height}
                  </button>
                )
              })}
            </div>
          )}
          {work ? (
            <button type="button" className={ed.shapeBtn} style={ROW} data-testid="wall-cancel" onClick={() => abort.current?.abort()}>
              Đang xuất ô {work.tile}/{count} · {Math.round(((work.tile - 1 + work.fraction) / count) * 100)}% · Dừng
            </button>
          ) : (
            <button type="button" className={ed.shapeBtn} style={ROW} data-testid="wall-export" onClick={() => void run()}>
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
