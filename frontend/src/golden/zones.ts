/**
 * Bố cục vùng: chia trang thành vài khung, mỗi khung nhận một ảnh hoặc một video. Cùng các kiểu chia của trang Biên tập cũ
 * trong CMS, để một bố cục nhiều vùng dựng được ngay trong Designer. Ô là phần của trang (0..1), nên kiểu chia dùng được
 * cho mọi cỡ trang, ngang hay dọc.
 */
export interface ZoneCell {
  x: number
  y: number
  w: number
  h: number
}

export interface ZoneLayout {
  id: string
  label: string
  cells: ZoneCell[]
}

const cell = (x: number, y: number, w: number, h: number): ZoneCell => ({ x, y, w, h })

export const ZONE_LAYOUTS: ZoneLayout[] = [
  { id: 'full', label: 'Toàn màn', cells: [cell(0, 0, 1, 1)] },
  { id: 'two-columns', label: '2 cột', cells: [cell(0, 0, 0.5, 1), cell(0.5, 0, 0.5, 1)] },
  { id: 'two-rows', label: '2 hàng', cells: [cell(0, 0, 1, 0.5), cell(0, 0.5, 1, 0.5)] },
  { id: 'main-right', label: 'Chính + cột phải', cells: [cell(0, 0, 0.75, 1), cell(0.75, 0, 0.25, 1)] },
  { id: 'main-bottom', label: 'Chính + dải dưới', cells: [cell(0, 0, 1, 0.8), cell(0, 0.8, 1, 0.2)] },
  { id: 'main-two-right', label: 'Chính + 2 ô phải', cells: [cell(0, 0, 0.7, 1), cell(0.7, 0, 0.3, 0.5), cell(0.7, 0.5, 0.3, 0.5)] },
  { id: 'three-columns', label: '3 cột', cells: [cell(0, 0, 1 / 3, 1), cell(1 / 3, 0, 1 / 3, 1), cell(2 / 3, 0, 1 / 3, 1)] },
  { id: 'four-grid', label: '4 ô', cells: [cell(0, 0, 0.5, 0.5), cell(0.5, 0, 0.5, 0.5), cell(0, 0.5, 0.5, 0.5), cell(0.5, 0.5, 0.5, 0.5)] },
]

export interface ZoneFrame {
  /** Tâm khung, theo điểm ảnh của trang. */
  cx: number
  cy: number
  width: number
  height: number
}

/**
 * Khung của một kiểu chia trên trang cỡ cho trước. Mép khung làm tròn về điểm ảnh từ mép ô, nên hai khung kề nhau
 * không hở và không chồng, và khung cuối chạm đúng mép trang.
 */
export function zoneFrames(layout: ZoneLayout, page: { width: number; height: number }): ZoneFrame[] {
  return layout.cells.map((c) => {
    const left = Math.round(c.x * page.width)
    const top = Math.round(c.y * page.height)
    const right = Math.round((c.x + c.w) * page.width)
    const bottom = Math.round((c.y + c.h) * page.height)
    return { cx: (left + right) / 2, cy: (top + bottom) / 2, width: right - left, height: bottom - top }
  })
}
