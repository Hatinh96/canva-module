/**
 * Opening templates: invitation and poster typography. Where a title names a motif (balloons, ribbon, fireworks) it is
 * one flat graphic gesture, not a drawing.
 */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Khai trương', { type: 'solid', color: bg })]
}

/** A text box that must wrap exactly where its own line breaks say. */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.1, lines: text.split('\n').length, ...extra })
}

function rule(p: PageBuilder, x: number, y: number, w: number, color: string, h = 3) {
  p.rect({ name: 'Đường kẻ', x, y, w, h, fill: color })
}

/* ---------------------------------------------------------------- 1. Bóng bay */

const balloons: TemplateDesign = {
  slug: 'opening-bong-bay-landscape',
  title: 'Khai trương bóng bay',
  category: 'opening',
  size: 'landscape',
  tags: ['khai trương', 'bóng bay', 'cửa hàng mới', 'ưu đãi', 'grand opening'],
  description: 'Chữ khai trương lớn bên trái, ba quả bóng tròn phẳng buộc chung một mối bên phải.',
  featured: true,
  build() {
    const cream = '#f4eee2'
    const ink = '#1c1b2a'
    const [doc, p] = start(this.slug, 'landscape', cream)
    // balloons: three flat discs and three hairlines meeting in one point
    const discs: [number, number, number, string, string][] = [
      [1260, 400, 190, '#2342a6', 'Bóng xanh'],
      [1650, 470, 165, '#e5a823', 'Bóng vàng'],
      [1475, 245, 175, '#d4452c', 'Bóng đỏ'],
    ]
    for (const [cx, cy, r] of discs) p.line({ name: 'Dây bóng', x1: cx, y1: cy + r - 6, x2: 1475, y2: 1080, color: ink, width: 3 })
    for (const [cx, cy, r, fill, name] of discs) p.circle({ name, cx, cy, r, fill })

    t(p, 'Tên cửa hàng', 110, 88, 900, 'TIỆM HOA NẮNG MAI', 'montserrat', 34, ink, cream, { weight: 700, spacing: 260 })
    t(p, 'Tiêu đề', 100, 215, 1000, 'Khai\ntrương', 'fraunces', 260, ink, cream, { weight: 500, lh: 0.98 })
    t(p, 'Ưu đãi', 110, 800, 900, 'Giảm 30% ngày đầu tiên', 'montserrat', 52, '#b53520', cream, { weight: 700 })
    rule(p, 110, 900, 900, ink, 2)
    t(p, 'Ngày giờ', 110, 928, 380, '8:00, Chủ Nhật\nngày 20.12', 'montserrat', 34, ink, cream, { weight: 500, lh: 1.25 })
    t(p, 'Địa chỉ', 540, 928, 480, '12 Đường Hoa Sữa\nPhường 3', 'montserrat', 34, ink, cream, { weight: 500, lh: 1.25 })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Cắt băng */

const ribbon: TemplateDesign = {
  slug: 'opening-cat-bang-portrait',
  title: 'Lễ cắt băng khai trương',
  category: 'opening',
  size: 'portrait',
  tags: ['khai trương', 'cắt băng', 'sang trọng', 'đỏ vàng', 'lễ khai trương'],
  description: 'Thiệp mời nền giấy với một dải băng đỏ đã cắt đôi chạy ngang màn dọc.',
  featured: true,
  build() {
    const paper = '#f6f1e8'
    const ink = '#2a1d1a'
    const red = '#b4121f'
    const [doc, p] = start(this.slug, 'portrait', paper)
    t(p, 'Lời mời', 60, 130, 960, 'TRÂN TRỌNG KÍNH MỜI', 'montserrat', 36, ink, paper, { weight: 600, spacing: 340, align: 'center' })
    t(p, 'Tên lễ', 60, 300, 960, 'Lễ cắt băng', 'playfair', 76, ink, paper, { italic: true, align: 'center' })
    t(p, 'Tiêu đề', 40, 430, 1000, 'Khai\ntrương', 'playfair', 250, red, paper, { weight: 500, align: 'center', lh: 1.02 })
    // the ribbon, cut in the middle
    p.polygon({ name: 'Dải băng trái', points: [[0, 1080], [516, 1118], [488, 1158], [524, 1204], [0, 1172]], fill: red })
    p.polygon({ name: 'Dải băng phải', points: [[1080, 1080], [566, 1130], [596, 1170], [556, 1218], [1080, 1172]], fill: red })
    t(p, 'Tên cửa hàng', 60, 1300, 960, 'NỘI THẤT AN GIA', 'montserrat', 60, ink, paper, { weight: 800, spacing: 80, align: 'center' })
    rule(p, 110, 1430, 860, ink, 2)
    t(p, 'Giờ', 110, 1490, 260, '9:00\nsáng', 'playfair', 56, ink, paper, { align: 'center', lh: 1.2 })
    t(p, 'Ngày', 370, 1455, 340, '20.12', 'playfair', 124, red, paper, { weight: 600, align: 'center', lh: 1.2 })
    t(p, 'Thứ', 710, 1490, 260, 'Chủ\nNhật', 'playfair', 56, ink, paper, { align: 'center', lh: 1.2 })
    rule(p, 110, 1668, 860, ink, 2)
    t(p, 'Địa chỉ', 60, 1720, 960, '88 Đại lộ Bình Minh, Quận Trung Tâm', 'montserrat', 36, ink, paper, { weight: 500, align: 'center' })
    t(p, 'Quà tặng', 60, 1790, 960, 'Quà cho 100 khách đầu tiên', 'montserrat', 36, red, paper, { weight: 700, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Mở cửa */

const storefront: TemplateDesign = {
  slug: 'opening-mat-tien-2k',
  title: 'Cửa hàng mới mở cửa',
  category: 'opening',
  size: '2k',
  tags: ['khai trương', 'cửa hàng mới', 'mở cửa', 'quán mới', 'mặt tiền'],
  description: 'Mảng xanh lá đậm ghi ngày mở cửa thật lớn, thông tin cửa hàng trên nền giấy bên cạnh.',
  build() {
    const paper = '#efeade'
    const green = '#173f33'
    const cream = '#f3eedf'
    const lime = '#d6e27a'
    const [doc, p] = start(this.slug, '2k', paper)
    p.rect({ name: 'Mảng xanh', x: 0, y: 0, w: 1000, h: 1440, fill: green })
    t(p, 'Chữ mở cửa', 120, 130, 760, 'MỞ CỬA TỪ', 'montserrat', 52, cream, green, { weight: 600, spacing: 300 })
    t(p, 'Ngày', 104, 320, 860, '19\n12', 'anton', 440, lime, green, { lh: 0.98 })
    t(p, 'Giờ', 120, 1260, 760, 'Thứ Bảy, từ 8:00', 'montserrat', 52, cream, green, { weight: 500 })
    t(p, 'Tên cửa hàng', 1140, 134, 1300, 'NHÀ SÁCH LÁ XANH', 'montserrat', 48, green, paper, { weight: 800, spacing: 220 })
    t(p, 'Tiêu đề', 1130, 330, 1340, 'Chúng tôi\nđã mở cửa.', 'fraunces', 216, green, paper, { weight: 600, lh: 1.08 })
    rule(p, 1140, 940, 1300, green, 4)
    t(p, 'Ưu đãi', 1140, 985, 1300, 'Mua 2 tặng 1 trong cả tuần đầu', 'montserrat', 60, green, paper, { weight: 700 })
    t(p, 'Chi tiết', 1140, 1075, 1300, 'Áp dụng cho sách thiếu nhi và văn phòng phẩm', 'montserrat', 44, '#3f5a50', paper)
    t(p, 'Địa chỉ', 1140, 1260, 1300, '25 Phố Cây Bàng, Phường Hoa Mai', 'montserrat', 52, green, paper, { weight: 500 })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Pháo hoa */

/** One burst as fine rays that start away from the centre; long and short rays alternate. */
function burst(p: PageBuilder, cx: number, cy: number, r: number, color: string, n: number, width: number): void {
  const rays = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const from = r * (i % 2 ? 0.45 : 0.28)
    const to = r * (i % 2 ? 0.76 : 1)
    const at = (k: number): string => `${Math.round(cx + k * Math.cos(a))} ${Math.round(cy + k * Math.sin(a))}`
    return `M ${at(from)} L ${at(to)}`
  }).join(' ')
  p.path({ name: 'Chùm pháo hoa', d: rays, stroke: color, strokeWidth: width, round: true })
}

const fireworks: TemplateDesign = {
  slug: 'opening-phao-hoa-square',
  title: 'Khai trương pháo hoa',
  category: 'opening',
  size: 'square',
  tags: ['khai trương', 'pháo hoa', 'đêm hội', 'tưng bừng', 'ưu đãi'],
  description: 'Hai chùm pháo hoa nét mảnh màu vàng trên nền đêm, chữ khai trương canh trái.',
  build() {
    const night = '#0e1330'
    const gold = '#e8c26a'
    const white = '#f4f1ea'
    const [doc, p] = start(this.slug, 'square', night)
    burst(p, 760, 300, 235, gold, 48, 4)
    burst(p, 455, 190, 76, '#c3cae8', 24, 3)
    t(p, 'Tên cửa hàng', 70, 70, 360, 'Karaoke\nSao Đêm', 'montserrat', 34, white, night, { weight: 700, lh: 1.25 })
    t(p, 'Tiêu đề', 62, 482, 960, 'KHAI\nTRƯƠNG', 'oswald', 200, white, night, { weight: 600, lh: 1.12 })
    rule(p, 70, 950, 940, gold, 2)
    t(p, 'Ngày giờ', 70, 978, 400, '18:00 ngày 24.12', 'montserrat', 36, gold, night, { weight: 600 })
    t(p, 'Ưu đãi', 520, 978, 490, 'Giảm 20% giờ hát', 'montserrat', 36, white, night, { weight: 500, align: 'right' })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Ba ngày vàng */

const threeDays: TemplateDesign = {
  slug: 'opening-ba-ngay-vang-landscape',
  title: 'Ba ngày vàng khai trương',
  category: 'opening',
  size: 'landscape',
  tags: ['khai trương', 'ưu đãi', 'ba ngày vàng', 'quà tặng', 'lịch ưu đãi'],
  description: 'Lịch ba ngày với số ngày rất lớn, mỗi cột một ưu đãi.',
  build() {
    const paper = '#f5f1e7'
    const ink = '#171717'
    const red = '#c1301c'
    const [doc, p] = start(this.slug, 'landscape', paper)
    t(p, 'Tên cửa hàng', 100, 76, 900, 'KHAI TRƯƠNG SIÊU THỊ MINI AN VUI', 'montserrat', 34, red, paper, { weight: 700, spacing: 100 })
    t(p, 'Tiêu đề', 92, 140, 1100, 'Ba ngày vàng', 'fraunces', 148, ink, paper, { weight: 700 })
    rule(p, 100, 360, 1720, ink, 6)
    const days = [
      ['Thứ Sáu', '18', '-30%', 'Toàn bộ rau củ'],
      ['Thứ Bảy', '19', '1 + 1', 'Mua một tặng một'],
      ['Chủ Nhật', '20', 'Quà', 'Cho mọi hóa đơn'],
    ]
    days.forEach(([day, date, deal, note], i) => {
      const x = 100 + i * 590
      if (i) p.rect({ name: 'Vạch cột', x: x - 40, y: 400, w: 2, h: 520, fill: ink })
      t(p, `Thứ ${i + 1}`, x, 396, 500, `${day}, tháng 12`, 'montserrat', 36, ink, paper, { weight: 500 })
      t(p, `Ngày ${i + 1}`, x - 6, 472, 500, date, 'anton', 270, ink, paper)
      t(p, `Ưu đãi ${i + 1}`, x, 760, 500, deal, 'montserrat', 88, red, paper, { weight: 800 })
      t(p, `Chi tiết ${i + 1}`, x, 868, 500, note, 'montserrat', 38, ink, paper, { weight: 500 })
    })
    rule(p, 100, 950, 1720, ink, 2)
    t(p, 'Địa chỉ', 100, 976, 1200, '45 Đường Lúa Vàng, Xã Phú An', 'montserrat', 34, ink, paper, { weight: 500 })
    t(p, 'Điện thoại', 1320, 976, 500, '0900 000 000', 'montserrat', 34, ink, paper, { weight: 700, align: 'right' })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Spa */

const flowers: TemplateDesign = {
  slug: 'opening-lang-hoa-portrait',
  title: 'Mừng ngày khai trương',
  category: 'opening',
  size: 'portrait',
  tags: ['khai trương', 'lẵng hoa', 'spa', 'tiệm đẹp', 'thanh lịch'],
  description: 'Bố cục tối giản màu xanh xô thơm, chữ nghiêng lớn cho spa và tiệm làm đẹp.',
  build() {
    const sage = '#c9d1bd'
    const deep = '#26392c'
    const [doc, p] = start(this.slug, 'portrait', sage)
    p.rect({ name: 'Khung mảnh', x: 60, y: 60, w: 960, h: 1800, fill: sage, stroke: deep, strokeWidth: 2 })
    t(p, 'Tên cửa hàng', 130, 150, 820, 'MỘC LAN SPA', 'montserrat', 40, deep, sage, { weight: 600, spacing: 400 })
    t(p, 'Tiêu đề', 120, 520, 900, 'Mừng\nngày khai\ntrương', 'playfair', 168, deep, sage, { italic: true, weight: 400, lh: 1.16 })
    rule(p, 130, 1200, 120, deep, 4)
    t(p, 'Lời mời', 130, 1260, 820, 'Hân hạnh đón tiếp quý khách\ntrong tuần lễ mở cửa', 'montserrat', 40, deep, sage, { lh: 1.45 })
    rule(p, 130, 1480, 820, deep, 2)
    t(p, 'Ngày', 130, 1520, 400, '15.01', 'playfair', 120, deep, sage)
    t(p, 'Ưu đãi', 560, 1536, 390, 'Giảm 40%\nmọi liệu trình', 'montserrat', 40, deep, sage, { weight: 600, align: 'right', lh: 1.35 })
    rule(p, 130, 1700, 820, deep, 2)
    t(p, 'Địa chỉ', 130, 1744, 820, '16 Ngõ Trúc Xanh, Phường Hoa Mai', 'montserrat', 36, deep, sage, { weight: 500 })
    return doc
  },
}

export default [balloons, ribbon, storefront, fireworks, threeDays, flowers]
