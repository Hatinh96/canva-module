/**
 * Wayfinding screens: large arrows and few words. The arrows and pictograms are our own simple drawings; places and
 * distances are invented. Every line of a list or table is its own text box.
 */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

type Extra = Partial<TextOptions>

function start(slug: string, size: SizeKey, bg: string, pageName: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page(pageName, { type: 'solid', color: bg })]
}

/** One line of text (pass `lines` and `lh` for more). */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Extra = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.2, lines: 1, ...extra })
}

type Direction = 'left' | 'right' | 'up' | 'down'

/** A solid block arrow filling a `size` square centred on (cx, cy). */
function arrow(p: PageBuilder, name: string, cx: number, cy: number, size: number, direction: Direction, fill: string) {
  // Drawn pointing right on a -50..50 square, then turned.
  const right: [number, number][] = [
    [-50, -13],
    [2, -13],
    [-18, -33],
    [0, -50],
    [50, 0],
    [0, 50],
    [-18, 33],
    [2, 13],
    [-50, 13],
  ]
  const turn = ([x, y]: [number, number]): [number, number] =>
    direction === 'right' ? [x, y] : direction === 'left' ? [-x, y] : direction === 'up' ? [y, -x] : [y, x]
  const k = size / 100
  p.polygon({ name, fill, points: right.map((point) => turn(point)).map(([x, y]) => [cx + x * k, cy + y * k] as [number, number]) })
}

/** A standing figure, `h` px tall, top at `y`, centred on `cx`. */
function person(p: PageBuilder, name: string, cx: number, y: number, h: number, skirt: boolean, fill: string) {
  const k = h / 200
  const from = p.objects.length
  p.circle({ name: 'Đầu', cx, cy: y + 24 * k, r: 24 * k, fill })
  if (skirt) {
    p.polygon({ name: 'Váy', fill, points: [[cx - 20 * k, y + 56 * k], [cx + 20 * k, y + 56 * k], [cx + 52 * k, y + 140 * k], [cx - 52 * k, y + 140 * k]] })
    p.rect({ name: 'Chân trái', x: cx - 22 * k, y: y + 134 * k, w: 17 * k, h: 66 * k, fill, radius: 6 * k })
    p.rect({ name: 'Chân phải', x: cx + 5 * k, y: y + 134 * k, w: 17 * k, h: 66 * k, fill, radius: 6 * k })
  } else {
    p.rect({ name: 'Thân', x: cx - 34 * k, y: y + 56 * k, w: 68 * k, h: 76 * k, fill, radius: 14 * k })
    p.rect({ name: 'Chân trái', x: cx - 28 * k, y: y + 120 * k, w: 24 * k, h: 80 * k, fill, radius: 8 * k })
    p.rect({ name: 'Chân phải', x: cx + 4 * k, y: y + 120 * k, w: 24 * k, h: 80 * k, fill, radius: 8 * k })
  }
  p.group(name, p.objects.slice(from))
}

/* ---------------------------------------------------------------- 1. Restroom */

const restroom: TemplateDesign = {
  slug: 'wayfinding-restroom-landscape',
  title: 'Chỉ đường đến nhà vệ sinh',
  category: 'wayfinding',
  size: 'landscape',
  tags: ['nhà vệ sinh', 'wc', 'chỉ đường', 'mũi tên', 'toilet', 'restroom'],
  description: 'Mũi tên rất lớn, hình nam nữ vẽ đơn giản và khoảng cách đến nhà vệ sinh.',
  featured: true,
  build() {
    const blue = '#12355b'
    const white = '#ffffff'
    const sun = '#ffd166'
    const [doc, p] = start(this.slug, 'landscape', blue, 'Nhà vệ sinh')

    person(p, 'Hình nam', 205, 130, 330, false, white)
    p.rect({ name: 'Vạch giữa hai hình', x: 332, y: 140, w: 6, h: 310, fill: sun })
    person(p, 'Hình nữ', 465, 130, 330, true, white)
    t(p, 'Tiêu đề', 120, 560, 1000, 'Nhà vệ sinh', 'bevietnam', 138, white, blue, { weight: 800 })
    t(p, 'Tiếng Anh', 128, 746, 700, 'Restroom', 'bevietnam', 60, sun, blue, { weight: 500 })
    t(p, 'Khoảng cách', 128, 914, 1000, 'Đi thẳng rồi rẽ phải, 20 m', 'bevietnam', 52, white, blue, { weight: 500 })

    p.rect({ name: 'Nền mũi tên', x: 1180, y: 0, w: 740, h: 1080, fill: sun })
    arrow(p, 'Mũi tên sang phải', 1550, 540, 500, 'right', blue)
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Parking */

const parking: TemplateDesign = {
  slug: 'wayfinding-parking-banner',
  title: 'Hướng vào bãi gửi xe',
  category: 'wayfinding',
  size: 'banner',
  tags: ['bãi xe', 'gửi xe', 'xe máy', 'ô tô', 'chỉ đường', 'parking'],
  description: 'Hai nửa màn: xe máy rẽ trái, ô tô rẽ phải, kèm tầng hầm tương ứng.',
  build() {
    const dark = '#17191c'
    const white = '#ffffff'
    const yellow = '#f6c431'
    const [doc, p] = start(this.slug, 'banner', dark, 'Bãi xe')

    p.rect({ name: 'Nền bên phải', x: 960, y: 0, w: 960, h: 540, fill: yellow })
    arrow(p, 'Mũi tên trái', 200, 270, 250, 'left', yellow)
    t(p, 'Nhãn trái', 390, 108, 540, 'Gửi xe', 'bevietnam', 52, white, dark, { weight: 500 })
    t(p, 'Xe máy', 386, 180, 560, 'Xe máy', 'bevietnam', 118, white, dark, { weight: 800 })
    t(p, 'Tầng xe máy', 390, 366, 540, 'Hầm B1', 'bevietnam', 60, yellow, dark, { weight: 700 })

    t(p, 'Nhãn phải', 1020, 108, 540, 'Gửi xe', 'bevietnam', 52, dark, yellow, { weight: 500 })
    t(p, 'Ô tô', 1014, 180, 560, 'Ô tô', 'bevietnam', 118, dark, yellow, { weight: 800 })
    t(p, 'Tầng ô tô', 1020, 366, 540, 'Hầm B2', 'bevietnam', 60, dark, yellow, { weight: 700 })
    arrow(p, 'Mũi tên phải', 1720, 270, 250, 'right', dark)
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Floor map */

const floorMap: TemplateDesign = {
  slug: 'wayfinding-floor-map-2k',
  title: 'Sơ đồ khu vực tầng 1',
  category: 'wayfinding',
  size: '2k',
  tags: ['sơ đồ', 'bản đồ tầng', 'khu vực', 'trung tâm thương mại', 'bạn đang ở đây', 'floor map'],
  description: 'Sơ đồ khối đơn giản của một tầng, có chú giải từng khu và điểm bạn đang đứng.',
  featured: true,
  build() {
    const paper = '#f4f2ec'
    const ink = '#1f2a2e'
    const white = '#ffffff'
    const grey = '#5d686c'
    const floor = '#e2ded3'
    const red = '#b7321f'
    const zones = [
      ['A', 'Thời trang', '#1f5f7a'],
      ['B', 'Ăn uống', '#8a4b12'],
      ['C', 'Sách và quà', '#3f6b3a'],
      ['D', 'Khu trẻ em', '#6a3d7c'],
    ] as const
    const [doc, p] = start(this.slug, '2k', paper, 'Sơ đồ tầng')

    t(p, 'Tiêu đề', 120, 100, 700, 'Tầng 1', 'jakarta', 150, ink, paper, { weight: 800 })
    t(p, 'Phụ đề', 126, 298, 700, 'Sơ đồ khu vực', 'jakarta', 60, grey, paper)

    zones.forEach(([letter, label, color], i) => {
      const y = 460 + i * 150
      p.rect({ name: `Ô chú giải ${letter}`, x: 124, y, w: 108, h: 108, fill: color, radius: 14 })
      t(p, `Chữ chú giải ${letter}`, 124, y + 18, 108, letter, 'jakarta', 60, white, color, { weight: 800, align: 'center' })
      t(p, `Tên khu ${letter}`, 270, y + 22, 560, label, 'jakarta', 56, ink, paper, { weight: 600 })
    })
    p.circle({ name: 'Chú giải vị trí', cx: 178, cy: 1146, r: 34, fill: red, stroke: white, strokeWidth: 10 })
    t(p, 'Chữ vị trí', 270, 1108, 560, 'Bạn đang ở đây', 'jakarta', 56, red, paper, { weight: 700 })
    t(p, 'Nhắc quầy', 124, 1270, 700, 'Cần giúp? Hỏi quầy thông tin', 'jakarta', 44, grey, paper)

    p.rect({ name: 'Mặt sàn', x: 920, y: 100, w: 1520, h: 1240, fill: floor, radius: 24 })
    const block = (name: string, x: number, y: number, w: number, h: number, letter: string, color: string) => {
      p.rect({ name: `Khu ${name}`, x, y, w, h, fill: color, radius: 12 })
      t(p, `Chữ khu ${name}`, x, y + h / 2 - 102, w, letter, 'jakarta', 170, white, color, { weight: 800, align: 'center' })
    }
    block('A', 960, 140, 860, 420, 'A', zones[0][2])
    block('B', 1860, 140, 540, 420, 'B', zones[1][2])
    block('C', 960, 760, 460, 380, 'C', zones[2][2])
    block('D', 1960, 760, 440, 380, 'D', zones[3][2])

    const room = (name: string, label: string, x: number, y: number, w: number, h: number) => {
      p.rect({ name: `Ô ${name}`, x, y, w, h, fill: white, radius: 12 })
      t(p, `Chữ ${name}`, x, y + h / 2 - 33, w, label, 'jakarta', 52, ink, white, { weight: 700, align: 'center' })
    }
    room('thang máy', 'Thang máy', 1460, 760, 460, 170)
    room('nhà vệ sinh', 'Vệ sinh', 1460, 970, 460, 170)
    room('quầy thông tin', 'Thông tin', 960, 1180, 460, 120)
    room('thang bộ', 'Thang bộ', 1960, 1180, 440, 120)

    p.circle({ name: 'Điểm bạn đang ở', cx: 1690, cy: 1220, r: 34, fill: red, stroke: white, strokeWidth: 10 })
    t(p, 'Cửa chính', 1460, 1262, 460, 'Cửa chính', 'jakarta', 44, ink, floor, { weight: 600, align: 'center' })
    t(p, 'Hành lang', 960, 628, 1440, 'HÀNH LANG', 'jakarta', 44, '#4d575a', floor, { weight: 600, spacing: 300, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Queue counters */

const counters: TemplateDesign = {
  slug: 'wayfinding-queue-counters-portrait',
  title: 'Quầy giao dịch theo dịch vụ',
  category: 'wayfinding',
  size: 'portrait',
  tags: ['quầy giao dịch', 'lấy số', 'xếp hàng', 'một cửa', 'quầy tiếp nhận', 'queue'],
  description: 'Bốn quầy với số quầy cỡ lớn, tên dịch vụ và hướng đi cho khách lấy số.',
  build() {
    const white = '#ffffff'
    const ink = '#162033'
    const grey = '#556078'
    const navy = '#1d3f8f'
    const line = '#cfd5e2'
    const [doc, p] = start(this.slug, 'portrait', white, 'Quầy giao dịch')

    p.rect({ name: 'Khối đầu trang', x: 0, y: 0, w: 1080, h: 430, fill: navy })
    t(p, 'Tiêu đề', 80, 90, 920, 'Chọn đúng quầy', 'bevietnam', 100, white, navy, { weight: 800 })
    t(p, 'Hướng dẫn', 80, 256, 920, 'Lấy số tại cửa, chờ gọi tên quầy', 'bevietnam', 44, '#dbe4fb', navy)

    const rows: [string, string, string, Direction][] = [
      ['1', 'Nộp hồ sơ', 'Bên trái', 'left'],
      ['2', 'Nhận kết quả', 'Bên trái', 'left'],
      ['3', 'Thu phí', 'Phía trước', 'up'],
      ['4', 'Hỏi đáp', 'Bên phải', 'right'],
    ]
    rows.forEach(([number, service, side, direction], i) => {
      const y = 470 + i * 310
      t(p, `Chữ quầy ${i + 1}`, 80, y + 20, 200, 'Quầy', 'bevietnam', 40, grey, white, { align: 'center' })
      t(p, `Số quầy ${i + 1}`, 80, y + 68, 200, number, 'bevietnam', 150, navy, white, { weight: 800, align: 'center', lh: 1.15 })
      t(p, `Dịch vụ ${i + 1}`, 330, y + 76, 500, service, 'bevietnam', 64, ink, white, { weight: 700 })
      t(p, `Vị trí quầy ${i + 1}`, 330, y + 178, 500, side, 'bevietnam', 44, grey, white)
      arrow(p, `Mũi tên quầy ${i + 1}`, 930, y + 155, 130, direction, navy)
      p.rect({ name: `Kẻ quầy ${i + 1}`, x: 80, y: y + 308, w: 920, h: 2, fill: line })
    })
    t(p, 'Ưu tiên', 80, 1776, 920, 'Ưu tiên người cao tuổi, phụ nữ mang thai', 'bevietnam', 40, ink, white, { weight: 600, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Entrance and exit */

const entranceExit: TemplateDesign = {
  slug: 'wayfinding-entrance-exit-portrait',
  title: 'Lối vào và lối ra',
  category: 'wayfinding',
  size: 'portrait',
  tags: ['lối vào', 'lối ra', 'cửa vào', 'cửa ra', 'chỉ đường', 'entrance', 'exit'],
  description: 'Màn chia đôi, nửa trên chỉ lối vào đi thẳng, nửa dưới chỉ lối ra bên phải.',
  build() {
    const green = '#135f45'
    const cream = '#f3ede1'
    const white = '#ffffff'
    const ink = '#2a1c17'
    const brick = '#9c3b24'
    const [doc, p] = start(this.slug, 'portrait', green, 'Lối vào, lối ra')

    p.rect({ name: 'Nền lối ra', x: 0, y: 960, w: 1080, h: 960, fill: cream })

    arrow(p, 'Mũi tên lối vào', 540, 320, 420, 'up', white)
    t(p, 'Lối vào', 60, 580, 960, 'Lối vào', 'bevietnam', 150, white, green, { weight: 800, align: 'center' })
    t(p, 'Ghi chú vào', 60, 790, 960, 'Đi thẳng qua cửa kính', 'bevietnam', 50, white, green, { align: 'center' })

    arrow(p, 'Mũi tên lối ra', 540, 1280, 420, 'right', brick)
    t(p, 'Lối ra', 60, 1540, 960, 'Lối ra', 'bevietnam', 150, ink, cream, { weight: 800, align: 'center' })
    t(p, 'Ghi chú ra', 60, 1750, 960, 'Cửa bên phải, cạnh quầy thu ngân', 'bevietnam', 46, ink, cream, { align: 'center' })
    return doc
  },
}

export default [restroom, parking, floorMap, counters, entranceExit]
