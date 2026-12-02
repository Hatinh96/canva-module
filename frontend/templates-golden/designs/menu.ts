import { Point, type Group } from 'fabric'
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

/** Groups whatever `draw` adds, so a drawing is one layer for the shop. */
function art(p: PageBuilder, name: string, draw: () => void): Group {
  const from = p.objects.length
  draw()
  return p.group(name, p.objects.slice(from))
}

/** Resizes a drawing and puts its centre at (cx, cy). */
function fit(group: Group, scale: number, cx: number, cy: number): void {
  group.scale(scale)
  group.setPositionByOrigin(new Point(cx, cy), 'center', 'center')
  group.setCoords()
}

/** The shop's own spot: a round logo mark (to replace) and the editable shop name beside it. */
function brand(
  p: PageBuilder,
  o: { x: number; y: number; d: number; size: number; mark: string; ink: string; color: string; on: string; align?: 'left' | 'center' | 'right' },
): void {
  const text: TextOptions = { name: 'Tên quán', x: 0, y: 0, w: 900, text: 'TÊN QUÁN', font: 'jakarta', weight: 800, size: o.size, color: o.color, on: o.on, spacing: 60, lh: 1, lines: 1 }
  const width = p.measure(text).widest
  const gap = o.d * 0.28
  const total = o.d + gap + width
  const x = o.align === 'center' ? o.x - total / 2 : o.align === 'right' ? o.x - total : o.x
  const cx = x + o.d / 2
  const cy = o.y + o.d / 2
  const k = o.d / 100
  art(p, 'Logo quán', () => {
    p.circle({ name: 'Nền logo', cx, cy, r: o.d / 2, fill: o.mark })
    p.circle({ name: 'Viền logo', cx, cy, r: o.d * 0.39, fill: o.mark, stroke: o.ink, strokeWidth: 3 * k })
    p.path({ name: 'Biểu tượng', d: `M ${cx - 22 * k} ${cy - 4 * k} H ${cx + 22 * k} C ${cx + 20 * k} ${cy + 30 * k} ${cx - 20 * k} ${cy + 30 * k} ${cx - 22 * k} ${cy - 4 * k} Z`, fill: o.ink })
    for (const dx of [-9, 9]) p.path({ name: 'Hơi', d: `M ${cx + dx * k} ${cy - 11 * k} q ${-7 * k} ${-7 * k} 0 ${-13 * k} q ${6 * k} ${-6 * k} 0 ${-11 * k}`, stroke: o.ink, strokeWidth: 5 * k, round: true })
  })
  p.text({ ...text, x: x + o.d + gap, y: cy - o.size * 0.6, w: width + 8 })
}

type Style = Pick<TextOptions, 'font' | 'size' | 'weight' | 'color' | 'on' | 'italic' | 'spacing' | 'upper'>

/** One price line: name, dotted leader and price, each editable on its own. */
function priceRow(
  p: PageBuilder,
  o: { x: number; y: number; w: number; item: string; price: string; priceW: number; name: Style; cost: Style; dot: string },
): void {
  const nameOptions: TextOptions = { ...o.name, name: `Món ${o.item}`, x: o.x, y: o.y, w: o.w - o.priceW - 20, text: o.item, lh: 1, lines: 1 }
  const placed = p.text(nameOptions)
  const cost = p.text({ ...o.cost, name: `Giá ${o.item}`, x: o.x + o.w - o.priceW, y: o.y, w: o.priceW, text: o.price, align: 'right', lh: 1, lines: 1 })
  const from = o.x + placed.widest + 22
  const to = o.x + o.w - cost.widest - 22
  const ly = o.y + o.name.size * 0.86
  if (to - from > 40) p.line({ name: 'Đường chấm', x1: from, y1: ly, x2: to, y2: ly, color: o.dot, width: 4, dash: [2, 12], round: true })
}

/** A coffee bean: oval with a curved groove. */
function bean(p: PageBuilder, cx: number, cy: number, r: number, angle: number, fill: string, groove: string): void {
  art(p, 'Hạt cà phê', () => {
    p.ellipse({ name: 'Hạt', x: cx - r * 0.68, y: cy - r, w: r * 1.36, h: r * 2, fill, angle })
    p.path({ name: 'Rãnh', d: `M ${cx} ${cy - r * 0.82} C ${cx - r * 0.42} ${cy - r * 0.3} ${cx + r * 0.42} ${cy + r * 0.3} ${cx} ${cy + r * 0.82}`, stroke: groove, strokeWidth: r * 0.14, round: true, angle })
  })
}

/* ---------------------------------------------------------------- 1. Cà phê phin */

const coffee: TemplateDesign = {
  slug: 'menu-ca-phe-phin-landscape',
  title: 'Thực đơn cà phê phin',
  category: 'menu',
  size: 'landscape',
  tags: ['thực đơn', 'cà phê', 'phin', 'quán nước', 'menu', 'coffee'],
  description: 'Ly cà phê phin vẽ lớn bên trái, bảng giá sáu món bên phải trên nền kem.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const cream = '#f6ead6'
    const brown = '#3a2116'
    const p = doc.page('Thực đơn', { type: 'solid', color: cream })
    p.rect({ name: 'Mảng nâu', x: 0, y: 0, w: 760, h: 1080, fill: brown })
    p.circle({ name: 'Vầng tròn', cx: 380, cy: 560, r: 320, fill: '#c9772e' })
    bean(p, 112, 130, 40, 35, '#7a4526', brown)
    bean(p, 196, 196, 27, -30, '#7a4526', brown)
    bean(p, 655, 950, 44, -40, '#7a4526', brown)
    bean(p, 568, 1006, 28, 25, '#7a4526', brown)
    bean(p, 652, 142, 30, 60, '#7a4526', brown)
    art(p, 'Hơi nóng', () => {
      for (const [x, h] of [[300, 90], [380, 130], [460, 90]]) {
        p.path({ name: 'Làn khói', d: `M ${x} 214 C ${x - 38} ${214 - h * 0.35} ${x + 38} ${214 - h * 0.65} ${x} ${214 - h}`, stroke: '#f6ead6', strokeWidth: 12, round: true, opacity: 0.75 })
      }
    })
    art(p, 'Phin cà phê', () => {
      p.rect({ name: 'Núm nắp', x: 350, y: 232, w: 60, h: 34, radius: 12, fill: '#9aa4ab' })
      p.path({ name: 'Nắp phin', d: 'M 262 300 C 262 252 498 252 498 300 Z', fill: '#d9dfe3' })
      p.rect({ name: 'Viền nắp', x: 248, y: 296, w: 264, h: 22, radius: 11, fill: '#b9c1c7' })
      p.path({ name: 'Thân phin', d: 'M 276 318 H 484 L 470 440 H 290 Z', fill: { angle: 0, stops: [[0, '#8e999f'], [0.35, '#eef1f3'], [1, '#8e999f']] } })
      p.rect({ name: 'Đĩa phin', x: 220, y: 440, w: 320, h: 28, radius: 14, fill: '#cfd5da' })
    })
    art(p, 'Ly cà phê sữa', () => {
      p.path({ name: 'Thủy tinh', d: 'M 244 470 H 516 L 480 864 Q 476 892 446 892 H 314 Q 284 892 280 864 Z', fill: '#fff6e8', opacity: 0.35 })
      p.path({ name: 'Cà phê', d: 'M 259 620 C 320 600 440 640 501 618 L 484 800 H 276 Z', fill: '#4a2410' })
      p.path({ name: 'Sữa đặc', d: 'M 276 800 H 484 L 478 862 Q 475 884 448 884 H 312 Q 285 884 282 862 Z', fill: '#fbe6bd' })
      p.path({ name: 'Viền ly', d: 'M 244 470 L 280 864 Q 284 892 314 892 H 446 Q 476 892 480 864 L 516 470', stroke: '#fff6e8', strokeWidth: 10, round: true })
      p.path({ name: 'Ánh kính', d: 'M 290 520 L 316 820', stroke: '#ffffff', strokeWidth: 14, round: true, opacity: 0.55 })
      p.path({ name: 'Giọt cà phê', d: 'M 380 482 C 394 506 396 520 380 524 C 364 520 366 506 380 482 Z', fill: '#4a2410' })
    })
    p.ellipse({ name: 'Đĩa lót', x: 200, y: 888, w: 360, h: 46, fill: '#f6ead6' })

    brand(p, { x: 880, y: 60, d: 84, size: 44, mark: '#9a4f14', ink: cream, color: '#9a4f14', on: cream })
    p.text({ name: 'Tiêu đề', x: 874, y: 174, w: 960, text: 'CÀ PHÊ PHIN', font: 'jakarta', weight: 800, size: 118, color: brown, on: cream, lh: 1, lines: 1 })
    p.rect({ name: 'Gạch ngang', x: 880, y: 320, w: 130, h: 12, radius: 6, fill: '#c9772e' })
    const items: [string, string][] = [
      ['Cà phê đen đá', '20.000'],
      ['Cà phê sữa đá', '25.000'],
      ['Bạc xỉu', '29.000'],
      ['Cà phê muối', '32.000'],
      ['Cà phê trứng', '35.000'],
      ['Sữa tươi cà phê', '32.000'],
    ]
    items.forEach(([item, price], i) => {
      priceRow(p, {
        x: 880,
        y: 378 + i * 92,
        w: 920,
        item,
        price,
        priceW: 230,
        name: { font: 'nunito', weight: 700, size: 48, color: brown, on: cream },
        cost: { font: 'jakarta', weight: 800, size: 48, color: '#9a4f14', on: cream },
        dot: '#b99a7c',
      })
    })
    p.rect({ name: 'Khung giờ vàng', x: 880, y: 940, w: 920, h: 76, radius: 38, fill: brown })
    p.text({ name: 'Giờ vàng', x: 880, y: 959, w: 920, text: 'Mở cửa 6:00 – 22:00 mỗi ngày', font: 'inter', weight: 600, size: 34, color: cream, on: brown, align: 'center', lh: 1, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Trà sữa */

type Fruit = { skin: string; flesh: string }

/** A take-away cup: pearls for milk tea, or ice and fruit slices for fruit tea. */
function bubbleCup(p: PageBuilder, name: string, cx: number, top: number, tea: string, foam: string, straw: string, ink: string, fruit?: Fruit): Group {
  return art(p, name, () => {
    p.rect({ name: 'Ống hút', x: cx + 29, y: top - 85, w: 26, h: 136, radius: 13, fill: straw, angle: 22.8 })
    p.path({ name: 'Thân ly', d: `M ${cx - 122} ${top + 52} H ${cx + 122} L ${cx + 94} ${top + 380} Q ${cx + 91} ${top + 402} ${cx + 66} ${top + 402} H ${cx - 66} Q ${cx - 91} ${top + 402} ${cx - 94} ${top + 380} Z`, fill: tea })
    if (!fruit) p.path({ name: 'Lớp kem', d: `M ${cx - 122} ${top + 52} H ${cx + 122} L ${cx + 113} ${top + 150} C ${cx + 70} ${top + 190} ${cx + 40} ${top + 110} ${cx} ${top + 148} C ${cx - 40} ${top + 188} ${cx - 70} ${top + 116} ${cx - 113} ${top + 150} Z`, fill: foam })
    p.path({ name: 'Nắp', d: `M ${cx - 124} ${top + 40} C ${cx - 110} ${top - 22} ${cx + 110} ${top - 22} ${cx + 124} ${top + 40} Z`, fill: '#ffffff', opacity: 0.7 })
    p.rect({ name: 'Viền nắp', x: cx - 138, y: top + 34, w: 276, h: 26, radius: 13, fill: ink })
    const pearls: [number, number][] = [[-62, 368], [-22, 374], [20, 366], [62, 372], [-44, 334], [-2, 338], [42, 332], [-70, 300], [70, 304], [14, 300]]
    if (fruit) {
      for (const [dx, dy, a] of [[-60, 118, -18], [34, 150, 24], [-14, 236, 40]]) p.rect({ name: 'Đá viên', x: cx + dx - 32, y: top + dy - 32, w: 64, h: 64, radius: 14, fill: '#ffffff', opacity: 0.55, angle: a })
      for (const [dx, dy, r] of [[44, 244, 52], [-46, 318, 46], [42, 344, 38]]) {
        p.circle({ name: 'Lát trái cây', cx: cx + dx, cy: top + dy, r, fill: fruit.skin })
        p.circle({ name: 'Ruột trái cây', cx: cx + dx, cy: top + dy, r: r * 0.72, fill: fruit.flesh })
        p.circle({ name: 'Tâm lát', cx: cx + dx, cy: top + dy, r: r * 0.16, fill: fruit.skin })
      }
    } else {
      for (const [dx, dy] of pearls) p.circle({ name: 'Trân châu', cx: cx + dx, cy: top + dy, r: 19, fill: '#2b1710' })
      p.circle({ name: 'Mặt', cx, cy: top + 232, r: 52, fill: '#ffffff' })
      for (const dx of [-18, 18]) p.circle({ name: 'Mắt', cx: cx + dx, cy: top + 222, r: 7, fill: ink })
      p.path({ name: 'Miệng cười', d: `M ${cx - 20} ${top + 242} Q ${cx} ${top + 266} ${cx + 20} ${top + 242}`, stroke: ink, strokeWidth: 8, round: true })
    }
    p.path({ name: 'Ánh ly', d: `M ${cx - 92} ${top + 196} L ${cx - 78} ${top + 340}`, stroke: '#ffffff', strokeWidth: 12, round: true, opacity: 0.5 })
  })
}

const milkTea: TemplateDesign = {
  slug: 'menu-tra-sua-portrait',
  title: 'Thực đơn trà sữa',
  category: 'menu',
  size: 'portrait',
  tags: ['thực đơn', 'trà sữa', 'trân châu', 'đồ uống', 'menu'],
  description: 'Sáu món chia hai nhóm trà sữa và trà trái cây, mỗi món có hình ly, kèm bảng topping.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const pink = '#ffd9e1'
    const plum = '#5b1f45'
    const p = doc.page('Thực đơn', { type: 'solid', color: pink })
    p.path({ name: 'Sóng đầu trang', d: 'M 0 0 H 1080 V 330 C 900 420 720 270 540 340 C 360 410 180 280 0 350 Z', fill: plum })
    for (const [x, y, r, c] of [[86, 90, 22, '#ff8fab'], [1000, 140, 30, '#ffc857'], [948, 268, 14, '#ff8fab'], [138, 258, 12, '#ffc857']] as const) {
      p.circle({ name: 'Chấm trang trí', cx: x, cy: y, r, fill: c })
    }
    brand(p, { x: 540, y: 56, d: 80, size: 42, mark: '#ffc857', ink: plum, color: '#ffc9d6', on: plum, align: 'center' })
    p.text({ name: 'Tiêu đề', x: 60, y: 164, w: 960, text: 'THỰC ĐƠN', font: 'nunito', weight: 900, size: 132, color: '#ffffff', on: plum, align: 'center', lh: 1, lines: 1 })

    type Drink = [string, string, string, string, string]
    const sections: { title: string; drinks: Drink[]; fruit?: Fruit[] }[] = [
      {
        title: 'TRÀ SỮA',
        drinks: [
          ['Truyền thống', '35.000', '#d7a06b', '#f8ead3', '#ff5c8a'],
          ['Matcha', '42.000', '#9cbf6a', '#f4f6df', '#e8890c'],
          ['Khoai môn', '39.000', '#b49ad8', '#f3ecfb', '#3f9d8a'],
        ],
      },
      {
        title: 'TRÀ TRÁI CÂY',
        drinks: [
          ['Trà đào', '35.000', '#f7ac4a', '#f7ac4a', '#d72f64'],
          ['Trà vải', '38.000', '#f48aa0', '#f48aa0', '#3f8f3a'],
          ['Trà chanh', '30.000', '#cfd85a', '#cfd85a', '#e8890c'],
        ],
        fruit: [
          { skin: '#e06a1b', flesh: '#ffd27a' },
          { skin: '#b81f45', flesh: '#fff0ea' },
          { skin: '#4f8f2a', flesh: '#f2f8c4' },
        ],
      },
    ]
    sections.forEach((section, s) => {
      const y = 372 + s * 626
      p.rect({ name: `Nền nhóm ${section.title}`, x: 60, y, w: 960, h: 602, radius: 48, fill: '#ffffff' })
      p.text({ name: `Nhóm ${section.title}`, x: 90, y: y + 30, w: 900, text: section.title, font: 'nunito', weight: 900, size: 48, color: '#d72f64', on: '#ffffff', align: 'center', spacing: 60, lh: 1, lines: 1 })
      section.drinks.forEach(([item, price, tea, foam, straw], i) => {
        const cx = 232 + i * 308
        p.circle({ name: `Nền ly ${item}`, cx, cy: y + 292, r: 134, fill: '#ffeef2' })
        fit(bubbleCup(p, `Ly ${item}`, cx, 0, tea, foam, straw, plum, section.fruit?.[i]), 0.72, cx, y + 266)
        p.text({ name: `Món ${item}`, x: cx - 150, y: y + 456, w: 300, text: item, font: 'nunito', weight: 800, size: 40, color: plum, on: '#ffffff', align: 'center', lh: 1, lines: 1 })
        p.rect({ name: `Nền giá ${item}`, x: cx - 105, y: y + 508, w: 210, h: 68, radius: 34, fill: '#d72f64' })
        p.text({ name: `Giá ${item}`, x: cx - 105, y: y + 522, w: 210, text: price, font: 'nunito', weight: 900, size: 38, color: '#ffffff', on: '#d72f64', align: 'center', lh: 1, lines: 1 })
      })
    })

    p.rect({ name: 'Khung topping', x: 60, y: 1630, w: 960, h: 232, radius: 44, fill: plum })
    p.text({ name: 'Tiêu đề topping', x: 100, y: 1664, w: 880, text: 'TOPPING THÊM', font: 'nunito', weight: 800, size: 34, color: '#ffc857', on: plum, align: 'center', spacing: 80, lh: 1, lines: 1 })
    const toppings: [string, string][] = [['Trân châu', '7.000'], ['Thạch dừa', '8.000'], ['Kem phô mai', '10.000']]
    toppings.forEach(([item, price], i) => {
      const x = 80 + i * 307
      p.text({ name: `Topping ${item}`, x, y: 1736, w: 306, text: item, font: 'nunito', weight: 700, size: 38, color: '#ffffff', on: plum, align: 'center', lh: 1, lines: 1 })
      p.text({ name: `Giá ${item}`, x, y: 1790, w: 306, text: price, font: 'nunito', weight: 800, size: 38, color: '#ffc9d6', on: plum, align: 'center', lh: 1, lines: 1 })
      if (i > 0) p.line({ name: 'Vạch chia', x1: x - 1, y1: 1738, x2: x - 1, y2: 1832, color: '#8d5578', width: 3 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Phở */

function leaf(p: PageBuilder, x: number, y: number, len: number, angle: number, fill: string): void {
  art(p, 'Lá rau thơm', () => {
    p.path({ name: 'Phiến lá', d: `M ${x - len / 2} ${y} C ${x - len / 6} ${y - len * 0.42} ${x + len / 4} ${y - len * 0.34} ${x + len / 2} ${y} C ${x + len / 4} ${y + len * 0.34} ${x - len / 6} ${y + len * 0.42} ${x - len / 2} ${y} Z`, fill, angle })
    p.path({ name: 'Gân lá', d: `M ${x - len / 2} ${y} Q ${x} ${y - len * 0.04} ${x + len * 0.32} ${y}`, stroke: '#cfe8a0', strokeWidth: len * 0.03, round: true, angle })
  })
}

const pho: TemplateDesign = {
  slug: 'menu-pho-bo-2k',
  title: 'Thực đơn phở bò',
  category: 'menu',
  size: '2k',
  tags: ['thực đơn', 'phở', 'phở bò', 'quán ăn', 'menu'],
  description: 'Tô phở nhìn từ trên xuống bên trái, năm món và giá cỡ lớn trên nền xanh đậm.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const green = '#10322a'
    const gold = '#f2b84b'
    const white = '#fbf5e6'
    const p = doc.page('Thực đơn', { type: 'solid', color: green })
    p.circle({ name: 'Vòng nền', cx: 600, cy: 730, r: 660, fill: '#17443a' })
    art(p, 'Đôi đũa', () => {
      p.path({ name: 'Đũa trên', d: 'M 60 1330 L 1110 1180', stroke: '#c9874a', strokeWidth: 30, round: true })
      p.path({ name: 'Đũa dưới', d: 'M 90 1390 L 1130 1228', stroke: '#a96a35', strokeWidth: 30, round: true })
    })
    const bowl = art(p, 'Tô phở', () => {
      p.circle({ name: 'Miệng tô', cx: 600, cy: 700, r: 520, fill: white, shadow: { color: '#00000066', blur: 60, offsetX: 0, offsetY: 28 } })
      p.circle({ name: 'Viền xanh', cx: 600, cy: 700, r: 486, fill: '#2d6f8f' })
      p.circle({ name: 'Lòng tô', cx: 600, cy: 700, r: 462, fill: white })
      p.circle({ name: 'Nước dùng', cx: 600, cy: 700, r: 430, fill: { radial: true, stops: [[0, '#eab04a'], [1, '#b9741f']] } })
      for (let i = 0; i < 9; i++) {
        const y = 640 + i * 40
        const inset = Math.abs(i - 4) * 16
        p.path({ name: 'Bánh phở', d: `M ${262 + inset} ${y} C ${390} ${y - 90} ${500} ${y + 80} ${620} ${y} S ${850} ${y - 70} ${938 - inset} ${y + 6}`, stroke: i % 2 ? '#fff4d6' : '#f6e3b4', strokeWidth: 22, round: true })
      }
      const slice = (cx: number, cy: number, angle: number): void => {
        p.path({ name: 'Thịt bò', d: `M ${cx - 130} ${cy - 20} C ${cx - 100} ${cy - 92} ${cx + 80} ${cy - 86} ${cx + 128} ${cy - 24} C ${cx + 150} ${cy + 48} ${cx + 40} ${cy + 88} ${cx - 50} ${cy + 70} C ${cx - 132} ${cy + 58} ${cx - 146} ${cy + 20} ${cx - 130} ${cy - 20} Z`, fill: '#a3473b', angle })
        p.path({ name: 'Vân mỡ', d: `M ${cx - 84} ${cy - 8} C ${cx - 30} ${cy - 46} ${cx + 20} ${cy + 20} ${cx + 84} ${cy - 16} M ${cx - 60} ${cy + 36} Q ${cx} ${cy + 10} ${cx + 54} ${cy + 34}`, stroke: '#e9b8a6', strokeWidth: 10, round: true, angle })
      }
      slice(430, 500, -24)
      slice(640, 440, 8)
      slice(792, 560, 42)
      for (const [x, y, r] of [[360, 690, 40], [452, 760, 30], [770, 760, 36], [622, 960, 32], [700, 1010, 24], [470, 976, 28]]) {
        p.circle({ name: 'Hành lá', cx: x, cy: y, r: r * 0.8, fill: '#e7efc2', stroke: '#4f8f2f', strokeWidth: r * 0.4 })
      }
      for (const [x, y] of [[566, 690], [862, 700], [380, 880]]) {
        p.circle({ name: 'Ớt lát', cx: x, cy: y, r: 40, fill: '#d8361f' })
        p.circle({ name: 'Ruột ớt', cx: x, cy: y, r: 19, fill: '#f6c66a' })
      }
      leaf(p, 760, 900, 220, -38, '#3d8b37')
      leaf(p, 852, 836, 170, 24, '#57a540')
      leaf(p, 690, 862, 150, 70, '#2f7a31')
      art(p, 'Lát chanh', () => {
        p.circle({ name: 'Vỏ chanh', cx: 540, cy: 850, r: 100, fill: '#5e9e2c' })
        p.circle({ name: 'Cùi chanh', cx: 540, cy: 850, r: 84, fill: '#eef4c4' })
        for (let i = 0; i < 6; i++) {
          const a = (i * 60 * Math.PI) / 180
          const b = ((i * 60 + 46) * Math.PI) / 180
          p.path({ name: 'Múi chanh', d: `M ${540 + 12 * Math.cos((a + b) / 2)} ${850 + 12 * Math.sin((a + b) / 2)} L ${540 + 72 * Math.cos(a)} ${850 + 72 * Math.sin(a)} A 72 72 0 0 1 ${540 + 72 * Math.cos(b)} ${850 + 72 * Math.sin(b)} Z`, fill: '#bcd85a' })
        }
      })
    })
    fit(bowl, 0.9, 600, 774)
    art(p, 'Hơi nóng', () => {
      for (const [x, h] of [[470, 130], [600, 170], [730, 130]]) {
        p.path({ name: 'Làn khói', d: `M ${x} 270 C ${x - 52} ${270 - h * 0.35} ${x + 52} ${270 - h * 0.65} ${x} ${270 - h}`, stroke: white, strokeWidth: 18, round: true, opacity: 0.6 })
      }
    })

    brand(p, { x: 1300, y: 80, d: 112, size: 60, mark: gold, ink: green, color: gold, on: green })
    p.text({ name: 'Tiêu đề', x: 1294, y: 208, w: 1150, text: 'PHỞ BÒ', font: 'fraunces', weight: 900, size: 220, color: white, on: green, lh: 1, lines: 1 })
    p.rect({ name: 'Gạch vàng', x: 1300, y: 486, w: 1140, h: 8, radius: 4, fill: gold })
    const items: [string, string][] = [
      ['Phở tái', '50.000'],
      ['Phở chín nạm', '55.000'],
      ['Phở gầu', '60.000'],
      ['Phở bò viên', '55.000'],
      ['Phở đặc biệt', '75.000'],
    ]
    items.forEach(([item, price], i) => {
      priceRow(p, {
        x: 1300,
        y: 560 + i * 132,
        w: 1140,
        item,
        price,
        priceW: 330,
        name: { font: 'nunito', weight: 700, size: 72, color: white, on: green },
        cost: { font: 'jakarta', weight: 800, size: 72, color: gold, on: green },
        dot: '#6f958a',
      })
    })
    p.rect({ name: 'Khung ghi chú', x: 1300, y: 1236, w: 1140, h: 116, radius: 24, fill: gold })
    p.text({ name: 'Ghi chú', x: 1300, y: 1270, w: 1140, text: 'Quẩy giòn 10.000  |  Trứng chần 8.000', font: 'inter', weight: 700, size: 46, color: green, on: gold, align: 'center', lh: 1, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Bánh mì */

const banhMi: TemplateDesign = {
  slug: 'menu-banh-mi-square',
  title: 'Thực đơn bánh mì',
  category: 'menu',
  size: 'square',
  tags: ['thực đơn', 'bánh mì', 'ăn sáng', 'xe bánh mì', 'menu'],
  description: 'Ổ bánh mì đầy nhân nằm giữa trang, bốn loại bánh và giá trong bốn ô màu.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const yellow = '#ffc531'
    const dark = '#3b1d0c'
    const red = '#b8260f'
    const p = doc.page('Thực đơn', { type: 'solid', color: yellow })
    art(p, 'Tia nắng', () => {
      for (let i = 0; i < 18; i++) {
        const a = ((i * 20 - 4) * Math.PI) / 180
        const b = ((i * 20 + 5) * Math.PI) / 180
        p.polygon({ name: 'Tia', points: [[540, 440], [540 + 370 * Math.cos(a), 440 + 370 * Math.sin(a)], [540 + 370 * Math.cos(b), 440 + 370 * Math.sin(b)]], fill: '#ffd15c' })
      }
    })
    brand(p, { x: 540, y: 55, d: 62, size: 34, mark: red, ink: yellow, color: red, on: yellow, align: 'center' })
    p.text({ name: 'Tiêu đề', x: 60, y: 140, w: 960, text: 'BÁNH MÌ NÓNG', font: 'jakarta', weight: 800, size: 100, color: dark, on: [yellow, '#ffd15c'], align: 'center', lh: 1, lines: 1 })
    art(p, 'Ổ bánh mì', () => {
      p.path({ name: 'Vỏ dưới', d: 'M 112 460 C 220 500 860 500 968 460 C 990 520 910 608 760 620 C 600 632 480 632 320 620 C 170 608 90 520 112 460 Z', fill: '#d9862b' })
      p.path({ name: 'Ruột bánh', d: 'M 132 462 C 250 430 830 430 948 462 C 860 524 220 524 132 462 Z', fill: '#fbe3ac' })
      for (let i = 0; i < 6; i++) {
        const x = 210 + i * 128
        p.path({ name: 'Rau xà lách', d: `M ${x - 74} 470 C ${x - 84} 420 ${x - 40} 396 ${x - 14} 420 C ${x} 380 ${x + 58} 384 ${x + 62} 424 C ${x + 100} 420 ${x + 104} 464 ${x + 70} 484 Z`, fill: i % 2 ? '#58a232' : '#6fbb3a' })
      }
      for (const [x, y] of [[262, 438], [520, 428], [778, 438]]) {
        p.ellipse({ name: 'Thịt nguội', x: x - 90, y: y - 30, w: 180, h: 76, fill: '#e8857a', stroke: '#a8402f', strokeWidth: 8 })
      }
      for (const x of [392, 652]) {
        p.circle({ name: 'Dưa leo', cx: x, cy: 436, r: 42, fill: '#d9eeb0', stroke: '#3f7d2a', strokeWidth: 12 })
        p.circle({ name: 'Hạt dưa', cx: x, cy: 436, r: 10, fill: '#a9cf73' })
      }
      for (const [x, a] of [[230, -20], [330, 16], [472, -12], [586, 22], [716, -18], [850, 14]]) {
        p.rect({ name: 'Đồ chua cà rốt', x: x - 44, y: 464, w: 88, h: 14, radius: 7, fill: '#f46a1f', angle: a })
        p.rect({ name: 'Đồ chua củ cải', x: x - 20, y: 482, w: 80, h: 13, radius: 6, fill: '#fff8e6', angle: -a })
      }
      p.path({ name: 'Mép bánh trước', d: 'M 112 466 C 230 522 850 522 968 466 C 990 530 910 608 760 620 C 600 632 480 632 320 620 C 170 608 90 530 112 466 Z', fill: { angle: 90, stops: [[0, '#f4ad45'], [1, '#c96f1f']] } })
      p.path({ name: 'Vỏ trên', d: 'M 120 408 C 130 290 300 238 540 238 C 780 238 950 290 960 408 C 840 372 700 358 540 358 C 380 358 240 372 120 408 Z', fill: { angle: 90, stops: [[0, '#f8bd58'], [1, '#d27a22']] } })
      for (const x of [330, 470, 610, 750]) {
        p.path({ name: 'Đường rạch', d: `M ${x - 44} 328 Q ${x} 286 ${x + 48} 264`, stroke: '#ffe0a0', strokeWidth: 20, round: true })
      }
    })

    const cells: [string, string, number, number][] = [
      ['Thịt nguội', '25.000', 60, 664],
      ['Heo quay', '30.000', 552, 664],
      ['Xíu mại', '22.000', 60, 848],
      ['Trứng ốp la', '20.000', 552, 848],
    ]
    cells.forEach(([item, price, x, y], i) => {
      const fill = i === 0 || i === 3 ? red : dark
      p.rect({ name: `Ô ${item}`, x, y, w: 468, h: 168, radius: 28, fill })
      p.text({ name: `Món ${item}`, x: x + 20, y: y + 28, w: 428, text: item, font: 'nunito', weight: 800, size: 42, color: '#ffffff', on: fill, align: 'center', lh: 1, lines: 1 })
      p.text({ name: `Giá ${item}`, x: x + 20, y: y + 88, w: 428, text: price, font: 'jakarta', weight: 800, size: 56, color: '#ffd45c', on: fill, align: 'center', lh: 1, lines: 1 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Cơm tấm */

function ricePlate(p: PageBuilder, name: string, cx: number, cy: number, kind: 'rib' | 'ribEgg' | 'full' | 'chicken'): Group {
  return art(p, name, () => {
    p.circle({ name: 'Đĩa', cx, cy, r: 186, fill: '#ffffff', shadow: { color: '#7a2a1633', blur: 28, offsetX: 0, offsetY: 14 } })
    p.circle({ name: 'Lòng đĩa', cx, cy, r: 158, fill: '#eef3f4' })
    p.path({ name: 'Cơm tấm', d: `M ${cx - 132} ${cy + 16} C ${cx - 140} ${cy - 76} ${cx - 50} ${cy - 120} ${cx + 6} ${cy - 82} C ${cx + 60} ${cy - 44} ${cx + 40} ${cy + 52} ${cx - 30} ${cy + 72} C ${cx - 84} ${cy + 86} ${cx - 128} ${cy + 62} ${cx - 132} ${cy + 16} Z`, fill: '#fffdf2', stroke: '#e6dfc4', strokeWidth: 5 })
    for (const [dx, dy, a] of [[-96, -22, 20], [-70, -62, -30], [-36, -40, 50], [-88, 28, -10], [-48, 12, 35], [-18, -70, 5], [-104, 6, 60]]) {
      p.ellipse({ name: 'Hạt cơm', x: cx + dx - 9, y: cy + dy - 4, w: 18, h: 8, fill: '#e3d9b4', angle: a })
    }
    if (kind === 'chicken') {
      p.path({ name: 'Đùi gà', d: `M ${cx + 4} ${cy - 40} C ${cx + 40} ${cy - 116} ${cx + 148} ${cy - 70} ${cx + 128} ${cy + 6} C ${cx + 112} ${cy + 56} ${cx + 60} ${cy + 40} ${cx + 30} ${cy + 66} L ${cx + 6} ${cy + 46} C ${cx + 24} ${cy + 22} ${cx - 14} ${cy + 4} ${cx + 4} ${cy - 40} Z`, fill: '#c8721f' })
      p.path({ name: 'Xương gà', d: `M ${cx + 18} ${cy + 56} L ${cx - 6} ${cy + 80}`, stroke: '#efe2c2', strokeWidth: 20, round: true })
      p.path({ name: 'Da giòn', d: `M ${cx + 44} ${cy - 58} Q ${cx + 100} ${cy - 62} ${cx + 106} ${cy - 8}`, stroke: '#eaa347', strokeWidth: 14, round: true })
    } else {
      p.path({ name: 'Sườn nướng', d: `M ${cx - 6} ${cy - 76} C ${cx + 60} ${cy - 112} ${cx + 140} ${cy - 60} ${cx + 134} ${cy + 4} C ${cx + 128} ${cy + 54} ${cx + 66} ${cy + 62} ${cx + 38} ${cy + 30} C ${cx + 16} ${cy + 4} ${cx - 34} ${cy - 50} ${cx - 6} ${cy - 76} Z`, fill: '#9c4a1d' })
      p.path({ name: 'Vết nướng', d: `M ${cx + 16} ${cy - 62} L ${cx + 92} ${cy + 24} M ${cx + 52} ${cy - 76} L ${cx + 118} ${cy - 4} M ${cx + 4} ${cy - 30} L ${cx + 54} ${cy + 28}`, stroke: '#5a2208', strokeWidth: 12, round: true })
    }
    if (kind === 'ribEgg' || kind === 'full') {
      p.path({ name: 'Trứng ốp la', d: `M ${cx - 92} ${cy - 108} C ${cx - 36} ${cy - 140} ${cx + 20} ${cy - 96} ${cx - 6} ${cy - 52} C ${cx - 24} ${cy - 20} ${cx - 72} ${cy - 44} ${cx - 96} ${cy - 40} C ${cx - 132} ${cy - 46} ${cx - 128} ${cy - 90} ${cx - 92} ${cy - 108} Z`, fill: '#ffffff', stroke: '#eadfbc', strokeWidth: 5 })
      p.circle({ name: 'Lòng đỏ', cx: cx - 62, cy: cy - 76, r: 28, fill: '#ffab14' })
    }
    if (kind === 'full') {
      p.rect({ name: 'Chả trứng', x: cx - 112, y: cy + 36, w: 86, h: 62, radius: 12, fill: '#f0a93a', angle: -18 })
      p.rect({ name: 'Mặt chả', x: cx - 104, y: cy + 44, w: 70, h: 18, radius: 9, fill: '#d9741c', angle: -18 })
    }
    for (const [dx, dy] of [[28, 104], [74, 90]]) {
      p.circle({ name: 'Dưa leo', cx: cx + dx, cy: cy + dy, r: 30, fill: '#d9eeb0', stroke: '#3f8a34', strokeWidth: 9 })
    }
    p.circle({ name: 'Cà chua', cx: cx + 116, cy: cy + 56, r: 30, fill: '#e0391f' })
    p.circle({ name: 'Ruột cà chua', cx: cx + 116, cy: cy + 56, r: 13, fill: '#f79a6a' })
    p.circle({ name: 'Chén nước mắm', cx: cx + 138, cy: cy - 132, r: 50, fill: '#ffffff', stroke: '#2f6b8c', strokeWidth: 8 })
    p.circle({ name: 'Nước mắm', cx: cx + 138, cy: cy - 132, r: 30, fill: '#c2761c' })
    p.circle({ name: 'Ớt', cx: cx + 128, cy: cy - 138, r: 7, fill: '#d92b17' })
  })
}

/** Small drawings for the side dishes and drinks, each about 150 px, centred on (cx, cy). */
function side(p: PageBuilder, name: string, cx: number, cy: number, kind: 'egg' | 'soup' | 'iced' | 'herbal'): void {
  art(p, name, () => {
    p.circle({ name: 'Nền hình', cx, cy, r: 78, fill: '#fbf1de' })
    if (kind === 'egg') {
      p.path({ name: 'Lòng trắng', d: `M ${cx - 52} ${cy - 20} C ${cx - 30} ${cy - 66} ${cx + 30} ${cy - 52} ${cx + 52} ${cy - 18} C ${cx + 74} ${cy + 24} ${cx + 28} ${cy + 56} ${cx - 8} ${cy + 46} C ${cx - 56} ${cy + 52} ${cx - 68} ${cy + 10} ${cx - 52} ${cy - 20} Z`, fill: '#ffffff', stroke: '#d9c9a0', strokeWidth: 5 })
      p.circle({ name: 'Lòng đỏ', cx: cx + 4, cy: cy - 2, r: 27, fill: '#ffab14' })
      p.circle({ name: 'Ánh sáng', cx: cx - 5, cy: cy - 11, r: 7, fill: '#ffe08a' })
    } else if (kind === 'soup') {
      p.path({ name: 'Chén', d: `M ${cx - 60} ${cy - 4} H ${cx + 60} C ${cx + 54} ${cy + 66} ${cx - 54} ${cy + 66} ${cx - 60} ${cy - 4} Z`, fill: '#2f6b8c' })
      p.ellipse({ name: 'Nước canh', x: cx - 60, y: cy - 26, w: 120, h: 44, fill: '#e6c76a', stroke: '#2f6b8c', strokeWidth: 7 })
      for (const [dx, dy] of [[-22, -6], [18, -2]]) p.circle({ name: 'Khổ qua', cx: cx + dx, cy: cy + dy, r: 12, fill: '#dcefb0', stroke: '#4f8f2f', strokeWidth: 6 })
      for (const dx of [-16, 18]) p.path({ name: 'Hơi nóng', d: `M ${cx + dx} ${cy - 34} q -10 -10 0 -18 q 9 -8 0 -16`, stroke: '#b9906a', strokeWidth: 6, round: true })
    } else {
      const tea = kind === 'iced' ? '#d9a441' : '#7a2f1d'
      p.rect({ name: 'Ống hút', x: cx + 14.5, y: cy - 71, w: 11, h: 74, radius: 5.5, fill: '#c0341d', angle: 22.4 })
      p.path({ name: 'Ly', d: `M ${cx - 40} ${cy - 44} H ${cx + 40} L ${cx + 30} ${cy + 58} H ${cx - 30} Z`, fill: '#ffffff', stroke: '#8fb3c2', strokeWidth: 6 })
      p.path({ name: 'Nước', d: `M ${cx - 33} ${cy - 22} H ${cx + 33} L ${cx + 26} ${cy + 52} H ${cx - 26} Z`, fill: tea })
      for (const [dx, dy, a] of [[-12, -10, -15], [12, 12, 20]]) p.rect({ name: 'Đá viên', x: cx + dx - 13, y: cy + dy - 13, w: 26, h: 26, radius: 6, fill: '#ffffff', opacity: 0.6, angle: a })
    }
  })
}

const comTam: TemplateDesign = {
  slug: 'menu-com-tam-landscape',
  title: 'Thực đơn cơm tấm',
  category: 'menu',
  size: 'landscape',
  tags: ['thực đơn', 'cơm tấm', 'sườn nướng', 'cơm trưa', 'menu'],
  description: 'Lưới món chia hai nhóm: bốn đĩa cơm tấm và bốn món thêm, nước uống, đều có hình vẽ.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const bg = '#fbf1de'
    const red = '#a82a14'
    const ink = '#2c150c'
    const p = doc.page('Thực đơn', { type: 'solid', color: bg })
    p.rect({ name: 'Dải đầu trang', x: 0, y: 0, w: 1920, h: 190, fill: red })
    art(p, 'Viền mái hiên', () => {
      for (let i = 0; i < 20; i++) p.path({ name: 'Răng mái', d: `M ${i * 96} 190 A 48 34 0 0 0 ${i * 96 + 96} 190 Z`, fill: i % 2 ? '#e2a12c' : red })
    })
    p.text({ name: 'Tiêu đề', x: 60, y: 46, w: 1100, text: 'CƠM TẤM SƯỜN', font: 'jakarta', weight: 800, size: 104, color: '#fff6e2', on: red, lh: 1, lines: 1 })
    brand(p, { x: 1860, y: 54, d: 90, size: 46, mark: '#ffd27a', ink: red, color: '#ffd27a', on: red, align: 'right' })

    const heading = (text: string, y: number): void => {
      p.rect({ name: `Vạch ${text}`, x: 60, y: y + 2, w: 14, h: 40, radius: 7, fill: '#e2a12c' })
      const placed = p.text({ name: `Nhóm ${text}`, x: 92, y, w: 800, text, font: 'jakarta', weight: 800, size: 40, color: red, on: bg, spacing: 60, lh: 1, lines: 1 })
      p.line({ name: `Đường kẻ ${text}`, x1: 92 + placed.widest + 28, y1: y + 23, x2: 1860, y2: y + 23, color: '#e0c9a0', width: 4 })
    }
    heading('CƠM TẤM', 252)
    const dishes: [string, string, 'rib' | 'ribEgg' | 'full' | 'chicken'][] = [
      ['Sườn nướng', '40.000', 'rib'],
      ['Sườn trứng', '48.000', 'ribEgg'],
      ['Sườn bì chả', '58.000', 'full'],
      ['Đùi gà nướng', '45.000', 'chicken'],
    ]
    dishes.forEach(([title, price, kind], i) => {
      const x = 60 + i * 456
      const card = i === 2 ? '#ffe2a6' : '#ffffff'
      p.rect({ name: `Thẻ ${title}`, x, y: 316, w: 432, h: 420, radius: 32, fill: card })
      fit(ricePlate(p, `Đĩa ${title}`, 0, 0, kind), 0.68, x + 220, 458)
      p.text({ name: `Món ${title}`, x: x + 10, y: 594, w: 412, text: title, font: 'jakarta', weight: 800, size: 44, color: ink, on: card, align: 'center', lh: 1, lines: 1 })
      p.rect({ name: `Nền giá ${title}`, x: x + 91, y: 656, w: 250, h: 66, radius: 33, fill: red })
      p.text({ name: `Giá ${title}`, x: x + 91, y: 668, w: 250, text: price, font: 'jakarta', weight: 800, size: 40, color: '#ffffff', on: red, align: 'center', lh: 1, lines: 1 })
    })

    heading('MÓN THÊM VÀ NƯỚC', 774)
    const extras: [string, string, 'egg' | 'soup' | 'iced' | 'herbal'][] = [
      ['Trứng ốp la', '8.000', 'egg'],
      ['Canh khổ qua', '15.000', 'soup'],
      ['Trà đá', '5.000', 'iced'],
      ['Nước sâm', '12.000', 'herbal'],
    ]
    extras.forEach(([title, price, kind], i) => {
      const x = 60 + i * 456
      p.rect({ name: `Thẻ ${title}`, x, y: 838, w: 432, h: 188, radius: 32, fill: '#ffffff' })
      side(p, `Hình ${title}`, x + 92, 932, kind)
      p.text({ name: `Món ${title}`, x: x + 178, y: 884, w: 246, text: title, font: 'nunito', weight: 800, size: 34, color: ink, on: '#ffffff', lh: 1, lines: 1 })
      p.text({ name: `Giá ${title}`, x: x + 178, y: 938, w: 246, text: price, font: 'jakarta', weight: 800, size: 46, color: red, on: '#ffffff', lh: 1, lines: 1 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Lẩu */

const hotpot: TemplateDesign = {
  slug: 'menu-lau-combo-portrait',
  title: 'Thực đơn lẩu theo nhóm',
  category: 'menu',
  size: 'portrait',
  tags: ['thực đơn', 'lẩu', 'combo', 'nhà hàng', 'menu'],
  description: 'Nồi lẩu hai ngăn bốc khói phía trên và ba combo cho hai, bốn, sáu người.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const bg = '#1c1210'
    const cream = '#fdf0da'
    const orange = '#ff8a3d'
    const p = doc.page('Thực đơn', { type: 'solid', color: bg })
    p.circle({ name: 'Quầng lửa', cx: 540, cy: 750, r: 520, fill: { radial: true, stops: [[0, '#7a2a14'], [0.65, '#4a1c11'], [1, '#1c1210']] } })
    brand(p, { x: 540, y: 56, d: 76, size: 40, mark: orange, ink: bg, color: orange, on: bg, align: 'center' })
    p.text({ name: 'Tiêu đề', x: 60, y: 140, w: 960, text: 'Lẩu hai vị', font: 'fraunces', weight: 900, size: 172, color: cream, on: bg, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Phụ đề', x: 90, y: 350, w: 900, text: 'Thái chua cay và nấm thanh ngọt', font: 'inter', weight: 500, size: 40, color: '#f1cfae', on: [bg, '#4a1c11'], align: 'center', lh: 1, lines: 1 })
    art(p, 'Hơi nóng', () => {
      for (const [x, h] of [[390, 110], [540, 150], [690, 110]]) {
        p.path({ name: 'Làn khói', d: `M ${x} 590 C ${x - 46} ${590 - h * 0.35} ${x + 46} ${590 - h * 0.65} ${x} ${590 - h}`, stroke: cream, strokeWidth: 16, round: true, opacity: 0.55 })
      }
    })
    art(p, 'Nồi lẩu', () => {
      p.rect({ name: 'Quai trái', x: 90, y: 780, w: 130, h: 60, radius: 30, fill: '#8d959c' })
      p.rect({ name: 'Quai phải', x: 860, y: 780, w: 130, h: 60, radius: 30, fill: '#8d959c' })
      p.path({ name: 'Thân nồi', d: 'M 160 800 C 170 960 320 1050 540 1050 C 760 1050 910 960 920 800 Z', fill: { angle: 0, stops: [[0, '#6d757c'], [0.3, '#d8dde1'], [1, '#555c63']] } })
      p.ellipse({ name: 'Miệng nồi', x: 150, y: 610, w: 780, h: 380, fill: '#e7eaed' })
      p.ellipse({ name: 'Lòng nồi', x: 182, y: 634, w: 716, h: 324, fill: '#9aa2a9' })
      p.path({ name: 'Nước lẩu Thái', d: 'M 540 648 C 340 648 200 712 200 794 C 200 876 340 940 540 940 C 470 880 610 820 540 780 C 470 740 590 700 540 648 Z', fill: '#d9431c' })
      p.path({ name: 'Nước lẩu nấm', d: 'M 540 648 C 740 648 880 712 880 794 C 880 876 740 940 540 940 C 470 880 610 820 540 780 C 470 740 590 700 540 648 Z', fill: '#e9c98a' })
      p.path({ name: 'Vách ngăn', d: 'M 540 646 C 590 700 470 740 540 780 C 610 820 470 880 540 942', stroke: '#f2f4f6', strokeWidth: 16, round: true })
      const shrimp = (cx: number, cy: number, a: number): void => {
        p.path({ name: 'Tôm', d: `M ${cx - 46} ${cy + 18} C ${cx - 50} ${cy - 46} ${cx + 46} ${cy - 52} ${cx + 50} ${cy + 12}`, stroke: '#ffb28a', strokeWidth: 34, round: true, angle: a })
        p.path({ name: 'Đốt tôm', d: `M ${cx - 22} ${cy - 32} L ${cx - 12} ${cy - 8} M ${cx + 18} ${cy - 34} L ${cx + 10} ${cy - 10}`, stroke: '#e2603a', strokeWidth: 7, round: true, angle: a })
      }
      shrimp(346, 750, -20)
      shrimp(430, 880, 28)
      for (const [x, y] of [[300, 842], [452, 716], [380, 820]]) {
        p.circle({ name: 'Ớt', cx: x, cy: y, r: 22, fill: '#a81208' })
        p.circle({ name: 'Ruột ớt', cx: x, cy: y, r: 9, fill: '#f6a04a' })
      }
      for (const [x, y] of [[672, 742], [780, 806], [660, 866]]) {
        p.path({ name: 'Nấm mũ', d: `M ${x - 52} ${y} C ${x - 46} ${y - 58} ${x + 46} ${y - 58} ${x + 52} ${y} Z`, fill: '#8a5a35' })
        p.rect({ name: 'Chân nấm', x: x - 15, y: y - 2, w: 30, h: 40, radius: 12, fill: '#fff3dc' })
      }
      for (const [x, y, a] of [[748, 710, 30], [800, 880, -40], [590, 840, 60], [354, 892, -15]]) {
        p.ellipse({ name: 'Rau xanh', x: x - 40, y: y - 17, w: 80, h: 34, fill: '#4f9438', angle: a })
      }
    })
    const combos: [string, string, string][] = [
      ['Combo 2 người', 'Bò, tôm, nấm và rau', '259.000'],
      ['Combo 4 người', 'Thêm mực và bò viên', '469.000'],
      ['Combo 6 người', 'Hải sản đầy đủ, tặng nước', '689.000'],
    ]
    combos.forEach(([title, note, price], i) => {
      const y = 1116 + i * 224
      const fill = i === 1 ? orange : '#33211c'
      const ink = i === 1 ? '#1c1210' : cream
      p.rect({ name: `Thẻ ${title}`, x: 60, y, w: 960, h: 200, radius: 36, fill })
      p.text({ name: `Tên ${title}`, x: 106, y: y + 46, w: 560, text: title, font: 'jakarta', weight: 800, size: 52, color: ink, on: fill, lh: 1, lines: 1 })
      p.text({ name: `Mô tả ${title}`, x: 106, y: y + 122, w: 560, text: note, font: 'inter', weight: 500, size: 34, color: i === 1 ? '#3a1d0e' : '#e0c4ac', on: fill, lh: 1, lines: 1 })
      p.text({ name: `Giá ${title}`, x: 660, y: y + 68, w: 316, text: price, font: 'jakarta', weight: 800, size: 64, color: i === 1 ? '#1c1210' : orange, on: fill, align: 'right', lh: 1, lines: 1 })
    })
    p.text({ name: 'Đặt bàn', x: 90, y: 1816, w: 900, text: 'Đặt bàn: 0900 000 000', font: 'inter', weight: 700, size: 42, color: cream, on: bg, align: 'center', lh: 1, lines: 1 })
    return doc
  },
}

export default [coffee, milkTea, pho, banhMi, comTam, hotpot]
