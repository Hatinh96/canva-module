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

/** Giới hạn của màn ghép tự nhập: trang không quá 20 000 px mỗi cạnh, và mỗi ô là một lượt xuất riêng. */
export const WALL_MAX_COLUMNS = 10
export const WALL_MAX_ROWS = 4
export const WALL_MAX_TILES = 24

export function isWallGrid(columns: number, rows: number): boolean {
  return Number.isInteger(columns) && Number.isInteger(rows) && columns >= 1 && rows >= 1 && columns <= WALL_MAX_COLUMNS && rows <= WALL_MAX_ROWS && columns * rows >= 2 && columns * rows <= WALL_MAX_TILES
}

/**
 * Cạnh ngắn của tệp mỗi ô. Ô đúng tỉ lệ màn thì xuất Full HD dù trang nhỏ hay lớn (chữ và hình vẽ lại ở cỡ đó, không
 * phóng ảnh); bộ xuất vẽ cả trang cho mỗi khung hình, nên màn ghép trên 16 ô xuất 720p để trình duyệt chịu được.
 * Ô chưa đúng tỉ lệ màn giữ cỡ của trang.
 */
export function wallTileResolution(page: { width: number; height: number }, columns: number, rows: number, gap = 0): 'design' | 720 | 1080 {
  if (!tileFitsScreen(page, columns, rows, gap)) return 'design'
  return columns * rows > 16 ? 720 : 1080
}

/** Cỡ tệp của một ô sau khi xuất. */
export function wallTileOutput(page: { width: number; height: number }, columns: number, rows: number, gap = 0): { width: number; height: number } {
  const tile = tileSize(page, columns, rows, gap)
  const short = wallTileResolution(page, columns, rows, gap)
  if (short === 'design') return tile
  return tile.height > tile.width ? { width: short, height: Math.round((short * 16) / 9) } : { width: Math.round((short * 16) / 9), height: short }
}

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

/** Khe giữa hai màn lớn nhất, tính theo phần bề ngang của một màn (10 %). */
export const WALL_MAX_GAP = 0.1

type Page = { width: number; height: number }

/**
 * Bù viền: giữa hai màn đặt sát nhau có một khe (viền của hai màn). Phần hình nằm sau khe không màn nào phát, nên vật
 * đi qua khe vẫn thẳng hàng như nhìn qua khung cửa sổ. `gap` là bề rộng khe theo phần bề ngang của một màn; khe ngang
 * và khe dọc rộng bằng nhau trên trang. Trả về cỡ ô và khe theo điểm ảnh của trang (chưa làm tròn).
 */
export function wallMetrics(page: Page, columns: number, rows: number, gap = 0): { tileWidth: number; tileHeight: number; gapPx: number } {
  const tileWidth = page.width / (columns + (columns - 1) * gap)
  const gapPx = gap * tileWidth
  const tileHeight = Math.max(1, (page.height - (rows - 1) * gapPx) / rows)
  return { tileWidth, tileHeight, gapPx }
}

/** Các ô của màn ghép trên một trang, có tính khe viền. Không có khe thì giống `wallTiles`. */
export function wallTilesOn(page: Page, columns: number, rows: number, gap = 0): WallTile[] {
  if (!(gap > 0)) return wallTiles(columns, rows)
  const { tileWidth, tileHeight, gapPx } = wallMetrics(page, columns, rows, gap)
  return wallTiles(columns, rows).map((t) => ({
    ...t,
    region: { x: ((t.column - 1) * (tileWidth + gapPx)) / page.width, y: ((t.row - 1) * (tileHeight + gapPx)) / page.height, w: tileWidth / page.width, h: tileHeight / page.height },
  }))
}

/** Các dải khe viền trên trang (phần của trang, 0..1): dải dọc giữa hai cột rồi dải ngang giữa hai hàng. */
export function wallGaps(page: Page, columns: number, rows: number, gap = 0): PageRegion[] {
  if (!(gap > 0)) return []
  const { tileWidth, tileHeight, gapPx } = wallMetrics(page, columns, rows, gap)
  const strips: PageRegion[] = []
  for (let c = 1; c < columns; c++) strips.push({ x: (c * (tileWidth + gapPx) - gapPx) / page.width, y: 0, w: gapPx / page.width, h: 1 })
  for (let r = 1; r < rows; r++) strips.push({ x: 0, y: (r * (tileHeight + gapPx) - gapPx) / page.height, w: 1, h: gapPx / page.height })
  return strips
}

/** Cỡ một ô trên trang, theo điểm ảnh. */
export function tileSize(page: Page, columns: number, rows: number, gap = 0): { width: number; height: number } {
  const { tileWidth, tileHeight } = wallMetrics(page, columns, rows, gap)
  return { width: Math.round(tileWidth), height: Math.round(tileHeight) }
}

/**
 * Cỡ trang để mỗi ô đúng một màn Full HD (ngang 1920 × 1080, dọc 1080 × 1920), cộng các khe viền. Không nêu chiều thì
 * đoán theo ô và trang; nêu chiều thì theo chiều đó, vì cùng một lưới (3 × 1 trên trang Full HD) có thể là ba màn ngang
 * hoặc ba màn dọc.
 */
export function wallPageSize(page: Page, columns: number, rows: number, gap = 0, orientation?: 'landscape' | 'portrait'): { width: number; height: number } {
  const { tileWidth, tileHeight } = wallMetrics(page, columns, rows, gap)
  // Ô đã gần tỉ lệ màn (lệch dưới 10 %, ví dụ vừa đổi khe viền) thì giữ chiều của ô; chưa thì theo chiều của trang
  // (trang ngang cho màn ngang).
  const ratio = tileWidth / tileHeight
  const near = (screen: number): boolean => Math.abs(ratio - screen) / screen < 0.1
  const portrait = orientation ? orientation === 'portrait' : near(9 / 16) ? true : near(16 / 9) ? false : page.height > page.width
  const width = portrait ? 1080 : 1920
  const height = portrait ? 1920 : 1080
  const gapPx = Math.round(gap * width)
  return { width: columns * width + (columns - 1) * gapPx, height: rows * height + (rows - 1) * gapPx }
}

/** Ô có đúng tỉ lệ màn 16:9 hoặc 9:16 (lệch dưới 1 %), nên lên màn không méo, không viền. */
export function tileFitsScreen(page: Page, columns: number, rows: number, gap = 0): boolean {
  const { tileWidth, tileHeight } = wallMetrics(page, columns, rows, gap)
  const ratio = tileWidth / tileHeight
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
