/** Holiday templates: one restrained motif per festival, drawn here, with type doing the rest. */
import { circlePath, DocBuilder, type PageBuilder } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

const r = (n: number): number => Math.round(n * 100) / 100
const rad = (deg: number): number => (deg * Math.PI) / 180

/** Maps local coordinates to the page: rotated by `deg` about (cx, cy). */
function turned(cx: number, cy: number, deg: number): (x: number, y: number) => string {
  const a = rad(deg)
  return (x, y) => `${r(cx + x * Math.cos(a) - y * Math.sin(a))} ${r(cy + x * Math.sin(a) + y * Math.cos(a))}`
}

/* ---------------------------------------------------------------- Tết: one mai branch */

type Point = readonly [number, number]

/** A branch as a filled shape that thins along a cubic curve from `w0` to `w1`. */
function branch(p0: Point, p1: Point, p2: Point, p3: Point, w0: number, w1: number): string {
  const left: string[] = []
  const right: string[] = []
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    const u = 1 - t
    const at = (k: 0 | 1): number => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]
    const tan = (k: 0 | 1): number => 3 * u * u * (p1[k] - p0[k]) + 6 * u * t * (p2[k] - p1[k]) + 3 * t * t * (p3[k] - p2[k])
    const len = Math.hypot(tan(0), tan(1)) || 1
    const w = (w0 + (w1 - w0) * t) / 2
    const [nx, ny] = [(-tan(1) / len) * w, (tan(0) / len) * w]
    left.push(`${r(at(0) + nx)} ${r(at(1) + ny)}`)
    right.unshift(`${r(at(0) - nx)} ${r(at(1) - ny)}`)
  }
  return `M ${left.join(' L ')} L ${right.join(' L ')} Z`
}

/** Five broad petals with a notch-free rounded tip. */
function petals(cx: number, cy: number, s: number, turn: number): string {
  return [0, 1, 2, 3, 4]
    .map((i) => {
      const t = turned(cx, cy, turn + i * 72)
      return `M ${t(0, 0)} C ${t(s * 0.25, -s * 0.34)} ${t(s * 0.5, -s * 0.6)} ${t(s * 0.8, -s * 0.46)} C ${t(s * 1.04, -s * 0.32)} ${t(s * 1.04, s * 0.32)} ${t(s * 0.8, s * 0.46)} C ${t(s * 0.5, s * 0.6)} ${t(s * 0.25, s * 0.34)} ${t(0, 0)} Z`
    })
    .join(' ')
}

function mai(p: PageBuilder, name: string, cx: number, cy: number, s: number, turn: number): void {
  const stamens = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const t = turned(cx, cy, turn + 20 + i * 51)
    return `M ${t(0, 0)} L ${t(s * 0.34, 0)}`
  })
  p.group(name, [
    p.path({ name: `Cánh ${name}`, d: petals(cx, cy, s, turn), fill: '#f6c445' }),
    p.path({ name: `Chỉ nhụy ${name}`, d: stamens.join(' '), stroke: '#a85a10', strokeWidth: Math.max(2, s * 0.045), round: true }),
    p.circle({ name: `Nhụy ${name}`, cx, cy, r: s * 0.11, fill: '#a85a10' }),
  ])
}

const tet: TemplateDesign = {
  slug: 'holiday-tet-mai-vang-2k',
  title: 'Chúc mừng năm mới – Mai vàng',
  category: 'holiday',
  size: '2k',
  tags: ['tết', 'năm mới', 'hoa mai', 'đinh mùi'],
  description: 'Một cành mai vàng mảnh trên nền đỏ, lời chúc năm mới canh trái.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const red = '#9e1b1b'
    const gold = '#f1c86a'
    const cream = '#fbefd8'
    const p = doc.page('Tết', { type: 'solid', color: red })

    p.path({
      name: 'Cành mai',
      d: [
        branch([2600, 1330], [2260, 1180], [2260, 800], [1900, 640], 62, 20),
        branch([1900, 640], [1740, 570], [1690, 430], [1560, 330], 20, 5),
        branch([2290, 1040], [2220, 820], [2380, 560], [2300, 240], 30, 5),
        branch([2140, 806], [1900, 860], [1790, 1000], [1590, 1010], 22, 4),
        branch([1905, 642], [1960, 480], [2040, 420], [2060, 270], 14, 4),
      ].join(' '),
      fill: '#4a1c12',
    })
    const buds: [number, number, number][] = [[1560, 328, 17], [1612, 392, 12], [2300, 236, 18], [2338, 312, 13], [2062, 268, 15], [1590, 1010, 17], [1660, 960, 12], [1745, 520, 13]]
    p.path({ name: 'Nụ mai', d: buds.map(([x, y, s]) => circlePath(x, y, s)).join(' '), fill: '#e6a928' })
    const flowers: [number, number, number, number][] = [
      [1900, 640, 96, -88], [1782, 702, 56, 20], [1668, 452, 62, -60], [2030, 392, 72, -80], [2338, 470, 86, -66], [2256, 350, 50, 12],
      [2300, 760, 62, -90], [2196, 850, 100, -42], [1876, 928, 74, -76], [1742, 1000, 52, -10], [2180, 1000, 46, -90],
    ]
    flowers.forEach(([x, y, s, turn], i) => mai(p, `Hoa mai ${i + 1}`, x, y, s, turn))

    p.text({ name: 'Năm', x: 180, y: 180, w: 1100, text: 'Xuân Đinh Mùi 2027', font: 'lora', italic: true, size: 64, color: gold, on: red, lines: 1 })
    p.text({ name: 'Lời chúc chính', x: 168, y: 350, w: 1400, text: 'Chúc Mừng\nNăm Mới', font: 'playfair', weight: 500, size: 224, color: cream, on: red, lh: 1.08, lines: 2 })
    p.rect({ name: 'Vạch', x: 184, y: 940, w: 140, h: 5, fill: gold })
    p.text({ name: 'Câu chúc', x: 180, y: 1000, w: 1200, text: 'An khang thịnh vượng, vạn sự như ý', font: 'bevietnam', size: 52, color: cream, on: red, lines: 1 })
    p.text({ name: 'Cửa hàng', x: 180, y: 1230, w: 1000, text: 'TẠP HÓA PHÚC LỘC', font: 'montserrat', weight: 600, size: 44, spacing: 240, color: gold, on: red, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Trung Thu: moon behind thin clouds */

const midAutumn: TemplateDesign = {
  slug: 'holiday-trung-thu-trang-ram-portrait',
  title: 'Trung thu đoàn viên',
  category: 'holiday',
  size: 'portrait',
  tags: ['trung thu', 'bánh trung thu', 'trăng rằm'],
  description: 'Vầng trăng lớn cắt bởi những dải mây mảnh, chữ có chân và ưu đãi gọn phía dưới.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const night = '#101f3d'
    const moon = '#f4d58d'
    const cream = '#f8efda'
    const soft = '#aebbd6'
    const p = doc.page('Trung thu', { type: 'solid', color: night })

    p.circle({ name: 'Trăng rằm', cx: 540, cy: 560, r: 390, fill: moon })
    const cloud = (x: number, y: number, w: number, h: number): void => {
      p.rect({ name: 'Dải mây', x, y, w, h, radius: h / 2, fill: night })
    }
    cloud(90, 640, 620, 20)
    cloud(420, 714, 620, 34)
    cloud(40, 784, 700, 46)
    cloud(300, 868, 740, 58)

    p.text({ name: 'Dòng đầu', x: 80, y: 1050, w: 920, text: 'Vui đón', font: 'playfair', italic: true, size: 76, color: moon, on: night, align: 'center', lines: 1 })
    p.text({ name: 'Tiêu đề', x: 40, y: 1160, w: 1000, text: 'Trung Thu', font: 'playfair', weight: 500, size: 200, color: cream, on: night, align: 'center', lines: 1 })
    p.text({ name: 'Lời chúc', x: 80, y: 1420, w: 920, text: 'Trăng tròn đoàn viên, nhà nhà sum vầy', font: 'bevietnam', size: 38, color: soft, on: night, align: 'center', lines: 1 })

    p.rect({ name: 'Kẻ ưu đãi', x: 80, y: 1566, w: 920, h: 2, fill: moon })
    p.text({ name: 'Nhãn ưu đãi', x: 80, y: 1618, w: 480, text: 'Bánh nướng nhà làm', font: 'bevietnam', size: 36, color: soft, on: night, lines: 1 })
    p.text({ name: 'Ưu đãi', x: 80, y: 1674, w: 600, text: 'Mua 4 tặng 1', font: 'playfair', weight: 600, size: 78, color: moon, on: night, lines: 1 })
    p.text({ name: 'Cửa hàng', x: 700, y: 1624, w: 300, text: 'Tiệm bánh\nTrăng Non', font: 'playfair', italic: true, size: 48, color: cream, on: night, align: 'right', lh: 1.25, lines: 2 })
    p.rect({ name: 'Kẻ cuối', x: 80, y: 1820, w: 920, h: 2, fill: moon })
    return doc
  },
}

/* ---------------------------------------------------------------- 8/3: the date as the picture */

const womensDay: TemplateDesign = {
  slug: 'holiday-8-3-tulip-square',
  title: 'Mừng ngày 8/3',
  category: 'holiday',
  size: 'square',
  tags: ['8/3', 'quốc tế phụ nữ', 'hoa tulip', 'quà tặng'],
  description: 'Con số 8/3 kiểu chữ có chân rất lớn, một bông tulip nét mảnh và ưu đãi.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const blush = '#f4dcd5'
    const wine = '#7a1f3d'
    const p = doc.page('Ngày 8/3', { type: 'solid', color: blush })

    p.text({ name: 'Dòng đầu', x: 80, y: 76, w: 600, text: 'Ngày Quốc tế Phụ nữ', font: 'bevietnam', size: 34, color: wine, on: blush, lines: 1 })
    p.text({ name: 'Con số', x: 56, y: 130, w: 760, text: '8/3', font: 'playfair', italic: true, weight: 400, size: 390, color: wine, on: blush, lh: 1, lines: 1 })

    // One tulip in a single line weight.
    const from = p.objects.length
    p.path({
      name: 'Nét hoa',
      d: 'M 896 214 C 854 240 834 286 840 330 C 846 386 884 412 920 412 C 956 412 994 386 1000 330 C 1006 286 986 240 944 214 C 930 244 924 262 920 290 C 916 262 910 244 896 214 Z M 920 412 C 924 520 918 640 908 760 M 912 690 C 868 660 834 600 834 530 C 880 548 910 610 912 690 M 914 720 C 958 690 990 640 996 584 C 952 600 922 650 914 720',
      stroke: wine,
      strokeWidth: 5,
      round: true,
    })
    p.group('Bông tulip', p.objects.slice(from))

    p.text({ name: 'Tiêu đề', x: 80, y: 610, w: 700, text: 'Gửi nàng\nmuôn yêu thương', font: 'playfair', italic: true, size: 68, color: wine, on: blush, lh: 1.2, lines: 2 })
    p.rect({ name: 'Kẻ', x: 80, y: 826, w: 920, h: 3, fill: wine })
    p.text({ name: 'Ưu đãi', x: 76, y: 862, w: 460, text: 'Giảm 20%', font: 'montserrat', weight: 600, size: 84, color: wine, on: blush, lines: 1 })
    p.text({ name: 'Dịch vụ', x: 80, y: 984, w: 500, text: 'Gội đầu dưỡng sinh', font: 'bevietnam', size: 36, color: wine, on: blush, lines: 1 })
    p.text({ name: 'Nhãn ưu đãi', x: 600, y: 874, w: 400, text: 'Dành cho phái đẹp', font: 'bevietnam', size: 32, color: wine, on: blush, align: 'right', lines: 1 })
    p.text({ name: 'Tên tiệm', x: 600, y: 972, w: 400, text: 'Spa Lá Non', font: 'playfair', weight: 600, size: 50, color: wine, on: blush, align: 'right', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- 20/10: a line-drawn lotus */

/** One pointed petal outline from the base (x, y) towards `deg`. */
function petal(x: number, y: number, deg: number, len: number, wide: number): string {
  const t = turned(x, y, deg)
  return `M ${t(0, 0)} C ${t(len * 0.18, -wide)} ${t(len * 0.62, -wide * 0.92)} ${t(len, 0)} C ${t(len * 0.62, wide * 0.92)} ${t(len * 0.18, wide)} ${t(0, 0)} Z`
}

const vnWomensDay: TemplateDesign = {
  slug: 'holiday-20-10-sen-hong-landscape',
  title: 'Mừng ngày Phụ nữ Việt Nam 20/10',
  category: 'holiday',
  size: 'landscape',
  tags: ['20/10', 'phụ nữ việt nam', 'hoa sen', 'tri ân'],
  description: 'Đóa sen hồng phẳng, đối xứng trên nền xanh ngọc đậm, lời chúc canh trái.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const teal = '#10393a'
    const cream = '#f6ecdd'
    const rose = '#eaa0ac'
    const p = doc.page('Ngày 20/10', { type: 'solid', color: teal })

    const [x, y] = [1420, 760]
    const from = p.objects.length
    const layer = (name: string, angles: readonly number[], len: number, wide: number, fill: string): void => {
      p.path({ name, d: angles.map((a) => petal(x, y, a, len, wide)).join(' '), fill, stroke: teal, strokeWidth: 6 })
    }
    layer('Cánh ngoài', [-168, -12], 340, 78, '#9c4a66')
    layer('Cánh sau', [-140, -40], 420, 100, '#bd607a')
    layer('Cánh giữa', [-114, -66], 480, 112, '#d77c90')
    layer('Cánh trước', [-90], 520, 128, rose)
    layer('Cánh dưới trái', [-152], 270, 80, '#d77c90')
    layer('Cánh dưới phải', [-28], 270, 80, '#d77c90')
    p.group('Đóa sen', p.objects.slice(from))
    p.path({ name: 'Mặt nước', d: `M 1030 800 H 1810 M 1170 838 H 1670 M 1310 876 H 1530`, stroke: '#5f9a93', strokeWidth: 4, round: true })

    p.text({ name: 'Ngày', x: 130, y: 140, w: 800, text: '20.10', font: 'fraunces', weight: 300, size: 250, color: rose, on: teal, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 140, y: 480, w: 860, text: 'Ngày Phụ nữ\nViệt Nam', font: 'fraunces', weight: 500, size: 108, color: cream, on: teal, lh: 1.14, lines: 2 })
    p.text({ name: 'Lời chúc', x: 146, y: 784, w: 820, text: 'Chúc chị em luôn rạng rỡ,\nbình an và hạnh phúc', font: 'bevietnam', size: 42, color: '#c5dcd8', on: teal, lh: 1.4, lines: 2 })
    p.text({ name: 'Người gửi', x: 146, y: 956, w: 900, text: 'Trân trọng từ Siêu thị Mơ Xanh', font: 'fraunces', italic: true, size: 36, color: rose, on: teal, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- 2/9 */

/** Quốc kỳ: width 2/3 of the length; gold five-pointed star centred, its tips 1/5 of the length from the centre. */
function nationalFlag(p: PageBuilder, x: number, y: number, length: number): void {
  const height = (length * 2) / 3
  const [cx, cy] = [x + length / 2, y + height / 2]
  const R = length / 5
  const inner = R * (Math.cos(rad(72)) / Math.cos(rad(36)))
  const points: [number, number][] = Array.from({ length: 10 }, (_, i) => {
    const d = i % 2 === 0 ? R : inner
    const a = rad(-90 + i * 36)
    return [r(cx + d * Math.cos(a)), r(cy + d * Math.sin(a))]
  })
  p.group('Quốc kỳ Việt Nam', [
    p.rect({ name: 'Nền cờ đỏ', x, y, w: length, h: height, fill: '#da251d' }),
    p.polygon({ name: 'Sao vàng năm cánh', points, fill: '#ffff00' }),
  ])
}

const nationalDay: TemplateDesign = {
  slug: 'holiday-2-9-quoc-khanh-landscape',
  title: 'Mừng Quốc khánh 2/9',
  category: 'holiday',
  size: 'landscape',
  tags: ['2/9', 'quốc khánh', 'cờ đỏ sao vàng', 'việt nam'],
  description: 'Quốc kỳ đúng tỷ lệ, con số 2.9 lớn và thông báo giờ mở cửa.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const paper = '#f7f1e6'
    const red = '#b01a1a'
    const ink = '#33241c'
    const p = doc.page('Quốc khánh', { type: 'solid', color: paper })

    nationalFlag(p, 840, 100, 980)

    p.text({ name: 'Dòng đầu', x: 100, y: 100, w: 700, text: 'Mừng Quốc khánh', font: 'playfair', italic: true, size: 66, color: ink, on: paper, lines: 1 })
    p.text({ name: 'Ngày', x: 86, y: 236, w: 730, text: '2.9', font: 'playfair', weight: 600, size: 360, color: red, on: paper, lh: 1, lines: 1 })
    p.text({ name: 'Tên nước', x: 102, y: 622, w: 700, text: 'Nước Cộng hòa Xã hội\nChủ nghĩa Việt Nam', font: 'playfair', size: 48, color: ink, on: paper, lh: 1.3, lines: 2 })

    p.rect({ name: 'Kẻ', x: 100, y: 848, w: 1720, h: 3, fill: ink })
    p.text({ name: 'Thông báo', x: 100, y: 892, w: 1200, text: 'Cửa hàng mở cửa suốt kỳ nghỉ lễ', font: 'bevietnam', weight: 700, size: 50, color: ink, on: paper, lines: 1 })
    p.text({ name: 'Giờ mở cửa', x: 100, y: 970, w: 1200, text: 'Từ 08:00 đến 22:00 mỗi ngày', font: 'bevietnam', size: 38, color: '#6d5a4c', on: paper, lines: 1 })
    p.text({ name: 'Cửa hàng', x: 1260, y: 926, w: 560, text: 'Nhà sách Bình Minh', font: 'playfair', weight: 600, size: 48, color: red, on: paper, align: 'right', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Christmas: a tree made of rules */

const christmas: TemplateDesign = {
  slug: 'holiday-giang-sinh-cay-thong-portrait',
  title: 'Giáng sinh an lành',
  category: 'holiday',
  size: 'portrait',
  tags: ['giáng sinh', 'noel', 'cây thông', 'quà tặng'],
  description: 'Cây thông ghép từ những vạch ngang trên nền xanh thẫm, lời chúc và ưu đãi mùa lễ.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const pine = '#143a2c'
    const cream = '#f4ead6'
    const gold = '#e0b45c'
    const p = doc.page('Giáng sinh', { type: 'solid', color: pine })

    p.text({ name: 'Tiêu đề', x: 40, y: 130, w: 1000, text: 'Giáng Sinh', font: 'playfair', italic: true, weight: 500, size: 180, color: cream, on: pine, align: 'center', lines: 1 })
    p.text({ name: 'Tiêu đề phụ', x: 80, y: 368, w: 920, text: 'AN LÀNH', font: 'montserrat', weight: 500, size: 56, spacing: 640, color: gold, on: pine, align: 'center', lines: 1 })

    const from = p.objects.length
    p.star({ name: 'Ngôi sao', cx: 540, cy: 560, size: 90, points: 5, innerRatio: 0.42, fill: gold })
    // Bar lengths grow tier by tier, stepping back at each new tier as a fir does.
    const widths = [70, 150, 240, 170, 280, 390, 300, 420, 540, 440, 570, 700]
    p.path({ name: 'Tán cây', d: widths.map((w, i) => `M ${540 - w / 2} ${648 + i * 62} H ${540 + w / 2}`).join(' '), stroke: cream, strokeWidth: 24, round: true })
    p.rect({ name: 'Gốc cây', x: 518, y: 1366, w: 44, h: 84, fill: gold })
    p.group('Cây thông', p.objects.slice(from))

    p.rect({ name: 'Kẻ trên', x: 80, y: 1536, w: 920, h: 2, fill: gold })
    p.text({ name: 'Nhãn ưu đãi', x: 80, y: 1586, w: 920, text: 'Ưu đãi mùa lễ hội', font: 'bevietnam', size: 38, color: gold, on: pine, align: 'center', lines: 1 })
    p.text({ name: 'Ưu đãi', x: 60, y: 1652, w: 960, text: 'Tặng bánh cho mọi bàn', font: 'playfair', weight: 500, size: 72, color: cream, on: pine, align: 'center', lines: 1 })
    p.text({ name: 'Thời gian', x: 80, y: 1782, w: 920, text: 'Từ 20.12 đến 25.12', font: 'bevietnam', size: 36, color: cream, on: pine, align: 'center', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- 20/11: a ruled exercise-book page */

const teachersDay: TemplateDesign = {
  slug: 'holiday-20-11-tri-an-thay-co-square',
  title: 'Tri ân thầy cô 20/11',
  category: 'holiday',
  size: 'square',
  tags: ['20/11', 'nhà giáo việt nam', 'thầy cô', 'vở kẻ ngang'],
  description: 'Trang vở kẻ ngang với lề đỏ, lời tri ân viết tay màu mực xanh.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const paper = '#fbf8ef'
    const ink = '#1c3478'
    const red = '#b3362f'
    const p = doc.page('Ngày Nhà giáo', { type: 'solid', color: paper })

    p.path({ name: 'Dòng kẻ', d: Array.from({ length: 11 }, (_, i) => `M 0 ${176 + i * 80} H 1080`).join(' '), stroke: '#bcd0e6', strokeWidth: 2 })
    p.rect({ name: 'Lề đỏ', x: 138, y: 0, w: 3, h: 1080, fill: '#d98880' })

    p.text({ name: 'Dòng đầu', x: 190, y: 104, w: 820, text: 'Nhân ngày Nhà giáo Việt Nam', font: 'bevietnam', size: 36, color: red, on: paper, lines: 1 })
    p.text({ name: 'Ngày', x: 180, y: 190, w: 840, text: '20.11', font: 'playfair', weight: 500, size: 250, color: ink, on: paper, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 186, y: 496, w: 860, text: 'Tri ân thầy cô', font: 'charm', weight: 700, size: 118, color: ink, on: paper, lines: 1 })
    p.text({ name: 'Lời chúc', x: 190, y: 682, w: 840, text: 'Kính chúc thầy cô dồi dào sức khỏe\nvà luôn vững tay chèo.', font: 'patrick', size: 54, color: ink, on: paper, lh: 1.31, lines: 2 })
    p.text({ name: 'Nhãn người gửi', x: 480, y: 906, w: 530, text: 'Thân gửi từ', font: 'bevietnam', size: 32, color: '#5b6275', on: paper, align: 'right', lines: 1 })
    p.text({ name: 'Người gửi', x: 480, y: 956, w: 530, text: 'Lớp học Sao Mai', font: 'charm', weight: 700, size: 56, color: red, on: paper, align: 'right', lines: 1 })
    return doc
  },
}

export default [tet, midAutumn, womensDay, vnWomensDay, nationalDay, christmas, teachersDay]
