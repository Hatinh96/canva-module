/** Original welcome templates: hotel, office, restaurant, showroom, school, clinic, café, event hosts. */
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

/** An arch (round-topped door) with its left edge at x, standing on `base`. */
function arch(x: number, w: number, top: number, base: number): string {
  const k = w / 2
  return `M ${x} ${base} L ${x} ${top + k} C ${x} ${r(top + k * 0.45)} ${r(x + k * 0.45)} ${top} ${x + k} ${top} C ${r(x + k * 1.55)} ${top} ${x + w} ${r(top + k * 0.45)} ${x + w} ${top + k} L ${x + w} ${base} Z`
}

/** A potted palm; (cx, base) is the foot of the pot. */
function potPlant(p: PageBuilder, name: string, cx: number, base: number, k: number, green: string, light: string, pot: string, rim: string): void {
  const top = base - 130 * k
  const fronds = (angles: number[], len: number): string => angles.map((a) => leaf(cx, top + 10 * k, a, len * k, 34 * k)).join(' ')
  p.group(name, [
    p.path({ name: `Lá sau ${name}`, d: fronds([-165, -128, -92, -55, -16], 250), fill: green }),
    p.path({ name: `Lá trước ${name}`, d: fronds([-146, -108, -72, -36], 190), fill: light }),
    p.polygon({ name: `Chậu ${name}`, points: [[cx - 70 * k, top], [cx + 70 * k, top], [cx + 50 * k, base], [cx - 50 * k, base]], fill: pot }),
    p.rect({ name: `Vành chậu ${name}`, x: cx - 82 * k, y: top - 12 * k, w: 164 * k, h: 30 * k, radius: 8 * k, fill: rim }),
  ])
}

/** A square dashed spot for the business logo. */
function logoBox(p: PageBuilder, x: number, y: number, w: number, h: number, ink: string, fill: string, size: number, font: TextOptions['font'] = 'montserrat'): void {
  const box = p.rect({ name: 'Khung logo', x, y, w, h, radius: 14, fill, stroke: ink, strokeWidth: 3, dash: [10, 9] })
  const label = mid(p, y + h / 2, { name: 'Chữ logo', x, w, text: 'LOGO', font, weight: 700, size, color: ink, on: fill, align: 'center', spacing: 200 })
  p.group('Logo của bạn', [box, label.obj])
}

/* ---------------------------------------------------------------- hotel */

const hotel: TemplateDesign = {
  slug: 'welcome-hotel-arch-landscape',
  title: 'Khách sạn – Cửa vòm chiều tà',
  category: 'welcome',
  size: 'landscape',
  tags: ['chào mừng', 'khách sạn', 'resort', 'lễ tân', 'welcome', 'hotel'],
  description: 'Cửa vòm nhìn ra biển lúc hoàng hôn bên lời chào mừng quý khách.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const bg = '#0f3b3f'
    const cream = '#fbf0dc'
    const gold = '#e8b96a'
    const p = doc.page('Chào mừng', { type: 'solid', color: bg })
    p.rect({ name: 'Sàn', x: 0, y: 940, w: 1920, h: 140, fill: '#0a2c2f' })
    p.path({ name: 'Viền vòm ngoài', d: arch(1090, 700, 70, 940), fill: gold })
    p.path({ name: 'Viền vòm trong', d: arch(1108, 664, 88, 940), fill: cream })
    p.path({ name: 'Bầu trời', d: arch(1136, 608, 116, 940), fill: { angle: 90, stops: [[0, '#3f6f8f'], [0.55, '#f09a6b'], [1, '#ffd89a']] } })
    p.circle({ name: 'Mặt trời', cx: 1440, cy: 585, r: 120, fill: '#fff0c2' })
    p.rect({ name: 'Mặt biển', x: 1136, y: 620, w: 608, h: 320, fill: { angle: 90, stops: [[0, '#2c7f86'], [1, '#14525a']] } })
    p.path({
      name: 'Ánh nước',
      d: [[1380, 648, 120], [1402, 686, 78], [1350, 728, 190], [1418, 772, 60], [1385, 818, 120], [1190, 700, 70], [1620, 752, 80]].map(([x, y, w]) => `M ${x} ${y} L ${x + w} ${y}`).join(' '),
      stroke: '#ffe4ac',
      strokeWidth: 9,
      round: true,
    })
    p.path({ name: 'Chim biển', d: 'M 1240 330 Q 1265 305 1290 330 Q 1315 305 1340 330 M 1352 268 Q 1370 250 1388 268 Q 1406 250 1424 268', stroke: '#143b46', strokeWidth: 7, round: true })
    p.rect({ name: 'Lan can', x: 1136, y: 842, w: 608, h: 18, fill: cream })
    p.path({ name: 'Trụ lan can', d: Array.from({ length: 10 }, (_, i) => `M ${1168 + i * 60} 856 L ${1168 + i * 60} 940`).join(' '), stroke: cream, strokeWidth: 12 })
    potPlant(p, 'Cây trái', 1100, 985, 0.95, '#2f7a52', '#5aa468', '#c9774a', '#e0925f')
    potPlant(p, 'Cây phải', 1680, 985, 0.95, '#2f7a52', '#5aa468', '#c9774a', '#e0925f')

    logoBox(p, 130, 100, 240, 100, gold, bg, 38)
    p.text({ name: 'Chào mừng', x: 120, y: 280, w: 840, text: 'Chào mừng', font: 'greatvibes', size: 180, color: gold, on: bg, lines: 1 })
    p.text({ name: 'Quý khách', x: 130, y: 500, w: 880, text: 'QUÝ KHÁCH', font: 'montserrat', weight: 800, size: 112, color: cream, on: bg, lines: 1 })
    p.line({ name: 'Đường kẻ', x1: 136, y1: 668, x2: 396, y2: 668, color: gold, width: 5 })
    p.text({ name: 'Tên khách sạn', x: 134, y: 712, w: 900, text: 'Khách sạn Biển Lụa', font: 'montserrat', weight: 600, size: 52, color: cream, on: bg, lines: 1 })
    p.text({ name: 'Giờ nhận phòng', x: 134, y: 804, w: 900, text: 'Nhận phòng 14:00  |  Trả phòng 12:00', font: 'montserrat', weight: 500, size: 36, color: '#bfdcd8', on: bg, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- office banner */

const office: TemplateDesign = {
  slug: 'welcome-office-partners-banner',
  title: 'Văn phòng – Chào mừng đối tác',
  category: 'welcome',
  size: 'banner',
  tags: ['chào mừng', 'đối tác', 'văn phòng', 'công ty', 'doanh nghiệp', 'banner'],
  description: 'Dải ngang trắng xanh với cụm toà nhà và tên đoàn đối tác dễ sửa.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 540, unit: 'px' })
    const bg = '#f5f7fb'
    const navy = '#0b2559'
    const blue = '#1f6fe5'
    const sky = '#cfe0fb'
    const p = doc.page('Chào đối tác', { type: 'solid', color: bg })
    p.circle({ name: 'Vầng xanh', cx: 1640, cy: 540, r: 470, fill: '#e3edfd' })
    p.circle({ name: 'Mặt trời', cx: 1390, cy: 150, r: 62, fill: '#ffb547' })
    const tower = (name: string, x: number, top: number, w: number, body: string, glass: string): void => {
      const cols = Math.floor((w - 24) / 44)
      const gap = (w - cols * 28) / (cols + 1)
      const rows = Math.floor((500 - top - 30) / 48)
      const windows = Array.from({ length: rows }, (_, j) =>
        Array.from({ length: cols }, (_, i) => {
          const wx = r(x + gap + i * (28 + gap))
          const wy = top + 28 + j * 48
          return `M ${wx} ${wy} H ${wx + 28} V ${wy + 26} H ${wx} Z`
        }).join(' '),
      ).join(' ')
      p.group(name, [p.rect({ name: `Thân ${name}`, x, y: top, w, h: 500 - top, fill: body }), p.path({ name: `Cửa sổ ${name}`, d: windows, fill: glass })])
    }
    tower('Toà thấp trái', 1310, 270, 130, '#7fa8ee', '#e9f1ff')
    tower('Toà chính', 1450, 90, 200, navy, '#8fb6f7')
    tower('Toà giữa', 1660, 190, 140, blue, '#d5e5ff')
    tower('Toà thấp phải', 1810, 320, 110, '#7fa8ee', '#e9f1ff')
    p.path({ name: 'Ăng ten', d: 'M 1550 90 L 1550 36', stroke: navy, strokeWidth: 8, round: true })
    for (const [i, x] of [1295, 1650, 1805].entries()) p.group(`Cây ${i + 1}`, [p.rect({ name: `Gốc cây ${i + 1}`, x: x - 5, y: 455, w: 10, h: 45, fill: '#6b4a34' }), p.circle({ name: `Tán cây ${i + 1}`, cx: x, cy: 440, r: 34, fill: '#2fa66f' })])
    p.rect({ name: 'Mặt đất', x: 1220, y: 500, w: 700, h: 40, fill: navy })
    p.polygon({ name: 'Mảng chéo', points: [[0, 0], [64, 0], [24, 540], [0, 540]], fill: blue })
    p.polygon({ name: 'Vệt chéo', points: [[78, 0], [94, 0], [54, 540], [38, 540]], fill: sky })

    logoBox(p, 130, 52, 180, 76, blue, bg, 32)
    mid(p, 90, { name: 'Tên công ty', x: 336, w: 800, text: 'Công ty Cổ phần Hải Đăng Việt', font: 'bevietnam', weight: 600, size: 34, color: navy, on: bg })
    p.text({ name: 'Tiêu đề', x: 126, y: 166, w: 1100, text: 'CHÀO MỪNG QUÝ ĐỐI TÁC', font: 'montserrat', weight: 800, size: 72, color: navy, on: bg, lines: 1 })
    p.rect({ name: 'Nền tên đoàn', x: 130, y: 288, w: 940, h: 104, radius: 16, fill: blue })
    mid(p, 340, { name: 'Tên đoàn khách', x: 150, w: 900, text: 'Đoàn công tác Tập đoàn Sông Xanh', font: 'bevietnam', weight: 700, size: 44, color: '#ffffff', on: blue, align: 'center' })
    p.text({ name: 'Lịch đón', x: 130, y: 424, w: 1000, text: 'Phòng họp tầng 8  •  09:00 hôm nay', font: 'bevietnam', weight: 500, size: 36, color: '#40537a', on: bg, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- restaurant */

const restaurant: TemplateDesign = {
  slug: 'welcome-restaurant-table-portrait',
  title: 'Nhà hàng – Bàn tiệc đã sẵn',
  category: 'welcome',
  size: 'portrait',
  tags: ['chào mừng', 'nhà hàng', 'quán ăn', 'đặt bàn', 'restaurant'],
  description: 'Bàn ăn nhìn từ trên xuống với đĩa sứ, dao nĩa và cành lá trên nền đất nung.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const bg = '#f3e6d3'
    const clay = '#a8432a'
    const ink = '#3a1f17'
    const olive = '#6d7a3a'
    const p = doc.page('Nhà hàng', { type: 'solid', color: bg })
    p.rect({ name: 'Khăn trải bàn', x: 0, y: 700, w: 1080, h: 900, fill: clay })
    p.path({ name: 'Sọc khăn', d: 'M 0 740 H 1080 M 0 1560 H 1080', stroke: '#f3e6d3', strokeWidth: 8, dash: [26, 18] })
    // plate
    p.circle({ name: 'Bóng đĩa', cx: 556, cy: 1170, r: 330, fill: '#8a321d' })
    p.circle({ name: 'Đĩa lớn', cx: 540, cy: 1150, r: 330, fill: '#fffaf0' })
    p.path({ name: 'Viền men', d: ringPath(540, 1150, 300, 288), fill: '#2f5d73' })
    p.path({ name: 'Chấm men', d: Array.from({ length: 28 }, (_, i) => circlePath(r(540 + 268 * Math.cos(rad((i * 360) / 28))), r(1150 + 268 * Math.sin(rad((i * 360) / 28))), 7)).join(' '), fill: '#2f5d73' })
    p.circle({ name: 'Lòng đĩa', cx: 540, cy: 1150, r: 214, fill: '#f6ecd9' })
    // napkin with sprig
    p.polygon({ name: 'Khăn ăn', points: [[540, 985], [705, 1150], [540, 1315], [375, 1150]], fill: '#e6c9a0' })
    p.path({ name: 'Cành hương thảo', d: 'M 435 1255 Q 540 1160 650 1050', stroke: '#4b5a26', strokeWidth: 9, round: true })
    p.path({
      name: 'Lá hương thảo',
      d: [0, 1, 2, 3, 4, 5].map((i) => {
        const x = 462 + i * 34
        const y = 1230 - i * 33
        return `${leaf(x, y, -100, 66, 14)} ${leaf(x, y, 12, 66, 14)}`
      }).join(' '),
      fill: olive,
    })
    // cutlery
    p.group('Nĩa', [
      p.path({ name: 'Răng nĩa', d: 'M 108 960 V 1075 M 134 960 V 1075 M 160 960 V 1075', stroke: '#f1e9da', strokeWidth: 14, round: true }),
      p.path({ name: 'Cổ nĩa', d: 'M 101 1065 H 167 Q 167 1120 142 1130 L 126 1130 Q 101 1120 101 1065 Z', fill: '#f1e9da' }),
      p.rect({ name: 'Cán nĩa', x: 120, y: 1120, w: 28, h: 260, radius: 14, fill: '#f1e9da' }),
    ])
    p.group('Dao', [
      p.path({ name: 'Lưỡi dao', d: 'M 935 955 C 990 990 988 1100 970 1170 L 935 1170 Z', fill: '#f1e9da' }),
      p.rect({ name: 'Cán dao', x: 935, y: 1150, w: 30, h: 230, radius: 15, fill: '#f1e9da' }),
    ])
    // glass from above
    p.circle({ name: 'Miệng ly', cx: 935, cy: 842, r: 80, fill: '#e9d7c0' })
    p.circle({ name: 'Nước trong ly', cx: 935, cy: 842, r: 62, fill: '#8f2238' })
    p.path({ name: 'Ánh ly', d: 'M 898 820 Q 912 798 940 794', stroke: '#ffffff', strokeWidth: 10, round: true })
    // candle from above
    p.circle({ name: 'Đế nến', cx: 140, cy: 842, r: 66, fill: '#d9a441' })
    p.circle({ name: 'Nến', cx: 140, cy: 842, r: 42, fill: '#fff4d6' })
    p.path({ name: 'Ngọn lửa', d: 'M 140 808 C 170 842 162 862 140 864 C 118 862 112 842 140 808 Z', fill: '#e8661f' })
    // olive sprigs at the top corners
    p.path({ name: 'Cành lá trên', d: 'M -20 90 Q 100 110 190 220 M 1100 90 Q 980 110 890 220', stroke: olive, strokeWidth: 9, round: true })
    p.path({
      name: 'Lá trên',
      d: [[40, 106, -40], [50, 108, 80], [104, 132, -20], [112, 138, 100], [158, 182, 10], [188, 218, 55]]
        .map(([x, y, a]) => `${leaf(x, y, a, 80, 24)} ${leaf(1080 - x, y, 180 - a, 80, 24)}`)
        .join(' '),
      fill: olive,
    })

    p.circle({ name: 'Khung logo', cx: 540, cy: 130, r: 84, fill: bg, stroke: clay, strokeWidth: 3, dash: [10, 9] })
    mid(p, 130, { name: 'Chữ logo', x: 456, w: 168, text: 'LOGO', font: 'lora', weight: 700, size: 38, color: clay, on: bg, align: 'center', spacing: 120 })
    p.text({ name: 'Chào mừng', x: 60, y: 270, w: 960, text: 'Mời bạn vào', font: 'dancing', weight: 700, size: 150, color: clay, on: bg, align: 'center', lines: 1 })
    p.text({ name: 'Tên nhà hàng', x: 60, y: 470, w: 960, text: 'Bếp Nhà Sen', font: 'lora', weight: 700, size: 112, color: ink, on: bg, align: 'center', lines: 1 })
    mid(p, 650, { name: 'Phụ đề', x: 60, w: 960, text: 'Cơm quê thơm lửa mỗi ngày', font: 'lora', italic: true, size: 44, color: ink, on: bg, align: 'center' })
    mid(p, 1680, { name: 'Hướng dẫn', x: 60, w: 960, text: 'Vui lòng chờ lễ tân xếp bàn', font: 'lora', weight: 700, size: 52, color: ink, on: bg, align: 'center' })
    p.line({ name: 'Đường kẻ', x1: 420, y1: 1747, x2: 660, y2: 1747, color: clay, width: 4 })
    mid(p, 1815, { name: 'Đặt bàn', x: 60, w: 960, text: 'Đặt bàn: 0900 000 000', font: 'lora', size: 44, color: clay, on: bg, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- showroom wide */

const showroom: TemplateDesign = {
  slug: 'welcome-showroom-furniture-wide',
  title: 'Showroom nội thất – Dải rộng',
  category: 'welcome',
  size: 'wide',
  tags: ['chào mừng', 'showroom', 'nội thất', 'trưng bày', 'màn ghép'],
  description: 'Dải màn ghép với góc phòng khách gồm sofa, đèn cây, tranh treo và chậu cây.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 3840, height: 1080, unit: 'px' })
    const bg = '#e9e0d1'
    const ink = '#26312b'
    const rust = '#b4532a'
    const green = '#2f4a3c'
    const p = doc.page('Showroom', { type: 'solid', color: bg })
    p.rect({ name: 'Mảng tường xanh', x: 2080, y: 0, w: 1760, h: 860, fill: green })
    p.rect({ name: 'Sàn gỗ', x: 0, y: 860, w: 3840, h: 220, fill: '#c9a57b' })
    p.path({ name: 'Vân sàn', d: `M 0 862 H 3840 M 0 935 H 3840 M 0 1010 H 3840 ${Array.from({ length: 12 }, (_, i) => `M ${180 + i * 330} 862 V 935 M ${340 + i * 330} 935 V 1010 M ${80 + i * 330} 1010 V 1080`).join(' ')}`, stroke: '#a9855c', strokeWidth: 4 })
    p.ellipse({ name: 'Thảm', x: 2380, y: 880, w: 1060, h: 150, fill: '#eadfc9' })
    // window arch on the green wall
    p.path({ name: 'Cửa vòm sáng', d: arch(2180, 420, 110, 860), fill: '#f4c98a' })
    p.path({ name: 'Khung cửa', d: `M 2390 110 V 860 M 2180 460 H 2600 M 2180 660 H 2600`, stroke: green, strokeWidth: 14 })
    // paintings
    p.group('Tranh lớn', [
      p.rect({ name: 'Khung tranh lớn', x: 2670, y: 130, w: 380, h: 290, fill: '#f6f0e4' }),
      p.circle({ name: 'Mặt trời tranh', cx: 2940, cy: 232, r: 54, fill: rust }),
      p.path({ name: 'Đồi tranh', d: 'M 2696 394 L 2696 330 Q 2775 240 2860 320 Q 2940 390 3024 300 L 3024 394 Z', fill: '#6f8a62' }),
    ])
    p.group('Tranh nhỏ', [
      p.rect({ name: 'Khung tranh nhỏ', x: 3085, y: 190, w: 190, h: 250, fill: '#f6f0e4' }),
      p.path({ name: 'Cung tranh', d: arch(3112, 136, 224, 410), fill: '#e0a34a' }),
    ])
    // sofa
    p.group('Sofa', [
      p.path({ name: 'Chân sofa', d: 'M 2570 880 L 2550 940 M 3250 880 L 3270 940', stroke: '#5a3a24', strokeWidth: 28, round: true }),
      p.rect({ name: 'Lưng sofa', x: 2520, y: 520, w: 780, h: 300, radius: 70, fill: rust }),
      p.rect({ name: 'Đệm ngồi', x: 2540, y: 720, w: 740, h: 170, radius: 34, fill: '#c9663a' }),
      p.path({ name: 'Đường may', d: 'M 2910 560 V 720 M 2910 740 V 876', stroke: '#8f3d1b', strokeWidth: 6, round: true }),
      p.rect({ name: 'Tay trái', x: 2440, y: 650, w: 150, h: 250, radius: 60, fill: '#9f4521' }),
      p.rect({ name: 'Tay phải', x: 3230, y: 650, w: 150, h: 250, radius: 60, fill: '#9f4521' }),
      p.rect({ name: 'Gối vàng', x: 2610, y: 610, w: 180, h: 150, radius: 40, angle: -10, fill: '#e8b04b' }),
      p.rect({ name: 'Gối kem', x: 3050, y: 610, w: 180, h: 150, radius: 40, angle: 9, fill: '#f1e4cb' }),
    ])
    // floor lamp
    p.group('Đèn cây', [
      p.path({ name: 'Thân đèn', d: 'M 3540 930 L 3540 420 C 3540 300 3440 280 3370 320', stroke: '#e8d9b8', strokeWidth: 16, round: true }),
      p.ellipse({ name: 'Đế đèn', x: 3470, y: 910, w: 140, h: 40, fill: '#e8d9b8' }),
      p.path({ name: 'Chao đèn', d: 'M 3300 420 C 3300 320 3340 286 3390 290 C 3440 296 3465 340 3465 420 Z', fill: '#f2c45a' }),
    ])
    potPlant(p, 'Cây cảnh', 3690, 960, 1.35, '#8fbf7a', '#b9d99a', '#d9cbb0', '#f1e6d0')
    // side table with vase
    p.group('Bàn tròn', [
      p.path({ name: 'Chân bàn', d: 'M 2250 740 V 930 M 2190 930 H 2310', stroke: '#e8d9b8', strokeWidth: 16, round: true }),
      p.rect({ name: 'Mặt bàn', x: 2140, y: 720, w: 220, h: 26, radius: 13, fill: '#e8d9b8' }),
      p.path({ name: 'Bình gốm', d: 'M 2230 720 C 2180 690 2200 640 2236 620 L 2232 580 H 2268 L 2264 620 C 2300 640 2320 690 2270 720 Z', fill: '#e0a34a' }),
      p.path({ name: 'Cành khô', d: 'M 2250 580 Q 2240 500 2200 450 M 2252 580 Q 2270 480 2320 440 M 2250 560 Q 2252 500 2260 410', stroke: '#f1e4cb', strokeWidth: 6, round: true }),
    ])

    logoBox(p, 220, 110, 300, 120, rust, bg, 46, 'quicksand')
    p.text({ name: 'Chào mừng', x: 212, y: 280, w: 1750, text: 'CHÀO MỪNG ĐẾN VỚI', font: 'quicksand', weight: 700, size: 84, spacing: 80, color: rust, on: bg, lines: 1 })
    p.text({ name: 'Tên showroom', x: 206, y: 455, w: 1850, text: 'NHÀ GỖ AN YÊN', font: 'oswald', weight: 700, size: 230, color: ink, on: bg, lines: 1 })
    p.text({ name: 'Mô tả', x: 220, y: 750, w: 1750, text: 'Mời quý khách tham quan và ngồi thử thoải mái', font: 'quicksand', weight: 600, size: 58, color: ink, on: bg, lines: 1 })
    mid(p, 972, { name: 'Địa chỉ web', x: 220, w: 1200, text: 'anyen.example  •  0900 000 000', font: 'quicksand', weight: 700, size: 50, color: '#26180c', on: ['#c9a57b'] })
    return doc
  },
}

/* ---------------------------------------------------------------- school */

const school: TemplateDesign = {
  slug: 'welcome-school-first-day-2k',
  title: 'Trường học – Ngày đầu đến lớp',
  category: 'welcome',
  size: '2k',
  tags: ['chào mừng', 'trường học', 'mầm non', 'tiểu học', 'khai giảng', 'học sinh'],
  description: 'Ngôi trường mái đỏ, dây cờ và bút chì màu chào các bé đến lớp.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const sky = '#bfe8ff'
    const ink = '#173a6b'
    const red = '#e4572e'
    const sun = '#ffc531'
    const p = doc.page('Ngày đầu đến lớp', { type: 'solid', color: sky })
    const cloud = (name: string, x: number, y: number, k: number): void => {
      p.path({ name, d: `${circlePath(x, y, 60 * k)} ${circlePath(x + 70 * k, y - 34 * k, 76 * k)} ${circlePath(x + 150 * k, y, 58 * k)} M ${x} ${y} V ${y + 60 * k} H ${x + 150 * k} V ${y} Z`, fill: '#ffffff' })
    }
    cloud('Mây trái', 1120, 880, 0.9)
    cloud('Mây phải', 1560, 400, 0.9)
    // sun
    p.circle({ name: 'Mặt trời', cx: 2300, cy: 410, r: 105, fill: sun })
    p.path({ name: 'Tia nắng', d: Array.from({ length: 12 }, (_, i) => { const a = rad(i * 30); return `M ${r(2300 + 135 * Math.cos(a))} ${r(410 + 135 * Math.sin(a))} L ${r(2300 + 185 * Math.cos(a))} ${r(410 + 185 * Math.sin(a))}` }).join(' '), stroke: sun, strokeWidth: 18, round: true })
    // bunting
    p.path({ name: 'Dây cờ', d: 'M -20 20 Q 640 190 1280 30 Q 1920 190 2580 20', stroke: ink, strokeWidth: 6 })
    const flagColors = [red, sun, '#2fa66f', '#7b5cd6']
    flagColors.forEach((color, c) => {
      const d = Array.from({ length: 22 }, (_, i) => i).filter((i) => i % 4 === c).map((i) => {
        const x = 40 + i * 116
        const half = x < 1280 ? (x + 20) / 1300 : (x - 1280) / 1300
        const y0 = x < 1280 ? 20 : 30
        const y2 = x < 1280 ? 30 : 20
        const y = r((1 - half) ** 2 * y0 + 2 * (1 - half) * half * 190 + half ** 2 * y2)
        return `M ${x - 40} ${y} L ${x + 40} ${y} L ${x} ${y + 92} Z`
      }).join(' ')
      p.path({ name: `Cờ màu ${c + 1}`, d, fill: color })
    })
    // hills
    p.path({ name: 'Đồi cỏ', d: 'M 0 1200 Q 620 1060 1280 1130 Q 1950 1200 2560 1090 L 2560 1440 L 0 1440 Z', fill: '#6cc24a' })
    // school
    const sx = 1450
    p.rect({ name: 'Toà trường', x: sx, y: 760, w: 900, h: 420, fill: '#fff1d0' })
    p.polygon({ name: 'Mái chính', points: [[sx - 40, 770], [sx + 150, 650], [sx + 750, 650], [sx + 940, 770]], fill: red })
    p.rect({ name: 'Khối giữa', x: sx + 300, y: 620, w: 300, h: 560, fill: '#ffdf9a' })
    p.polygon({ name: 'Mái giữa', points: [[sx + 260, 630], [sx + 450, 470], [sx + 640, 630]], fill: '#c63d1c' })
    p.circle({ name: 'Đồng hồ', cx: sx + 450, cy: 715, r: 62, fill: '#ffffff', stroke: ink, strokeWidth: 10 })
    p.path({ name: 'Kim đồng hồ', d: `M ${sx + 450} 678 V 715 L ${sx + 478} 730`, stroke: ink, strokeWidth: 9, round: true })
    p.path({ name: 'Cửa ra vào', d: arch(sx + 380, 140, 930, 1180), fill: ink })
    const windows = [[50, 830], [180, 830], [650, 830], [780, 830], [50, 1000], [180, 1000], [650, 1000], [780, 1000]]
    p.path({ name: 'Cửa sổ', d: windows.map(([x, y]) => `M ${sx + x} ${y} h 80 v 100 h -80 Z`).join(' '), fill: '#5fb4e8' })
    p.path({ name: 'Song cửa', d: windows.map(([x, y]) => `M ${sx + x + 40} ${y} V ${y + 100} M ${sx + x} ${y + 50} H ${sx + x + 80}`).join(' '), stroke: '#ffffff', strokeWidth: 7 })
    for (const [i, x] of [1370, 2440].entries()) p.group(`Cây ${i + 1}`, [p.rect({ name: `Thân cây ${i + 1}`, x: x - 16, y: 1040, w: 32, h: 150, fill: '#8a5a32' }), p.circle({ name: `Tán cây ${i + 1}`, cx: x, cy: 990, r: 95, fill: '#2f9a55' }), p.path({ name: `Quả ${i + 1}`, d: `${circlePath(x - 40, 970, 14)} ${circlePath(x + 34, 950, 14)} ${circlePath(x + 14, 1030, 14)}`, fill: red })])
    // pencils standing in the grass
    ;[red, sun, '#7b5cd6'].forEach((color, i) => {
      const x = 170 + i * 120
      const top = 1180 + (i === 1 ? -40 : 0)
      p.group(`Bút chì ${i + 1}`, [
        p.rect({ name: `Thân bút ${i + 1}`, x, y: top + 80, w: 76, h: 1440 - top - 80, fill: color }),
        p.polygon({ name: `Đầu gỗ ${i + 1}`, points: [[x, top + 80], [x + 38, top - 10], [x + 76, top + 80]], fill: '#f3cf9a' }),
        p.polygon({ name: `Ngòi ${i + 1}`, points: [[x + 24, top + 24], [x + 38, top - 10], [x + 52, top + 24]], fill: ink }),
      ])
    })

    p.text({ name: 'Chào mừng', x: 170, y: 330, w: 1300, text: 'Chào mừng', font: 'baloo', weight: 800, size: 210, color: ink, on: sky, lines: 1 })
    p.text({ name: 'Các bé', x: 170, y: 575, w: 1300, text: 'các bé đến lớp!', font: 'baloo', weight: 800, size: 150, color: '#a8321a', on: sky, lines: 1 })
    p.text({ name: 'Lời nhắn', x: 176, y: 830, w: 1100, text: 'Mỗi ngày đến trường\nlà một ngày thật vui', font: 'patrick', size: 80, color: ink, on: sky, lh: 1.25, lines: 2 })
    p.rect({ name: 'Bảng tên trường', x: 580, y: 1228, w: 1400, h: 130, radius: 65, fill: ink })
    mid(p, 1293, { name: 'Tên trường', x: 600, w: 1360, text: 'Trường Mầm non Hạt Dẻ  •  Năm học mới', font: 'baloo', weight: 700, size: 62, color: '#ffffff', on: ink, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- clinic */

const clinic: TemplateDesign = {
  slug: 'welcome-clinic-care-square',
  title: 'Phòng khám – Ân cần đón tiếp',
  category: 'welcome',
  size: 'square',
  tags: ['chào mừng', 'phòng khám', 'nha khoa', 'y tế', 'sức khỏe', 'clinic'],
  description: 'Trái tim và ống nghe trên nền xanh bạc hà, kèm hướng dẫn lấy số.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const bg = '#dff4ee'
    const teal = '#0b5f5a'
    const coral = '#f2735f'
    const p = doc.page('Phòng khám', { type: 'solid', color: bg })
    p.circle({ name: 'Mảng tròn trên', cx: 1040, cy: 40, r: 230, fill: '#c3ebe0' })
    p.circle({ name: 'Mảng tròn dưới', cx: 40, cy: 880, r: 200, fill: '#c3ebe0' })
    p.circle({ name: 'Nền tim', cx: 540, cy: 650, r: 215, fill: '#ffffff' })
    p.path({ name: 'Lá trái', d: [[330, 760, -165], [342, 720, -130], [336, 800, 165]].map(([x, y, a]) => leaf(x, y, a, 150, 44)).join(' '), fill: '#6cc3a4' })
    p.path({ name: 'Lá phải', d: [[750, 760, -15], [738, 720, -50], [744, 800, 15]].map(([x, y, a]) => leaf(x, y, a, 150, 44)).join(' '), fill: '#6cc3a4' })
    p.path({ name: 'Trái tim', d: 'M 540 790 C 460 735 385 670 385 595 C 385 535 428 500 475 500 C 505 500 528 516 540 542 C 552 516 575 500 605 500 C 652 500 695 535 695 595 C 695 670 620 735 540 790 Z', fill: coral })
    p.path({ name: 'Nhịp tim', d: 'M 400 640 H 475 L 505 590 L 545 695 L 578 618 L 595 640 H 682', stroke: '#ffffff', strokeWidth: 15, round: true })
    p.path({ name: 'Dây ống nghe', d: 'M 305 520 C 285 640 300 700 365 705 C 430 700 450 640 430 520 M 365 705 C 365 880 520 910 640 860 C 720 825 760 780 762 720', stroke: teal, strokeWidth: 17, round: true })
    p.path({ name: 'Tai nghe', d: `${circlePath(305, 512, 19)} ${circlePath(430, 512, 19)}`, fill: teal })
    p.circle({ name: 'Mặt ống nghe', cx: 762, cy: 686, r: 48, fill: teal })
    p.circle({ name: 'Tâm ống nghe', cx: 762, cy: 686, r: 24, fill: '#9fd8c9' })
    p.path({ name: 'Dấu cộng lớn', d: 'M 845 450 h 34 v 34 h 34 v 34 h -34 v 34 h -34 v -34 h -34 v -34 h 34 Z', fill: coral })
    p.path({ name: 'Dấu cộng nhỏ', d: 'M 196 462 h 22 v 22 h 22 v 22 h -22 v 22 h -22 v -22 h -22 v -22 h 22 Z', fill: '#3aa88f' })

    logoBox(p, 440, 60, 200, 84, teal, bg, 32, 'quicksand')
    p.text({ name: 'Tiêu đề', x: 60, y: 180, w: 960, text: 'Xin chào quý khách', font: 'quicksand', weight: 700, size: 82, color: teal, on: bg, align: 'center', lines: 1 })
    p.text({ name: 'Tên phòng khám', x: 60, y: 305, w: 960, text: 'Phòng khám Đa khoa Mầm Xanh', font: 'bevietnam', weight: 500, size: 44, color: '#1c4a47', on: bg, align: 'center', lines: 1 })
    p.rect({ name: 'Thanh hướng dẫn', x: 90, y: 920, w: 900, h: 106, radius: 53, fill: teal })
    mid(p, 973, { name: 'Hướng dẫn', x: 110, w: 860, text: 'Vui lòng lấy số tại quầy lễ tân', font: 'bevietnam', weight: 700, size: 44, color: '#ffffff', on: teal, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- café door */

const cafe: TemplateDesign = {
  slug: 'welcome-cafe-open-door-portrait',
  title: 'Quán cà phê – Mời vào',
  category: 'welcome',
  size: 'portrait',
  tags: ['chào mừng', 'quán cà phê', 'mở cửa', 'tiệm', 'cafe', 'open'],
  description: 'Mái hiên sọc, cửa kính treo biển Đang mở và hai chậu cây.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const bg = '#f7d9a8'
    const brown = '#4a2514'
    const teal = '#1f6f6b'
    const cream = '#fff6e6'
    const red = '#c4432b'
    const p = doc.page('Mời vào', { type: 'solid', color: bg })
    // awning
    p.rect({ name: 'Nền mái hiên', x: 0, y: 0, w: 1080, h: 190, fill: cream })
    p.path({ name: 'Sọc mái hiên', d: [0, 2, 4, 6].map((i) => `M ${(i * 1080) / 8} 0 h 135 v 190 h -135 Z`).join(' '), fill: red })
    p.path({ name: 'Diềm đỏ', d: [0, 2, 4, 6].map((i) => { const x = i * 135; return `M ${x} 188 C ${x} 280 ${x + 135} 280 ${x + 135} 188 Z` }).join(' '), fill: red })
    p.path({ name: 'Diềm kem', d: [1, 3, 5, 7].map((i) => { const x = i * 135; return `M ${x} 188 C ${x} 280 ${x + 135} 280 ${x + 135} 188 Z` }).join(' '), fill: cream })
    // door
    p.path({ name: 'Khung cửa', d: arch(220, 640, 700, 1720), fill: brown })
    p.path({ name: 'Cánh cửa', d: arch(255, 570, 735, 1720), fill: teal })
    p.path({ name: 'Kính cửa', d: arch(315, 450, 800, 1420), fill: '#bfe3dc' })
    p.path({ name: 'Ánh kính', d: 'M 360 1110 L 460 940 M 380 1180 L 420 1112', stroke: '#ffffff', strokeWidth: 16, round: true })
    p.rect({ name: 'Ô dưới trái', x: 315, y: 1470, w: 205, h: 190, radius: 14, fill: '#175955' })
    p.rect({ name: 'Ô dưới phải', x: 560, y: 1470, w: 205, h: 190, radius: 14, fill: '#175955' })
    p.circle({ name: 'Tay nắm', cx: 782, cy: 1445, r: 24, fill: '#f2b84b' })
    // hanging sign
    p.path({ name: 'Dây treo biển', d: 'M 430 1060 L 540 940 L 650 1060', stroke: brown, strokeWidth: 8, round: true })
    p.circle({ name: 'Đinh treo', cx: 540, cy: 940, r: 14, fill: brown })
    p.rect({ name: 'Biển treo', x: 350, y: 1055, w: 380, h: 190, radius: 26, fill: cream, stroke: red, strokeWidth: 10 })
    mid(p, 1118, { name: 'Chữ đang', x: 370, w: 340, text: 'ĐANG', font: 'quicksand', weight: 700, size: 46, spacing: 200, color: brown, on: cream, align: 'center' })
    mid(p, 1190, { name: 'Chữ mở cửa', x: 360, w: 360, text: 'MỞ CỬA', font: 'quicksand', weight: 700, size: 70, color: red, on: cream, align: 'center' })
    // cup on the glass
    p.group('Tách cà phê', [
      p.path({ name: 'Quai tách', d: 'M 610 1318 C 668 1312 668 1370 600 1372', stroke: brown, strokeWidth: 14, round: true }),
      p.path({ name: 'Thân tách', d: 'M 465 1300 H 615 Q 610 1388 540 1390 Q 470 1388 465 1300 Z', fill: brown }),
      p.path({ name: 'Hơi nóng', d: 'M 510 1285 q -18 -18 0 -36 M 548 1285 q -18 -18 0 -36 M 586 1285 q -18 -18 0 -36', stroke: brown, strokeWidth: 8, round: true }),
    ])
    p.rect({ name: 'Vỉa hè', x: 0, y: 1720, w: 1080, h: 200, fill: brown })
    p.rect({ name: 'Bậc thềm', x: 180, y: 1700, w: 720, h: 44, radius: 10, fill: '#d9a36a' })
    potPlant(p, 'Chậu trái', 125, 1735, 1.05, '#2f7a45', '#5fa85a', '#c4622f', '#dd7a44')
    potPlant(p, 'Chậu phải', 955, 1735, 1.05, '#2f7a45', '#5fa85a', '#c4622f', '#dd7a44')

    p.text({ name: 'Chào bạn', x: 60, y: 300, w: 960, text: 'Chào bạn ghé', font: 'quicksand', weight: 700, size: 76, color: brown, on: bg, align: 'center', lines: 1 })
    p.text({ name: 'Tên quán', x: 60, y: 420, w: 960, text: 'Tiệm Nắng', font: 'pacifico', size: 160, color: red, on: bg, align: 'center', lines: 1 })
    mid(p, 1780, { name: 'Giờ mở', x: 60, w: 960, text: 'Mở cửa 07:00 – 22:00', font: 'quicksand', weight: 700, size: 52, color: cream, on: brown, align: 'center' })
    mid(p, 1842, { name: 'Wifi', x: 60, w: 960, text: 'Wi-Fi: TiemNang  •  Mật khẩu: 88888888', font: 'quicksand', weight: 600, size: 38, color: '#f7d9a8', on: brown, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- VIP guests */

const vip: TemplateDesign = {
  slug: 'welcome-vip-guests-deco-landscape',
  title: 'Đón khách quý – Quạt vàng',
  category: 'welcome',
  size: 'landscape',
  tags: ['chào mừng', 'khách quý', 'đại biểu', 'hội nghị', 'sự kiện', 'vip'],
  description: 'Hoạ tiết quạt vàng đối xứng trên nền rượu vang, giữa là tên đoàn khách.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const bg = '#4a0f24'
    const gold = '#e6c27a'
    const cream = '#fdf3e1'
    const p = doc.page('Khách quý', { type: 'solid', color: bg })
    const fan = (name: string, cx: number, cy: number, R: number, from: number): void => {
      const point = (radius: number, a: number): string => `${r(cx + radius * Math.cos(rad(a)))} ${r(cy + radius * Math.sin(rad(a)))}`
      const rays = Array.from({ length: 9 }, (_, i) => `M ${point(R * 0.22, from + i * 11.25)} L ${point(R, from + i * 11.25)}`).join(' ')
      const arcs = [1, 0.78, 0.5, 0.22].map((k) => {
        const radius = R * k
        const c = radius * 0.5523
        const dx = from === 0 || from === 270 ? 1 : -1
        const dy = from === 0 || from === 90 ? 1 : -1
        return `M ${cx + dx * radius} ${cy} C ${cx + dx * radius} ${r(cy + dy * c)} ${r(cx + dx * c)} ${cy + dy * radius} ${cx} ${cy + dy * radius}`
      }).join(' ')
      p.path({ name, d: `${rays} ${arcs}`, stroke: gold, strokeWidth: 5, round: true })
    }
    fan('Quạt góc trên trái', 0, 0, 380, 0)
    fan('Quạt góc trên phải', 1920, 0, 380, 90)
    fan('Quạt góc dưới phải', 1920, 1080, 380, 180)
    fan('Quạt góc dưới trái', 0, 1080, 380, 270)
    p.rect({ name: 'Khung ngoài', x: 60, y: 60, w: 1800, h: 960, fill: 'rgba(0,0,0,0)', stroke: gold, strokeWidth: 3, opacity: 0.55 })
    const diamond = (name: string, cx: number, cy: number, s: number): void => {
      p.polygon({ name, points: [[cx, cy - s], [cx + s, cy], [cx, cy + s], [cx - s, cy]], fill: gold })
    }
    p.circle({ name: 'Khung logo', cx: 960, cy: 175, r: 85, fill: bg, stroke: gold, strokeWidth: 4, dash: [10, 9] })
    mid(p, 175, { name: 'Chữ logo', x: 875, w: 170, text: 'LOGO', font: 'montserrat', weight: 800, size: 38, color: gold, on: bg, align: 'center', spacing: 160 })
    p.text({ name: 'Tiêu đề', x: 260, y: 315, w: 1400, text: 'NHIỆT LIỆT CHÀO MỪNG', font: 'montserrat', weight: 600, size: 64, spacing: 200, color: gold, on: bg, align: 'center', lines: 1 })
    p.text({ name: 'Đối tượng', x: 260, y: 430, w: 1400, text: 'Quý Khách Hàng', font: 'playfair', weight: 700, italic: true, size: 160, color: cream, on: bg, align: 'center', lines: 1 })
    p.line({ name: 'Kẻ trái', x1: 560, y1: 685, x2: 910, y2: 685, color: gold, width: 4 })
    p.line({ name: 'Kẻ phải', x1: 1010, y1: 685, x2: 1360, y2: 685, color: gold, width: 4 })
    diamond('Hạt giữa', 960, 685, 22)
    diamond('Hạt trái', 920, 685, 11)
    diamond('Hạt phải', 1000, 685, 11)
    p.text({ name: 'Sự kiện', x: 260, y: 740, w: 1400, text: 'đến dự Hội nghị tri ân cuối năm', font: 'playfair', size: 62, color: cream, on: bg, align: 'center', lines: 1 })
    p.text({ name: 'Đơn vị tổ chức', x: 360, y: 876, w: 1200, text: 'Công ty TNHH Thiên Phúc An  •  Sảnh Hoa Sen', font: 'montserrat', weight: 500, size: 36, color: gold, on: bg, align: 'center', lines: 1 })
    return doc
  },
}

const designs: TemplateDesign[] = [hotel, office, restaurant, showroom, school, clinic, cafe, vip]
export default designs
