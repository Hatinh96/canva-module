import { describe, expect, it } from 'vitest'
import { IMPORT_KEY, linkPlaylist, linkedDesign, playlistOfDesign, programToDocument, readOldProgram, takeImportRequest, type OldLayer, type OldProgram } from './importProgram'

const layer = (extra: Partial<OldLayer> & Pick<OldLayer, 'kind'>): OldLayer => ({ id: Math.random().toString(36).slice(2), name: 'Lớp', x: 0, y: 0, width: 1920, height: 1080, startMs: 0, endMs: 15_000, ...extra })
const program = (layers: OldLayer[], extra: Partial<OldProgram> = {}): OldProgram => ({ name: 'Khai trương', width: 1920, height: 1080, durationMs: 15_000, background: '#102a35', layers, ...extra })
const memory = () => {
  const data = new Map<string, string>()
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) }
}

describe('programToDocument', () => {
  it('hai video nối tiếp thành hai trang, chữ suốt chương trình có ở cả hai', () => {
    const made = programToDocument(
      program([
        layer({ kind: 'video', assetId: 'a', startMs: 0, endMs: 5000, trimMs: 2000, volume: 0 }),
        layer({ kind: 'video', assetId: 'b', startMs: 5000, endMs: 15_000, trimMs: 0, volume: 80 }),
        layer({ kind: 'text', text: 'GOLDEN', x: 96, y: 810, width: 1728, height: 216, fontSize: 86, bold: true, color: '#ffffff' }),
      ]),
      { a: { width: 1920, height: 1080, durationMs: 15_000 }, b: { width: 1280, height: 720, durationMs: 10_000 } },
    )
    expect(made.title).toBe('Khai trương')
    expect(made.document.pages.map((p) => p.durationSec)).toEqual([5, 10])
    const [first, second] = made.document.pages
    expect(first.background).toEqual({ type: 'solid', color: '#102a35' })
    expect(first.objects.map((o) => o.type)).toEqual(['image', 'textbox'])
    expect(first.objects[0]).toMatchObject({ videoSrc: 'cms-video:a', src: 'cms-poster:a', videoStartMs: 0, videoTrimStartMs: 2000, videoTrimEndMs: 7000, videoMuted: true, left: 960, top: 540, scaleX: 1 })
    // 1280 × 720 vào khung 1920 × 1080, giữ đủ hình: phóng 1,5 lần.
    expect(second.objects[0]).toMatchObject({ videoSrc: 'cms-video:b', videoStartMs: 0, videoTrimStartMs: 0, videoTrimEndMs: 10_000, videoMuted: false, videoVolume: 0.8, scaleX: 1.5, width: 1280, height: 720 })
    expect(second.objects[1]).toMatchObject({ type: 'textbox', text: 'GOLDEN', fontWeight: 700, left: 96, width: 1728 })
  })

  it('video chạy qua mốc của lớp khác thì tiếp tục từ đúng chỗ ở trang sau', () => {
    const made = programToDocument(program([layer({ kind: 'video', assetId: 'a', trimMs: 1000 }), layer({ kind: 'shape', startMs: 6000, endMs: 15_000, width: 400, height: 100, color: '#1780ff' })]))
    expect(made.document.pages.map((p) => p.durationSec)).toEqual([6, 9])
    expect(made.document.pages[0].objects.map((o) => o.type)).toEqual(['image'])
    expect(made.document.pages[1].objects.map((o) => o.type)).toEqual(['image', 'rect'])
    expect(made.document.pages[1].objects[0]).toMatchObject({ videoStartMs: 0, videoTrimStartMs: 7000, videoTrimEndMs: 16_000 })
  })

  it('mờ chồng giữa hai video thành chuyển trang mờ dần, không còn đoạn chồng', () => {
    const made = programToDocument(program([layer({ kind: 'video', assetId: 'a', startMs: 0, endMs: 6000 }), layer({ kind: 'video', assetId: 'b', startMs: 5000, endMs: 15_000, fadeInMs: 1000 })]))
    expect(made.document.pages.map((p) => p.durationSec)).toEqual([5, 10])
    expect(made.document.pages[1].transition).toMatchObject({ preset: 'fade', durationMs: 1000 })
    expect(made.document.pages[0].objects).toHaveLength(1)
    expect(made.document.pages[1].objects[0]).toMatchObject({ videoSrc: 'cms-video:b', videoFadeInMs: 0 })
  })

  it('lấp đầy giữ khung cắt; hình, QR và lớp ẩn', () => {
    const made = programToDocument(
      program([
        layer({ kind: 'image', assetId: 'p', fit: 'cover', x: 0, y: 0, width: 960, height: 1080 }),
        layer({ kind: 'shape', form: 'ellipse', x: 100, y: 100, width: 200, height: 100, color: '#ff0000', opacity: 50 }),
        layer({ kind: 'shape', form: 'star', x: 0, y: 0, width: 300, height: 300 }),
        layer({ kind: 'qr', text: 'https://goldenasia.vn', x: 1500, y: 700, width: 324, height: 324, color: '#102a35', background: '#ffffff' }),
        layer({ kind: 'text', text: 'ẩn', hidden: true }),
      ]),
      { p: { width: 1920, height: 1080 } },
    )
    const [picture, ellipse, star, qr] = made.document.pages[0].objects
    expect(made.document.pages[0].objects).toHaveLength(4)
    expect(picture).toMatchObject({ src: 'cms-media:p', scaleX: 1, slot: { cx: 480, cy: 540, width: 960, height: 1080 } })
    expect(ellipse).toMatchObject({ type: 'ellipse', rx: 100, ry: 50, left: 200, top: 150, fill: '#ff0000', opacity: 0.5 })
    expect(star).toMatchObject({ type: 'polygon' })
    expect((star.points as unknown[]).length).toBe(10)
    expect(qr).toMatchObject({ qr: { text: 'https://goldenasia.vn', fg: '#102a35', bg: '#ffffff' }, left: 1662, top: 862 })
    expect(qr.scaleX).toBeCloseTo(324 / 512)
    expect(made.notes).toEqual(['1 lớp đang ẩn không được chuyển.'])
  })

  it('trang của bố cục cũ giữ độ dài và kiểu chuyển', () => {
    const made = programToDocument(
      program([layer({ kind: 'text', text: 'Một', page: 'p1', startMs: 0, endMs: 5000 }), layer({ kind: 'text', text: 'Hai', page: 'p2', startMs: 5000, endMs: 15_000 })], {
        pages: [
          { id: 'p1', name: 'Trang 1', durationMs: 5000 },
          { id: 'p2', name: 'Trang 2', durationMs: 10_000, fadeMs: 500 },
        ],
      }),
    )
    expect(made.document.pages.map((p) => [p.durationSec, p.transition?.preset, p.objects[0].text])).toEqual([
      [5, undefined, 'Một'],
      [10, 'fade', 'Hai'],
    ])
  })

  it('bố cục trống vẫn ra một trang', () => {
    expect(programToDocument(program([])).document.pages).toHaveLength(1)
  })
})

describe('trao tay từ CMS', () => {
  it('yêu cầu chỉ lấy được một lần, và phải còn mới', () => {
    const storage = memory()
    storage.setItem(IMPORT_KEY, JSON.stringify({ at: 1000, program: program([]), assets: { a: { width: 1920, height: 1080, durationMs: 0 }, 'x y': {} }, playlistId: 'pl-1', playlistName: 'Sáng' }))
    const taken = takeImportRequest(storage, 2000)
    expect(taken).toMatchObject({ playlistId: 'pl-1', playlistName: 'Sáng', assets: { a: { width: 1920, height: 1080, durationMs: null } } })
    expect(takeImportRequest(storage, 2000)).toBeNull()
    storage.setItem(IMPORT_KEY, JSON.stringify({ at: 1000, program: program([]) }))
    expect(takeImportRequest(storage, 1000 + 6 * 60_000)).toBeNull()
    expect(storage.getItem(IMPORT_KEY)).toBeNull()
  })

  it('bố cục hỏng bị từ chối', () => {
    expect(readOldProgram({ width: 1920, height: 1080, durationMs: 0, layers: [] })).toBeNull()
    expect(readOldProgram({ width: 1920, height: 1080, durationMs: 5000, layers: [{ kind: 'video', x: 0 }] })?.layers).toEqual([])
  })

  it('danh sách phát nhớ thiết kế của nó, và ngược lại', () => {
    const storage = memory()
    expect(linkedDesign('pl-1', storage)).toBeNull()
    linkPlaylist('pl-1', 'design-1', 'Sáng', storage)
    linkPlaylist('pl-2', 'design-2', 'Tối', storage)
    expect(linkedDesign('pl-1', storage)).toBe('design-1')
    expect(playlistOfDesign('design-2', storage)).toEqual({ playlistId: 'pl-2', name: 'Tối' })
    expect(playlistOfDesign('other', storage)).toBeNull()
    expect(playlistOfDesign(null, storage)).toBeNull()
  })
})
