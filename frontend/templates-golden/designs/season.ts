/** More festivals: type carries each one, with a single flat motif drawn here. */
import { circlePath, DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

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

/** Straight strokes from radius `a` to `b`, evenly spaced round (cx, cy). */
function spokes(cx: number, cy: number, a: number, b: number, count: number, turn = 0): string {
  return Array.from({ length: count }, (_, i) => {
    const deg = turn + (i * 360) / count
    return `M ${at(cx, cy, a, deg).join(' ')} L ${at(cx, cy, b, deg).join(' ')}`
  }).join(' ')
}

/** Quốc kỳ: 2:3, a centred five-pointed star whose tips are 1/5 of the length from the centre. */
function nationalFlag(p: PageBuilder, x: number, y: number, length: number): void {
  const height = (length * 2) / 3
  const [cx, cy] = [x + length / 2, y + height / 2]
  const R = length / 5
  const inner = R * (Math.cos(rad(72)) / Math.cos(rad(36)))
  const points = Array.from({ length: 10 }, (_, i) => at(cx, cy, i % 2 === 0 ? R : inner, -90 + i * 36))
  p.group('Quốc kỳ Việt Nam', [
    p.rect({ name: 'Nền cờ đỏ', x, y, w: length, h: height, fill: '#da251d' }),
    p.polygon({ name: 'Sao vàng năm cánh', points, fill: '#ffff00' }),
  ])
}

/* ---------------------------------------------------------------- 30/4 và 1/5 */

const reunification: TemplateDesign = {
  slug: 'holiday-30-4-1-5-landscape',
  title: 'Mừng lễ 30/4 và 1/5',
  category: 'holiday',
  size: 'landscape',
  tags: ['30/4', '1/5', 'thống nhất đất nước', 'quốc tế lao động', 'nghỉ lễ'],
  description: 'Quốc kỳ đúng tỷ lệ phía trên, hai ngày lễ chia hai cột và lịch phục vụ.',
  build() {
    const [paper, red, ink, grey] = ['#f7f1e6', '#a81c1c', '#2e211b', '#6a584b']
    const [doc, p] = start(this.slug, 'landscape', paper, 'Lễ 30/4 và 1/5')
    nationalFlag(p, 735, 76, 450)
    t(p, 'Ngày 30/4', 100, 410, 840, '30.4', 'playfair', 250, red, paper, { weight: 600, align: 'center', lh: 1 })
    t(p, 'Ý nghĩa 30/4', 100, 724, 840, 'Ngày Giải phóng miền Nam,\nthống nhất đất nước', 'bevietnam', 44, ink, paper, { align: 'center', lh: 1.35 })
    p.rect({ name: 'Vạch giữa', x: 959, y: 450, w: 3, h: 360, fill: red })
    t(p, 'Ngày 1/5', 980, 410, 840, '1.5', 'playfair', 250, red, paper, { weight: 600, align: 'center', lh: 1 })
    t(p, 'Ý nghĩa 1/5', 980, 724, 840, 'Ngày Quốc tế\nLao động', 'bevietnam', 44, ink, paper, { align: 'center', lh: 1.35 })
    p.rect({ name: 'Kẻ cuối', x: 100, y: 888, w: 1720, h: 3, fill: ink })
    t(p, 'Cửa hàng', 100, 936, 700, 'Siêu thị Đồng Xanh', 'playfair', 52, red, paper, { weight: 600 })
    t(p, 'Giờ phục vụ', 820, 932, 1000, 'Mở cửa xuyên lễ, 08:00 – 22:00', 'bevietnam', 42, ink, paper, { weight: 700, align: 'right' })
    t(p, 'Lời chúc', 820, 996, 1000, 'Chúc quý khách kỳ nghỉ vui và an toàn', 'bevietnam', 32, grey, paper, { align: 'right' })
    return doc
  },
}

/* ---------------------------------------------------------------- 1/6: a paper kite */

const children: TemplateDesign = {
  slug: 'holiday-1-6-thieu-nhi-portrait',
  title: 'Vui Tết Thiếu nhi 1/6',
  category: 'holiday',
  size: 'portrait',
  tags: ['1/6', 'quốc tế thiếu nhi', 'trẻ em', 'cánh diều', 'quà tặng'],
  description: 'Một cánh diều giấy bốn mảng màu trên nền xanh trời, ngày 1/6 cỡ lớn và quà cho bé.',
  build() {
    const [sky, navy, coral, sun, white] = ['#cfe7f5', '#15315c', '#e8604c', '#f5b62e', '#fffaf0']
    const [doc, p] = start(this.slug, 'portrait', sky, 'Ngày 1/6')

    const top: [number, number] = [660, 90]
    const left: [number, number] = [440, 360]
    const right: [number, number] = [880, 360]
    const bottom: [number, number] = [660, 760]
    const mid: [number, number] = [660, 360]
    const from = p.objects.length
    p.path({ name: 'Dây diều', d: 'M 660 760 C 640 860 520 880 420 860 C 300 836 190 880 130 975', stroke: navy, strokeWidth: 4, round: true })
    p.polygon({ name: 'Mảng trên trái', points: [top, left, mid], fill: coral })
    p.polygon({ name: 'Mảng trên phải', points: [top, right, mid], fill: sun })
    p.polygon({ name: 'Mảng dưới trái', points: [left, bottom, mid], fill: white })
    p.polygon({ name: 'Mảng dưới phải', points: [right, bottom, mid], fill: navy })
    p.path({ name: 'Nẹp diều', d: 'M 660 90 V 760 M 440 360 H 880', stroke: navy, strokeWidth: 6, round: true })
    const bow = (x: number, y: number, fill: string, i: number): void => {
      p.path({ name: `Nơ đuôi ${i}`, d: `M ${x} ${y} L ${x - 36} ${y - 26} L ${x - 36} ${y + 22} Z M ${x} ${y} L ${x + 36} ${y - 22} L ${x + 36} ${y + 26} Z`, fill })
    }
    bow(528, 872, coral, 1)
    bow(300, 855, sun, 2)
    bow(170, 925, coral, 3)
    p.group('Cánh diều', p.objects.slice(from))

    t(p, 'Ngày', 60, 1010, 960, '1.6', 'baloo', 360, navy, sky, { weight: 800, align: 'center', lh: 1 })
    t(p, 'Tiêu đề', 40, 1390, 1000, 'Vui Tết Thiếu nhi', 'baloo', 100, navy, sky, { weight: 700, align: 'center' })
    p.rect({ name: 'Khung quà', x: 80, y: 1566, w: 920, h: 170, radius: 28, fill: navy })
    t(p, 'Quà tặng', 100, 1590, 880, 'Tặng quà cho mọi bé', 'baloo', 60, white, navy, { weight: 700, align: 'center' })
    t(p, 'Thời gian', 100, 1668, 880, 'Chỉ trong ngày 1/6', 'bevietnam', 36, sky, navy, { align: 'center' })
    t(p, 'Cửa hàng', 80, 1790, 920, 'Khu vui chơi Mầm Nhỏ', 'bevietnam', 38, navy, sky, { weight: 700, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- Giỗ Tổ Hùng Vương: rings of a bronze drum */

const hungKings: TemplateDesign = {
  slug: 'holiday-gio-to-hung-vuong-portrait',
  title: 'Giỗ Tổ Hùng Vương',
  category: 'holiday',
  size: 'portrait',
  tags: ['giỗ tổ', 'hùng vương', 'mùng 10 tháng 3', 'uống nước nhớ nguồn', 'trống đồng'],
  description: 'Họa tiết vòng tròn gợi mặt trống đồng, lời tưởng niệm trang trọng canh giữa.',
  build() {
    const [brown, gilt, ivory] = ['#3a1710', '#d9ac5f', '#f4e8d2']
    const [doc, p] = start(this.slug, 'portrait', brown, 'Giỗ Tổ')

    const [cx, cy] = [540, 580]
    const from = p.objects.length
    p.path({ name: 'Các vành tròn', d: [440, 420, 344, 330, 248, 170, 156].map((v) => circlePath(cx, cy, v)).join(' '), stroke: gilt, strokeWidth: 4 })
    p.path({ name: 'Vành răng lược', d: spokes(cx, cy, 354, 408, 96), stroke: gilt, strokeWidth: 5, round: true })
    p.path({ name: 'Vành chấm', d: Array.from({ length: 36 }, (_, i) => circlePath(...at(cx, cy, 289, i * 10), 13)).join(' '), stroke: gilt, strokeWidth: 4 })
    p.path({ name: 'Vành tia', d: spokes(cx, cy, 186, 232, 48, 3.75), stroke: gilt, strokeWidth: 5, round: true })
    p.polygon({ name: 'Ngôi sao giữa', points: Array.from({ length: 28 }, (_, i) => at(cx, cy, i % 2 === 0 ? 142 : 58, -90 + (i * 180) / 14)), fill: gilt })
    p.group('Họa tiết mặt trống', p.objects.slice(from))

    t(p, 'Ngày âm lịch', 80, 1124, 920, 'Mùng 10 tháng 3 âm lịch', 'bevietnam', 40, gilt, brown, { align: 'center' })
    t(p, 'Tiêu đề', 40, 1204, 1000, 'Giỗ Tổ\nHùng Vương', 'playfair', 128, ivory, brown, { weight: 600, align: 'center', lh: 1.18 })
    p.rect({ name: 'Vạch', x: 450, y: 1552, w: 180, h: 4, fill: gilt })
    t(p, 'Câu tưởng nhớ', 60, 1596, 960, 'Uống nước nhớ nguồn', 'playfair', 60, gilt, brown, { italic: true, align: 'center' })
    t(p, 'Đơn vị', 80, 1778, 920, 'BAN QUẢN LÝ TÒA NHÀ HOA SEN', 'montserrat', 32, ivory, brown, { weight: 600, spacing: 120, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- Valentine: two rings */

const valentine: TemplateDesign = {
  slug: 'holiday-valentine-square',
  title: 'Lễ Tình nhân 14/2',
  category: 'holiday',
  size: 'square',
  tags: ['valentine', '14/2', 'tình nhân', 'cặp đôi', 'quà tặng'],
  description: 'Hai vòng tròn lồng nhau trên nền mận chín, ngày 14.2 và ưu đãi cho cặp đôi.',
  build() {
    const [plum, pink, cream] = ['#4c1030', '#f2a7b5', '#fbece6']
    const [doc, p] = start(this.slug, 'square', plum, 'Valentine')
    p.group('Hai vòng tròn', [
      p.path({ name: 'Vòng trái', d: circlePath(430, 300, 190), stroke: pink, strokeWidth: 16 }),
      p.path({ name: 'Vòng phải', d: circlePath(650, 300, 190), stroke: cream, strokeWidth: 16 }),
    ])
    t(p, 'Ngày', 60, 520, 960, '14.2', 'playfair', 190, pink, plum, { italic: true, align: 'center', lh: 1 })
    t(p, 'Tiêu đề', 60, 740, 960, 'Ngọt ngào có đôi', 'playfair', 82, cream, plum, { weight: 500, align: 'center' })
    p.rect({ name: 'Kẻ', x: 70, y: 890, w: 940, h: 2, fill: pink })
    t(p, 'Ưu đãi', 70, 924, 940, 'Tặng món tráng miệng cho bàn hai người', 'bevietnam', 36, cream, plum, { align: 'center' })
    t(p, 'Cửa hàng', 70, 984, 940, 'Nhà hàng Vườn Hẹn  ·  0900 000 000', 'bevietnam', 32, pink, plum, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- Năm mới dương lịch: one burst */

const newYear: TemplateDesign = {
  slug: 'holiday-nam-moi-duong-lich-2k',
  title: 'Chào năm mới 2027',
  category: 'holiday',
  size: '2k',
  tags: ['năm mới', '2027', 'tết dương lịch', 'countdown', 'pháo hoa'],
  description: 'Số 2027 rất lớn trên nền xanh đêm, một chùm pháo hoa bằng nét thẳng ở góc.',
  build() {
    const [night, gold, white, soft] = ['#0c1230', '#f0c566', '#f6f4ee', '#aab3d6']
    const [doc, p] = start(this.slug, '2k', night, 'Năm mới')
    const [cx, cy] = [2040, 500]
    const from = p.objects.length
    p.path({ name: 'Tia dài', d: spokes(cx, cy, 130, 360, 24), stroke: gold, strokeWidth: 9, round: true })
    p.path({ name: 'Tia ngắn', d: spokes(cx, cy, 170, 260, 24, 7.5), stroke: white, strokeWidth: 6, round: true })
    p.path({ name: 'Đốm sáng', d: Array.from({ length: 24 }, (_, i) => circlePath(...at(cx, cy, 394, i * 15), 7)).join(' '), fill: gold })
    p.group('Chùm pháo hoa', p.objects.slice(from))

    t(p, 'Cửa hàng', 160, 130, 1200, 'KHÁCH SẠN SÔNG TRĂNG', 'montserrat', 44, gold, night, { weight: 600, spacing: 240 })
    t(p, 'Tiêu đề', 160, 300, 1400, 'Chúc mừng\nnăm mới', 'playfair', 176, white, night, { weight: 500, lh: 1.12 })
    t(p, 'Năm', 148, 750, 2200, '2027', 'montserrat', 440, gold, night, { weight: 200, spacing: 60, lh: 1 })
    p.rect({ name: 'Kẻ', x: 160, y: 1248, w: 2240, h: 3, fill: soft })
    t(p, 'Lời chúc', 160, 1290, 1400, 'Sức khỏe, bình an và nhiều niềm vui', 'bevietnam', 48, white, night)
    t(p, 'Thời gian', 1700, 1290, 700, '01.01.2027', 'bevietnam', 48, soft, night, { align: 'right' })
    return doc
  },
}

/* ---------------------------------------------------------------- Vu Lan: a floating lotus lantern */

const vuLan: TemplateDesign = {
  slug: 'holiday-vu-lan-bao-hieu-portrait',
  title: 'Mùa Vu Lan báo hiếu',
  category: 'holiday',
  size: 'portrait',
  tags: ['vu lan', 'báo hiếu', 'rằm tháng bảy', 'cha mẹ', 'hoa đăng'],
  description: 'Một hoa đăng sen trên mặt nước tĩnh, lời nhắn về lòng hiếu thảo.',
  build() {
    const [dusk, cream, rose, rose2, flame, water] = ['#1d2a3a', '#f5ead8', '#e9a3a0', '#c4747c', '#f6c453', '#6f89a4']
    const [doc, p] = start(this.slug, 'portrait', dusk, 'Vu Lan')

    t(p, 'Ngày âm lịch', 80, 120, 920, 'Rằm tháng Bảy âm lịch', 'bevietnam', 38, rose, dusk, { align: 'center' })
    t(p, 'Tiêu đề', 40, 210, 1000, 'Vu Lan\nbáo hiếu', 'playfair', 160, cream, dusk, { weight: 500, align: 'center', lh: 1.15 })

    const base = 1180
    const leaf = (tipX: number, tipY: number, bx: number, wide: number): string =>
      `M ${bx - wide} ${base} C ${bx - wide} ${base - 90} ${r((bx + tipX) / 2 - wide * 0.4)} ${tipY + 70} ${tipX} ${tipY} C ${r((bx + tipX) / 2 + wide * 0.4)} ${tipY + 70} ${bx + wide} ${base - 90} ${bx + wide} ${base} Z`
    const from = p.objects.length
    p.path({ name: 'Ngọn lửa', d: 'M 540 760 C 500 826 500 872 540 886 C 580 872 580 826 540 760 Z', fill: flame })
    p.path({ name: 'Cánh sau', d: [leaf(390, 880, 470, 90), leaf(690, 880, 610, 90)].join(' '), fill: rose2, stroke: dusk, strokeWidth: 5 })
    p.path({ name: 'Cánh giữa', d: leaf(540, 906, 540, 120), fill: rose, stroke: dusk, strokeWidth: 5 })
    p.path({ name: 'Cánh bên', d: [leaf(270, 990, 420, 100), leaf(810, 990, 660, 100)].join(' '), fill: rose, stroke: dusk, strokeWidth: 5 })
    p.path({ name: 'Cánh trước', d: [leaf(400, 1050, 456, 78), leaf(680, 1050, 624, 78)].join(' '), fill: rose2, stroke: dusk, strokeWidth: 5 })
    p.path({ name: 'Đế đèn', d: `M 290 ${base} H 790 C 740 1228 660 1240 540 1240 C 420 1240 340 1228 290 ${base} Z`, fill: cream })
    p.group('Hoa đăng', p.objects.slice(from))
    p.path({ name: 'Mặt nước', d: 'M 150 1272 H 930 M 270 1318 H 810 M 420 1364 H 660', stroke: water, strokeWidth: 5, round: true })

    t(p, 'Lời nhắn', 60, 1450, 960, 'Công cha, nghĩa mẹ\nmãi khắc trong tim', 'playfair', 64, cream, dusk, { italic: true, align: 'center', lh: 1.35 })
    p.rect({ name: 'Vạch', x: 450, y: 1680, w: 180, h: 3, fill: rose })
    t(p, 'Đơn vị', 80, 1740, 920, 'Quán chay Lá Bồ Đề kính chúc', 'bevietnam', 36, rose, dusk, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- Black Friday */

const blackFriday: TemplateDesign = {
  slug: 'holiday-black-friday-landscape',
  title: 'Black Friday',
  category: 'holiday',
  size: 'landscape',
  tags: ['black friday', 'thứ sáu đen', 'giảm giá', 'khuyến mãi cuối năm'],
  description: 'Chữ Black Friday khổng lồ trắng và cam trên nền đen, mức giảm bên phải.',
  build() {
    const [black, white, orange, grey] = ['#0b0b0b', '#f5f3ee', '#ff6a2b', '#aaa69d']
    const [doc, p] = start(this.slug, 'landscape', black, 'Black Friday')
    t(p, 'Cửa hàng', 100, 80, 900, 'GIÀY & TÚI PHỐ ĐÊM', 'montserrat', 36, white, black, { weight: 700, spacing: 200 })
    t(p, 'Thời gian', 1100, 80, 720, 'Một ngày duy nhất', 'bevietnam', 36, grey, black, { align: 'right' })
    p.rect({ name: 'Kẻ trên', x: 100, y: 160, w: 1720, h: 3, fill: white })
    t(p, 'Chữ Black', 92, 200, 1100, 'BLACK', 'anton', 350, white, black, { lh: 1 })
    t(p, 'Chữ Friday', 92, 570, 1100, 'FRIDAY', 'anton', 350, orange, black, { lh: 1 })
    p.rect({ name: 'Vạch cột', x: 1240, y: 270, w: 3, h: 620, fill: '#45423d' })
    t(p, 'Giảm đến', 1300, 320, 520, 'Giảm đến', 'bevietnam', 52, white, black, { align: 'right' })
    t(p, 'Mức giảm', 1260, 400, 560, '60%', 'anton', 270, white, black, { align: 'right', lh: 1 })
    t(p, 'Phạm vi', 1300, 756, 520, 'Hàng gắn tem cam', 'bevietnam', 44, orange, black, { weight: 700, align: 'right' })
    p.rect({ name: 'Kẻ dưới', x: 100, y: 958, w: 1720, h: 3, fill: white })
    t(p, 'Địa chỉ web', 100, 982, 800, 'phodem.example', 'bevietnam', 32, white, black)
    t(p, 'Ghi chú', 920, 982, 900, 'Số lượng có hạn, đến khi hết hàng', 'bevietnam', 32, grey, black, { align: 'right' })
    return doc
  },
}

export default [reunification, children, hungKings, valentine, newYear, vuLan, blackFriday]
