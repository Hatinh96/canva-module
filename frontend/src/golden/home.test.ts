import { describe, expect, it } from 'vitest'
import { ago, copyTitle, findDesigns, newestFirst } from './home'

const now = Date.parse('2026-12-05T12:00:00Z')
const before = (ms: number) => new Date(now - ms).toISOString()

describe('ago', () => {
  it('says how long ago in the shortest unit that fits', () => {
    expect(ago(before(20_000), now)).toBe('Vừa xong')
    expect(ago(before(5 * 60_000), now)).toBe('5 phút trước')
    expect(ago(before(3 * 3_600_000), now)).toBe('3 giờ trước')
    expect(ago(before(30 * 3_600_000), now)).toBe('Hôm qua')
    expect(ago(before(4 * 86_400_000), now)).toBe('4 ngày trước')
  })
  it('gives the date after a week, and nothing for an unreadable time', () => {
    expect(ago('2026-11-12T03:00:00', now)).toBe('12/11/2026')
    expect(ago('', now)).toBe('')
  })
  it('never says the future', () => {
    expect(ago(new Date(now + 60_000).toISOString(), now)).toBe('Vừa xong')
  })
})

describe('findDesigns', () => {
  const designs = [
    { title: 'Giảm giá cuối tuần', width: 1920, height: 1080 },
    { title: 'Tóc Mộc bảng giá', width: 1080, height: 1920 },
  ]
  it('ignores accents and case, and needs every word', () => {
    expect(findDesigns(designs, 'GIAM gia')).toEqual([designs[0]])
    expect(findDesigns(designs, 'gia toc')).toEqual([designs[1]])
    expect(findDesigns(designs, 'gia xyz')).toEqual([])
  })
  it('finds by size, written with x or ×', () => {
    expect(findDesigns(designs, '1080x1920')).toEqual([designs[1]])
    expect(findDesigns(designs, '1920×1080')).toEqual([designs[0]])
  })
  it('returns everything for an empty search', () => {
    expect(findDesigns(designs, '  ')).toEqual(designs)
  })
})

describe('newestFirst and copyTitle', () => {
  it('orders by the last change without touching the list given', () => {
    const rows = [{ updatedAt: '2026-12-01T00:00:00Z' }, { updatedAt: '2026-12-04T00:00:00Z' }]
    expect(newestFirst(rows)).toEqual([rows[1], rows[0]])
    expect(rows[0].updatedAt).toBe('2026-12-01T00:00:00Z')
  })
  it('keeps a copy title within 120 characters', () => {
    expect(copyTitle('Bảng giá')).toBe('Bảng giá (bản sao)')
    expect(copyTitle('a'.repeat(200))).toHaveLength(120)
  })
})
