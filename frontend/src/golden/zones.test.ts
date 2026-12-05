import { describe, expect, it } from 'vitest'
import { ZONE_LAYOUTS, zoneFrames } from './zones'

const PAGES = [
  { width: 1920, height: 1080 },
  { width: 1080, height: 1920 },
  { width: 3840, height: 2160 },
  { width: 1000, height: 333 },
]

describe('zoneFrames', () => {
  it('phủ kín trang, không hở, không chồng, không tràn', () => {
    for (const layout of ZONE_LAYOUTS) {
      for (const page of PAGES) {
        const frames = zoneFrames(layout, page)
        let area = 0
        for (const f of frames) {
          expect(f.width).toBeGreaterThan(0)
          expect(f.height).toBeGreaterThan(0)
          expect(f.cx - f.width / 2).toBeGreaterThanOrEqual(0)
          expect(f.cy - f.height / 2).toBeGreaterThanOrEqual(0)
          expect(f.cx + f.width / 2).toBeLessThanOrEqual(page.width)
          expect(f.cy + f.height / 2).toBeLessThanOrEqual(page.height)
          area += f.width * f.height
        }
        expect(area).toBe(page.width * page.height)
      }
    }
  })

  it('2 cột trên Full HD là hai khung 960 × 1080', () => {
    const layout = ZONE_LAYOUTS.find((l) => l.id === 'two-columns')!
    expect(zoneFrames(layout, { width: 1920, height: 1080 })).toEqual([
      { cx: 480, cy: 540, width: 960, height: 1080 },
      { cx: 1440, cy: 540, width: 960, height: 1080 },
    ])
  })

  it('mỗi kiểu chia có tên và mã riêng', () => {
    expect(new Set(ZONE_LAYOUTS.map((l) => l.id)).size).toBe(ZONE_LAYOUTS.length)
    expect(new Set(ZONE_LAYOUTS.map((l) => l.label)).size).toBe(ZONE_LAYOUTS.length)
  })
})
