/** Original holiday templates: Tết, Trung Thu, 8/3, 20/10, 2/9, Giáng Sinh, 20/11. */
import { circlePath, DocBuilder, ringPath, type PageBuilder } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

const r = (n: number): number => Math.round(n * 100) / 100
const rad = (deg: number): number => (deg * Math.PI) / 180

/** Maps local coordinates to the page: rotated by `deg` about (cx, cy). */
function turned(cx: number, cy: number, deg: number): (x: number, y: number) => string {
  const a = rad(deg)
  return (x, y) => `${r(cx + x * Math.cos(a) - y * Math.sin(a))} ${r(cy + x * Math.sin(a) + y * Math.cos(a))}`
}

/** A pointed leaf or petal from (x, y) towards `deg`. */
function leaf(x: number, y: number, deg: number, len: number, wide: number): string {
  const t = turned(x, y, deg)
  return `M ${t(0, 0)} C ${t(len * 0.3, -wide)} ${t(len * 0.72, -wide * 0.8)} ${t(len, 0)} C ${t(len * 0.72, wide * 0.8)} ${t(len * 0.3, wide)} ${t(0, 0)} Z`
}

/** Round petals of one blossom, as one path. */
function petals(cx: number, cy: number, size: number, count: number, turn: number, wide = 0.62): string {
  return Array.from({ length: count }, (_, i) => {
    const t = turned(cx, cy, turn + (360 / count) * i)
    return `M ${t(0, 0)} C ${t(size * 0.35, -size * wide)} ${t(size * 1.08, -size * wide * 0.8)} ${t(size, 0)} C ${t(size * 1.08, size * wide * 0.8)} ${t(size * 0.35, size * wide)} ${t(0, 0)} Z`
  }).join(' ')
}

/** Hoa mai: five yellow petals, orange heart and stamens. */
function blossom(p: PageBuilder, name: string, cx: number, cy: number, size: number, turn: number, petal = '#ffd332', heart = '#e8770f'): void {
  const stamens = Array.from({ length: 6 }, (_, i) => {
    const a = rad(turn + 30 + i * 60)
    return circlePath(r(cx + size * 0.34 * Math.cos(a)), r(cy + size * 0.34 * Math.sin(a)), r(size * 0.07))
  }).join(' ')
  p.group(name, [
    p.path({ name: `Cánh ${name}`, d: petals(cx, cy, size, 5, turn), fill: petal }),
    p.circle({ name: `Nhụy ${name}`, cx, cy, r: size * 0.18, fill: heart }),
    p.path({ name: `Chỉ nhụy ${name}`, d: stamens, fill: heart }),
  ])
}

/** A round red lantern hanging from the top of the page. */
function lantern(p: PageBuilder, name: string, cx: number, cy: number, rx: number, body: string, trim: string): void {
  const ry = rx * 0.82
  p.group(name, [
    p.path({ name: `Dây ${name}`, d: `M ${cx} 0 L ${cx} ${cy - ry}`, stroke: trim, strokeWidth: 6 }),
    p.ellipse({ name: `Thân ${name}`, x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2, fill: body }),
    p.path({
      name: `Nan ${name}`,
      d: [0.68, 0.34].map((k) => `M ${cx} ${cy - ry} C ${cx - rx * k * 1.34} ${cy - ry * 0.7} ${cx - rx * k * 1.34} ${cy + ry * 0.7} ${cx} ${cy + ry} C ${cx + rx * k * 1.34} ${cy + ry * 0.7} ${cx + rx * k * 1.34} ${cy - ry * 0.7} ${cx} ${cy - ry}`).join(' '),
      stroke: trim,
      strokeWidth: 3,
    }),
    p.rect({ name: `Nắp trên ${name}`, x: cx - rx * 0.45, y: cy - ry - 16, w: rx * 0.9, h: 30, radius: 8, fill: trim }),
    p.rect({ name: `Nắp dưới ${name}`, x: cx - rx * 0.45, y: cy + ry - 14, w: rx * 0.9, h: 30, radius: 8, fill: trim }),
    p.path({
      name: `Tua ${name}`,
      d: [-3, -2, -1, 0, 1, 2, 3].map((i) => `M ${cx + i * 6} ${cy + ry + 14} L ${cx + i * 11} ${cy + ry + 110}`).join(' '),
      stroke: trim,
      strokeWidth: 4,
      round: true,
    }),
  ])
}

const tet: TemplateDesign = {
  slug: 'holiday-tet-mai-vang-2k',
  title: 'Chúc mừng năm mới – Mai vàng',
  category: 'holiday',
  size: '2k',
  tags: ['tết', 'năm mới', 'hoa mai', 'đèn lồng', 'đinh mùi'],
  description: 'Nền đỏ, cành mai vàng và đèn lồng quanh lời chúc năm mới.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const bg = '#a80f17'
    const gold = '#ffd870'
    const p = doc.page('Tết', { type: 'solid', color: bg })
    p.circle({ name: 'Vầng đỏ lớn', cx: 1280, cy: 720, r: 660, fill: '#b8151d' })
    p.path({ name: 'Vòng vàng', d: ringPath(1280, 720, 628, 620), fill: '#d9963a' })

    // The right lantern hangs behind the blossom branch.
    lantern(p, 'Đèn lồng phải', 2250, 1020, 130, '#e63222', gold)

    // Branches from the lower left and the upper right.
    p.path({
      name: 'Cành mai trái',
      d: 'M -30 1330 C 200 1260 300 1130 380 960 C 430 860 520 800 640 790 M 250 1180 C 330 1190 450 1170 560 1090 M 372 978 C 300 890 270 780 290 660 M -30 1450 C 200 1400 420 1390 640 1300',
      stroke: '#4a1d0f',
      strokeWidth: 26,
      round: true,
    })
    p.path({
      name: 'Cành mai phải',
      d: 'M 2590 90 C 2370 140 2270 270 2180 420 C 2150 480 2100 540 2030 560 M 2310 232 C 2210 200 2090 220 2000 300 M 2176 428 C 2260 510 2300 620 2280 740',
      stroke: '#4a1d0f',
      strokeWidth: 26,
      round: true,
    })
    const flowers: [number, number, number, number][] = [
      [640, 790, 78, -90], [470, 860, 54, -50], [290, 660, 68, -70], [300, 810, 46, 10], [560, 1090, 72, -80], [400, 1160, 50, 20], [180, 1230, 84, -90], [380, 960, 60, -20], [640, 1300, 66, -55], [380, 1370, 54, 30], [90, 1380, 70, 5],
      [2040, 560, 72, -90], [2280, 740, 68, -70], [2260, 560, 46, 0], [2000, 300, 72, -60], [2150, 230, 50, 20], [2380, 180, 84, -90], [2180, 420, 62, -30], [2480, 100, 56, 15],
    ]
    flowers.forEach(([x, y, size, turn], i) => blossom(p, `Hoa mai ${i + 1}`, x, y, size, turn))
    p.path({
      name: 'Lá non',
      d: [[520, 815, -120], [330, 740, 200], [470, 1140, -40], [270, 1185, 250], [2110, 540, 40], [2230, 640, -10], [2090, 245, 140], [2260, 300, 70]]
        .map(([x, y, deg]) => leaf(x, y, deg, 80, 30))
        .join(' '),
      fill: '#7fa83a',
    })

    lantern(p, 'Đèn lồng trái 1', 320, 270, 150, '#e63222', gold)
    lantern(p, 'Đèn lồng trái 2', 620, 170, 92, '#e63222', gold)

    p.text({ name: 'Năm', x: 780, y: 290, w: 1000, text: 'XUÂN ĐINH MÙI 2027', font: 'inter', weight: 700, size: 56, spacing: 160, color: gold, on: '#b8151d', align: 'center', lines: 1 })
    p.text({ name: 'Lời chúc trên', x: 680, y: 400, w: 1200, text: 'Chúc Mừng', font: 'fraunces', italic: true, weight: 700, size: 200, color: '#ffffff', on: '#b8151d', align: 'center', lh: 1.1, lines: 1 })
    p.text({ name: 'Lời chúc chính', x: 680, y: 652, w: 1200, text: 'NĂM MỚI', font: 'jakarta', weight: 800, size: 220, color: gold, on: '#b8151d', align: 'center', lh: 1.1, lines: 1 })
    p.rect({ name: 'Đường kẻ', x: 1130, y: 942, w: 300, h: 6, radius: 3, fill: gold })
    p.text({ name: 'Câu chúc', x: 680, y: 984, w: 1200, text: 'An khang thịnh vượng\nVạn sự như ý', font: 'inter', weight: 500, size: 58, color: '#fff1dc', on: '#b8151d', align: 'center', lh: 1.35, lines: 2 })
    p.text({ name: 'Cửa hàng', x: 780, y: 1200, w: 1000, text: 'Tạp hóa Phúc Lộc', font: 'fraunces', weight: 600, size: 54, color: gold, on: '#b8151d', align: 'center', lines: 1 })
    return doc
  },
}

/** A five-pointed star lantern (đèn ông sao): paper star, bamboo frame, ring and tassels. */
function starLantern(p: PageBuilder, cx: number, cy: number, R: number): void {
  const pts = (radius: number, inner: number): [number, number][] =>
    Array.from({ length: 10 }, (_, i) => {
      const d = i % 2 === 0 ? radius : inner
      const a = rad(-90 + i * 36)
      return [r(cx + d * Math.cos(a)), r(cy + d * Math.sin(a))]
    })
  const outer = pts(R, R * 0.42)
  p.group('Đèn ông sao', [
    p.path({ name: 'Cán đèn', d: `M ${cx} ${cy + R * 0.4} L ${cx - R * 0.26} ${cy + R * 1.45}`, stroke: '#d9a45b', strokeWidth: 14, round: true }),
    p.path({ name: 'Vòng tre', d: circlePath(cx, cy, R * 0.9), stroke: '#ffcf4a', strokeWidth: 12 }),
    p.polygon({ name: 'Ngôi sao giấy', points: outer, fill: '#e8353b', stroke: '#ffcf4a', strokeWidth: 10 }),
    p.path({ name: 'Khung nan', d: outer.filter((_, i) => i % 2 === 0).map(([x, y]) => `M ${cx} ${cy} L ${x} ${y}`).join(' '), stroke: '#ffcf4a', strokeWidth: 5 }),
    p.polygon({ name: 'Sao giữa', points: pts(R * 0.34, R * 0.15), fill: '#ffe27a' }),
    p.path({ name: 'Tua rua', d: [outer[2], outer[8]].map(([x, y]) => [-12, 0, 12].map((k) => `M ${x} ${y} L ${x + k} ${y + 80}`).join(' ')).join(' '), stroke: '#47d6a6', strokeWidth: 6, round: true }),
  ])
}

/** A baked mooncake seen from above, with its pressed flower. */
function mooncake(p: PageBuilder, name: string, cx: number, cy: number, R: number): void {
  const scallop = Array.from({ length: 12 }, (_, i) => circlePath(r(cx + R * 0.83 * Math.cos(rad(i * 30))), r(cy + R * 0.83 * Math.sin(rad(i * 30))), r(R * 0.25))).join(' ')
  p.group(name, [
    p.path({ name: `Mép ${name}`, d: `${scallop} ${circlePath(cx, cy, R * 0.86)}`, fill: '#b5651d' }),
    p.circle({ name: `Mặt ${name}`, cx, cy, r: R * 0.8, fill: '#db8b2e' }),
    p.path({ name: `Viền in ${name}`, d: circlePath(cx, cy, R * 0.65), stroke: '#f6bd5e', strokeWidth: R * 0.06 }),
    p.path({ name: `Hoa in ${name}`, d: petals(cx, cy, R * 0.52, 8, 0, 0.36), fill: '#f6bd5e' }),
    p.circle({ name: `Tâm ${name}`, cx, cy, r: R * 0.17, fill: '#b5651d' }),
  ])
}

const midAutumn: TemplateDesign = {
  slug: 'holiday-trung-thu-trang-ram-portrait',
  title: 'Trung thu đoàn viên',
  category: 'holiday',
  size: 'portrait',
  tags: ['trung thu', 'bánh trung thu', 'đèn ông sao', 'trăng rằm'],
  description: 'Trăng rằm, đèn ông sao và bánh nướng trên nền trời đêm.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const bg = '#0d2250'
    const p = doc.page('Trung thu', { type: 'solid', color: bg })
    p.circle({ name: 'Quầng trăng ngoài', cx: 540, cy: 560, r: 470, fill: '#162f66' })
    p.circle({ name: 'Quầng trăng trong', cx: 540, cy: 560, r: 405, fill: '#23417c' })
    p.circle({ name: 'Trăng rằm', cx: 540, cy: 560, r: 340, fill: { radial: true, stops: [[0, '#fff7d1'], [0.75, '#ffe9a0'], [1, '#ffd978']] } })
    p.path({ name: 'Vết trăng', d: `${circlePath(412, 430, 52)} ${circlePath(500, 386, 24)} ${circlePath(650, 690, 70)} ${circlePath(560, 760, 30)} ${circlePath(690, 440, 34)}`, fill: '#f6d887', opacity: 0.7 })
    const stars: [number, number, number][] = [[110, 130, 34], [250, 70, 20], [930, 90, 28], [1000, 300, 18], [70, 400, 22], [820, 180, 16], [180, 230, 14], [985, 760, 24]]
    stars.forEach(([x, y, size], i) => p.star({ name: `Sao trời ${i + 1}`, cx: x, cy: y, size, points: 4, innerRatio: 0.32, fill: '#ffe9a0' }))
    p.path({
      name: 'Mây bay',
      d: 'M -20 830 C 20 770 110 770 140 815 C 170 755 290 760 305 835 C 360 825 405 855 400 890 L -20 890 Z M 1100 330 C 1060 280 980 280 955 322 C 930 270 830 275 815 345 C 770 340 735 366 740 394 L 1100 394 Z',
      fill: '#5c7fc4',
      opacity: 0.75,
    })
    starLantern(p, 760, 750, 205)

    p.text({ name: 'Dòng đầu', x: 60, y: 1080, w: 960, text: 'Vui đón', font: 'fraunces', italic: true, weight: 500, size: 84, color: '#ffe9a0', on: bg, align: 'center', lines: 1 })
    p.text({ name: 'Tiêu đề', x: 40, y: 1182, w: 1000, text: 'TRUNG THU', font: 'jakarta', weight: 800, size: 152, color: '#ffffff', on: bg, align: 'center', lh: 1.1, lines: 1 })
    p.text({ name: 'Lời chúc', x: 60, y: 1380, w: 960, text: 'Trăng tròn đoàn viên, nhà nhà sum vầy', font: 'inter', size: 40, color: '#c9d6f5', on: bg, align: 'center', lines: 1 })

    p.rect({ name: 'Khung ưu đãi', x: 60, y: 1500, w: 960, h: 340, radius: 40, fill: '#b92a32' })
    mooncake(p, 'Bánh lớn', 250, 1665, 140)
    mooncake(p, 'Bánh nhỏ', 355, 1760, 66)
    p.text({ name: 'Nhãn ưu đãi', x: 450, y: 1550, w: 540, text: 'Bánh nướng nhà làm', font: 'inter', weight: 700, size: 40, color: '#ffe9a0', on: '#b92a32', align: 'center', lines: 1 })
    p.text({ name: 'Ưu đãi', x: 450, y: 1616, w: 540, text: 'Mua 4 tặng 1', font: 'jakarta', weight: 800, size: 74, color: '#ffffff', on: '#b92a32', align: 'center', lines: 1 })
    p.text({ name: 'Cửa hàng', x: 450, y: 1732, w: 540, text: 'Tiệm bánh Trăng Non', font: 'fraunces', weight: 600, size: 42, color: '#ffffff', on: '#b92a32', align: 'center', lines: 1 })
    return doc
  },
}

/** A tulip head with stem and one leaf; (x, y) is the base of the flower head. */
function tulip(p: PageBuilder, name: string, x: number, y: number, k: number, color: string, shade: string, footX: number, footY: number): void {
  const t = turned(x, y, (Math.atan2(x - footX, footY - y) * 180) / Math.PI)
  p.group(name, [
    p.path({ name: `Cuống ${name}`, d: `M ${x} ${y} Q ${x} ${(y + footY) / 2} ${footX} ${footY}`, stroke: '#3f7a4d', strokeWidth: 12 * k, round: true }),
    p.path({ name: `Cánh sau ${name}`, d: `M ${t(-52 * k, -50 * k)} L ${t(-40 * k, -128 * k)} L ${t(-16 * k, -100 * k)} L ${t(0, -146 * k)} L ${t(16 * k, -100 * k)} L ${t(40 * k, -128 * k)} L ${t(52 * k, -50 * k)} Z`, fill: shade }),
    p.path({ name: `Cánh trước ${name}`, d: `M ${t(-62 * k, -100 * k)} C ${t(-78 * k, -30 * k)} ${t(-44 * k, 8 * k)} ${t(0, 8 * k)} C ${t(44 * k, 8 * k)} ${t(78 * k, -30 * k)} ${t(62 * k, -100 * k)} C ${t(24 * k, -80 * k)} ${t(6 * k, -52 * k)} ${t(0, -30 * k)} C ${t(-6 * k, -52 * k)} ${t(-24 * k, -80 * k)} ${t(-62 * k, -100 * k)} Z`, fill: color }),
  ])
}

const womensDay: TemplateDesign = {
  slug: 'holiday-8-3-tulip-square',
  title: 'Mừng ngày 8/3',
  category: 'holiday',
  size: 'square',
  tags: ['8/3', 'quốc tế phụ nữ', 'hoa tulip', 'quà tặng'],
  description: 'Bó tulip trên nền hồng phấn, lời chúc và ưu đãi trong ngày.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const bg = '#ffe3e0'
    const wine = '#8c1c4a'
    const p = doc.page('Ngày 8/3', { type: 'solid', color: bg })
    p.circle({ name: 'Mảng tròn trên', cx: 1040, cy: 20, r: 230, fill: '#ffd0cb' })
    p.circle({ name: 'Mảng tròn dưới', cx: 790, cy: 760, r: 300, fill: '#ffcbc4' })

    p.path({ name: 'Lá tulip', d: [leaf(790, 940, -118, 360, 52), leaf(800, 940, -60, 340, 50), leaf(780, 950, -150, 270, 44), leaf(810, 950, -30, 250, 42)].join(' '), fill: '#5c9a63' })
    tulip(p, 'Tulip trái', 668, 600, 1, '#f2557a', '#c93a62', 780, 960)
    tulip(p, 'Tulip phải', 956, 610, 0.95, '#ff8a5c', '#dd6636', 815, 960)
    tulip(p, 'Tulip giữa', 800, 500, 1.18, '#c42c68', '#97184b', 796, 965)
    tulip(p, 'Tulip nhỏ', 725, 710, 0.7, '#ffb23f', '#e08e1d', 790, 962)
    tulip(p, 'Tulip nụ', 880, 720, 0.68, '#f2557a', '#c93a62', 805, 962)
    p.polygon({ name: 'Giấy gói', points: [[660, 800], [800, 862], [940, 800], [850, 1040], [745, 1040]], fill: '#fff6ee' })
    p.polygon({ name: 'Nếp giấy', points: [[660, 800], [800, 862], [770, 1040], [745, 1040]], fill: '#f6ddd0' })
    p.path({ name: 'Nơ buộc', d: 'M 797 940 C 730 885 710 975 797 940 C 884 885 884 975 797 940 M 797 940 L 762 1012 M 797 940 L 836 1012', stroke: wine, strokeWidth: 14, round: true })

    p.text({ name: 'Con số', x: 70, y: 70, w: 640, text: '8.3', font: 'fraunces', weight: 800, size: 300, color: wine, on: bg, lh: 1, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 80, y: 400, w: 520, text: 'Gửi nàng\nmuôn yêu thương', font: 'fraunces', italic: true, weight: 600, size: 58, color: wine, on: [bg, '#ffd0cb'], lh: 1.2, lines: 2 })
    p.rect({ name: 'Đường kẻ', x: 80, y: 584, w: 140, h: 8, radius: 4, fill: '#f2557a' })
    p.text({ name: 'Nhãn ưu đãi', x: 80, y: 636, w: 460, text: 'Ưu đãi dành cho phái đẹp', font: 'inter', weight: 600, size: 34, color: '#6e2a45', on: bg, lines: 1 })
    p.text({ name: 'Ưu đãi', x: 80, y: 692, w: 460, text: 'Giảm 20%', font: 'jakarta', weight: 800, size: 88, color: wine, on: bg, lh: 1.15, lines: 1 })
    p.text({ name: 'Dịch vụ', x: 80, y: 806, w: 460, text: 'Gội đầu dưỡng sinh', font: 'inter', size: 38, color: '#6e2a45', on: bg, lines: 1 })
    p.rect({ name: 'Khung tên tiệm', x: 80, y: 916, w: 420, h: 92, radius: 46, fill: wine })
    p.text({ name: 'Tên tiệm', x: 80, y: 940, w: 420, text: 'Spa Lá Non', font: 'inter', weight: 800, size: 38, color: '#ffffff', on: wine, align: 'center', lines: 1 })
    return doc
  },
}

/** A lotus bloom seen from the side; (x, y) is where the petals meet. */
function lotus(p: PageBuilder, name: string, x: number, y: number, k: number): void {
  const layer = (title: string, angles: number[], len: number, wide: number, fill: string): ReturnType<PageBuilder['path']> =>
    p.path({ name: `${title} ${name}`, d: angles.map((a) => leaf(x, y, a, len * k, wide * k)).join(' '), fill, stroke: '#ffe3ee', strokeWidth: 3 })
  p.group(name, [
    layer('Cánh sau', [-125, -90, -55], 330, 110, '#d9578f'),
    layer('Cánh giữa', [-155, -25], 300, 100, '#e873a6'),
    layer('Cánh trước', [-115, -65], 270, 104, '#f291bc'),
    layer('Cánh lòng', [-172, -8], 240, 78, '#f7a8cb'),
    layer('Cánh dưới', [-90], 190, 86, '#fbc2da'),
  ])
}

const vnWomensDay: TemplateDesign = {
  slug: 'holiday-20-10-sen-hong-landscape',
  title: 'Mừng ngày Phụ nữ Việt Nam 20/10',
  category: 'holiday',
  size: 'landscape',
  tags: ['20/10', 'phụ nữ việt nam', 'hoa sen', 'tri ân'],
  description: 'Đóa sen hồng và lá sen bên trái, lời chúc trên nền xanh ngọc đậm.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const bg = '#0f4a4a'
    const p = doc.page('Ngày 20/10', { type: 'solid', color: bg })
    p.circle({ name: 'Vầng trăng nền', cx: 520, cy: 430, r: 340, fill: '#f6e7cf' })
    p.rect({ name: 'Mặt hồ', x: 0, y: 872, w: 1920, h: 208, fill: '#0b3b3d' })
    p.path({ name: 'Gợn nước', d: 'M 80 905 H 300 M 760 920 H 960 M 150 1015 H 420 M 610 1035 H 900 M 420 960 H 560 M 1120 890 H 1260 M 1730 900 H 1860 M 1080 1040 H 1220 M 1700 1030 H 1840', stroke: '#2f7774', strokeWidth: 8, round: true })
    const pad = (name: string, cx: number, cy: number, rx: number, ry: number, fill: string): void => {
      p.group(name, [
        p.ellipse({ name: `Mặt ${name}`, x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2, fill }),
        p.path({ name: `Gân ${name}`, d: [-0.8, -0.4, 0, 0.4, 0.8].map((k) => `M ${cx} ${cy} L ${r(cx + rx * k)} ${r(cy - ry * (1 - Math.abs(k) * 0.5) * 0.75)}`).join(' '), stroke: '#8fd0a8', strokeWidth: 4, round: true }),
      ])
    }
    p.path({ name: 'Cuống sen', d: 'M 520 690 C 540 780 500 850 520 960 M 820 600 C 800 720 830 820 790 920', stroke: '#5da878', strokeWidth: 18, round: true })
    pad('lá sen trái', 240, 880, 215, 74, '#3f8f66')
    pad('lá sen phải', 790, 930, 190, 64, '#4a9d70')
    lotus(p, 'Sen lớn', 520, 700, 1.25)
    p.group('Nụ sen', [
      p.path({ name: 'Cánh nụ', d: [leaf(820, 610, -90, 160, 70), leaf(820, 610, -112, 128, 36), leaf(820, 610, -68, 128, 36)].join(' '), fill: '#e873a6', stroke: '#ffe3ee', strokeWidth: 3 }),
      p.path({ name: 'Đài nụ', d: [leaf(820, 612, -135, 70, 22), leaf(820, 612, -45, 70, 22)].join(' '), fill: '#5da878' }),
    ])

    p.text({ name: 'Ngày', x: 1040, y: 130, w: 780, text: '20.10', font: 'fraunces', weight: 700, size: 220, color: '#ffc7dc', on: bg, align: 'center', lh: 1.1, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 1040, y: 420, w: 780, text: 'Ngày Phụ nữ\nViệt Nam', font: 'fraunces', italic: true, weight: 600, size: 100, color: '#ffffff', on: bg, align: 'center', lh: 1.15, lines: 2 })
    p.rect({ name: 'Đường kẻ', x: 1350, y: 690, w: 160, h: 6, radius: 3, fill: '#ffcf4a' })
    p.text({ name: 'Lời chúc', x: 1040, y: 734, w: 780, text: 'Chúc chị em luôn rạng rỡ,\nbình an và hạnh phúc', font: 'inter', size: 44, color: '#d5ecea', on: bg, align: 'center', lh: 1.4, lines: 2 })
    p.text({ name: 'Người gửi', x: 1040, y: 936, w: 780, text: 'Trân trọng từ Siêu thị Mơ Xanh', font: 'inter', weight: 700, size: 34, color: '#ffcf4a', on: '#0b3b3d', align: 'center', lines: 1 })
    return doc
  },
}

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
  description: 'Quốc kỳ trên cột, con số 2.9 lớn và thông báo giờ mở cửa.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const bg = '#fbf3e2'
    const red = '#b5161c'
    const p = doc.page('Quốc khánh', { type: 'solid', color: bg })
    const rays = Array.from({ length: 13 }, (_, i) => {
      const a = 180 + i * 15
      const at = (deg: number): string => `${r(1400 + 900 * Math.cos(rad(deg)))} ${r(860 + 780 * Math.sin(rad(deg)))}`
      return i < 12 && i % 2 === 0 ? `M 1400 860 L ${at(a)} L ${at(a + 15)} Z` : ''
    }).join(' ')
    p.path({ name: 'Tia nắng', d: rays, fill: '#f6e3b8' })
    p.rect({ name: 'Dải đất đỏ', x: 0, y: 860, w: 1920, h: 220, fill: red })
    p.path({ name: 'Cột cờ', d: 'M 1012 150 L 1012 862', stroke: '#8a6a2c', strokeWidth: 18, round: true })
    p.circle({ name: 'Đỉnh cột', cx: 1012, cy: 140, r: 22, fill: '#c8982f' })
    nationalFlag(p, 1021, 175, 780)

    p.rect({ name: 'Đế cột', x: 962, y: 836, w: 100, h: 30, radius: 6, fill: '#8a6a2c' })

    p.path({ name: 'Lá sen', d: [[1270, 856, 80], [1480, 862, 100], [1690, 854, 84]].map(([x, y, w]) => `M ${x - w} ${y} C ${x - w} ${y - 44} ${x + w} ${y - 44} ${x + w} ${y} C ${x + w} ${y + 30} ${x - w} ${y + 30} ${x - w} ${y} Z`).join(' '), fill: '#2f6b45' })
    lotus(p, 'Sen trái', 1270, 842, 0.3)
    lotus(p, 'Sen giữa', 1480, 848, 0.42)
    lotus(p, 'Sen phải', 1690, 840, 0.32)

    p.text({ name: 'Dòng đầu', x: 120, y: 120, w: 800, text: 'MỪNG QUỐC KHÁNH', font: 'jakarta', weight: 800, size: 62, color: red, on: bg, lines: 1 })
    p.text({ name: 'Ngày', x: 104, y: 206, w: 840, text: '2.9', font: 'jakarta', weight: 800, size: 380, color: red, on: [bg, '#f6e3b8'], lh: 1.05, lines: 1 })
    p.text({ name: 'Tên nước', x: 120, y: 646, w: 800, text: 'Nước Cộng hòa Xã hội\nChủ nghĩa Việt Nam', font: 'fraunces', weight: 600, size: 52, color: '#4a2a14', on: bg, lh: 1.25, lines: 2 })
    p.text({ name: 'Thông báo', x: 120, y: 914, w: 1100, text: 'Cửa hàng mở cửa suốt kỳ nghỉ lễ', font: 'inter', weight: 800, size: 52, color: '#ffffff', on: red, lines: 1 })
    p.text({ name: 'Giờ mở cửa', x: 120, y: 990, w: 1100, text: 'Từ 08:00 đến 22:00 mỗi ngày', font: 'inter', size: 36, color: '#ffe8b0', on: red, lines: 1 })
    p.text({ name: 'Cửa hàng', x: 1240, y: 950, w: 560, text: 'Nhà sách Bình Minh', font: 'fraunces', weight: 600, size: 46, color: '#ffffff', on: red, align: 'right', lines: 1 })
    return doc
  },
}

const christmas: TemplateDesign = {
  slug: 'holiday-giang-sinh-cay-thong-portrait',
  title: 'Giáng sinh an lành',
  category: 'holiday',
  size: 'portrait',
  tags: ['giáng sinh', 'noel', 'cây thông', 'quà tặng'],
  description: 'Cây thông trang trí giữa trời tuyết, lời chúc và ưu đãi mùa lễ.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const bg = '#9c1f2b'
    const cream = '#fff4e2'
    const p = doc.page('Giáng sinh', { type: 'solid', color: bg })
    const flakes: [number, number, number][] = [[90, 110, 9], [250, 60, 6], [400, 130, 5], [870, 80, 8], [1000, 190, 6], [60, 640, 7], [1010, 560, 9], [150, 880, 6], [930, 860, 5], [60, 1150, 8], [1015, 1080, 7], [215, 590, 5], [860, 620, 6], [110, 1360, 6], [980, 1330, 5]]
    p.path({ name: 'Bông tuyết', d: flakes.map(([x, y, size]) => circlePath(x, y, size)).join(' '), fill: cream })
    p.text({ name: 'Tiêu đề', x: 40, y: 110, w: 1000, text: 'Giáng Sinh', font: 'fraunces', italic: true, weight: 700, size: 184, color: cream, on: bg, align: 'center', lh: 1.15, lines: 1 })
    p.text({ name: 'Tiêu đề phụ', x: 60, y: 346, w: 960, text: 'AN LÀNH', font: 'jakarta', weight: 800, size: 100, spacing: 240, color: '#ffd46a', on: bg, align: 'center', lh: 1.1, lines: 1 })

    p.path({ name: 'Đồi tuyết sau', d: 'M 0 1400 C 220 1290 430 1330 620 1390 C 800 1445 950 1370 1080 1320 L 1080 1920 L 0 1920 Z', fill: '#f0d9d6' })
    p.rect({ name: 'Thân cây', x: 492, y: 1340, w: 96, h: 130, fill: '#6b3a22' })
    const tier = (top: number, bottom: number, half: number): string =>
      `M 540 ${top} C ${540 + half * 0.3} ${top + (bottom - top) * 0.5} ${540 + half * 0.7} ${bottom - 40} ${540 + half} ${bottom} Q ${540 + half * 0.66} ${bottom + 38} ${540 + half * 0.33} ${bottom} Q 540 ${bottom + 38} ${540 - half * 0.33} ${bottom} Q ${540 - half * 0.66} ${bottom + 38} ${540 - half} ${bottom} C ${540 - half * 0.7} ${bottom - 40} ${540 - half * 0.3} ${top + (bottom - top) * 0.5} 540 ${top} Z`
    p.group('Cây thông', [
      p.path({ name: 'Tầng dưới', d: tier(910, 1360, 380), fill: '#12503a' }),
      p.path({ name: 'Tầng giữa', d: tier(760, 1150, 310), fill: '#1a6347' }),
      p.path({ name: 'Tầng trên', d: tier(620, 940, 235), fill: '#227653' }),
      p.path({ name: 'Dây kim tuyến', d: 'M 440 860 Q 560 920 660 856 M 350 1050 Q 540 1150 752 1048 M 290 1260 Q 540 1380 800 1256', stroke: '#ffd46a', strokeWidth: 10, round: true }),
      p.path({ name: 'Quả châu đỏ', d: [[505, 790], [610, 890], [420, 1085], [650, 1100], [360, 1285], [585, 1330], [770, 1280]].map(([x, y]) => circlePath(x, y, 27)).join(' '), fill: '#e8434d' }),
      p.path({ name: 'Quả châu vàng', d: [[575, 760], [470, 905], [540, 1108], [705, 1030], [470, 1312], [690, 1300], [550, 1000]].map(([x, y]) => circlePath(x, y, 22)).join(' '), fill: '#ffd46a' }),
      p.star({ name: 'Ngôi sao đỉnh', cx: 540, cy: 600, size: 150, points: 5, innerRatio: 0.45, fill: '#ffd46a' }),
    ])
    p.path({ name: 'Đồi tuyết trước', d: 'M 0 1500 C 200 1420 380 1430 540 1470 C 760 1525 920 1470 1080 1440 L 1080 1920 L 0 1920 Z', fill: cream })

    const present = (name: string, x: number, y: number, w: number, h: number, body: string, ribbon: string): void => {
      p.group(name, [
        p.rect({ name: `Thân ${name}`, x, y, w, h, radius: 10, fill: body }),
        p.rect({ name: `Dây dọc ${name}`, x: x + w / 2 - 14, y, w: 28, h, fill: ribbon }),
        p.path({ name: `Nơ ${name}`, d: `M ${x + w / 2} ${y} C ${x + w / 2 - 80} ${y - 70} ${x + w / 2 - 90} ${y + 6} ${x + w / 2} ${y} C ${x + w / 2 + 90} ${y + 6} ${x + w / 2 + 80} ${y - 70} ${x + w / 2} ${y}`, stroke: ribbon, strokeWidth: 14, round: true }),
      ])
    }
    present('hộp quà trái', 200, 1376, 180, 130, '#c92f3d', '#ffd46a')
    present('hộp quà phải', 705, 1396, 150, 110, '#2d8a63', '#fff4e2')

    p.text({ name: 'Nhãn ưu đãi', x: 60, y: 1570, w: 960, text: 'Ưu đãi mùa lễ hội', font: 'inter', weight: 700, size: 42, color: '#7a1620', on: cream, align: 'center', lines: 1 })
    p.text({ name: 'Ưu đãi', x: 60, y: 1636, w: 960, text: 'Tặng bánh cho mọi bàn', font: 'jakarta', weight: 800, size: 68, color: '#12503a', on: cream, align: 'center', lines: 1 })
    p.rect({ name: 'Khung thời gian', x: 220, y: 1756, w: 640, h: 90, radius: 45, fill: bg })
    p.text({ name: 'Thời gian', x: 220, y: 1780, w: 640, text: 'Từ 20.12 đến 25.12', font: 'inter', weight: 700, size: 36, color: '#ffffff', on: bg, align: 'center', lines: 1 })
    return doc
  },
}

const teachersDay: TemplateDesign = {
  slug: 'holiday-20-11-tri-an-thay-co-square',
  title: 'Tri ân thầy cô 20/11',
  category: 'holiday',
  size: 'square',
  tags: ['20/11', 'nhà giáo việt nam', 'thầy cô', 'bảng phấn'],
  description: 'Bảng phấn xanh trong khung gỗ, chồng sách, quả táo và lọ hoa.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const board = '#234a3a'
    const chalk = '#f7f4e9'
    const p = doc.page('Ngày Nhà giáo', { type: 'solid', color: '#f3d9a4' })
    p.rect({ name: 'Khung gỗ', x: 58, y: 58, w: 964, h: 770, radius: 24, fill: '#a8652f' })
    p.rect({ name: 'Mặt bảng', x: 86, y: 86, w: 908, h: 714, radius: 8, fill: board })
    p.rect({ name: 'Mặt bàn', x: 0, y: 940, w: 1080, h: 140, fill: '#7c4620' })
    p.rect({ name: 'Mép bàn', x: 0, y: 940, w: 1080, h: 16, fill: '#9b5c2c' })

    p.text({ name: 'Dòng đầu', x: 120, y: 136, w: 840, text: 'Nhân ngày Nhà giáo Việt Nam', font: 'inter', weight: 600, size: 34, color: '#ffd978', on: board, align: 'center', lines: 1 })
    p.text({ name: 'Ngày', x: 120, y: 176, w: 840, text: '20.11', font: 'nunito', weight: 900, size: 220, color: chalk, on: board, align: 'center', lh: 1.1, lines: 1 })
    p.path({ name: 'Gạch phấn', d: 'M 330 424 Q 540 398 750 418', stroke: '#ffd978', strokeWidth: 10, round: true })
    p.text({ name: 'Tiêu đề', x: 120, y: 442, w: 840, text: 'Tri ân thầy cô', font: 'fraunces', italic: true, weight: 600, size: 100, color: chalk, on: board, align: 'center', lines: 1 })
    p.text({ name: 'Lời chúc', x: 120, y: 578, w: 840, text: 'Kính chúc thầy cô dồi dào sức khỏe\nvà luôn vững tay chèo', font: 'inter', size: 36, color: '#d9eadf', on: board, align: 'center', lh: 1.4, lines: 2 })
    p.path({ name: 'Hình vẽ phấn trái', d: 'M 140 370 L 190 318 L 206 334 L 156 386 L 136 390 Z M 178 330 L 194 346', stroke: '#8fc4ab', strokeWidth: 6, round: true })
    p.path({ name: 'Hình vẽ phấn phải', d: `${circlePath(912, 380, 20)} M 912 336 V 348 M 912 412 V 424 M 868 380 H 880 M 944 380 H 956 M 881 349 L 890 358 M 934 402 L 943 411 M 943 349 L 934 358 M 890 402 L 881 411`, stroke: '#8fc4ab', strokeWidth: 6, round: true })

    const book = (name: string, x: number, y: number, w: number, color: string): void => {
      p.group(name, [
        p.rect({ name: `Bìa ${name}`, x, y, w, h: 52, radius: 8, fill: color }),
        p.rect({ name: `Ruột ${name}`, x: x + 22, y: y + 9, w: w - 22, h: 34, fill: '#fff8e8' }),
        p.path({ name: `Trang ${name}`, d: `M ${x + 34} ${y + 20} H ${x + w - 8} M ${x + 34} ${y + 32} H ${x + w - 8}`, stroke: '#d6c6a0', strokeWidth: 3 }),
      ])
    }
    book('sách dưới', 90, 888, 290, '#c2413a')
    book('sách giữa', 112, 836, 250, '#2e6f9e')
    book('sách trên', 100, 784, 220, '#e29a2d')
    p.group('Quả táo', [
      p.path({ name: 'Thân táo', d: 'M 215 722 C 175 696 140 726 150 762 C 158 800 186 786 215 784 C 244 786 272 800 280 762 C 290 726 255 696 215 722 Z', fill: '#d9342f' }),
      p.path({ name: 'Cuống táo', d: 'M 215 722 Q 214 696 228 682', stroke: '#6b3a22', strokeWidth: 9, round: true }),
      p.path({ name: 'Lá táo', d: leaf(224, 696, -12, 52, 20), fill: '#5c9a45' }),
    ])

    // The vase is drawn on its own grid, then placed smaller in the lower right corner.
    const vx = (x: number): number => r(930 + (x - 892) * 0.68)
    const vy = (y: number): number => r(944 + (y - 940) * 0.68)
    const at = (x: number, y: number): string => `${vx(x)} ${vy(y)}`
    p.path({ name: 'Cành hoa', d: `M ${at(880, 850)} L ${at(810, 700)} M ${at(892, 850)} L ${at(896, 664)} M ${at(904, 850)} L ${at(978, 706)}`, stroke: '#4f8a52', strokeWidth: 8, round: true })
    p.path({ name: 'Lá hoa', d: [leaf(vx(850), vy(786), -160, 54, 19), leaf(vx(896), vy(760), -35, 54, 19), leaf(vx(944), vy(773), -10, 48, 18)].join(' '), fill: '#5c9a45' })
    const daisy = (name: string, cx: number, cy: number, size: number, color: string): void => {
      p.group(name, [
        p.path({ name: `Cánh ${name}`, d: petals(cx, cy, size, 10, 0, 0.28), fill: color }),
        p.circle({ name: `Nhụy ${name}`, cx, cy, r: size * 0.32, fill: '#8a4b12' }),
      ])
    }
    daisy('hoa trái', vx(808), vy(696), 45, '#ffc93c')
    daisy('hoa phải', vx(976), vy(704), 42, '#ff8a5c')
    daisy('hoa giữa', vx(896), vy(652), 53, '#ffe27a')
    p.path({ name: 'Lọ hoa', d: `M ${at(842, 826)} L ${at(942, 826)} C ${at(935, 850)} ${at(968, 866)} ${at(968, 900)} C ${at(968, 924)} ${at(950, 940)} ${at(936, 940)} L ${at(848, 940)} C ${at(834, 940)} ${at(816, 924)} ${at(816, 900)} C ${at(816, 866)} ${at(849, 850)} ${at(842, 826)} Z`, fill: '#e8f0f4' })
    p.rect({ name: 'Dải lọ hoa', x: vx(818), y: vy(884), w: r(148 * 0.68), h: 13, fill: '#2e6f9e' })

    p.rect({ name: 'Khung người gửi', x: 410, y: 862, w: 380, h: 156, radius: 20, fill: '#fff8e8' })
    p.text({ name: 'Nhãn người gửi', x: 410, y: 884, w: 380, text: 'Thân gửi từ', font: 'inter', size: 34, color: '#7c4620', on: '#fff8e8', align: 'center', lines: 1 })
    p.text({ name: 'Người gửi', x: 410, y: 938, w: 380, text: 'Lớp học Sao Mai', font: 'fraunces', weight: 700, size: 40, color: '#234a3a', on: '#fff8e8', align: 'center', lines: 1 })
    return doc
  },
}

export default [tet, midAutumn, womensDay, vnWomensDay, nationalDay, christmas, teachersDay]
