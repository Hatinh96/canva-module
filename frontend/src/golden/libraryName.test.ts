import { describe, expect, it } from 'vitest'
import { libraryName } from './DesignerApp'

describe('libraryName', () => {
  it('keeps the Vietnamese title and the extension', () => {
    expect(libraryName('thiet-ke.PNG', 'Khuyến mãi Đặc biệt', 0, 1)).toBe('Khuyến mãi Đặc biệt.png')
  })
  it('numbers several pages and drops characters a file name cannot hold', () => {
    expect(libraryName('a-2.jpg', 'Giá: 50/100?', 1, 3)).toBe('Giá 50 100 (2).jpg')
  })
  it('falls back to a plain name', () => {
    expect(libraryName('x.mp4', '  ', 0, 1)).toBe('Thiết kế.mp4')
  })
})
