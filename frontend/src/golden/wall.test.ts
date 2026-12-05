import { describe, expect, it } from 'vitest'
import { isValidRegion } from '@/editor/engine/export/video/options'
import { placeRegion, regionSize } from '@/editor/engine/export/video/geometry'
import { WALL_GRIDS, announceWallExport, takeWallExport, tileFitsScreen, wallPageSize, wallTiles } from './wall'

describe('wallTiles', () => {
  it('đánh số trái sang phải, trên xuống dưới và phủ kín trang', () => {
    for (const [columns, rows] of WALL_GRIDS) {
      const tiles = wallTiles(columns, rows)
      expect(tiles.map((t) => t.number)).toEqual(Array.from({ length: columns * rows }, (_, i) => i + 1))
      expect(tiles.every((t) => isValidRegion(t.region))).toBe(true)
      expect(tiles.reduce((sum, t) => sum + t.region.w * t.region.h, 0)).toBeCloseTo(1, 9)
    }
    expect(wallTiles(2, 2)[2]).toEqual({ number: 3, row: 2, column: 1, region: { x: 0, y: 0.5, w: 0.5, h: 0.5 } })
  })

  it('cỡ trang gợi ý cho mỗi ô một màn Full HD', () => {
    expect(wallPageSize({ width: 1920, height: 1080 }, 2, 1)).toEqual({ width: 3840, height: 1080 })
    expect(wallPageSize({ width: 1920, height: 1080 }, 2, 2)).toEqual({ width: 3840, height: 2160 })
    expect(wallPageSize({ width: 1080, height: 1920 }, 3, 1)).toEqual({ width: 3240, height: 1920 })
    expect(tileFitsScreen({ width: 3840, height: 1080 }, 2, 1)).toBe(true)
    expect(tileFitsScreen({ width: 1920, height: 1080 }, 2, 1)).toBe(false)
    expect(tileFitsScreen({ width: 3840, height: 2160 }, 2, 2)).toBe(true)
  })

  it('hộp tệp đã xuất chỉ nhận màn ghép của đúng lượt xuất', () => {
    const files = [1, 2]
    announceWallExport(files, { columns: 2, rows: 1, name: 'a', durationMs: 5000 })
    expect(takeWallExport([1, 2])).toBeNull()
    announceWallExport(files, { columns: 2, rows: 1, name: 'a', durationMs: 5000 })
    expect(takeWallExport(files)).toEqual({ columns: 2, rows: 1, name: 'a', durationMs: 5000 })
    expect(takeWallExport(files)).toBeNull()
  })
})

describe('vùng của trang trong khung video', () => {
  it('ô 2 của màn ghép 2 × 1 lấp đúng khung, trang lệch sang trái một khung', () => {
    const page = { width: 3840, height: 1080 }
    const region = wallTiles(2, 1)[1].region
    expect(regionSize(page, region)).toEqual({ width: 1920, height: 1080 })
    expect(placeRegion(page, { width: 1920, height: 1080 }, region)).toEqual({ rect: { x: -1920, y: 0, width: 3840, height: 1080 }, scale: 1 })
  })

  it('ô không cùng tỉ lệ khung thì phủ kín, không kéo méo', () => {
    const placed = placeRegion({ width: 1920, height: 1080 }, { width: 960, height: 1080 }, { x: 0, y: 0, w: 0.5, h: 1 })
    expect(placed.scale).toBe(1)
    expect(placed.rect).toEqual({ x: 0, y: 0, width: 1920, height: 1080 })
  })

  it('vùng ngoài trang bị từ chối', () => {
    expect(isValidRegion({ x: 0.6, y: 0, w: 0.5, h: 1 })).toBe(false)
    expect(isValidRegion({ x: 0, y: 0, w: 0, h: 1 })).toBe(false)
  })
})

describe('màn ghép tự nhập', () => {
  it('nhận 2 đến 24 ô, tối đa 10 cột và 4 hàng', async () => {
    const { isWallGrid } = await import('./wall')
    expect([isWallGrid(5, 2), isWallGrid(10, 1), isWallGrid(6, 4), isWallGrid(8, 3)]).toEqual([true, true, true, true])
    expect([isWallGrid(1, 1), isWallGrid(11, 1), isWallGrid(2, 5), isWallGrid(7, 4), isWallGrid(2.5, 2), isWallGrid(0, 3)]).toEqual([false, false, false, false, false, false])
  })

  it('ô đúng tỉ lệ màn xuất Full HD dù trang nhỏ; trên 16 ô xuất 720p; ô lệch tỉ lệ giữ cỡ trang', async () => {
    const { wallTileOutput, wallTileResolution, wallPageSize } = await import('./wall')
    expect(wallTileOutput({ width: 1920, height: 432 }, 5, 2)).toEqual({ width: 1920, height: 1080 })
    expect(wallTileOutput({ width: 9600, height: 2160 }, 5, 2)).toEqual({ width: 1920, height: 1080 })
    expect(wallTileOutput({ width: 2160, height: 1920 }, 2, 1)).toEqual({ width: 1080, height: 1920 })
    expect(wallTileResolution({ width: 11520, height: 3240 }, 6, 3)).toBe(720)
    expect(wallTileOutput({ width: 11520, height: 3240 }, 6, 3)).toEqual({ width: 1280, height: 720 })
    expect(wallTileOutput({ width: 1920, height: 1080 }, 2, 1)).toEqual({ width: 960, height: 1080 })
    expect(wallPageSize({ width: 1920, height: 1080 }, 10, 1)).toEqual({ width: 19200, height: 1080 })
  })
})

describe('bù viền màn', () => {
  it('trang rộng thêm các khe, mỗi ô vẫn đúng 1920 × 1080 và phần sau khe không thuộc ô nào', async () => {
    const { wallPageSize, wallTilesOn, tileFitsScreen, tileSize, wallTileOutput, wallMetrics } = await import('./wall')
    // Khe 1 % bề ngang màn = 19 px (làm tròn) giữa hai màn Full HD.
    const page = wallPageSize({ width: 1920, height: 1080 }, 3, 2, 0.01)
    expect(page).toEqual({ width: 3 * 1920 + 2 * 19, height: 2 * 1080 + 19 })
    expect(tileFitsScreen(page, 3, 2, 0.01)).toBe(true)
    expect(tileSize(page, 3, 2, 0.01)).toEqual({ width: 1920, height: 1080 })
    expect(wallTileOutput(page, 3, 2, 0.01)).toEqual({ width: 1920, height: 1080 })
    const tiles = wallTilesOn(page, 3, 2, 0.01)
    const { gapPx } = wallMetrics(page, 3, 2, 0.01)
    const px = tiles.map((t) => ({ left: t.region.x * page.width, right: (t.region.x + t.region.w) * page.width, top: t.region.y * page.height, bottom: (t.region.y + t.region.h) * page.height }))
    expect(px[0].left).toBeCloseTo(0, 6)
    expect(px[1].left - px[0].right).toBeCloseTo(gapPx, 6)
    expect(px[2].right).toBeCloseTo(page.width, 6)
    expect(px[3].top - px[0].bottom).toBeCloseTo(gapPx, 6)
    expect(px[5].bottom).toBeCloseTo(page.height, 6)
    for (const t of tiles) expect(isValidRegion(t.region)).toBe(true)
  })

  it('không khe thì các ô như cũ', async () => {
    const { wallTilesOn } = await import('./wall')
    expect(wallTilesOn({ width: 3840, height: 1080 }, 2, 1, 0)).toEqual(wallTiles(2, 1))
  })

  it('đổi khe viền trên màn ghép dọc vẫn giữ màn dọc', async () => {
    const { wallPageSize } = await import('./wall')
    expect(wallPageSize({ width: 2160, height: 1920 }, 2, 1, 0.03)).toEqual({ width: 2 * 1080 + 32, height: 1920 })
    expect(wallPageSize({ width: 3840, height: 1080 }, 2, 1, 0.02)).toEqual({ width: 2 * 1920 + 38, height: 1080 })
  })

  it('dải khe nằm đúng giữa hai ô kề nhau', async () => {
    const { wallGaps, wallTilesOn } = await import('./wall')
    const page = { width: 5798, height: 2179 }
    const tiles = wallTilesOn(page, 3, 2, 0.01)
    const gaps = wallGaps(page, 3, 2, 0.01)
    expect(gaps).toHaveLength(3)
    expect(gaps[0].x).toBeCloseTo(tiles[0].region.x + tiles[0].region.w, 9)
    expect(gaps[0].x + gaps[0].w).toBeCloseTo(tiles[1].region.x, 9)
    expect(gaps[2].y).toBeCloseTo(tiles[0].region.y + tiles[0].region.h, 9)
    expect(gaps[2].y + gaps[2].h).toBeCloseTo(tiles[3].region.y, 9)
    expect(wallGaps(page, 3, 2, 0)).toEqual([])
  })
  it('3 × 1 trên trang Full HD: đoán màn dọc, nhưng chọn được màn ngang', async () => {
    const { wallPageSize, tileFitsScreen } = await import('./wall')
    const page = { width: 1920, height: 1080 }
    expect(wallPageSize(page, 3, 1)).toEqual({ width: 3240, height: 1920 })
    expect(wallPageSize(page, 3, 1, 0, 'landscape')).toEqual({ width: 5760, height: 1080 })
    expect(wallPageSize(page, 3, 1, 0, 'portrait')).toEqual({ width: 3240, height: 1920 })
    expect(wallPageSize(page, 2, 2, 0.02, 'portrait')).toEqual({ width: 2 * 1080 + 22, height: 2 * 1920 + 22 })
    expect(tileFitsScreen(wallPageSize(page, 3, 1, 0, 'landscape'), 3, 1)).toBe(true)
    expect(tileFitsScreen(wallPageSize(page, 2, 2, 0.02, 'portrait'), 2, 2, 0.02)).toBe(true)
  })
})
