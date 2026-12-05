/**
 * Màn ghép: một thiết kế phát trên nhiều màn đặt sát nhau, mỗi màn một phần. Designer xuất mỗi ô thành một MP4 (bộ xuất
 * video nhận `region`), lưu vào Kho tệp, rồi CMS hỏi màn nào nhận ô nào. Ô đánh số từ trái sang phải, trên xuống dưới,
 * nhìn từ phía trước, như trang Biên tập cũ.
 */
import type { PageRegion } from '@/editor/engine/export/video/options'

export const WALL_GRIDS: readonly (readonly [columns: number, rows: number])[] = [
  [2, 1],
  [3, 1],
  [1, 2],
  [2, 2],
  [3, 2],
  [3, 3],
]

export interface WallTile {
  number: number
  row: number
  column: number
  region: PageRegion
}

export function wallTiles(columns: number, rows: number): WallTile[] {
  const tiles: WallTile[] = []
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      tiles.push({ number: row * columns + column + 1, row: row + 1, column: column + 1, region: { x: column / columns, y: row / rows, w: 1 / columns, h: 1 / rows } })
    }
  }
  return tiles
}

/** Cỡ một ô trên trang, theo điểm ảnh. */
export function tileSize(page: { width: number; height: number }, columns: number, rows: number): { width: number; height: number } {
  return { width: Math.round(page.width / columns), height: Math.round(page.height / rows) }
}

/** Cỡ trang để mỗi ô đúng một màn Full HD cùng chiều với trang (ngang 1920 × 1080, dọc 1080 × 1920). */
export function wallPageSize(page: { width: number; height: number }, columns: number, rows: number): { width: number; height: number } {
  const tile = tileSize(page, columns, rows)
  // Ô đã đúng tỉ lệ màn thì giữ chiều của ô; chưa thì theo chiều của trang (trang ngang cho màn ngang).
  const portrait = tileFitsScreen(page, columns, rows) ? tile.height > tile.width : page.height > page.width
  return { width: columns * (portrait ? 1080 : 1920), height: rows * (portrait ? 1920 : 1080) }
}

/** Ô có đúng tỉ lệ màn 16:9 hoặc 9:16 (lệch dưới 1 %), nên lên màn không méo, không viền. */
export function tileFitsScreen(page: { width: number; height: number }, columns: number, rows: number): boolean {
  const tile = tileSize(page, columns, rows)
  const ratio = tile.width / tile.height
  return Math.abs(ratio - 16 / 9) < 0.018 || Math.abs(ratio - 9 / 16) < 0.006
}

export interface WallExport {
  columns: number
  rows: number
  name: string
  durationMs: number
}

let pending: { files: readonly unknown[]; wall: WallExport } | null = null

/** Gọi ngay trước khi đưa các tệp ô cho hộp "Tệp đã xuất": hộp biết đây là một màn ghép. */
export function announceWallExport(files: readonly unknown[], wall: WallExport): void {
  pending = { files, wall }
}

/** Màn ghép của đúng lượt xuất này, hoặc `null` cho một lượt xuất thường. Chỉ lấy được một lần. */
export function takeWallExport(files: readonly unknown[]): WallExport | null {
  const found = pending && pending.files === files ? pending.wall : null
  pending = null
  return found
}
