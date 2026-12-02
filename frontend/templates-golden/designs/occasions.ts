/** Vietnamese occasions and seasons in the Golden palette: large type and one drawn motif each. */
import { circlePath, DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

const BLACK = '#161616'
const WHITE = '#ffffff'
const COOL = '#e0e3ec'
const GREY = '#606060'
const NAVY = '#032960'
const AZURE = '#1780ff'
/* Tints of the colours above. */
const MIST = '#f2f4f8'
const SKY = '#a2ccff'
const DEEP = '#021b40'
const STEEL = '#35547f'

const r = (n: number): number => Math.round(n * 100) / 100
const rad = (deg: number): number => (deg * Math.PI) / 180
const at = (cx: number, cy: number, radius: number, deg: number): [number, number] => [r(cx + radius * Math.cos(rad(deg))), r(cy + radius * Math.sin(rad(deg)))]

function start(slug: string, size: SizeKey, bg: string, page: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page(page, { type: 'solid', color: bg })]
}

function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.15, lines: text.split('\n').length, ...extra })
}

/* ---------------------------------------------------------------- Rainy season: slanted rain and ripples */

const rain: TemplateDesign = {
  slug: 'event-mua-mua-tra-gung-landscape',
  title: 'Mùa mưa – Ghé quán trú chân',
  category: 'event',
  size: 'landscape',
  tags: ['mùa mưa', 'trời mưa', 'đồ uống nóng', 'trà gừng', 'quán cà phê', 'rainy season'],
  description: 'Những vệt mưa xiên và vòng nước trên nền xanh đậm, mời khách vào quán uống món nóng.',
  build() {
    const [doc, p] = start(this.slug, 'landscape', NAVY, 'Mùa mưa')

    const drops: [number, number, number][] = [
      [1220, 60, 150], [1420, 20, 90], [1640, 90, 190], [1840, 40, 110],
      [1130, 290, 90], [1330, 250, 200], [1530, 330, 120], [1760, 360, 160],
      [1230, 540, 130], [1450, 520, 80], [1640, 570, 180], [1860, 600, 90],
    ]
    p.path({ name: 'Vệt mưa', d: drops.map(([x, y, len]) => `M ${x} ${y} L ${r(x - len * 0.32)} ${y + len}`).join(' '), stroke: AZURE, strokeWidth: 9, round: true })

    const ripple = (cx: number, cy: number, rx: number): string => {
      const ry = r(rx * 0.24)
      return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`
    }
    p.path({ name: 'Vòng nước', d: [90, 180, 280].map((rx) => ripple(1520, 900, rx)).join(' '), stroke: SKY, strokeWidth: 4 })

    t(p, 'Dòng đầu', 120, 104, 900, 'Quán Hiên Nhà', 'bevietnam', 42, SKY, NAVY, { weight: 600 })
    t(p, 'Tiêu đề', 112, 200, 1000, 'Mưa rồi,\nvào đây thôi', 'bevietnam', 132, WHITE, NAVY, { weight: 800, lh: 1.2 })
    p.rect({ name: 'Kẻ', x: 120, y: 590, w: 860, h: 3, fill: SKY })
    const drinks = [
      ['Trà gừng mật ong', '29.000₫'],
      ['Cacao nóng', '35.000₫'],
      ['Sữa đậu nành nóng', '20.000₫'],
    ] as const
    drinks.forEach(([drink, price], i) => {
      const y = 640 + i * 96
      t(p, `Món ${i + 1}`, 120, y, 560, drink, 'bevietnam', 48, WHITE, NAVY)
      t(p, `Giá ${i + 1}`, 700, y, 280, price, 'bevietnam', 48, WHITE, NAVY, { weight: 700, align: 'right' })
    })
    t(p, 'Lời mời', 120, 962, 900, 'Có chỗ để áo mưa ngay cửa vào', 'bevietnam', 34, SKY, NAVY)
    return doc
  },
}

/* ---------------------------------------------------------------- Lotus season: one leaf seen from above */

const lotus: TemplateDesign = {
  slug: 'event-mua-sen-la-sen-portrait',
  title: 'Mùa sen đã về',
  category: 'event',
  size: 'portrait',
  tags: ['mùa sen', 'trà sen', 'chè hạt sen', 'mùa hè', 'đặc sản theo mùa'],
  description: 'Một chiếc lá sen nhìn từ trên xuống chiếm nửa dưới trang, giới thiệu các món theo mùa sen.',
  build() {
    const [doc, p] = start(this.slug, 'portrait', MIST, 'Mùa sen')

    const [cx, cy, R] = [700, 1600, 620]
    const rim = Array.from({ length: 144 }, (_, i): [number, number] => {
      const deg = i * 2.5
      return at(cx, cy, R * (1 + 0.022 * Math.sin(rad(deg * 13))), deg)
    })
    p.polygon({ name: 'Lá sen', points: rim, fill: NAVY })
    const [hx, hy] = [cx - 40, cy - 60]
    const veins = Array.from({ length: 14 }, (_, i) => {
      const deg = 8 + i * (360 / 14)
      const [mx, my] = at(hx, hy, 330, deg + 5)
      const [ex, ey] = at(hx, hy, 500, deg)
      const [fx, fy] = at(hx, hy, 480, deg + 12)
      return `M ${hx} ${hy} Q ${mx} ${my} ${ex} ${ey} M ${mx} ${my} L ${fx} ${fy}`
    }).join(' ')
    p.path({ name: 'Gân lá', d: veins, stroke: STEEL, strokeWidth: 6, round: true })
    p.circle({ name: 'Giọt sương', cx: 520, cy: 1380, r: 46, fill: SKY })
    p.circle({ name: 'Ánh giọt sương', cx: 504, cy: 1364, r: 13, fill: WHITE })

    t(p, 'Dòng đầu', 90, 100, 900, 'Tiệm trà Bờ Hồ', 'lora', 44, GREY, MIST, { italic: true })
    t(p, 'Tiêu đề', 82, 200, 940, 'Mùa sen\nđã về', 'lora', 188, NAVY, MIST, { weight: 600, lh: 1.14 })
    p.rect({ name: 'Kẻ', x: 90, y: 666, w: 140, h: 8, fill: AZURE })
    t(p, 'Món theo mùa', 90, 722, 900, 'Trà ướp sen\nChè hạt sen long nhãn\nXôi gói lá sen', 'bevietnam', 52, BLACK, MIST, { lh: 1.6 })
    p.rect({ name: 'Dải cuối', x: 0, y: 1790, w: 1080, h: 130, fill: DEEP })
    t(p, 'Ghi chú', 90, 1832, 900, 'Chỉ bán trong mùa  /  0900 000 000', 'bevietnam', 36, WHITE, DEEP, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- Year-end party: a banquet table for ten */

const yearEnd: TemplateDesign = {
  slug: 'event-tiec-tat-nien-ban-tron-2k',
  title: 'Tiệc tất niên công ty',
  category: 'event',
  size: '2k',
  tags: ['tất niên', 'year end party', 'công ty', 'cuối năm', 'tiệc', 'thư mời'],
  description: 'Thư mời tất niên với bàn tiệc tròn mười chỗ vẽ bằng hình tròn và lịch buổi tối.',
  build() {
    const [doc, p] = start(this.slug, '2k', BLACK, 'Tất niên')

    const [cx, cy] = [1930, 720]
    p.circle({ name: 'Bàn tiệc', cx, cy, r: 340, fill: NAVY })
    p.path({ name: 'Mâm xoay', d: circlePath(cx, cy, 190), stroke: AZURE, strokeWidth: 6 })
    p.circle({ name: 'Tâm bàn', cx, cy, r: 54, fill: AZURE })
    for (let i = 0; i < 10; i++) {
      const [x, y] = at(cx, cy, 270, i * 36 - 90)
      p.circle({ name: `Đĩa ${i + 1}`, cx: x, cy: y, r: 44, fill: WHITE })
      const [sx, sy] = at(cx, cy, 430, i * 36 - 90)
      p.circle({ name: `Chỗ ngồi ${i + 1}`, cx: sx, cy: sy, r: 62, fill: i === 0 ? AZURE : '#454545' })
    }

    t(p, 'Công ty', 160, 140, 1100, 'Công ty Nhịp Cầu trân trọng mời', 'bevietnam', 50, COOL, BLACK)
    t(p, 'Tiêu đề', 150, 250, 1200, 'Tiệc\ntất niên', 'playfair', 250, WHITE, BLACK, { weight: 600, lh: 1.12 })
    t(p, 'Ngày', 160, 860, 1100, 'Thứ Sáu, 29.01.2027', 'bevietnam', 72, SKY, BLACK, { weight: 700 })
    p.rect({ name: 'Kẻ', x: 160, y: 984, w: 1060, h: 3, fill: GREY })
    const plan = [
      ['18:00', 'Đón khách'],
      ['19:00', 'Khai tiệc'],
      ['20:30', 'Bốc thăm may mắn'],
    ] as const
    plan.forEach(([hour, item], i) => {
      const y = 1030 + i * 92
      t(p, `Giờ ${i + 1}`, 160, y, 260, hour, 'bevietnam', 52, SKY, BLACK, { weight: 700 })
      t(p, `Việc ${i + 1}`, 460, y, 760, item, 'bevietnam', 52, WHITE, BLACK)
    })
    t(p, 'Địa điểm', 1450, 1290, 960, 'Sảnh Mây, tầng 5', 'bevietnam', 50, COOL, BLACK, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- Shop anniversary: ten years, ten ticks */

const anniversary: TemplateDesign = {
  slug: 'event-ky-niem-10-nam-cua-hang-square',
  title: 'Kỷ niệm 10 năm cửa hàng',
  category: 'event',
  size: 'square',
  tags: ['kỷ niệm', 'sinh nhật cửa hàng', '10 năm', 'tri ân', 'đại tiệc ưu đãi'],
  description: 'Con số 10 rất lớn trên nền xanh, mười vạch cho mười năm và ưu đãi mừng sinh nhật.',
  build() {
    const [doc, p] = start(this.slug, 'square', NAVY, 'Kỷ niệm 10 năm')

    t(p, 'Cửa hàng', 80, 64, 920, 'Nhà sách Trang Mới', 'montserrat', 44, WHITE, NAVY, { weight: 600, align: 'center' })
    t(p, 'Số năm', 0, 128, 1080, '10', 'montserrat', 440, WHITE, NAVY, { weight: 800, align: 'center', lh: 1 })
    t(p, 'Chữ năm', 80, 566, 920, 'NĂM BÊN BẠN', 'montserrat', 72, SKY, NAVY, { weight: 700, spacing: 90, align: 'center' })
    for (let i = 0; i < 10; i++) p.rect({ name: `Vạch năm ${i + 1}`, x: 90 + i * 92, y: 690, w: 72, h: 14, fill: i === 9 ? WHITE : AZURE })

    p.rect({ name: 'Nền ưu đãi', x: 0, y: 760, w: 1080, h: 320, fill: WHITE })
    t(p, 'Ưu đãi', 60, 800, 960, 'Giảm 10% toàn bộ sách', 'montserrat', 62, NAVY, WHITE, { weight: 800, align: 'center' })
    t(p, 'Quà tặng', 60, 902, 960, 'Tặng sổ tay cho hóa đơn từ 200.000₫', 'bevietnam', 36, BLACK, WHITE, { align: 'center' })
    t(p, 'Thời gian', 60, 976, 960, 'Từ 10.01 đến 20.01', 'bevietnam', 36, GREY, WHITE, { weight: 600, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 13/10: columns rising one above another */

const entrepreneurs: TemplateDesign = {
  slug: 'holiday-13-10-doanh-nhan-viet-nam-landscape',
  title: 'Ngày Doanh nhân Việt Nam 13/10',
  category: 'holiday',
  size: 'landscape',
  tags: ['13/10', 'doanh nhân', 'doanh nghiệp', 'đối tác', 'chúc mừng'],
  description: 'Ngày 13/10 cỡ lớn và dãy cột vươn cao dần, lời chúc gửi doanh nhân, đối tác.',
  build() {
    const [doc, p] = start(this.slug, 'landscape', WHITE, 'Ngày 13/10')

    const heights = [250, 370, 490, 640, 810]
    const fills = [COOL, SKY, AZURE, STEEL, NAVY]
    heights.forEach((h, i) => p.rect({ name: `Cột ${i + 1}`, x: 1130 + i * 140, y: 960 - h, w: 110, h, fill: fills[i] }))
    p.circle({ name: 'Điểm đỉnh', cx: 1745, cy: 96, r: 34, fill: AZURE })
    p.rect({ name: 'Đường nền', x: 120, y: 960, w: 1680, h: 4, fill: NAVY })

    t(p, 'Ngày', 108, 90, 920, '13.10', 'montserrat', 270, NAVY, WHITE, { weight: 200, lh: 1 })
    t(p, 'Tên ngày', 120, 420, 920, 'Ngày Doanh nhân\nViệt Nam', 'montserrat', 82, BLACK, WHITE, { weight: 700, lh: 1.28 })
    t(p, 'Lời chúc', 120, 700, 920, 'Chúc quý doanh nhân, đối tác\nvững tâm và phát triển bền lâu', 'bevietnam', 42, GREY, WHITE, { lh: 1.5 })
    t(p, 'Người gửi', 120, 996, 920, 'Trân trọng từ Công ty Nhịp Cầu', 'bevietnam', 34, NAVY, WHITE, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 28/6: arches one inside another */

const family: TemplateDesign = {
  slug: 'holiday-28-6-gia-dinh-viet-nam-square',
  title: 'Ngày Gia đình Việt Nam 28/6',
  category: 'holiday',
  size: 'square',
  tags: ['28/6', 'ngày gia đình', 'gia đình việt nam', 'sum họp', 'combo gia đình'],
  description: 'Những mái vòm lồng nhau như một mái nhà chung, kèm ưu đãi cho bàn gia đình.',
  build() {
    const [doc, p] = start(this.slug, 'square', COOL, 'Ngày 28/6')

    const arch = (name: string, w: number, h: number, fill: string): void => {
      const [left, right, foot, radius] = [540 - w / 2, 540 + w / 2, 650, w / 2]
      p.path({ name, d: `M ${left} ${foot} V ${foot - h + radius} A ${radius} ${radius} 0 0 1 ${right} ${foot - h + radius} V ${foot} Z`, fill })
    }
    arch('Vòm ngoài', 620, 590, NAVY)
    arch('Vòm giữa', 480, 500, AZURE)
    arch('Vòm trong', 340, 410, WHITE)
    t(p, 'Ngày', 370, 400, 340, '28.6', 'fraunces', 128, NAVY, WHITE, { weight: 600, align: 'center', lh: 1 })
    p.rect({ name: 'Nền nhà', x: 150, y: 650, w: 780, h: 6, fill: NAVY })

    t(p, 'Tên ngày', 60, 700, 960, 'Ngày Gia đình Việt Nam', 'fraunces', 72, NAVY, COOL, { weight: 600, align: 'center' })
    t(p, 'Lời chúc', 60, 820, 960, 'Về nhà ăn cơm, kể nhau nghe chuyện vui', 'bevietnam', 36, BLACK, COOL, { align: 'center' })
    p.rect({ name: 'Kẻ', x: 440, y: 902, w: 200, h: 4, fill: AZURE })
    t(p, 'Ưu đãi', 60, 944, 960, 'Bàn từ 4 người được tặng món tráng miệng', 'bevietnam', 36, NAVY, COOL, { weight: 700, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- Community run: the bend of a track */

const run: TemplateDesign = {
  slug: 'event-chay-bo-cong-dong-portrait',
  title: 'Ngày chạy bộ cộng đồng',
  category: 'event',
  size: 'portrait',
  tags: ['chạy bộ', 'giải chạy', 'thể thao', 'ngày hội thể thao', 'cộng đồng', 'run'],
  description: 'Khúc cua đường chạy bốn làn, hai cự ly, giờ xuất phát và mã QR đăng ký.',
  async build() {
    const [doc, p] = start(this.slug, 'portrait', AZURE, 'Chạy bộ')

    // Four lanes: straight in from the left, round the bend, straight back out.
    const lanes = [0, 1, 2, 3, 4].map((i) => {
      const radius = 400 - i * 66
      return `M 0 ${480 - radius} H 600 A ${radius} ${radius} 0 0 1 600 ${480 + radius} H 0`
    })
    p.path({ name: 'Làn chạy', d: lanes.join(' '), stroke: WHITE, strokeWidth: 8 })
    p.rect({ name: 'Vạch xuất phát', x: 236, y: 80, w: 22, h: 264, fill: DEEP })

    p.rect({ name: 'Nền thông tin', x: 0, y: 960, w: 1080, h: 960, fill: WHITE })
    t(p, 'Tiêu đề', 80, 1030, 920, 'Cùng chạy\nbuổi sớm', 'bevietnam', 128, NAVY, WHITE, { weight: 800, lh: 1.2 })
    t(p, 'Cự ly', 80, 1368, 920, '3 km và 5 km', 'bevietnam', 76, BLACK, WHITE, { weight: 600 })
    p.rect({ name: 'Kẻ', x: 80, y: 1500, w: 920, h: 4, fill: NAVY })
    t(p, 'Ngày', 80, 1550, 560, 'Chủ Nhật\n14.03.2027', 'bevietnam', 60, NAVY, WHITE, { weight: 700, lh: 1.3 })
    t(p, 'Giờ', 80, 1722, 560, 'Xuất phát 05:30', 'bevietnam', 44, BLACK, WHITE)
    t(p, 'Địa điểm', 80, 1796, 560, 'Công viên Bờ Sông', 'bevietnam', 44, GREY, WHITE)
    await p.qr({ name: 'Mã QR đăng ký', x: 710, y: 1550, size: 270, spec: { text: 'https://chaybo.example/dang-ky', fg: DEEP, bg: WHITE } })
    t(p, 'Chữ dưới mã', 690, 1838, 310, 'Quét đăng ký', 'bevietnam', 36, NAVY, WHITE, { weight: 600, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- Trade fair: the booth plan is the picture */

const fair: TemplateDesign = {
  slug: 'event-hoi-cho-hang-viet-landscape',
  title: 'Hội chợ hàng Việt',
  category: 'event',
  size: 'landscape',
  tags: ['hội chợ', 'triển lãm', 'trade fair', 'hàng việt', 'gian hàng', 'đặc sản'],
  description: 'Sơ đồ các gian hàng thành lưới ô màu bên cạnh tên hội chợ, ngày giờ và nơi tổ chức.',
  build() {
    const [doc, p] = start(this.slug, 'landscape', MIST, 'Hội chợ')

    // Booths: [column, row, columns, rows, colour]; the gaps between them are the aisles.
    const booths: [number, number, number, number, string][] = [
      [0, 0, 2, 1, NAVY], [2, 0, 1, 1, SKY], [3, 0, 1, 2, AZURE],
      [0, 1, 1, 2, AZURE], [1, 1, 2, 2, WHITE], [3, 2, 1, 1, COOL],
      [0, 3, 1, 1, COOL], [1, 3, 1, 2, NAVY], [2, 3, 2, 1, SKY],
      [0, 4, 1, 1, SKY], [2, 4, 1, 1, COOL], [3, 4, 1, 1, NAVY],
    ]
    const [left, top, cell, gap] = [1070, 100, 156, 24]
    booths.forEach(([col, row, cols, rows, fill], i) => {
      p.rect({ name: `Gian hàng ${i + 1}`, x: left + 25 + col * (cell + gap), y: top + row * (cell + gap) - 10, w: cols * cell + (cols - 1) * gap, h: rows * cell + (rows - 1) * gap, fill })
    })
    t(p, 'Số gian', 1275, 328, 336, '80', 'oswald', 140, NAVY, WHITE, { weight: 600, align: 'center', lh: 1 })
    t(p, 'Chữ gian hàng', 1275, 500, 336, 'gian hàng', 'bevietnam', 40, BLACK, WHITE, { align: 'center' })

    t(p, 'Dòng đầu', 110, 100, 880, 'Vào cửa tự do', 'bevietnam', 40, NAVY, MIST, { weight: 700 })
    t(p, 'Tiêu đề', 104, 196, 920, 'HỘI CHỢ\nHÀNG VIỆT', 'oswald', 164, NAVY, MIST, { weight: 700, lh: 1.24 })
    p.rect({ name: 'Kẻ', x: 110, y: 660, w: 860, h: 4, fill: NAVY })
    t(p, 'Ngày', 110, 706, 880, '16 – 18.04.2027', 'oswald', 96, BLACK, MIST, { weight: 500 })
    t(p, 'Giờ', 110, 866, 880, 'Mở cửa 09:00 – 21:00', 'bevietnam', 44, BLACK, MIST)
    t(p, 'Địa điểm', 110, 940, 880, 'Nhà triển lãm Bến Xanh', 'bevietnam', 44, GREY, MIST)
    return doc
  },
}

export default [rain, lotus, yearEnd, anniversary, entrepreneurs, family, run, fair]
