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

/** A shopping bag with a looped handle; (x, y) is the top-left of the body. */
function bag(p: PageBuilder, name: string, x: number, y: number, w: number, h: number, body: string, side: string, handle: string, angle = 0) {
  const loop = p.path({ name: `${name} - quai`, d: `M ${x + w * 0.28} ${y + 30} C ${x + w * 0.28} ${y - h * 0.3} ${x + w * 0.72} ${y - h * 0.3} ${x + w * 0.72} ${y + 30}`, stroke: handle, strokeWidth: 18, round: true })
  const front = p.polygon({ name: `${name} - thân`, points: [[x, y], [x + w, y], [x + w + 24, y + h], [x - 24, y + h]], fill: body })
  const fold = p.polygon({ name: `${name} - nếp gấp`, points: [[x + w * 0.8, y], [x + w, y], [x + w + 24, y + h], [x + w * 0.74, y + h]], fill: side })
  const holeL = p.circle({ name: `${name} - lỗ trái`, cx: x + w * 0.28, cy: y + 32, r: 14, fill: side })
  const holeR = p.circle({ name: `${name} - lỗ phải`, cx: x + w * 0.72, cy: y + 32, r: 14, fill: side })
  const group = p.group(name, [loop, front, fold, holeL, holeR])
  if (angle) group.set({ angle })
  return group
}

const flash: TemplateDesign = {
  slug: 'sale-flash-weekend-landscape',
  title: 'Giảm giá cuối tuần',
  category: 'sale',
  size: 'landscape',
  tags: ['khuyến mãi', 'giảm giá', 'cuối tuần', 'sale'],
  description: 'Con số giảm giá lớn trong vòng tròn vàng, tiêu đề và thời gian áp dụng bên trái.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const p = doc.page('Khuyến mãi', { type: 'solid', color: '#b3121f' })
    p.circle({ name: 'Quầng ngoài', cx: 1420, cy: 540, r: 520, fill: '#c41a28' })
    p.circle({ name: 'Vòng lớn', cx: 1420, cy: 540, r: 430, fill: '#ffcf33' })
    p.circle({ name: 'Viền đứt', cx: 1420, cy: 540, r: 392, fill: '#ffcf33', stroke: '#8a0d17', strokeWidth: 5, dash: [2, 22] })
    p.star({ name: 'Tia sáng trên', cx: 1795, cy: 175, size: 150, points: 4, innerRatio: 0.3, fill: '#ffffff' })
    p.star({ name: 'Tia sáng dưới', cx: 1010, cy: 930, size: 104, points: 4, innerRatio: 0.3, fill: '#ffcf33' })
    p.star({ name: 'Tia sáng nhỏ', cx: 940, cy: 175, size: 64, points: 4, innerRatio: 0.3, fill: '#ffffff' })
    mid(p, 340, { name: 'Giảm đến', x: 1020, w: 800, text: 'GIẢM ĐẾN', font: 'jakarta', weight: 800, size: 60, color: '#8a0d17', on: '#ffcf33', align: 'center', spacing: 120 })
    mid(p, 545, { name: 'Mức giảm', x: 1020, w: 800, text: '50%', font: 'jakarta', weight: 800, size: 330, color: '#8a0d17', on: '#ffcf33', align: 'center' })
    mid(p, 760, { name: 'Ghi chú mức giảm', x: 1120, w: 600, text: 'hàng trăm sản phẩm', font: 'inter', weight: 600, size: 40, color: '#8a0d17', on: '#ffcf33', align: 'center' })
    p.rect({ name: 'Nhãn cửa hàng', x: 120, y: 150, w: 380, h: 68, radius: 8, fill: '#ffcf33' })
    mid(p, 184, { name: 'Tên cửa hàng', x: 120, w: 380, text: 'NHÀ MÂY STORE', font: 'inter', weight: 800, size: 32, color: '#8a0d17', on: '#ffcf33', align: 'center' })
    p.text({ name: 'Tiêu đề', x: 120, y: 270, w: 880, text: 'GIẢM GIÁ\nCUỐI TUẦN', font: 'jakarta', weight: 800, size: 124, color: '#ffffff', on: '#b3121f', lh: 1.15, lines: 2 })
    p.text({ name: 'Thời gian', x: 124, y: 610, w: 840, text: 'Thứ Sáu đến Chủ Nhật tại toàn cửa hàng', font: 'inter', size: 38, color: '#ffe9ea', on: '#b3121f', lines: 1 })
    p.rect({ name: 'Nút', x: 120, y: 730, w: 460, h: 120, radius: 60, fill: '#ffffff' })
    mid(p, 790, { name: 'Chữ nút', x: 120, w: 460, text: 'MUA NGAY', font: 'inter', weight: 800, size: 46, color: '#b3121f', on: '#ffffff', align: 'center' })
    mid(p, 930, { name: 'Địa chỉ web', x: 124, w: 700, text: 'nhamay.example', font: 'inter', weight: 600, size: 36, color: '#ffe9ea', on: '#b3121f' })
    return doc
  },
}

const summer: TemplateDesign = {
  slug: 'sale-summer-bags-portrait',
  title: 'Xả hàng hè',
  category: 'sale',
  size: 'portrait',
  tags: ['khuyến mãi', 'mùa hè', 'xả hàng', 'thời trang', 'summer sale'],
  description: 'Nền san hô với mặt trời, ba túi mua sắm vẽ tay và mức giảm lớn.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const bg = '#ff6b4a'
    const ink = '#3b0f2e'
    const cream = '#fff3e0'
    const p = doc.page('Xả hàng hè', { type: 'solid', color: bg })
    p.circle({ name: 'Mặt trời', cx: 540, cy: 980, r: 450, fill: '#ffb03a' })
    p.circle({ name: 'Lõi mặt trời', cx: 540, cy: 980, r: 330, fill: '#ffc861' })
    logoSpot(p, 540, 130, 82, ink, cream)
    p.text({ name: 'Tiêu đề', x: 60, y: 275, w: 960, text: 'XẢ HÀNG\nHÈ', font: 'jakarta', weight: 800, size: 176, color: ink, on: bg, align: 'center', lh: 1.08, lines: 2 })
    p.rect({ name: 'Dải thời gian', x: 220, y: 698, w: 640, h: 80, radius: 41, fill: cream })
    mid(p, 738, { name: 'Thời gian', x: 220, w: 640, text: 'Áp dụng 01/06 - 15/06', font: 'inter', weight: 700, size: 40, color: ink, on: cream, align: 'center' })
    bag(p, 'Túi xanh', 130, 1000, 270, 340, '#0f8b8d', '#0a6a6c', '#3b0f2e', -6)
    bag(p, 'Túi kem', 690, 1000, 260, 340, cream, '#f2dcbc', '#3b0f2e', 6)
    bag(p, 'Túi mận', 350, 890, 380, 480, '#7a1f5c', '#5c1445', '#3b0f2e')
    mid(p, 1060, { name: 'Giảm đến', x: 370, w: 310, text: 'GIẢM ĐẾN', font: 'inter', weight: 800, size: 42, color: cream, on: '#7a1f5c', align: 'center' })
    mid(p, 1185, { name: 'Mức giảm', x: 350, w: 350, text: '40%', font: 'jakarta', weight: 800, size: 138, color: '#ffffff', on: '#7a1f5c', align: 'center' })
    p.star({ name: 'Nền giá', cx: 880, cy: 920, size: 280, points: 20, innerRatio: 0.88, fill: '#ffffff' })
    mid(p, 875, { name: 'Chữ chỉ', x: 780, w: 200, text: 'chỉ từ', font: 'inter', weight: 700, size: 36, color: ink, on: '#ffffff', align: 'center' })
    mid(p, 950, { name: 'Giá từ', x: 770, w: 220, text: '89K', font: 'jakarta', weight: 800, size: 84, color: '#c4361a', on: '#ffffff', align: 'center' })
    p.rect({ name: 'Mặt kệ', x: 0, y: 1370, w: 1080, h: 550, fill: ink })
    p.path({ name: 'Sóng biển', d: 'M 0 1372 Q 90 1332 180 1372 Q 270 1412 360 1372 Q 450 1332 540 1372 Q 630 1412 720 1372 Q 810 1332 900 1372 Q 990 1412 1080 1372 L 1080 1420 L 0 1420 Z', fill: ink })
    p.text({ name: 'Ưu đãi', x: 90, y: 1470, w: 900, text: 'Váy, áo thun, dép và phụ kiện đi biển', font: 'inter', weight: 600, size: 42, color: cream, on: ink, align: 'center', lines: 1 })
    p.line({ name: 'Đường kẻ', x1: 240, y1: 1570, x2: 840, y2: 1570, color: '#ffb03a', width: 4, dash: [4, 16], round: true })
    p.rect({ name: 'Nút', x: 240, y: 1630, w: 600, h: 120, radius: 60, fill: '#ffb03a' })
    mid(p, 1690, { name: 'Chữ nút', x: 240, w: 600, text: 'GHÉ CỬA HÀNG', font: 'inter', weight: 800, size: 48, color: ink, on: '#ffb03a', align: 'center' })
    mid(p, 1825, { name: 'Địa chỉ web', x: 90, w: 900, text: 'bienxanh.example', font: 'inter', size: 36, color: cream, on: ink, align: 'center' })
    return doc
  },
}

const tech: TemplateDesign = {
  slug: 'sale-tech-deals-2k',
  title: 'Săn deal công nghệ',
  category: 'sale',
  size: '2k',
  tags: ['khuyến mãi', 'công nghệ', 'điện tử', 'phụ kiện', 'deal'],
  description: 'Ba thẻ sản phẩm với giá cũ, giá mới trên nền xanh đen điểm màu chanh.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const bg = '#0c1230'
    const card = '#171f47'
    const lime = '#c8f53c'
    const soft = '#aab4e0'
    const p = doc.page('Deal công nghệ', { type: 'solid', color: bg })
    p.polygon({ name: 'Dải chéo', points: [[1900, 0], [2560, 0], [2560, 300]], fill: '#2438a8' })
    p.polygon({ name: 'Vệt chanh', points: [[2180, 0], [2290, 0], [2560, 123], [2560, 173]], fill: lime })
    p.text({ name: 'Tên cửa hàng', x: 140, y: 96, w: 900, text: 'ĐIỆN MÁY SAO KHUÊ', font: 'inter', weight: 800, size: 46, color: lime, on: bg, spacing: 160, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 136, y: 180, w: 1700, text: 'SĂN DEAL CÔNG NGHỆ', font: 'jakarta', weight: 800, size: 134, color: '#ffffff', on: bg, lh: 1.15, lines: 1 })
    p.text({ name: 'Thời gian', x: 140, y: 370, w: 1500, text: 'Chỉ trong tuần này, số lượng có hạn', font: 'inter', size: 52, color: soft, on: bg, lines: 1 })

    const cards = [
      { name: 'Tai nghe chụp tai', off: '-35%', was: '990.000đ', now: '640.000đ' },
      { name: 'Đồng hồ thông minh', off: '-30%', was: '1.790.000đ', now: '1.250.000đ' },
      { name: 'Loa không dây', off: '-40%', was: '750.000đ', now: '450.000đ' },
    ]
    cards.forEach((c, i) => {
      const x = 140 + i * 780
      const cx = x + 360
      p.rect({ name: `Thẻ ${i + 1}`, x, y: 490, w: 720, h: 770, radius: 44, fill: card })
      p.circle({ name: `Nền sản phẩm ${i + 1}`, cx, cy: 730, r: 195, fill: '#222c63' })
      if (i === 0) {
        const parts = [
          p.path({ name: 'Vòng đầu', d: `M ${cx - 128} 740 C ${cx - 140} 545 ${cx + 140} 545 ${cx + 128} 740`, stroke: '#eef1ff', strokeWidth: 34, round: true }),
          p.rect({ name: 'Ốp trái', x: cx - 170, y: 710, w: 86, h: 160, radius: 40, fill: lime }),
          p.rect({ name: 'Ốp phải', x: cx + 84, y: 710, w: 86, h: 160, radius: 40, fill: lime }),
          p.rect({ name: 'Đệm trái', x: cx - 96, y: 728, w: 34, h: 124, radius: 17, fill: '#eef1ff' }),
          p.rect({ name: 'Đệm phải', x: cx + 62, y: 728, w: 34, h: 124, radius: 17, fill: '#eef1ff' }),
        ]
        p.group('Hình tai nghe', parts)
      } else if (i === 1) {
        const parts = [
          p.rect({ name: 'Dây đeo', x: cx - 66, y: 560, w: 132, h: 340, radius: 40, fill: '#6f7ee8' }),
          p.rect({ name: 'Núm vặn', x: cx + 112, y: 690, w: 28, h: 62, radius: 10, fill: '#eef1ff' }),
          p.rect({ name: 'Vỏ đồng hồ', x: cx - 125, y: 615, w: 250, h: 230, radius: 66, fill: '#eef1ff' }),
          p.rect({ name: 'Mặt kính', x: cx - 102, y: 638, w: 204, h: 184, radius: 48, fill: '#080c22' }),
          p.path({ name: 'Vòng hoạt động', d: `M ${cx} 668 A 62 62 0 1 1 ${cx - 62} 730`, stroke: lime, strokeWidth: 20, round: true }),
          p.path({ name: 'Kim', d: `M ${cx} 700 L ${cx} 730 L ${cx + 26} 744`, stroke: '#ffffff', strokeWidth: 12, round: true }),
        ]
        p.group('Hình đồng hồ', parts)
      } else {
        const parts = [
          p.rect({ name: 'Thân loa', x: cx - 105, y: 575, w: 210, h: 310, radius: 66, fill: '#eef1ff' }),
          p.circle({ name: 'Màng lớn', cx, cy: 786, r: 72, fill: '#222c63' }),
          p.circle({ name: 'Tâm màng', cx, cy: 786, r: 34, fill: lime }),
          p.circle({ name: 'Loa cao', cx, cy: 648, r: 30, fill: '#222c63' }),
          p.path({ name: 'Sóng trái', d: `M ${cx - 140} 680 Q ${cx - 180} 730 ${cx - 140} 780`, stroke: lime, strokeWidth: 14, round: true }),
          p.path({ name: 'Sóng phải', d: `M ${cx + 140} 680 Q ${cx + 180} 730 ${cx + 140} 780`, stroke: lime, strokeWidth: 14, round: true }),
        ]
        p.group('Hình loa', parts)
      }
      p.rect({ name: `Nhãn giảm ${i + 1}`, x: x + 40, y: 530, w: 168, h: 90, radius: 20, fill: lime })
      mid(p, 575, { name: `Mức giảm ${i + 1}`, x: x + 40, w: 168, text: c.off, font: 'jakarta', weight: 800, size: 52, color: bg, on: lime, align: 'center' })
      mid(p, 990, { name: `Tên sản phẩm ${i + 1}`, x: x + 30, w: 660, text: c.name, font: 'jakarta', weight: 700, size: 56, color: '#ffffff', on: card, align: 'center' })
      const was = mid(p, 1075, { name: `Giá cũ ${i + 1}`, x: x + 30, w: 660, text: c.was, font: 'inter', size: 44, color: soft, on: card, align: 'center' })
      p.line({ name: `Gạch giá cũ ${i + 1}`, x1: cx - was.widest / 2 - 10, y1: 1076, x2: cx + was.widest / 2 + 10, y2: 1076, color: '#ff6b81', width: 5 })
      mid(p, 1175, { name: `Giá mới ${i + 1}`, x: x + 30, w: 660, text: c.now, font: 'jakarta', weight: 800, size: 96, color: lime, on: card, align: 'center' })
    })
    p.rect({ name: 'Thanh dưới', x: 0, y: 1320, w: 2560, h: 120, fill: lime })
    mid(p, 1380, { name: 'Ưu đãi thêm', x: 140, w: 1500, text: 'Trả góp 0% và giao hàng miễn phí nội thành', font: 'inter', weight: 700, size: 48, color: bg, on: lime })
    mid(p, 1380, { name: 'Điện thoại', x: 1720, w: 700, text: 'Hotline 0900 000 000', font: 'inter', weight: 800, size: 48, color: bg, on: lime, align: 'right' })
    return doc
  },
}

/** A takeaway drink with dome lid and straw; (cx, y) is the top of the cup rim. */
function cup(p: PageBuilder, name: string, cx: number, y: number, drink: string, k: number) {
  const x = cx - 130 * k
  const parts = [
    p.path({ name: `${name} - ống hút`, d: at('M 150 20 L 196 -110', x, y, k), stroke: '#8c1c45', strokeWidth: 22 * k, round: true }),
    p.path({ name: `${name} - nắp`, d: at('M 14 6 C 20 -90 240 -90 246 6 Z', x, y, k), fill: '#ffffff', opacity: 0.85 }),
    p.path({ name: `${name} - thân`, d: at('M 6 14 L 254 14 L 220 346 Q 217 372 190 372 L 70 372 Q 43 372 40 346 Z', x, y, k), fill: drink }),
    p.path({ name: `${name} - nhãn`, d: at('M 20 140 L 240 140 L 226 270 L 34 270 Z', x, y, k), fill: '#fff6ec' }),
    p.path({ name: `${name} - vành`, d: at('M 8 0 H 252 Q 266 0 266 14 Q 266 28 252 28 H 8 Q -6 28 -6 14 Q -6 0 8 0 Z', x, y, k), fill: '#ffffff' }),
    p.circle({ name: `${name} - logo`, cx, cy: y + 205 * k, r: 38 * k, fill: '#ff8fab' }),
    ...[[78, 326], [128, 340], [180, 322], [106, 300], [158, 302]].map(([px, py], i) => p.circle({ name: `${name} - trân châu ${i + 1}`, cx: x + px * k, cy: y + py * k, r: 17 * k, fill: '#3a1a14' })),
  ]
  return p.group(name, parts)
}

const bogo: TemplateDesign = {
  slug: 'sale-buy-one-get-one-square',
  title: 'Mua 1 tặng 1',
  category: 'sale',
  size: 'square',
  tags: ['mua 1 tặng 1', 'đồ uống', 'trà sữa', 'cà phê', 'khuyến mãi'],
  description: 'Hai ly trà sữa vẽ minh hoạ cho chương trình mua một tặng một.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const bg = '#ffd9e2'
    const berry = '#8c1c45'
    const p = doc.page('Mua 1 tặng 1', { type: 'solid', color: bg })
    p.path({ name: 'Mảng sóng', d: 'M 0 700 C 220 610 400 780 640 720 C 850 668 960 620 1080 650 L 1080 1080 L 0 1080 Z', fill: '#ff8fab' })
    logoSpot(p, 140, 140, 82, berry, '#ffffff')
    mid(p, 205, { name: 'Mua một', x: 60, w: 960, text: 'MUA 1', font: 'jakarta', weight: 800, size: 160, color: berry, on: bg, align: 'center' })
    mid(p, 424, { name: 'Tặng một', x: 60, w: 960, text: 'TẶNG 1', font: 'jakarta', weight: 800, size: 160, color: '#c0245c', on: bg, align: 'center' })
    cup(p, 'Ly dâu', 395, 645, '#e8587f', 0.86).set({ angle: -7 })
    cup(p, 'Ly trà sữa', 685, 662, '#c98a55', 0.86).set({ angle: 7 })
    p.star({ name: 'Tia trái', cx: 135, cy: 540, size: 92, points: 4, innerRatio: 0.3, fill: berry })
    p.star({ name: 'Tia phải', cx: 940, cy: 520, size: 62, points: 4, innerRatio: 0.3, fill: berry })
    p.circle({ name: 'Con dấu', cx: 915, cy: 790, r: 112, fill: '#ffe45c' })
    mid(p, 750, { name: 'Chữ chỉ', x: 815, w: 200, text: 'chỉ', font: 'inter', weight: 700, size: 38, color: berry, on: '#ffe45c', align: 'center' })
    mid(p, 818, { name: 'Giá', x: 805, w: 220, text: '35K', font: 'jakarta', weight: 800, size: 86, color: berry, on: '#ffe45c', align: 'center' })
    p.rect({ name: 'Khung giờ', x: 150, y: 970, w: 780, h: 80, radius: 40, fill: berry })
    mid(p, 1010, { name: 'Thời gian', x: 150, w: 780, text: 'Thứ Tư hằng tuần, đến 31/12', font: 'inter', weight: 700, size: 38, color: '#ffffff', on: berry, align: 'center' })
    return doc
  },
}

const clearance: TemplateDesign = {
  slug: 'sale-clearance-photo-landscape',
  title: 'Thanh lý đổi mùa',
  category: 'sale',
  size: 'landscape',
  tags: ['thanh lý', 'xả kho', 'đổi mùa', 'thời trang', 'túi'],
  description: 'Ảnh túi mua sắm bên phải, thẻ giá treo và ba mức ưu đãi bên trái.',
  async build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const bg = '#f4efe6'
    const ink = '#1d1b18'
    const mustard = '#f2b705'
    const p = doc.page('Thanh lý', { type: 'solid', color: bg })
    await p.photo({ name: 'Ảnh sản phẩm', file: 'sale-bags.webp', x: 1100, y: 0, w: 820, h: 1080, focusY: 0 })
    p.rect({ name: 'Dải vàng', x: 1076, y: 0, w: 24, h: 1080, fill: mustard })
    p.text({ name: 'Tên cửa hàng', x: 110, y: 90, w: 800, text: 'TỦ ĐỒ NẮNG', font: 'inter', weight: 800, size: 36, color: ink, on: bg, spacing: 260, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 104, y: 180, w: 940, text: 'Thanh lý\nđổi mùa', font: 'fraunces', weight: 800, size: 168, color: ink, on: bg, lh: 1.08, lines: 2 })
    p.line({ name: 'Đường kẻ', x1: 112, y1: 622, x2: 990, y2: 622, color: ink, width: 3 })
    const tiers = [
      ['1 món', '-20%'],
      ['2 món', '-35%'],
      ['3 món', '-50%'],
    ]
    tiers.forEach(([what, off], i) => {
      const x = 110 + i * 300
      const fill = i === 2 ? mustard : '#ffffff'
      p.rect({ name: `Ô ưu đãi ${i + 1}`, x, y: 670, w: 280, h: 230, radius: 20, fill })
      mid(p, 725, { name: `Số món ${i + 1}`, x, w: 280, text: `Mua ${what}`, font: 'inter', weight: 700, size: 38, color: ink, on: fill, align: 'center' })
      mid(p, 825, { name: `Mức giảm ${i + 1}`, x, w: 280, text: off, font: 'jakarta', weight: 800, size: 86, color: ink, on: fill, align: 'center' })
    })
    mid(p, 975, { name: 'Thời gian', x: 112, w: 920, text: 'Đến hết ngày 30/09 hoặc khi hết hàng', font: 'inter', size: 36, color: '#4a463f', on: bg })
    const tag = [
      p.path({ name: 'Dây treo', d: 'M 1100 0 C 1180 40 1110 130 1182 196', stroke: ink, strokeWidth: 6, round: true }),
      p.path({ name: 'Thân thẻ', d: 'M 1182 150 L 1334 264 V 500 Q 1334 524 1310 524 H 1054 Q 1030 524 1030 500 V 264 Z', fill: '#d8341f', shadow: { color: '#00000055', blur: 30, offsetX: 0, offsetY: 14 } }),
      p.circle({ name: 'Lỗ thẻ', cx: 1182, cy: 214, r: 20, fill: bg }),
    ]
    p.group('Thẻ giá', tag)
    mid(p, 315, { name: 'Chữ giảm đến', x: 1040, w: 284, text: 'GIẢM ĐẾN', font: 'inter', weight: 800, size: 38, color: '#ffffff', on: '#d8341f', align: 'center' })
    mid(p, 430, { name: 'Số trên thẻ', x: 1040, w: 284, text: '50%', font: 'jakarta', weight: 800, size: 106, color: '#ffffff', on: '#d8341f', align: 'center' })
    return doc
  },
}

const premium: TemplateDesign = {
  slug: 'sale-premium-gold-portrait',
  title: 'Ưu đãi nước hoa cao cấp',
  category: 'sale',
  size: 'portrait',
  tags: ['cao cấp', 'nước hoa', 'mỹ phẩm', 'quà tặng', 'vàng đen'],
  description: 'Chai nước hoa trên bục trong khung vàng đen sang trọng, kèm huy hiệu giá và chỗ đặt logo.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const bg = '#12100d'
    const gold = '#d9b36a'
    const pale = '#f4e6c4'
    const p = doc.page('Ưu đãi cao cấp', { type: 'solid', color: bg })
    p.rect({ name: 'Khung viền', x: 40, y: 40, w: 1000, h: 1840, fill: bg, stroke: gold, strokeWidth: 3 })
    p.path({ name: 'Vòm cửa', d: 'M 170 1420 V 960 A 370 370 0 0 1 910 960 V 1420 Z', fill: { angle: 90, stops: [[0, '#3a2f1c'], [1, '#1c1811']] }, stroke: gold, strokeWidth: 4 })
    logoSpot(p, 540, 170, 86, gold, bg)
    p.text({ name: 'Tiêu đề', x: 80, y: 272, w: 920, text: 'Hương thơm\nthượng hạng', font: 'fraunces', weight: 600, size: 116, color: pale, on: bg, align: 'center', lh: 1.15, lines: 2 })
    p.star({ name: 'Tia trái', cx: 280, cy: 860, size: 70, points: 4, innerRatio: 0.22, fill: pale })
    p.star({ name: 'Tia phải', cx: 790, cy: 760, size: 46, points: 4, innerRatio: 0.22, fill: pale })
    p.ellipse({ name: 'Mặt bục', x: 260, y: 1286, w: 560, h: 70, fill: '#e8cd8e' })
    p.path({ name: 'Thân bục', d: 'M 260 1321 C 260 1368 820 1368 820 1321 V 1420 H 260 Z', fill: '#8c6a2c' })
    const bottle = [
      p.rect({ name: 'Nắp chai', x: 465, y: 760, w: 150, h: 120, radius: 18, fill: { angle: 0, stops: [[0, '#8c6a2c'], [0.45, '#f4e6c4'], [1, '#a67f38']] } }),
      p.rect({ name: 'Cổ chai', x: 495, y: 876, w: 90, h: 60, fill: gold }),
      p.rect({ name: 'Thân chai', x: 360, y: 930, w: 360, h: 380, radius: 70, fill: { angle: 0, stops: [[0, '#a9671f'], [0.5, '#e9b45a'], [1, '#8f5217']] } }),
      p.rect({ name: 'Vệt sáng', x: 392, y: 975, w: 28, h: 290, radius: 14, fill: '#ffffff', opacity: 0.35 }),
      p.rect({ name: 'Nhãn chai', x: 436, y: 1050, w: 208, h: 150, radius: 6, fill: bg }),
      p.circle({ name: 'Biểu tượng nhãn', cx: 540, cy: 1103, r: 24, fill: bg, stroke: gold, strokeWidth: 5 }),
      p.rect({ name: 'Vạch nhãn', x: 482, y: 1156, w: 116, h: 6, fill: gold }),
    ]
    p.group('Chai nước hoa', bottle)
    p.circle({ name: 'Huy hiệu giá', cx: 850, cy: 1210, r: 140, fill: gold, stroke: bg, strokeWidth: 8 })
    p.circle({ name: 'Vòng huy hiệu', cx: 850, cy: 1210, r: 117, fill: gold, stroke: bg, strokeWidth: 3 })
    mid(p, 1155, { name: 'Chữ chỉ', x: 750, w: 200, text: 'chỉ', font: 'inter', weight: 700, size: 40, color: bg, on: gold, align: 'center' })
    mid(p, 1235, { name: 'Giá', x: 730, w: 240, text: '690K', font: 'fraunces', weight: 800, size: 68, color: bg, on: gold, align: 'center' })
    mid(p, 1520, { name: 'Mức giảm', x: 80, w: 920, text: 'Giảm 30% bộ quà tặng', font: 'jakarta', weight: 800, size: 60, color: gold, on: bg, align: 'center' })
    p.line({ name: 'Đường kẻ', x1: 390, y1: 1600, x2: 690, y2: 1600, color: gold, width: 3 })
    mid(p, 1675, { name: 'Hạn áp dụng', x: 80, w: 920, text: 'Áp dụng từ 15/12 đến 31/12', font: 'inter', weight: 600, size: 44, color: pale, on: bg, align: 'center' })
    mid(p, 1780, { name: 'Tên cửa hàng', x: 80, w: 920, text: 'MAISON LAN HƯƠNG', font: 'inter', weight: 700, size: 36, color: gold, on: bg, align: 'center', spacing: 240 })
    return doc
  },
}

export default [flash, summer, tech, bogo, clearance, premium]
