import { circlePath, DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { scalePath } from '../tools/icons'
import type { TemplateDesign } from '../tools/registry'

/** Path data drawn in local units, scaled by `k` and moved to (x, y). Absolute commands only. */
const at = (d: string, x: number, y: number, k = 1): string => scalePath(d, 24 * k, x, y)

/** A one-line text centred vertically on `cy`. */
function mid(p: PageBuilder, cy: number, o: Omit<TextOptions, 'y' | 'lines' | 'lh'>) {
  return p.text({ ...o, y: cy - o.size * 0.565, lh: 1, lines: 1 })
}

/** An editable round spot where a shop drops its own logo. */
function logoSpot(p: PageBuilder, cx: number, cy: number, r: number, ink: string, fill: string) {
  const ring = p.circle({ name: 'Khung logo', cx, cy, r, fill, stroke: ink, strokeWidth: 3, dash: [10, 9] })
  const label = p.text({ name: 'Chữ logo', x: cx - r, y: cy - r * 0.46, w: r * 2, text: 'LOGO\nCỦA BẠN', font: 'inter', weight: 800, size: Math.round(r * 0.35), color: ink, on: fill, align: 'center', lh: 1.15, lines: 2 })
  p.group('Logo của bạn', [ring, label.obj])
}

interface Row {
  x: number
  right: number
  cy: number
  name: string
  price: string
  size: number
  color: string
  dots: string
  on: string
}

/** One price line: name, dotted leader and price, each its own object. */
function row(p: PageBuilder, n: number, o: Row) {
  const left = mid(p, o.cy, { name: `Dịch vụ ${n}`, x: o.x, w: (o.right - o.x) * 0.68, text: o.name, font: 'inter', weight: 600, size: o.size, color: o.color, on: o.on })
  const style = { name: `Giá ${n}`, text: o.price, font: 'jakarta' as const, weight: 800, size: o.size + 2, color: o.color, on: o.on }
  const width = p.measure({ ...style, x: 0, y: 0, w: 600 }).widest
  mid(p, o.cy, { ...style, x: o.right - width - 8, w: width + 8, align: 'right' })
  const from = o.x + left.widest + 22
  const to = o.right - width - 30
  if (to - from > 30) p.line({ name: `Chấm dẫn ${n}`, x1: from, y1: o.cy + o.size * 0.2, x2: to, y2: o.cy + o.size * 0.2, color: o.dots, width: 5, dash: [1, 14], round: true })
}

const salon: TemplateDesign = {
  slug: 'price-list-hair-salon-landscape',
  title: 'Bảng giá salon tóc',
  category: 'price-list',
  size: 'landscape',
  tags: ['bảng giá', 'salon', 'cắt tóc', 'uốn', 'nhuộm'],
  description: 'Mảng xanh rêu với kéo và lược vẽ tay, hai nhóm dịch vụ trên nền kem.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const cream = '#f6f0e4'
    const forest = '#1f3d34'
    const clay = '#a84a24'
    const gold = '#e3b873'
    const p = doc.page('Bảng giá', { type: 'solid', color: cream })
    p.rect({ name: 'Mảng xanh', x: 0, y: 0, w: 700, h: 1080, fill: forest })
    logoSpot(p, 350, 148, 84, gold, forest)
    p.text({ name: 'Tên tiệm', x: 60, y: 270, w: 580, text: 'Salon\nTóc Mộc', font: 'fraunces', weight: 700, size: 112, color: '#fbf5e9', on: forest, align: 'center', lh: 1.12, lines: 2 })
    const comb = [
      p.rect({ name: 'Sống lược', x: 150, y: 600, w: 400, h: 46, radius: 20, fill: gold }),
      ...Array.from({ length: 17 }, (_, i) => p.rect({ name: `Răng lược ${i + 1}`, x: 170 + i * 22.4, y: 630, w: 10, h: 66, radius: 5, fill: gold })),
    ]
    p.group('Cây lược', comb)
    const scissors = [
      p.path({ name: 'Lưỡi kéo trên', d: 'M 262 880 L 520 730 Q 535 730 525 746 L 290 915 Z', fill: '#fbf5e9' }),
      p.path({ name: 'Lưỡi kéo dưới', d: 'M 262 800 L 520 950 Q 535 950 525 934 L 290 765 Z', fill: '#dfe7e2' }),
      p.path({ name: 'Cán trên', d: circlePath(222, 774, 50), stroke: '#fbf5e9', strokeWidth: 24 }),
      p.path({ name: 'Cán dưới', d: circlePath(222, 906, 50), stroke: '#dfe7e2', strokeWidth: 24 }),
      p.circle({ name: 'Chốt kéo', cx: 362, cy: 840, r: 14, fill: clay }),
    ]
    p.group('Cây kéo', scissors)
    mid(p, 1015, { name: 'Giờ mở cửa', x: 50, w: 600, text: 'Mở cửa 9:00 - 20:30 hằng ngày', font: 'inter', weight: 600, size: 34, color: gold, on: forest, align: 'center' })

    const groups: [string, [string, string][]][] = [
      ['Cắt & tạo kiểu', [['Cắt tóc nam', '90.000đ'], ['Cắt tóc nữ', '150.000đ'], ['Gội và sấy tạo kiểu', '100.000đ'], ['Uốn xoăn tự nhiên', '550.000đ']]],
      ['Màu & phục hồi', [['Nhuộm màu thời trang', '600.000đ'], ['Phủ bạc', '350.000đ'], ['Duỗi thẳng', '700.000đ'], ['Hấp phục hồi tóc', '300.000đ']]],
    ]
    let n = 0
    groups.forEach(([heading, items], g) => {
      const top = 70 + g * 495
      p.text({ name: `Nhóm ${g + 1}`, x: 800, y: top, w: 800, text: heading, font: 'fraunces', weight: 700, size: 66, color: clay, on: cream, lh: 1.2, lines: 1 })
      p.line({ name: `Đường kẻ nhóm ${g + 1}`, x1: 800, y1: top + 108, x2: 1820, y2: top + 108, color: forest, width: 3 })
      items.forEach(([name, price], i) => row(p, ++n, { x: 800, right: 1820, cy: top + 166 + i * 84, name, price, size: 42, color: forest, dots: '#a9a08c', on: cream }))
    })
    return doc
  },
}

const carwash: TemplateDesign = {
  slug: 'price-list-car-wash-portrait',
  title: 'Bảng giá rửa xe',
  category: 'price-list',
  size: 'portrait',
  tags: ['bảng giá', 'rửa xe', 'chăm sóc ô tô', 'car wash'],
  description: 'Xe vẽ tay giữa bọt xà phòng, bảng giá cho xe 5 chỗ và 7 chỗ.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const blue = '#0a5bd3'
    const navy = '#072a63'
    const yellow = '#ffd60a'
    const ice = '#eaf4ff'
    const p = doc.page('Rửa xe', { type: 'solid', color: blue })
    logoSpot(p, 150, 150, 80, '#ffffff', blue)
    mid(p, 122, { name: 'Tên tiệm', x: 262, w: 770, text: 'RỬA XE BỌT TRẮNG', font: 'inter', weight: 800, size: 46, color: yellow, on: blue })
    mid(p, 186, { name: 'Giờ mở cửa', x: 262, w: 760, text: 'Mở cửa 7:00 - 21:00', font: 'inter', size: 36, color: '#ffffff', on: blue })
    p.text({ name: 'Tiêu đề', x: 60, y: 260, w: 960, text: 'SẠCH BÓNG', font: 'jakarta', weight: 800, size: 150, color: '#ffffff', on: blue, align: 'center', lh: 1.15, lines: 1 })
    const bubbles: [number, number, number][] = [[130, 560, 56], [215, 480, 28], [930, 510, 64], [850, 590, 26], [985, 650, 34], [90, 680, 22], [340, 462, 18], [750, 465, 22]]
    bubbles.forEach(([cx, cy, r], i) => {
      p.circle({ name: `Bọt ${i + 1}`, cx, cy, r, fill: '#2f7be6', stroke: '#cfe6ff', strokeWidth: 5 })
      p.circle({ name: `Ánh bọt ${i + 1}`, cx: cx - r * 0.35, cy: cy - r * 0.35, r: r * 0.2, fill: '#ffffff' })
    })
    const car = [
      p.path({ name: 'Khoang xe', d: 'M 300 610 L 390 480 Q 405 460 435 460 L 650 460 Q 680 460 700 480 L 810 610 Z', fill: yellow }),
      p.path({ name: 'Kính sau', d: 'M 355 600 L 420 505 Q 428 495 442 495 L 525 495 L 525 600 Z', fill: ice }),
      p.path({ name: 'Kính trước', d: 'M 555 495 L 645 495 Q 662 495 672 506 L 750 600 L 555 600 Z', fill: ice }),
      p.path({ name: 'Thân xe', d: 'M 170 720 Q 170 610 270 600 L 820 600 Q 925 610 930 700 L 930 740 Q 930 765 905 765 L 195 765 Q 170 765 170 740 Z', fill: yellow }),
      p.rect({ name: 'Đèn trước', x: 880, y: 640, w: 50, h: 40, radius: 14, fill: '#ffffff' }),
      p.rect({ name: 'Đèn sau', x: 170, y: 640, w: 36, h: 40, radius: 12, fill: '#ff5a4d' }),
      p.rect({ name: 'Tay nắm', x: 440, y: 635, w: 66, h: 16, radius: 8, fill: navy }),
      ...[330, 770].flatMap((cx, i) => [p.circle({ name: `Lốp ${i + 1}`, cx, cy: 765, r: 82, fill: navy }), p.circle({ name: `Mâm ${i + 1}`, cx, cy: 765, r: 40, fill: ice })]),
    ]
    p.group('Chiếc xe', car)
    p.rect({ name: 'Mặt đường', x: 90, y: 844, w: 900, h: 12, radius: 6, fill: navy })

    p.rect({ name: 'Nền bảng giá', x: 50, y: 910, w: 980, h: 750, radius: 40, fill: '#ffffff' })
    mid(p, 977, { name: 'Cột dịch vụ', x: 90, w: 420, text: 'Dịch vụ', font: 'inter', weight: 800, size: 40, color: blue, on: '#ffffff' })
    mid(p, 977, { name: 'Cột 5 chỗ', x: 550, w: 220, text: '5 chỗ', font: 'inter', weight: 800, size: 40, color: blue, on: '#ffffff', align: 'center' })
    mid(p, 977, { name: 'Cột 7 chỗ', x: 785, w: 220, text: '7 chỗ', font: 'inter', weight: 800, size: 40, color: blue, on: '#ffffff', align: 'center' })
    const items = [
      ['Rửa ngoài', '60K', '80K'],
      ['Rửa và hút bụi', '90K', '110K'],
      ['Rửa khoang máy', '200K', '250K'],
      ['Dọn nội thất', '450K', '550K'],
      ['Phủ sáp bóng', '300K', '380K'],
      ['Tẩy ố kính', '180K', '220K'],
    ]
    items.forEach(([name, small, large], i) => {
      const cy = 1077 + i * 105
      const under = i % 2 === 0 ? ice : '#ffffff'
      if (i % 2 === 0) p.rect({ name: `Dải nền ${i + 1}`, x: 70, y: cy - 50, w: 940, h: 100, radius: 22, fill: ice })
      mid(p, cy, { name: `Dịch vụ ${i + 1}`, x: 90, w: 450, text: name, font: 'inter', weight: 600, size: 42, color: navy, on: under })
      mid(p, cy, { name: `Giá 5 chỗ ${i + 1}`, x: 550, w: 220, text: small, font: 'jakarta', weight: 800, size: 48, color: navy, on: under, align: 'center' })
      mid(p, cy, { name: `Giá 7 chỗ ${i + 1}`, x: 785, w: 220, text: large, font: 'jakarta', weight: 800, size: 48, color: navy, on: under, align: 'center' })
    })
    p.rect({ name: 'Khung ưu đãi', x: 50, y: 1700, w: 980, h: 165, radius: 40, fill: yellow })
    mid(p, 1752, { name: 'Ưu đãi', x: 80, w: 920, text: 'Rửa 5 lần tặng 1 lần', font: 'jakarta', weight: 800, size: 54, color: navy, on: yellow, align: 'center' })
    mid(p, 1822, { name: 'Hạn ưu đãi', x: 80, w: 920, text: 'Áp dụng đến 31/12  ·  0900 000 000', font: 'inter', weight: 600, size: 36, color: navy, on: yellow, align: 'center' })
    return doc
  },
}

const spa: TemplateDesign = {
  slug: 'price-list-spa-2k',
  title: 'Bảng giá spa thư giãn',
  category: 'price-list',
  size: '2k',
  tags: ['bảng giá', 'spa', 'massage', 'chăm sóc da', 'gội dưỡng sinh'],
  description: 'Ba nhóm dịch vụ trong khung vòm, trang trí hoa sen và lá trên nền cát.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const sand = '#e9dccb'
    const ivory = '#fbf7f0'
    const brown = '#4a3326'
    const rust = '#9c4f32'
    const sage = '#7f9677'
    const p = doc.page('Spa', { type: 'solid', color: sand })

    /** A leafy sprig growing from (x, y); `flip` mirrors it. */
    const sprig = (name: string, x: number, y: number, flip: 1 | -1) => {
      const parts = [p.path({ name: `${name} - cành`, d: `M ${x} ${y} Q ${x + flip * 190} ${y - 30} ${x + flip * 400} ${y - 170}`, stroke: sage, strokeWidth: 8, round: true })]
      const leaves: [number, number, number][] = [[90, -18, -78], [150, -36, 22], [230, -75, -80], [290, -105, 10], [396, -167, -35]]
      leaves.forEach(([dx, dy, tilt], i) => {
        const bx = x + flip * dx
        const by = y + dy
        const rad = (tilt * Math.PI) / 180
        const tx = bx + flip * Math.cos(rad) * 110
        const ty = by + Math.sin(rad) * 110
        const nx = -Math.sin(rad) * 44 * flip
        const ny = Math.cos(rad) * 44
        const mx = (bx + tx) / 2
        const my = (by + ty) / 2
        parts.push(p.path({ name: `${name} - lá ${i + 1}`, d: `M ${bx} ${by} Q ${mx + nx} ${my + ny} ${tx} ${ty} Q ${mx - nx} ${my - ny} ${bx} ${by} Z`, fill: sage }))
      })
      p.group(name, parts)
    }
    sprig('Nhánh lá trái', 110, 340, 1)
    sprig('Nhánh lá phải', 2450, 340, -1)

    const petal = (name: string, d: string, fill: string) => p.path({ name, d: at(d, 1280, 182, 1), fill })
    p.group('Hoa sen', [
      petal('Cánh xa trái', 'M 0 0 C -60 6 -118 -20 -130 -62 C -80 -70 -22 -44 0 0 Z', '#d99a80'),
      petal('Cánh xa phải', 'M 0 0 C 60 6 118 -20 130 -62 C 80 -70 22 -44 0 0 Z', '#d99a80'),
      petal('Cánh trái', 'M 0 0 C -62 -18 -86 -64 -74 -108 C -32 -92 -4 -52 0 0 Z', '#c47a5e'),
      petal('Cánh phải', 'M 0 0 C 62 -18 86 -64 74 -108 C 32 -92 4 -52 0 0 Z', '#c47a5e'),
      petal('Cánh giữa', 'M 0 0 C -44 -40 -40 -96 0 -134 C 40 -96 44 -40 0 0 Z', rust),
    ])
    mid(p, 280, { name: 'Tiêu đề', x: 580, w: 1400, text: 'An Nhiên Spa', font: 'fraunces', weight: 600, size: 124, color: brown, on: sand, align: 'center' })
    mid(p, 390, { name: 'Dòng phụ', x: 580, w: 1400, text: 'Bảng giá dịch vụ thư giãn', font: 'inter', weight: 500, size: 48, color: brown, on: sand, align: 'center', spacing: 60 })

    const groups: [string, [string, string, string][]][] = [
      ['Massage', [['Massage cổ vai gáy', '45 phút', '220.000đ'], ['Massage toàn thân', '75 phút', '380.000đ'], ['Đá nóng thư giãn', '90 phút', '480.000đ']]],
      ['Chăm sóc da', [['Làm sạch sâu', '60 phút', '250.000đ'], ['Cấp ẩm chuyên sâu', '70 phút', '350.000đ'], ['Thải độc và nâng cơ', '80 phút', '450.000đ']]],
      ['Gội dưỡng sinh', [['Gội thảo mộc', '40 phút', '120.000đ'], ['Gội và ấn huyệt đầu', '60 phút', '180.000đ'], ['Trọn gói thư giãn', '90 phút', '290.000đ']]],
    ]
    let n = 0
    groups.forEach(([heading, items], g) => {
      const x = 140 + g * 780
      const cx = x + 360
      p.path({ name: `Khung vòm ${g + 1}`, d: `M ${x} 1290 V 650 Q ${x} 470 ${cx} 470 Q ${x + 720} 470 ${x + 720} 650 V 1290 Z`, fill: ivory })
      mid(p, 567, { name: `Nhóm ${g + 1}`, x, w: 720, text: heading, font: 'fraunces', weight: 700, size: 68, color: rust, on: ivory, align: 'center' })
      p.line({ name: `Đường kẻ nhóm ${g + 1}`, x1: cx - 80, y1: 640, x2: cx + 80, y2: 640, color: sage, width: 6, round: true })
      items.forEach(([name, time, price], i) => {
        const y = 718 + i * 196
        n += 1
        mid(p, y, { name: `Dịch vụ ${n}`, x: x + 20, w: 680, text: name, font: 'inter', weight: 700, size: 48, color: brown, on: ivory, align: 'center' })
        mid(p, y + 70, { name: `Thời lượng ${n}`, x: x + 70, w: 260, text: time, font: 'inter', size: 44, color: brown, on: ivory, align: 'right' })
        p.circle({ name: `Chấm ngăn ${n}`, cx, cy: y + 72, r: 7, fill: sage })
        mid(p, y + 70, { name: `Giá ${n}`, x: x + 390, w: 310, text: price, font: 'jakarta', weight: 800, size: 50, color: rust, on: ivory })
      })
    })
    mid(p, 1364, { name: 'Liên hệ', x: 140, w: 2280, text: 'Đặt lịch: 0900 000 000  ·  Giảm 15% cho khách đến trước 12 giờ', font: 'inter', weight: 600, size: 50, color: brown, on: sand, align: 'center' })
    return doc
  },
}

const repair: TemplateDesign = {
  slug: 'price-list-phone-repair-landscape',
  title: 'Bảng giá sửa điện thoại',
  category: 'price-list',
  size: 'landscape',
  tags: ['bảng giá', 'sửa điện thoại', 'thay màn hình', 'thay pin'],
  description: 'Bảng giá theo dòng máy trên nền than, điện thoại nứt màn và cờ lê vẽ bên trái.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const bg = '#17191f'
    const panel = '#232733'
    const orange = '#ff8a1f'
    const soft = '#b9c0d0'
    const p = doc.page('Sửa điện thoại', { type: 'solid', color: bg })
    p.circle({ name: 'Nền tròn', cx: 370, cy: 610, r: 270, fill: orange })
    const phone = [
      p.rect({ name: 'Vỏ máy', x: 190, y: 350, w: 260, h: 520, radius: 44, fill: '#f4f6fb' }),
      p.rect({ name: 'Màn hình', x: 206, y: 368, w: 228, h: 484, radius: 30, fill: '#2c3550' }),
      p.rect({ name: 'Cụm camera trước', x: 278, y: 384, w: 84, h: 22, radius: 11, fill: '#0c0e14' }),
      p.path({ name: 'Vết nứt', d: 'M 206 530 L 285 580 L 270 620 L 345 635 L 434 570 M 285 580 L 330 490 L 322 420 M 345 635 L 372 730 L 434 770 M 270 620 L 250 725 L 206 770', stroke: '#e6ecff', strokeWidth: 5, round: true }),
    ]
    p.group('Điện thoại nứt màn', phone).set({ angle: -10 })
    const wrench = [
      p.path({ name: 'Cán cờ lê', d: 'M 560 555 L 560 770', stroke: bg, strokeWidth: 38, round: true }),
      p.path({ name: 'Đầu cờ lê trên', d: 'M 583 475 A 40 40 0 1 1 537 475', stroke: bg, strokeWidth: 30 }),
      p.path({ name: 'Đầu cờ lê dưới', d: circlePath(560, 788, 28), stroke: bg, strokeWidth: 24 }),
    ]
    p.group('Cờ lê', wrench).set({ angle: 12 })
    p.text({ name: 'Tên tiệm', x: 100, y: 80, w: 560, text: 'PHỐ MÁY CARE', font: 'inter', weight: 800, size: 42, color: orange, on: bg, spacing: 100, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 96, y: 150, w: 600, text: 'Sửa lấy liền', font: 'jakarta', weight: 800, size: 86, color: '#ffffff', on: bg, lh: 1.2, lines: 1 })
    mid(p, 976, { name: 'Điện thoại liên hệ', x: 100, w: 540, text: '0900 000 000', font: 'jakarta', weight: 800, size: 60, color: '#ffffff', on: bg, align: 'center' })

    p.rect({ name: 'Nền bảng giá', x: 700, y: 80, w: 1140, h: 770, radius: 32, fill: panel })
    const cols = [1275, 1485, 1695]
    mid(p, 145, { name: 'Cột dòng máy', x: 750, w: 300, text: 'Dòng máy', font: 'inter', weight: 800, size: 38, color: orange, on: panel })
    ;['Màn hình', 'Pin', 'Mặt lưng'].forEach((label, i) => mid(p, 145, { name: `Tên cột ${i + 1}`, x: cols[i] - 105, w: 210, text: label, font: 'inter', weight: 800, size: 38, color: orange, on: panel, align: 'center' }))
    p.line({ name: 'Kẻ tiêu đề cột', x1: 750, y1: 202, x2: 1790, y2: 202, color: orange, width: 4 })
    const rows = [
      ['Máy phổ thông', '450K', '250K', '150K'],
      ['Máy tầm trung', '750K', '320K', '200K'],
      ['Máy cận cao cấp', '1,3 triệu', '450K', '300K'],
      ['Máy cao cấp', '2,5 triệu', '650K', '500K'],
      ['Máy màn gập', '5,9 triệu', '900K', '700K'],
      ['Máy tính bảng', '1,6 triệu', '600K', '450K'],
    ]
    rows.forEach(([model, ...prices], i) => {
      const cy = 258 + i * 104
      mid(p, cy, { name: `Dòng máy ${i + 1}`, x: 750, w: 400, text: model, font: 'inter', weight: 600, size: 38, color: '#ffffff', on: panel })
      prices.forEach((price, c) => mid(p, cy, { name: `Giá ${i + 1}.${c + 1}`, x: cols[c] - 105, w: 210, text: price, font: 'jakarta', weight: 700, size: 40, color: '#ffffff', on: panel, align: 'center' }))
      if (i < rows.length - 1) p.line({ name: `Kẻ hàng ${i + 1}`, x1: 750, y1: cy + 52, x2: 1790, y2: cy + 52, color: '#3a4052', width: 2 })
    })
    const perks = [
      ['Bảo hành', '6 tháng'],
      ['Thời gian thay', '30 phút'],
      ['Kiểm tra máy', 'Miễn phí'],
    ]
    perks.forEach(([label, value], i) => {
      const x = 700 + i * 390
      const fill = i === 2 ? orange : panel
      p.rect({ name: `Ô cam kết ${i + 1}`, x, y: 880, w: 360, h: 140, radius: 28, fill })
      mid(p, 922, { name: `Cam kết ${i + 1}`, x, w: 360, text: label, font: 'inter', weight: 600, size: 32, color: i === 2 ? bg : soft, on: fill, align: 'center' })
      mid(p, 976, { name: `Giá trị cam kết ${i + 1}`, x, w: 360, text: value, font: 'jakarta', weight: 800, size: 50, color: i === 2 ? bg : '#ffffff', on: fill, align: 'center' })
    })
    return doc
  },
}

const gym: TemplateDesign = {
  slug: 'price-list-gym-square',
  title: 'Bảng giá phòng tập',
  category: 'price-list',
  size: 'square',
  tags: ['bảng giá', 'gym', 'phòng tập', 'gói tập', 'thể hình'],
  description: 'Ba gói tập đặt cạnh nhau, gói 12 tháng nổi bật màu chanh trên nền đen.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const black = '#101010'
    const lime = '#d4ff2a'
    const card = '#232323'
    const p = doc.page('Gói tập', { type: 'solid', color: black })
    p.polygon({ name: 'Vệt chéo sau', points: [[780, 0], [940, 0], [740, 400], [580, 400]], fill: '#1d1d1d' })
    p.polygon({ name: 'Vệt chéo trước', points: [[980, 0], [1050, 0], [850, 400], [780, 400]], fill: '#1d1d1d' })
    p.text({ name: 'Tên phòng tập', x: 60, y: 60, w: 640, text: 'THÉP XANH FITNESS', font: 'inter', weight: 800, size: 34, color: lime, on: black, spacing: 120, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 56, y: 120, w: 660, text: 'CHỌN GÓI\nCỦA BẠN', font: 'jakarta', weight: 800, size: 86, color: '#ffffff', on: [black, '#1d1d1d'], lh: 1.15, lines: 2 })
    const bell = [
      p.rect({ name: 'Tay cầm', x: 770, y: 208, w: 200, h: 34, radius: 8, fill: '#e8e8e8' }),
      p.rect({ name: 'Tạ trong trái', x: 772, y: 140, w: 46, h: 170, radius: 18, fill: lime }),
      p.rect({ name: 'Tạ ngoài trái', x: 728, y: 165, w: 40, h: 120, radius: 16, fill: '#e8e8e8' }),
      p.rect({ name: 'Tạ trong phải', x: 922, y: 140, w: 46, h: 170, radius: 18, fill: lime }),
      p.rect({ name: 'Tạ ngoài phải', x: 972, y: 165, w: 40, h: 120, radius: 16, fill: '#e8e8e8' }),
    ]
    p.group('Quả tạ', bell).set({ angle: -24 })
    const plans = [
      { name: '1 THÁNG', price: '450K', per: '15K mỗi ngày', perks: ['Giờ tự do', 'Tủ đồ riêng', 'Đo thể trạng'] },
      { name: '6 THÁNG', price: '2,2tr', per: '12K mỗi ngày', perks: ['Mọi lớp nhóm', 'Tủ đồ riêng', '2 buổi HLV'] },
      { name: '12 THÁNG', price: '3,6tr', per: '10K mỗi ngày', perks: ['Mọi lớp nhóm', 'Tủ đồ riêng', '4 buổi HLV'] },
    ]
    plans.forEach((plan, i) => {
      const x = 40 + i * 340
      const hot = i === 2
      const fill = hot ? lime : card
      const ink = hot ? black : '#ffffff'
      p.rect({ name: `Thẻ gói ${i + 1}`, x, y: hot ? 390 : 430, w: 320, h: hot ? 540 : 500, radius: 30, fill })
      mid(p, 478, { name: `Tên gói ${i + 1}`, x, w: 320, text: plan.name, font: 'inter', weight: 800, size: 40, color: ink, on: fill, align: 'center' })
      mid(p, 576, { name: `Giá gói ${i + 1}`, x, w: 320, text: plan.price, font: 'jakarta', weight: 800, size: 100, color: hot ? black : lime, on: fill, align: 'center' })
      mid(p, 656, { name: `Giá mỗi ngày ${i + 1}`, x, w: 320, text: plan.per, font: 'inter', size: 32, color: ink, on: fill, align: 'center' })
      p.line({ name: `Đường kẻ gói ${i + 1}`, x1: x + 40, y1: 704, x2: x + 280, y2: 704, color: hot ? black : '#5a5a5a', width: 3 })
      plan.perks.forEach((perk, k) => mid(p, 762 + k * 62, { name: `Quyền lợi ${i + 1}.${k + 1}`, x, w: 320, text: perk, font: 'inter', weight: 600, size: 34, color: ink, on: fill, align: 'center' }))
    })
    p.rect({ name: 'Nhãn lợi nhất', x: 770, y: 358, w: 220, h: 62, radius: 31, fill: '#ff5a36' })
    mid(p, 389, { name: 'Chữ lợi nhất', x: 770, w: 220, text: 'Lợi nhất', font: 'inter', weight: 800, size: 32, color: black, on: '#ff5a36', align: 'center' })
    mid(p, 975, { name: 'Ưu đãi', x: 60, w: 960, text: 'Đăng ký trước 31/12 tặng thêm 1 tháng', font: 'jakarta', weight: 800, size: 42, color: lime, on: black, align: 'center' })
    mid(p, 1033, { name: 'Liên hệ', x: 60, w: 960, text: 'Tư vấn: 0900 000 000', font: 'inter', size: 32, color: '#ffffff', on: black, align: 'center' })
    return doc
  },
}

/** A nail polish bottle standing on `base`, centred on `cx`. */
function polish(p: PageBuilder, name: string, cx: number, base: number, color: string, k: number) {
  const x = cx - 75 * k
  const y = base - 330 * k
  p.group(name, [
    p.path({ name: `${name} - nắp`, d: at('M 52 0 H 98 Q 108 0 109 12 L 116 150 H 34 L 41 12 Q 42 0 52 0 Z', x, y, k), fill: '#3d1022' }),
    p.path({ name: `${name} - cổ`, d: at('M 48 148 H 102 V 178 H 48 Z', x, y, k), fill: '#c99a4e' }),
    p.path({ name: `${name} - thân`, d: at('M 42 172 H 108 C 138 176 150 196 150 224 V 306 Q 150 330 126 330 H 24 Q 0 330 0 306 V 224 C 0 196 12 176 42 172 Z', x, y, k), fill: color }),
    p.path({ name: `${name} - ánh sáng`, d: at('M 24 214 V 292', x, y, k), stroke: '#ffffff', strokeWidth: 13 * k, round: true, opacity: 0.55 }),
  ])
}

const nail: TemplateDesign = {
  slug: 'price-list-nail-portrait',
  title: 'Bảng giá tiệm nail',
  category: 'price-list',
  size: 'portrait',
  tags: ['bảng giá', 'nail', 'làm móng', 'sơn gel', 'tiệm móng'],
  description: 'Hàng lọ sơn vẽ tay, bảy dịch vụ và huy hiệu giá combo trên nền hồng phấn.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const blush = '#f7d4cf'
    const arch = '#efb7b3'
    const wine = '#6e1637'
    const white = '#fffaf8'
    const p = doc.page('Tiệm nail', { type: 'solid', color: blush })
    p.path({ name: 'Vòm nền', d: 'M 90 660 V 520 A 450 450 0 0 1 990 520 V 660 Z', fill: arch })
    logoSpot(p, 540, 190, 84, wine, white)
    mid(p, 355, { name: 'Tiêu đề', x: 90, w: 900, text: 'Móng Xinh', font: 'fraunces', weight: 700, size: 136, color: wine, on: arch, align: 'center' })
    polish(p, 'Lọ đỏ', 270, 660, '#c8213f', 0.56)
    polish(p, 'Lọ hồng', 415, 660, '#f06f8c', 0.5)
    polish(p, 'Lọ mận', 560, 660, '#7b2d6b', 0.59)
    polish(p, 'Lọ cam đất', 705, 660, '#d8774f', 0.49)
    polish(p, 'Lọ nude', 840, 660, '#b97f70', 0.54)
    p.rect({ name: 'Mặt kệ', x: 60, y: 658, w: 960, h: 16, radius: 8, fill: wine })
    p.rect({ name: 'Nền bảng giá', x: 60, y: 730, w: 960, h: 850, radius: 40, fill: white })
    const items: [string, string][] = [
      ['Cắt da, tạo dáng', '50.000đ'],
      ['Sơn thường', '70.000đ'],
      ['Sơn gel', '150.000đ'],
      ['Đắp bột', '280.000đ'],
      ['Nối móng gel', '320.000đ'],
      ['Vẽ trang trí', '80.000đ'],
      ['Chăm sóc gót chân', '120.000đ'],
    ]
    items.forEach(([name, price], i) => row(p, i + 1, { x: 105, right: 975, cy: 807 + i * 116, name, price, size: 44, color: wine, dots: '#d99a9c', on: white }))
    p.circle({ name: 'Huy hiệu combo', cx: 220, cy: 1740, r: 140, fill: wine })
    mid(p, 1685, { name: 'Chữ chỉ', x: 100, w: 240, text: 'chỉ', font: 'inter', weight: 600, size: 40, color: white, on: wine, align: 'center' })
    mid(p, 1765, { name: 'Giá combo', x: 90, w: 260, text: '199K', font: 'jakarta', weight: 800, size: 86, color: white, on: wine, align: 'center' })
    p.text({ name: 'Tên combo', x: 400, y: 1626, w: 640, text: 'Combo sơn gel\ntay và chân', font: 'fraunces', weight: 700, size: 62, color: wine, on: blush, lh: 1.18, lines: 2 })
    mid(p, 1822, { name: 'Hạn combo', x: 400, w: 640, text: 'Thứ Hai - Thứ Năm, đến 31/12', font: 'inter', weight: 600, size: 36, color: wine, on: blush })
    return doc
  },
}

export default [salon, carwash, spa, repair, gym, nail]
