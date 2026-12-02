/** Original "featured product" templates: signature dish, new drink, combo, happy hour, new arrivals. */
import { circlePath, DocBuilder, ringPath, type PageBuilder, type TextOptions } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

const r = (n: number): number => Math.round(n * 100) / 100
const rad = (deg: number): number => (deg * Math.PI) / 180

/** A one-line text centred vertically on `cy`. */
function mid(p: PageBuilder, cy: number, o: Omit<TextOptions, 'y' | 'lines' | 'lh'>) {
  return p.text({ ...o, y: cy - o.size * 0.565, lh: 1, lines: 1 })
}

/** A pointed leaf from (x, y) towards `deg`. */
function leaf(x: number, y: number, deg: number, len: number, wide: number): string {
  const a = rad(deg)
  const t = (u: number, v: number): string => `${r(x + u * Math.cos(a) - v * Math.sin(a))} ${r(y + u * Math.sin(a) + v * Math.cos(a))}`
  return `M ${t(0, 0)} C ${t(len * 0.3, -wide)} ${t(len * 0.72, -wide * 0.8)} ${t(len, 0)} C ${t(len * 0.72, wide * 0.8)} ${t(len * 0.3, wide)} ${t(0, 0)} Z`
}

/** Dots scattered at the given points, as one path. */
function dots(list: readonly (readonly [number, number, number])[]): string {
  return list.map(([x, y, s]) => circlePath(x, y, s)).join(' ')
}

/** Wavy steam rising from each (x, y). */
function steam(list: readonly (readonly [number, number])[], h: number): string {
  return list.map(([x, y]) => `M ${x} ${y} C ${x - h * 0.28} ${y - h * 0.3} ${x + h * 0.28} ${y - h * 0.65} ${x} ${y - h}`).join(' ')
}

/* ---------------------------------------------------------------- signature dish */

const bunCha: TemplateDesign = {
  slug: 'featured-signature-bun-cha-landscape',
  title: 'Món đặc trưng – Bún chả than hoa',
  category: 'featured',
  size: 'landscape',
  tags: ['món đặc trưng', 'bún chả', 'quán ăn', 'ẩm thực', 'signature'],
  description: 'Mâm bún chả nhìn từ trên xuống trên nền than, chữ vàng cam nổi bật.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const bg = '#1e1a17'
    const amber = '#ffb23e'
    const cream = '#fff1da'
    const p = doc.page('Bún chả', { type: 'solid', color: bg })
    p.circle({ name: 'Mâm tre', cx: 1380, cy: 540, r: 500, fill: '#b9834a' })
    p.path({ name: 'Vòng đan', d: `${ringPath(1380, 540, 478, 466)} ${ringPath(1380, 540, 440, 434)}`, fill: '#8c5d2f' })
    // dipping bowl with grilled pork
    p.circle({ name: 'Bát nước chấm', cx: 1225, cy: 600, r: 250, fill: '#f6f1e7' })
    p.path({ name: 'Viền bát', d: ringPath(1225, 600, 232, 222), fill: '#2e5c8a' })
    p.circle({ name: 'Nước chấm', cx: 1225, cy: 600, r: 208, fill: '#c9661f' })
    const patty = (i: number, x: number, y: number, w: number, a: number): void => {
      p.group(`Miếng chả ${i}`, [
        p.ellipse({ name: `Thịt ${i}`, x: x - w / 2, y: y - w * 0.36, w, h: w * 0.72, fill: '#7a3416' }),
        p.path({ name: `Vệt nướng ${i}`, d: `M ${x - w * 0.24} ${y - w * 0.16} L ${x - w * 0.04} ${y + w * 0.18} M ${x + w * 0.02} ${y - w * 0.2} L ${x + w * 0.22} ${y + w * 0.14}`, stroke: '#3c1608', strokeWidth: w * 0.09, round: true }),
      ]).set({ angle: a })
    }
    patty(1, 1150, 540, 160, -20)
    patty(2, 1295, 520, 150, 25)
    patty(3, 1180, 680, 150, 15)
    patty(4, 1320, 655, 140, -30)
    p.path({ name: 'Đu đủ cà rốt', d: dots([[1235, 600, 26], [1105, 622, 22], [1262, 738, 22], [1370, 565, 20]]), fill: '#ff8a2a' })
    p.path({ name: 'Ớt', d: ringPath(1245, 470, 22, 10) + ' ' + ringPath(1085, 688, 20, 9) + ' ' + ringPath(1345, 745, 18, 8), fill: '#e8312a' })
    // noodle nests
    p.circle({ name: 'Đĩa bún', cx: 1625, cy: 370, r: 180, fill: '#2f6b3f' })
    const nests: [number, number][] = [[1580, 330], [1690, 360], [1610, 440]]
    nests.forEach(([x, y], i) => {
      p.group(`Cuộn bún ${i + 1}`, [
        p.circle({ name: `Nền bún ${i + 1}`, cx: x, cy: y, r: 68, fill: '#fffaf0' }),
        p.path({ name: `Sợi bún ${i + 1}`, d: [52, 36, 20].map((k) => circlePath(x + (52 - k) / 6, y - (52 - k) / 8, k)).join(' '), stroke: '#d9d0bd', strokeWidth: 6 }),
      ])
    })
    // herbs
    p.path({ name: 'Rau thơm đậm', d: [[1620, 760, -60], [1620, 760, -5], [1620, 760, 45], [1620, 760, 110], [1620, 760, 170], [1620, 760, -130]].map(([x, y, a]) => leaf(x, y, a, 160, 56)).join(' '), fill: '#3f8f3a' })
    p.path({ name: 'Rau thơm nhạt', d: [[1620, 760, -95], [1620, 760, 20], [1620, 760, 78], [1620, 760, 205]].map(([x, y, a]) => leaf(x, y, a, 125, 44)).join(' '), fill: '#74bd4a' })
    // chopsticks
    p.path({ name: 'Đôi đũa', d: 'M 975 930 L 1330 985 M 970 965 L 1325 1020', stroke: '#e9c088', strokeWidth: 18, round: true })
    p.path({ name: 'Hơi nóng', d: steam([[1150, 330], [1225, 305], [1300, 330]], 150), stroke: cream, strokeWidth: 10, round: true, opacity: 0.75 })

    p.text({ name: 'Tên quán', x: 120, y: 100, w: 760, text: 'QUÁN CÔ MAI', font: 'paytone', size: 46, color: amber, on: bg, spacing: 120, lines: 1 })
    p.text({ name: 'Nhãn món', x: 120, y: 220, w: 760, text: 'Món đặc trưng của quán', font: 'charm', weight: 700, size: 62, color: cream, on: bg, lines: 1 })
    p.text({ name: 'Tên món', x: 112, y: 330, w: 800, text: 'BÚN CHẢ\nTHAN HOA', font: 'paytone', size: 126, color: amber, on: bg, lh: 1.22, lines: 2 })
    p.text({ name: 'Mô tả', x: 120, y: 680, w: 740, text: 'Thịt nướng tại chỗ,\nnước chấm pha mỗi sáng', font: 'charm', size: 52, color: cream, on: bg, lines: 2, lh: 1.35 })
    p.rect({ name: 'Nền giá', x: 120, y: 858, w: 400, h: 128, radius: 24, fill: amber })
    mid(p, 922, { name: 'Giá', x: 130, w: 380, text: '45.000đ', font: 'paytone', size: 70, color: bg, on: amber, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- new drink */

const peachTea: TemplateDesign = {
  slug: 'featured-new-peach-tea-portrait',
  title: 'Món mới – Trà đào cam sả',
  category: 'featured',
  size: 'portrait',
  tags: ['món mới', 'trà đào', 'đồ uống', 'trà trái cây', 'cà phê'],
  description: 'Ly trà đào cao với đá, lát cam và nhánh sả trên nền san hô nhạt.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const bg = '#ffe3cf'
    const deep = '#8a2c16'
    const coral = '#e4572e'
    const p = doc.page('Trà đào', { type: 'solid', color: bg })
    p.circle({ name: 'Vầng đào', cx: 540, cy: 1060, r: 440, fill: '#ffc29a' })
    p.rect({ name: 'Mặt bàn', x: 0, y: 1500, w: 1080, h: 420, fill: deep })
    p.ellipse({ name: 'Bóng ly', x: 300, y: 1470, w: 480, h: 70, fill: '#6d1f0e' })
    p.path({ name: 'Nhánh sả', d: 'M 580 900 L 635 580 M 612 900 L 690 560', stroke: '#8fae3e', strokeWidth: 22, round: true })
    p.path({ name: 'Ống hút', d: 'M 500 920 L 428 600 L 350 580', stroke: coral, strokeWidth: 32, round: true })
    p.path({ name: 'Thành ly', d: 'M 315 700 H 765 L 710 1475 Q 706 1505 676 1505 H 404 Q 374 1505 370 1475 Z', fill: '#fff6ee' })
    p.path({ name: 'Trà', d: 'M 338 790 H 742 L 695 1458 Q 692 1478 672 1478 H 408 Q 388 1478 385 1458 Z', fill: { angle: 90, stops: [[0, '#ffb13d'], [0.6, '#f2762e'], [1, '#d94a24']] } })
    const cube = (i: number, x: number, y: number, a: number): void => {
      p.rect({ name: `Viên đá ${i}`, x, y, w: 118, h: 118, radius: 24, angle: a, fill: '#fff4e4', opacity: 0.6 })
    }
    cube(1, 385, 815, -14)
    cube(2, 535, 850, 18)
    cube(3, 590, 995, -8)
    const peach = (name: string, x: number, y: number, a: number): void => {
      p.group(name, [
        p.path({ name: `Múi ${name}`, d: `M ${x - 80} ${y} C ${x - 70} ${y + 90} ${x + 70} ${y + 90} ${x + 80} ${y} Q ${x} ${y + 30} ${x - 80} ${y} Z`, fill: '#ffd36b' }),
        p.path({ name: `Vỏ ${name}`, d: `M ${x - 80} ${y} C ${x - 70} ${y + 90} ${x + 70} ${y + 90} ${x + 80} ${y}`, stroke: '#b8321c', strokeWidth: 12, round: true }),
      ]).set({ angle: a })
    }
    peach('Lát đào 1', 470, 1170, -25)
    peach('Lát đào 2', 610, 1290, 20)
    peach('Lát đào 3', 485, 1365, 8)
    p.path({ name: 'Ánh thủy tinh', d: 'M 366 760 L 408 1380', stroke: '#ffffff', strokeWidth: 18, round: true, opacity: 0.65 })
    // orange wheel on the rim
    const spokes = Array.from({ length: 8 }, (_, i) => `M 745 705 L ${r(745 + 92 * Math.cos(rad(i * 45)))} ${r(705 + 92 * Math.sin(rad(i * 45)))}`).join(' ')
    p.group('Lát cam', [
      p.circle({ name: 'Vỏ cam', cx: 745, cy: 705, r: 118, fill: '#ff8c1a' }),
      p.circle({ name: 'Cùi cam', cx: 745, cy: 705, r: 102, fill: '#ffe9b8' }),
      p.circle({ name: 'Ruột cam', cx: 745, cy: 705, r: 88, fill: '#ffb02e' }),
      p.path({ name: 'Múi cam', d: spokes, stroke: '#ffe9b8', strokeWidth: 8, round: true }),
    ])
    p.path({ name: 'Lá bạc hà', d: [[340, 700, -150], [340, 700, -105], [340, 700, 175]].map(([x, y, a]) => leaf(x, y, a, 130, 46)).join(' '), fill: '#3f8f4f' })

    p.circle({ name: 'Nhãn mới', cx: 902, cy: 1330, r: 108, fill: deep })
    mid(p, 1330, { name: 'Chữ mới', x: 802, w: 200, text: 'MỚI', font: 'quicksand', weight: 700, size: 70, color: '#ffffff', on: deep, align: 'center' })

    mid(p, 140, { name: 'Tên quán', x: 60, w: 960, text: 'TIỆM TRÀ MÙA HẠ', font: 'quicksand', weight: 700, size: 42, spacing: 260, color: deep, on: bg, align: 'center' })
    p.text({ name: 'Tên món', x: 40, y: 200, w: 1000, text: 'Trà đào\ncam sả', font: 'lobster', size: 140, color: deep, on: bg, align: 'center', lh: 1.1, lines: 2 })
    mid(p, 1620, { name: 'Mô tả', x: 60, w: 960, text: 'Mát lạnh, thơm sả, đầy đào giòn', font: 'quicksand', weight: 600, size: 48, color: '#ffe3cf', on: deep, align: 'center' })
    mid(p, 1750, { name: 'Giá', x: 60, w: 960, text: 'Chỉ 39.000đ', font: 'lobster', size: 110, color: '#ffd36b', on: deep, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- burger combo */

const burger: TemplateDesign = {
  slug: 'featured-combo-burger-square',
  title: 'Combo burger giòn',
  category: 'featured',
  size: 'square',
  tags: ['combo', 'burger', 'khoai tây chiên', 'đồ ăn nhanh', 'fast food'],
  description: 'Burger nhiều tầng, khoai chiên và giá combo trên nền tia nổ vàng đỏ.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const red = '#d62b1f'
    const yellow = '#ffd02e'
    const ink = '#2a0f08'
    const p = doc.page('Combo burger', { type: 'solid', color: red })
    const rays = Array.from({ length: 18 }, (_, i) => {
      const at = (a: number): string => `${r(540 + 900 * Math.cos(rad(a)))} ${r(620 + 900 * Math.sin(rad(a)))}`
      return `M 540 620 L ${at(i * 20)} L ${at(i * 20 + 10)} Z`
    }).join(' ')
    p.path({ name: 'Tia nổ', d: rays, fill: '#e8442c' })
    p.star({ name: 'Nền nổ', cx: 450, cy: 650, size: 660, points: 22, innerRatio: 0.86, fill: yellow })
    // fries
    const fry = [[690, -8], [722, 4], [752, -3], [784, 8], [816, -5], [848, 6]]
    p.path({ name: 'Khoai chiên', d: fry.map(([x, k], i) => `M ${x + 20} 740 L ${x + 20 + k * 6} ${550 + (i % 3) * 28}`).join(' '), stroke: '#ffb01f', strokeWidth: 28, round: true })
    p.polygon({ name: 'Hộp khoai', points: [[668, 674], [920, 674], [886, 874], [702, 874]], fill: '#a81a12' })
    p.circle({ name: 'Logo hộp', cx: 794, cy: 774, r: 44, fill: yellow })
    // burger
    p.group('Burger', [
      p.path({ name: 'Bánh trên', d: 'M 170 570 C 170 330 660 330 660 570 Q 660 592 636 592 H 194 Q 170 592 170 570 Z', fill: '#e8912f' }),
      p.path({ name: 'Mè', d: [[300, 440], [380, 410], [470, 432], [550, 470], [340, 500], [440, 498], [262, 508], [540, 532]].map(([x, y]) => leaf(x, y, -20, 30, 11)).join(' '), fill: '#fff0c8' }),
      p.path({ name: 'Rau xà lách', d: 'M 160 600 H 670 L 660 635 Q 630 668 598 632 Q 566 668 534 632 Q 502 668 470 632 Q 438 668 406 632 Q 374 668 342 632 Q 310 668 278 632 Q 246 668 214 632 Q 190 660 168 632 Z', fill: '#5aa52c' }),
      p.rect({ name: 'Cà chua', x: 185, y: 648, w: 460, h: 38, radius: 19, fill: '#e83a25' }),
      p.rect({ name: 'Thịt bò', x: 178, y: 706, w: 474, h: 74, radius: 36, fill: '#5c2a12' }),
      p.path({ name: 'Phô mai', d: 'M 188 688 H 642 L 650 714 H 600 L 566 766 L 532 714 H 300 L 266 750 L 232 714 H 180 Z', fill: '#ffbe0b' }),
      p.path({ name: 'Bánh dưới', d: 'M 186 788 H 644 Q 660 788 656 810 Q 640 862 590 862 H 240 Q 190 862 174 810 Q 170 788 186 788 Z', fill: '#d57d22' }),
    ])
    p.text({ name: 'Tiêu đề', x: 40, y: 55, w: 1000, text: 'COMBO NO NÊ', font: 'bangers', size: 150, spacing: 20, color: '#ffffff', on: [red, '#e8442c'], align: 'center', shadow: { color: ink, blur: 0, offsetX: 8, offsetY: 10 }, lines: 1 })
    mid(p, 288, { name: 'Gồm có', x: 60, w: 960, text: 'Burger bò + Khoai chiên + Nước ngọt', font: 'bevietnam', weight: 800, size: 42, color: '#ffffff', on: [red, '#e8442c'], align: 'center' })
    p.circle({ name: 'Nền giá', cx: 878, cy: 455, r: 136, fill: '#ffffff', stroke: ink, strokeWidth: 8 })
    mid(p, 410, { name: 'Chữ chỉ', x: 768, w: 220, text: 'CHỈ', font: 'bevietnam', weight: 800, size: 38, color: ink, on: '#ffffff', align: 'center' })
    mid(p, 490, { name: 'Giá', x: 753, w: 250, text: '69K', font: 'bangers', size: 120, color: red, on: '#ffffff', align: 'center' })
    p.rect({ name: 'Thanh dưới', x: 0, y: 940, w: 1080, h: 140, fill: ink })
    mid(p, 1010, { name: 'Tên quán', x: 60, w: 960, text: 'BẾP GIÒN TAN  •  0900 000 000', font: 'bevietnam', weight: 800, size: 40, color: yellow, on: ink, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- happy hour */

const happyHour: TemplateDesign = {
  slug: 'featured-happy-hour-banner',
  title: 'Happy hour đèn neon',
  category: 'featured',
  size: 'banner',
  tags: ['happy hour', 'giờ vàng', 'quán bar', 'bia', 'cocktail', 'banner'],
  description: 'Dải neon tím với ly cocktail, cốc bia và khung giờ vàng.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 540, unit: 'px' })
    const bg = '#1a0b33'
    const pink = '#ff5fb0'
    const cyan = '#4ef0e8'
    const yellow = '#ffe15a'
    const p = doc.page('Happy hour', { type: 'solid', color: bg })
    p.path({ name: 'Tường gạch', d: Array.from({ length: 8 }, (_, j) => `M 0 ${j * 72 + 20} H 1920 ${Array.from({ length: 12 }, (_, i) => `M ${i * 170 + (j % 2) * 85} ${j * 72 + 20} v 72`).join(' ')}`).join(' '), stroke: '#2c1752', strokeWidth: 4 })
    p.rect({ name: 'Khung neon', x: 40, y: 36, w: 1840, h: 468, radius: 40, fill: 'rgba(0,0,0,0)', stroke: pink, strokeWidth: 7, shadow: { color: pink, blur: 26, offsetX: 0, offsetY: 0 } })
    const glow = (color: string) => ({ color, blur: 22, offsetX: 0, offsetY: 0 })
    p.path({ name: 'Ly cocktail', d: 'M 135 140 H 375 L 255 280 Z M 255 280 V 410 M 190 414 H 320', stroke: cyan, strokeWidth: 12, round: true, shadow: glow(cyan) })
    p.path({ name: 'Rượu và ống hút', d: 'M 172 183 H 338 M 270 230 L 365 98', stroke: pink, strokeWidth: 10, round: true, shadow: glow(pink) })
    p.path({ name: 'Lát chanh', d: `${circlePath(150, 138, 38)} M 112 138 H 188 M 150 100 V 176`, stroke: yellow, strokeWidth: 7, round: true, shadow: glow(yellow) })
    p.path({ name: 'Cốc bia', d: 'M 1600 200 V 410 Q 1600 428 1618 428 H 1732 Q 1750 428 1750 410 V 200 M 1750 245 H 1778 Q 1812 245 1812 280 V 330 Q 1812 365 1778 365 H 1750 M 1640 250 V 385 M 1678 250 V 385 M 1716 250 V 385', stroke: yellow, strokeWidth: 12, round: true, shadow: glow(yellow) })
    p.path({ name: 'Bọt bia', d: 'M 1590 205 C 1540 190 1565 125 1615 145 C 1620 95 1700 90 1710 135 C 1760 110 1805 170 1755 205 Z', stroke: cyan, strokeWidth: 10, round: true, shadow: glow(cyan) })
    p.path({ name: 'Bong bóng', d: `${circlePath(465, 120, 14)} ${circlePath(505, 175, 9)} ${circlePath(1500, 140, 12)} ${circlePath(1468, 200, 8)}`, stroke: cyan, strokeWidth: 5, shadow: glow(cyan) })

    p.text({ name: 'Tiêu đề', x: 460, y: 55, w: 1000, text: 'Happy Hour', font: 'pacifico', size: 140, color: pink, on: bg, align: 'center', shadow: glow(pink), lines: 1 })
    mid(p, 350, { name: 'Khung giờ', x: 460, w: 1000, text: '17:00 – 19:00', font: 'oswald', weight: 700, size: 104, color: '#ffffff', on: bg, align: 'center', shadow: glow(cyan) })
    mid(p, 450, { name: 'Ưu đãi', x: 460, w: 1000, text: 'MUA 2 TẶNG 1  •  MỖI NGÀY TẠI QUÁN SAO ĐÊM', font: 'oswald', weight: 500, size: 38, color: yellow, on: bg, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- skincare */

const serum: TemplateDesign = {
  slug: 'featured-new-serum-2k',
  title: 'Ra mắt serum dưỡng da',
  category: 'featured',
  size: '2k',
  tags: ['sản phẩm mới', 'mỹ phẩm', 'serum', 'dưỡng da', 'spa', 'ra mắt'],
  description: 'Chai serum trên bục trụ, vòm tím nhạt và ba điểm nổi bật.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const bg = '#ece6f7'
    const plum = '#3d2461'
    const lilac = '#c3b1e6'
    const p = doc.page('Serum', { type: 'solid', color: bg })
    p.path({ name: 'Vòm nền', d: 'M 1440 1440 V 660 C 1440 360 1680 120 1980 120 C 2280 120 2520 360 2520 660 V 1440 Z', fill: lilac })
    p.circle({ name: 'Mặt trời nhạt', cx: 1980, cy: 560, r: 330, fill: '#f6dcea' })
    p.path({ name: 'Cành lá', d: 'M 2560 1000 Q 2330 840 2330 520', stroke: '#5f7d5a', strokeWidth: 14, round: true })
    p.path({ name: 'Lá cành', d: [[2332, 560, -120], [2335, 640, -40], [2342, 700, -150], [2370, 790, -20], [2400, 850, -165], [2455, 912, -50]].map(([x, y, a]) => leaf(x, y, a, 150, 52)).join(' '), fill: '#8fae86' })
    // podium
    p.rect({ name: 'Thân bục', x: 1640, y: 1100, w: 680, h: 340, fill: '#a58fd4' })
    p.ellipse({ name: 'Mặt bục', x: 1640, y: 1055, w: 680, h: 100, fill: '#f8f4ff' })
    p.ellipse({ name: 'Bóng chai', x: 1790, y: 1078, w: 380, h: 52, fill: '#cdbdea' })
    // bottle
    p.group('Chai serum', [
      p.rect({ name: 'Bầu bóp', x: 1920, y: 300, w: 120, h: 130, radius: 55, fill: plum }),
      p.rect({ name: 'Cổ chai', x: 1885, y: 410, w: 190, h: 110, radius: 14, fill: '#d9b26f' }),
      p.rect({ name: 'Thân chai', x: 1815, y: 500, w: 330, h: 605, radius: 72, fill: { angle: 0, stops: [[0, '#ffc9a8'], [0.5, '#ffe0cc'], [1, '#f2a981']] } }),
      p.rect({ name: 'Nhãn chai', x: 1815, y: 690, w: 330, h: 260, fill: '#fffaf5' }),
      p.path({ name: 'Ánh chai', d: 'M 1852 560 V 660 M 1852 980 V 1030', stroke: '#ffffff', strokeWidth: 18, round: true }),
    ])
    mid(p, 780, { name: 'Chữ nhãn 1', x: 1825, w: 310, text: 'LUMA', font: 'montserrat', weight: 700, size: 70, spacing: 160, color: plum, on: '#fffaf5', align: 'center' })
    mid(p, 870, { name: 'Chữ nhãn 2', x: 1825, w: 310, text: 'serum 30ml', font: 'playfair', italic: true, size: 44, color: plum, on: '#fffaf5', align: 'center' })
    for (const [i, [x, y, s]] of ([[1620, 420, 90], [2250, 330, 60], [1580, 860, 54]] as const).entries()) p.star({ name: `Lấp lánh ${i + 1}`, cx: x, cy: y, size: s, points: 4, innerRatio: 0.25, fill: '#ffffff' })

    p.text({ name: 'Thương hiệu', x: 180, y: 130, w: 1100, text: 'LUMA SKIN LAB', font: 'montserrat', weight: 700, size: 48, spacing: 300, color: plum, on: bg, lines: 1 })
    p.text({ name: 'Nhãn mới', x: 180, y: 320, w: 1100, text: 'Mới ra mắt', font: 'playfair', italic: true, size: 80, color: '#8a3f74', on: bg, lines: 1 })
    p.text({ name: 'Tên sản phẩm', x: 170, y: 440, w: 1250, text: 'Serum\nSáng Da', font: 'playfair', weight: 700, size: 220, color: plum, on: bg, lh: 1.12, lines: 2 })
    const points = ['Dưỡng ẩm suốt 24 giờ', 'Thấm nhanh, không nhờn', 'Dùng được cho da nhạy cảm']
    points.forEach((t, i) => {
      const y = 1010 + i * 90
      p.circle({ name: `Chấm ${i + 1}`, cx: 200, cy: y, r: 16, fill: '#8a3f74' })
      mid(p, y, { name: `Điểm nổi bật ${i + 1}`, x: 250, w: 1100, text: t, font: 'montserrat', weight: 500, size: 52, color: plum, on: bg })
    })
    p.rect({ name: 'Nền ưu đãi', x: 180, y: 1260, w: 940, h: 104, radius: 52, fill: plum })
    mid(p, 1312, { name: 'Ưu đãi', x: 200, w: 900, text: 'Giá giới thiệu 349.000đ', font: 'montserrat', weight: 700, size: 50, color: '#ffffff', on: plum, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- sneaker wide */

const sneaker: TemplateDesign = {
  slug: 'featured-new-sneaker-wide',
  title: 'Giày mới về – Dải rộng',
  category: 'featured',
  size: 'wide',
  tags: ['sản phẩm mới', 'giày', 'thể thao', 'thời trang', 'màn ghép'],
  description: 'Chiếc giày chạy lớn lao qua vệt tốc độ, chữ khổng lồ cho màn ghép.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 3840, height: 1080, unit: 'px' })
    const bg = '#111214'
    const lime = '#c9f53a'
    const orange = '#ff5a2a'
    const p = doc.page('Giày mới', { type: 'solid', color: bg })
    p.polygon({ name: 'Mảng chanh', points: [[1960, 0], [3180, 0], [2740, 1080], [1520, 1080]], fill: lime })
    p.polygon({ name: 'Vệt cam', points: [[3260, 0], [3360, 0], [2920, 1080], [2820, 1080]], fill: orange })
    p.path({ name: 'Vệt tốc độ', d: 'M 1560 420 H 1900 M 1480 520 H 1850 M 1620 620 H 1830 M 1540 720 H 1800', stroke: '#ffffff', strokeWidth: 22, round: true, opacity: 0.8 })
    p.ellipse({ name: 'Bóng giày', x: 1950, y: 900, w: 1200, h: 70, fill: '#000000', opacity: 0.25 })
    const shoe = p.group('Giày chạy', [
      p.path({ name: 'Thân giày', d: 'M 1960 720 C 1930 600 1950 430 2010 360 C 2060 330 2110 450 2220 460 C 2310 468 2360 380 2420 340 C 2480 320 2540 420 2640 500 C 2760 600 2950 620 3060 680 C 3140 725 3150 790 3120 800 L 1980 800 Z', fill: '#ffffff' }),
      p.path({ name: 'Mảng mũi', d: 'M 2830 645 C 2930 640 3080 680 3125 745 C 3145 775 3135 800 3120 800 L 2760 800 C 2760 720 2780 670 2830 645 Z', fill: '#2b2d33' }),
      p.path({ name: 'Mảng gót', d: 'M 1960 720 C 1930 600 1950 430 2010 360 C 2050 340 2080 390 2120 425 C 2090 560 2150 700 2250 800 L 1980 800 Z', fill: orange }),
      p.path({ name: 'Sọc bay', d: 'M 2170 740 C 2380 720 2580 640 2760 600 L 2800 640 C 2640 720 2420 790 2230 790 Z', fill: '#2b2d33' }),
      p.path({ name: 'Dây giày', d: 'M 2440 400 L 2530 350 M 2505 455 L 2600 405 M 2575 515 L 2668 468 M 2650 558 L 2735 520', stroke: '#2b2d33', strokeWidth: 28, round: true }),
      p.path({ name: 'Quai gót', d: 'M 2010 362 C 1975 320 1990 280 2035 300', stroke: '#2b2d33', strokeWidth: 24, round: true }),
      p.path({ name: 'Đế giữa', d: 'M 1940 790 H 3135 C 3170 800 3175 850 3120 880 C 2900 920 2700 870 2500 890 C 2300 910 2100 920 1980 885 C 1930 865 1920 810 1940 790 Z', fill: '#f1efe8' }),
      p.path({ name: 'Rãnh đế', d: 'M 2000 842 C 2300 868 2600 830 3100 840', stroke: orange, strokeWidth: 20, round: true }),
      p.path({ name: 'Đinh đế', d: [2040, 2170, 2300, 2640, 2780, 2920, 3040].map((x) => `M ${x} 896 l 40 0`).join(' '), stroke: '#2b2d33', strokeWidth: 26, round: true }),
    ])
    shoe.set({ angle: -8 })

    p.text({ name: 'Thương hiệu', x: 190, y: 100, w: 1200, text: 'SẢI BƯỚC STUDIO', font: 'montserrat', weight: 800, size: 56, spacing: 200, color: lime, on: bg, lines: 1 })
    p.text({ name: 'Tên bộ sưu tập', x: 180, y: 260, w: 1500, text: 'CHẠY NHẸ\nNHƯ GIÓ', font: 'anton', size: 228, color: '#ffffff', on: bg, lh: 1.22, lines: 2 })
    p.text({ name: 'Mô tả', x: 190, y: 895, w: 1400, text: 'Đế êm, thân lưới thoáng khí', font: 'montserrat', weight: 500, size: 60, color: '#d9dbe0', on: bg, lines: 1 })
    p.text({ name: 'Mới về', x: 3320, y: 150, w: 440, text: 'MỚI\nVỀ', font: 'anton', size: 200, color: '#ffffff', on: bg, align: 'center', lh: 1.2, lines: 2 })
    p.rect({ name: 'Nền giá', x: 3270, y: 700, w: 500, h: 260, radius: 28, fill: lime })
    mid(p, 765, { name: 'Chữ giá từ', x: 3320, w: 400, text: 'Giá từ', font: 'montserrat', weight: 700, size: 62, color: bg, on: lime, align: 'center' })
    mid(p, 875, { name: 'Giá', x: 3280, w: 480, text: '890K', font: 'anton', size: 134, color: bg, on: lime, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- bakery */

const croissant: TemplateDesign = {
  slug: 'featured-fresh-bakery-landscape',
  title: 'Bánh mới ra lò',
  category: 'featured',
  size: 'landscape',
  tags: ['bánh mì', 'bánh sừng bò', 'tiệm bánh', 'mới ra lò', 'bakery'],
  description: 'Bánh sừng bò vàng ruộm trên thớt gỗ, khung giờ ra lò trong ngày.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const bg = '#fbf0da'
    const brown = '#4b2a13'
    const crust = '#c9741f'
    const p = doc.page('Tiệm bánh', { type: 'solid', color: bg })
    p.rect({ name: 'Mảng nâu', x: 0, y: 0, w: 900, h: 1080, fill: brown })
    p.circle({ name: 'Quầng ấm', cx: 450, cy: 540, r: 400, fill: '#6a3d1d' })
    p.circle({ name: 'Thớt tròn', cx: 450, cy: 580, r: 340, fill: '#d9a666' })
    p.path({ name: 'Vân thớt', d: ringPath(450, 580, 290, 282) + ' ' + ringPath(450, 580, 200, 194), fill: '#bf8b4b' })
    const piece = (name: string, x: number, y: number, rx: number, ry: number, a: number, fill: string): void => {
      p.ellipse({ name, x: x - rx, y: y - ry, w: rx * 2, h: ry * 2, angle: a, fill, stroke: '#8a4a12', strokeWidth: 8 })
    }
    p.group('Bánh sừng bò', [
      p.path({ name: 'Đầu bánh trái', d: 'M 235 600 C 170 620 150 690 175 745 C 195 700 240 680 295 670 Z', fill: '#a95c17', stroke: '#8a4a12', strokeWidth: 8 }),
      p.path({ name: 'Đầu bánh phải', d: 'M 665 600 C 730 620 750 690 725 745 C 705 700 660 680 605 670 Z', fill: '#a95c17', stroke: '#8a4a12', strokeWidth: 8 }),
    ])
    piece('Lớp bánh ngoài trái', 285, 590, 70, 100, 48, '#d98a2b')
    piece('Lớp bánh ngoài phải', 615, 590, 70, 100, -48, '#d98a2b')
    piece('Lớp bánh trái', 357, 540, 80, 135, 25, '#e59a35')
    piece('Lớp bánh phải', 543, 540, 80, 135, -25, '#e59a35')
    piece('Lớp bánh giữa', 450, 520, 95, 158, 0, '#f0ab42')
    p.path({ name: 'Ánh bơ', d: 'M 415 430 Q 450 400 485 425 M 330 492 Q 345 465 375 452 M 530 450 Q 560 462 575 492', stroke: '#ffe0a0', strokeWidth: 16, round: true })
    p.path({ name: 'Hơi bánh', d: steam([[370, 300], [450, 280], [530, 300]], 150), stroke: '#fbf0da', strokeWidth: 11, round: true })
    p.path({ name: 'Bông lúa', d: 'M 130 1010 Q 150 860 100 730 M 800 1010 Q 780 870 830 745', stroke: '#e6b85c', strokeWidth: 9, round: true })
    p.path({ name: 'Hạt lúa', d: [[100, 730], [112, 775], [124, 822], [133, 872]].map(([x, y]) => `${leaf(x, y, -135, 62, 18)} ${leaf(x, y, -50, 62, 18)}`).join(' ') + ' ' + [[830, 745], [818, 790], [806, 836], [798, 884]].map(([x, y]) => `${leaf(x, y, -45, 62, 18)} ${leaf(x, y, -130, 62, 18)}`).join(' '), fill: '#e6b85c' })

    p.text({ name: 'Tên tiệm', x: 1010, y: 100, w: 800, text: 'TIỆM BÁNH HẠT LÚA', font: 'lora', weight: 700, size: 44, spacing: 120, color: crust, on: bg, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 1000, y: 220, w: 840, text: 'Bánh mới\nra lò', font: 'dancing', weight: 700, size: 190, color: brown, on: bg, lh: 1.1, lines: 2 })
    p.text({ name: 'Món', x: 1010, y: 690, w: 820, text: 'Croissant bơ giòn nhiều lớp', font: 'lora', weight: 700, size: 52, color: brown, on: bg, lines: 1 })
    p.line({ name: 'Đường kẻ', x1: 1014, y1: 790, x2: 1800, y2: 790, color: crust, width: 4, dash: [4, 18], round: true })
    p.text({ name: 'Giờ ra lò', x: 1010, y: 830, w: 820, text: 'Ra lò lúc 07:00 và 16:00', font: 'lora', italic: true, size: 48, color: brown, on: bg, lines: 1 })
    p.text({ name: 'Giá', x: 1010, y: 920, w: 820, text: '25.000đ / chiếc', font: 'lora', weight: 700, size: 60, color: '#9a4f0c', on: bg, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- ice cream */

const iceCream: TemplateDesign = {
  slug: 'featured-ice-cream-flavors-portrait',
  title: 'Kem ba vị mùa hè',
  category: 'featured',
  size: 'portrait',
  tags: ['kem', 'vị mới', 'mùa hè', 'tráng miệng', 'ice cream'],
  description: 'Cây kem ba tầng khổng lồ trên nền xanh bạc hà, ghi rõ từng vị.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const bg = '#b9ecdf'
    const ink = '#43204a'
    const pink = '#ff7fa8'
    const p = doc.page('Kem ba vị', { type: 'solid', color: bg })
    p.path({ name: 'Sóng kem đáy', d: 'M 0 1640 C 180 1560 340 1700 540 1640 C 740 1580 900 1690 1080 1610 V 1920 H 0 Z', fill: ink })
    p.path({ name: 'Cốm màu', d: [[90, 640, 20], [170, 900, -40], [110, 1200, 65], [940, 470, -30], [905, 1240, 50], [1000, 1320, -65], [190, 1440, 10], [880, 1390, 35]].map(([x, y, a]) => `M ${x} ${y} l ${r(40 * Math.cos(rad(a)))} ${r(40 * Math.sin(rad(a)))}`).join(' '), stroke: '#ffffff', strokeWidth: 18, round: true })
    p.polygon({ name: 'Ốc quế', points: [[300, 1150], [660, 1150], [480, 1590]], fill: '#e5a24f' })
    p.path({ name: 'Vân ốc quế', d: 'M 330 1224 L 450 1150 M 366 1312 L 560 1150 M 404 1405 L 610 1212 M 443 1500 L 560 1380 M 630 1224 L 510 1150 M 594 1312 L 400 1150 M 556 1405 L 350 1212 M 517 1500 L 400 1380', stroke: '#b8742c', strokeWidth: 8, round: true })
    const scoop = (name: string, cx: number, cy: number, rr: number, fill: string, shine: string): void => {
      const drips = [-0.8, -0.4, 0, 0.4, 0.8].map((k, i) => circlePath(r(cx + k * rr), r(cy + rr * (0.62 - Math.abs(k) * 0.12) + (i % 2) * 14), r(rr * 0.24))).join(' ')
      p.group(name, [
        p.circle({ name: `Viên ${name}`, cx, cy, r: rr, fill }),
        p.path({ name: `Mép ${name}`, d: drips, fill }),
        p.path({ name: `Ánh ${name}`, d: `M ${cx - rr * 0.62} ${cy - rr * 0.1} Q ${cx - rr * 0.55} ${cy - rr * 0.55} ${cx - rr * 0.1} ${cy - rr * 0.66}`, stroke: shine, strokeWidth: 20, round: true }),
      ])
    }
    scoop('Tầng dâu', 480, 1050, 195, pink, '#ffc0d3')
    scoop('Tầng xoài', 480, 840, 170, '#ffc53d', '#ffe39c')
    scoop('Tầng khoai môn', 480, 660, 142, '#a98bd6', '#d4c2ef')
    p.circle({ name: 'Quả cherry', cx: 490, cy: 512, r: 46, fill: '#d6213c' })
    p.path({ name: 'Cuống cherry', d: 'M 490 470 Q 505 415 560 405', stroke: '#2f6b3f', strokeWidth: 10, round: true })
    const label = (i: number, y: number, text: string): void => {
      p.line({ name: `Đường chỉ ${i}`, x1: 650, y1: y, x2: 725, y2: y, color: ink, width: 5, dash: [4, 12], round: true })
      p.rect({ name: `Nền vị ${i}`, x: 725, y: y - 46, w: 300, h: 92, radius: 46, fill: '#ffffff' })
      mid(p, y, { name: `Tên vị ${i}`, x: 735, w: 280, text, font: 'baloo', weight: 700, size: 42, color: ink, on: '#ffffff', align: 'center' })
    }
    label(1, 660, 'Khoai môn')
    label(2, 850, 'Xoài chín')
    label(3, 1055, 'Dâu tươi')

    mid(p, 130, { name: 'Tên tiệm', x: 60, w: 960, text: 'TIỆM KEM MÂY HỒNG', font: 'baloo', weight: 800, size: 48, spacing: 120, color: ink, on: bg, align: 'center' })
    p.text({ name: 'Tiêu đề', x: 40, y: 205, w: 1000, text: 'Kem ba vị', font: 'pacifico', size: 150, color: ink, on: bg, align: 'center', lines: 1 })
    mid(p, 1735, { name: 'Giá', x: 60, w: 960, text: '35.000đ / cây', font: 'baloo', weight: 800, size: 96, color: '#ffd66b', on: ink, align: 'center' })
    mid(p, 1835, { name: 'Ghi chú', x: 60, w: 960, text: 'Vị mới chỉ có trong mùa hè', font: 'baloo', weight: 500, size: 46, color: '#ffffff', on: ink, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- breakfast banner */

const breakfast: TemplateDesign = {
  slug: 'featured-breakfast-combo-banner',
  title: 'Combo bữa sáng',
  category: 'featured',
  size: 'banner',
  tags: ['combo', 'bữa sáng', 'cà phê', 'bánh mì', 'trứng', 'banner'],
  description: 'Dải ngang vàng nắng với trứng ốp la, bánh mì và ly cà phê.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 540, unit: 'px' })
    const bg = '#ffcb3d'
    const ink = '#2b1a12'
    const cream = '#fff7e4'
    const p = doc.page('Bữa sáng', { type: 'solid', color: bg })
    p.rect({ name: 'Mảng tối', x: 0, y: 0, w: 1010, h: 540, fill: ink })
    p.path({ name: 'Mép lượn', d: 'M 1000 0 C 1090 90 960 180 1040 270 C 1120 360 960 450 1010 540 L 990 540 L 990 0 Z', fill: ink })
    // plate with egg and bread
    p.circle({ name: 'Đĩa', cx: 1370, cy: 285, r: 232, fill: cream })
    p.path({ name: 'Viền đĩa', d: ringPath(1370, 285, 206, 198), fill: '#2f7a6d' })
    p.path({ name: 'Lòng trắng', d: 'M 1250 230 C 1255 150 1370 140 1395 195 C 1450 185 1480 260 1435 300 C 1440 370 1340 385 1310 345 C 1240 360 1200 285 1250 230 Z', fill: '#ffffff', stroke: '#eadfc4', strokeWidth: 6 })
    p.circle({ name: 'Lòng đỏ', cx: 1340, cy: 260, r: 56, fill: '#ff9d1c' })
    p.circle({ name: 'Ánh trứng', cx: 1322, cy: 242, r: 14, fill: '#ffd58a' })
    p.group('Bánh mì', [
      p.rect({ name: 'Ổ bánh', x: 1335, y: 335, w: 215, h: 86, radius: 43, fill: '#d98a2b' }),
      p.path({ name: 'Vết khứa', d: 'M 1385 352 L 1410 392 M 1435 352 L 1460 392 M 1485 352 L 1510 392', stroke: '#ffe0a0', strokeWidth: 12, round: true }),
    ]).set({ angle: -24 })
    p.path({ name: 'Rau mùi', d: [[1470, 200, -90], [1470, 200, -30], [1470, 200, 30]].map(([x, y, a]) => leaf(x, y, a, 70, 28)).join(' '), fill: '#4f9a3c' })
    // coffee cup
    p.group('Ly cà phê', [
      p.path({ name: 'Quai ly', d: 'M 1810 250 C 1880 245 1880 345 1800 345', stroke: cream, strokeWidth: 24, round: true }),
      p.path({ name: 'Thân ly', d: 'M 1655 215 H 1820 L 1805 395 Q 1800 420 1775 420 H 1700 Q 1675 420 1670 395 Z', fill: cream }),
      p.rect({ name: 'Băng ly', x: 1668, y: 290, w: 140, h: 56, fill: '#c4432b' }),
      p.ellipse({ name: 'Mặt cà phê', x: 1658, y: 198, w: 160, h: 38, fill: '#6b3a1e', stroke: cream, strokeWidth: 8 }),
      p.ellipse({ name: 'Đĩa lót', x: 1635, y: 410, w: 205, h: 36, fill: '#2f7a6d' }),
    ])
    p.path({ name: 'Khói cà phê', d: steam([[1705, 180], [1750, 165], [1795, 180]], 95), stroke: ink, strokeWidth: 8, round: true })

    p.text({ name: 'Tên quán', x: 90, y: 48, w: 860, text: 'QUÁN SỚM MAI', font: 'dancing', weight: 700, size: 54, color: bg, on: ink, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 90, y: 135, w: 900, text: 'COMBO BỮA SÁNG', font: 'anton', size: 112, color: '#ffffff', on: ink, lines: 1 })
    mid(p, 325, { name: 'Gồm có', x: 90, w: 860, text: 'Bánh mì trứng ốp la + cà phê sữa', font: 'dancing', weight: 700, size: 54, color: cream, on: ink })
    p.rect({ name: 'Nền giá', x: 90, y: 395, w: 250, h: 108, radius: 18, fill: bg })
    mid(p, 449, { name: 'Giá', x: 100, w: 230, text: '35K', font: 'anton', size: 74, color: ink, on: bg, align: 'center' })
    mid(p, 449, { name: 'Giờ áp dụng', x: 375, w: 580, text: 'Phục vụ 06:00 – 10:00', font: 'dancing', weight: 700, size: 50, color: bg, on: ink })
    return doc
  },
}

/* ---------------------------------------------------------------- flower bouquet */

const bouquet: TemplateDesign = {
  slug: 'featured-weekly-bouquet-square',
  title: 'Bó hoa của tuần',
  category: 'featured',
  size: 'square',
  tags: ['hoa tươi', 'bó hoa', 'tiệm hoa', 'quà tặng', 'sản phẩm của tuần'],
  description: 'Bó hoa vẽ tay trong giấy gói, khung kép thanh lịch trên nền xanh lá đậm.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const bg = '#243d34'
    const blush = '#f6c9c2'
    const cream = '#fbf3e6'
    const p = doc.page('Bó hoa', { type: 'solid', color: bg })
    p.rect({ name: 'Khung ngoài', x: 40, y: 40, w: 1000, h: 1000, fill: 'rgba(0,0,0,0)', stroke: '#d8b273', strokeWidth: 3 })
    p.rect({ name: 'Khung trong', x: 58, y: 58, w: 964, h: 964, fill: 'rgba(0,0,0,0)', stroke: '#d8b273', strokeWidth: 1.5 })
    p.path({ name: 'Cành lá', d: [[455, 590, -165], [455, 560, -128], [500, 510, -105], [585, 510, -72], [630, 560, -50], [630, 600, -12], [440, 640, 178], [640, 640, 4]].map(([x, y, a]) => leaf(x, y, a, 170, 48)).join(' '), fill: '#7ea36f' })
    const bloom = (name: string, cx: number, cy: number, s: number, petal: string, inner: string, heart: string): void => {
      const ring = (k: number, turn: number): string => Array.from({ length: 7 }, (_, i) => circlePath(r(cx + s * k * Math.cos(rad(turn + (i * 360) / 7))), r(cy + s * k * Math.sin(rad(turn + (i * 360) / 7))), r(s * k * 0.62))).join(' ')
      p.group(name, [
        p.path({ name: `Cánh ngoài ${name}`, d: ring(0.64, 0), fill: petal }),
        p.circle({ name: `Lớp giữa ${name}`, cx, cy, r: s * 0.62, fill: inner }),
        p.path({ name: `Cuộn ${name}`, d: `M ${cx - s * 0.34} ${cy} C ${cx - s * 0.3} ${cy - s * 0.42} ${cx + s * 0.36} ${cy - s * 0.4} ${cx + s * 0.32} ${cy + s * 0.04} C ${cx + s * 0.26} ${cy + s * 0.36} ${cx - s * 0.14} ${cy + s * 0.28} ${cx - s * 0.1} ${cy}`, stroke: heart, strokeWidth: s * 0.1, round: true }),
      ])
    }
    bloom('Hồng trái', 420, 520, 88, '#e98f8a', '#f2aba3', '#b4524f')
    bloom('Hồng phải', 665, 525, 84, '#f3d3a1', '#f9e3bd', '#bd8a42')
    bloom('Hồng trên', 548, 448, 94, blush, '#fbdcd6', '#c9706a')
    bloom('Hồng giữa', 545, 590, 80, '#d9646b', '#e8848a', '#8f2f38')
    p.polygon({ name: 'Giấy gói', points: [[335, 575], [540, 670], [745, 575], [590, 860], [490, 860]], fill: '#e8d5b5' })
    p.polygon({ name: 'Nếp giấy trái', points: [[335, 575], [575, 715], [490, 860]], fill: '#d9c096' })
    p.path({ name: 'Cuống hoa', d: 'M 515 862 L 490 915 M 540 862 V 920 M 565 862 L 592 915', stroke: '#7ea36f', strokeWidth: 12, round: true })
    p.path({ name: 'Nơ', d: 'M 540 840 C 480 790 440 850 470 870 C 495 885 525 860 540 840 C 555 860 585 885 610 870 C 640 850 600 790 540 840 Z M 540 842 L 495 920 M 540 842 L 590 922', stroke: '#c9505a', strokeWidth: 13, round: true })

    mid(p, 118, { name: 'Tên tiệm', x: 80, w: 920, text: 'TIỆM HOA NẮNG SỚM', font: 'lora', weight: 700, size: 34, spacing: 260, color: '#d8b273', on: bg, align: 'center' })
    p.text({ name: 'Tiêu đề', x: 80, y: 155, w: 920, text: 'Bó hoa của tuần', font: 'greatvibes', size: 120, color: cream, on: bg, align: 'center', lines: 1 })
    mid(p, 960, { name: 'Tên bó hoa và giá', x: 80, w: 920, text: 'Hồng Phấn Dịu Dàng  •  290.000đ', font: 'lora', size: 42, color: blush, on: bg, align: 'center' })
    return doc
  },
}

const designs: TemplateDesign[] = [bunCha, peachTea, burger, happyHour, serum, sneaker, croissant, iceCream, breakfast, bouquet]
export default designs
