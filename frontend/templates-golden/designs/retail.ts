/** Shop promotions: golden hour, 12.12, last days and member price. */
import { circlePath, DocBuilder, wedgePath, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

const r = (n: number): number => Math.round(n * 100) / 100
const rad = (deg: number): number => (deg * Math.PI) / 180

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Khuyến mãi', { type: 'solid', color: bg })]
}

function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.1, lines: text.split('\n').length, ...extra })
}

function rule(p: PageBuilder, x: number, y: number, w: number, color: string, h = 3) {
  p.rect({ name: 'Đường kẻ', x, y, w, h, fill: color })
}

/* ---------------------------------------------------------------- 1. Giờ vàng */

const goldenHour: TemplateDesign = {
  slug: 'sale-gio-vang-banner',
  title: 'Giờ vàng mỗi ngày',
  category: 'sale',
  size: 'banner',
  tags: ['giờ vàng', 'happy hour', 'khung giờ', 'giảm giá', 'banner'],
  description: 'Mặt đồng hồ tô khung giờ ưu đãi, tên chương trình và mức giảm trên dải ngang màu vàng.',
  build() {
    const [yellow, ink] = ['#f4c430', '#201a0c']
    const [doc, p] = start(this.slug, 'banner', yellow)
    const [cx, cy, R] = [270, 270, 200]
    const from = p.objects.length
    p.circle({ name: 'Mặt đồng hồ', cx, cy, r: R, fill: '#fff6d6' })
    // 18:00 to 20:00 on a twelve-hour dial: from the six to the eight (0 degrees = three o'clock).
    p.path({ name: 'Khung giờ ưu đãi', d: wedgePath(cx, cy, R, 90, 150), fill: '#d9480f' })
    p.path({
      name: 'Vạch giờ',
      d: Array.from({ length: 12 }, (_, i) => {
        const a = rad(i * 30)
        return `M ${r(cx + 162 * Math.cos(a))} ${r(cy + 162 * Math.sin(a))} L ${r(cx + 184 * Math.cos(a))} ${r(cy + 184 * Math.sin(a))}`
      }).join(' '),
      stroke: ink,
      strokeWidth: 8,
      round: true,
    })
    p.path({ name: 'Kim đồng hồ', d: `M ${cx} ${cy} V ${cy - 140} M ${cx} ${cy} V ${cy + 100}`, stroke: ink, strokeWidth: 12, round: true })
    p.path({ name: 'Trục kim', d: circlePath(cx, cy, 18), fill: ink })
    p.group('Đồng hồ', p.objects.slice(from))

    t(p, 'Tiêu đề', 560, 70, 760, 'GIỜ VÀNG', 'anton', 190, ink, yellow, { lh: 1 })
    t(p, 'Khung giờ', 566, 310, 760, '18:00 – 20:00', 'montserrat', 84, ink, yellow, { weight: 800 })
    t(p, 'Ngày áp dụng', 566, 428, 760, 'Từ Thứ Hai đến Thứ Sáu', 'bevietnam', 36, ink, yellow)
    p.rect({ name: 'Mảng mức giảm', x: 1380, y: 0, w: 540, h: 540, fill: ink })
    t(p, 'Giảm', 1400, 70, 500, 'Giảm ngay', 'bevietnam', 44, '#fff6d6', ink, { align: 'center' })
    t(p, 'Mức giảm', 1400, 132, 500, '30%', 'anton', 230, yellow, ink, { align: 'center', lh: 1 })
    t(p, 'Sản phẩm', 1400, 424, 500, 'Bánh và đồ uống', 'bevietnam', 40, '#fff6d6', ink, { weight: 700, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. 12.12 */

const twelve: TemplateDesign = {
  slug: 'sale-12-12-square',
  title: 'Ngày hội 12.12',
  category: 'sale',
  size: 'square',
  tags: ['12.12', 'ngày đôi', 'siêu sale', 'cuối năm', 'freeship'],
  description: 'Hai số 12 chồng nhau chiếm gần hết khung vuông, ba ưu đãi xếp cột bên phải.',
  build() {
    const [blue, white, lime] = ['#2430a8', '#f6f6ff', '#d9f25a']
    const [doc, p] = start(this.slug, 'square', blue)
    t(p, 'Cửa hàng', 70, 64, 600, 'Nhà Xinh Store', 'bevietnam', 36, white, blue, { weight: 700 })
    t(p, 'Thời gian', 600, 64, 410, 'Chỉ ngày 12/12', 'bevietnam', 36, white, blue, { align: 'right' })
    rule(p, 70, 136, 940, white)
    t(p, 'Số ngày', 62, 180, 480, '12', 'anton', 380, white, blue, { lh: 1 })
    t(p, 'Số tháng', 62, 590, 480, '12', 'anton', 380, lime, blue, { lh: 1 })
    const deals = [
      ['Giảm đến', '50%'],
      ['Phiếu mua hàng', '100K'],
      ['Giao hàng', '0 đồng'],
    ]
    deals.forEach(([what, value], i) => {
      const y = 214 + i * 256
      if (i) rule(p, 580, y - 36, 430, '#6d76cf', 2)
      t(p, `Nhãn ưu đãi ${i + 1}`, 580, y, 430, what, 'bevietnam', 38, white, blue, { align: 'right' })
      t(p, `Giá trị ưu đãi ${i + 1}`, 540, y + 62, 470, value, 'montserrat', 100, i === 0 ? lime : white, blue, { weight: 800, align: 'right' })
    })
    rule(p, 70, 976, 940, white)
    t(p, 'Địa chỉ web', 70, 998, 940, 'nhaxinh.example', 'bevietnam', 32, white, blue)
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Những ngày cuối */

const lastDays: TemplateDesign = {
  slug: 'sale-ngay-cuoi-portrait',
  title: 'Những ngày cuối giảm giá',
  category: 'sale',
  size: 'portrait',
  tags: ['ngày cuối', 'sắp kết thúc', 'đếm ngược', 'giảm giá', 'xả kho'],
  description: 'Số ngày còn lại khổng lồ màu đỏ, dải ba ngày cuối với ngày chót được tô đậm.',
  build() {
    const [paper, red, ink, grey] = ['#f4efe6', '#c0281c', '#1c1a18', '#5c564e']
    const [doc, p] = start(this.slug, 'portrait', paper)
    t(p, 'Cửa hàng', 80, 90, 920, 'NỘI THẤT GÓC GỖ', 'montserrat', 38, ink, paper, { weight: 700, spacing: 240 })
    rule(p, 80, 170, 920, ink, 5)
    t(p, 'Chỉ còn', 80, 234, 920, 'Chỉ còn', 'playfair', 110, ink, paper, { italic: true })
    t(p, 'Số ngày còn lại', 60, 370, 960, '3', 'anton', 660, red, paper, { align: 'center', lh: 1 })
    t(p, 'Đơn vị ngày', 60, 1130, 960, 'NGÀY CUỐI', 'anton', 170, ink, paper, { align: 'center' })
    const days = [
      ['Thứ Sáu', '29.01'],
      ['Thứ Bảy', '30.01'],
      ['Chủ Nhật', '31.01'],
    ]
    days.forEach(([weekday, date], i) => {
      const x = 80 + i * 312
      const last = i === 2
      const under = last ? red : paper
      p.rect({ name: `Ô ngày ${i + 1}`, x, y: 1390, w: 296, h: 190, fill: under, stroke: last ? red : ink, strokeWidth: 3 })
      t(p, `Thứ ${i + 1}`, x + 10, 1418, 276, weekday, 'bevietnam', 34, last ? paper : grey, under, { align: 'center' })
      t(p, `Ngày ${i + 1}`, x + 10, 1478, 276, date, 'montserrat', 62, last ? paper : ink, under, { weight: 800, align: 'center' })
    })
    t(p, 'Ưu đãi', 60, 1646, 960, 'Giảm đến 40% đồ trưng bày', 'bevietnam', 52, ink, paper, { weight: 700, align: 'center' })
    rule(p, 80, 1752, 920, ink, 3)
    t(p, 'Điện thoại', 80, 1800, 920, '0900 000 000', 'bevietnam', 40, ink, paper, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Giá hội viên */

const member: TemplateDesign = {
  slug: 'sale-gia-thanh-vien-landscape',
  title: 'Giá dành cho hội viên',
  category: 'sale',
  size: 'landscape',
  tags: ['giá hội viên', 'thành viên', 'siêu thị', 'thực phẩm', 'tích điểm'],
  description: 'So sánh giá thường và giá hội viên theo từng mặt hàng, cột hội viên được tô nền.',
  build() {
    const [cream, green, ink, grey, tint] = ['#f7f4ea', '#17533b', '#1c241f', '#59635c', '#dcecd9']
    const [doc, p] = start(this.slug, 'landscape', cream)
    t(p, 'Cửa hàng', 100, 80, 700, 'CHỢ NHÀ AN LÀNH', 'montserrat', 34, green, cream, { weight: 800, spacing: 200 })
    t(p, 'Tiêu đề', 92, 190, 700, 'Giá hội viên\ntốt hơn', 'fraunces', 116, ink, cream, { weight: 600, lh: 1.1 })
    t(p, 'Thời gian', 100, 506, 620, 'Áp dụng trong tuần này', 'bevietnam', 40, grey, cream)
    p.rect({ name: 'Khung đăng ký', x: 100, y: 760, w: 600, h: 220, fill: green })
    t(p, 'Mời đăng ký', 140, 800, 540, 'Đăng ký miễn phí', 'bevietnam', 46, cream, green, { weight: 700 })
    t(p, 'Cách đăng ký', 140, 882, 540, 'tại quầy thu ngân', 'bevietnam', 40, cream, green)

    p.rect({ name: 'Nền cột hội viên', x: 1540, y: 80, w: 280, h: 920, fill: tint })
    t(p, 'Đầu cột mặt hàng', 820, 116, 420, 'Mặt hàng', 'bevietnam', 36, grey, cream, { weight: 600 })
    t(p, 'Đầu cột giá thường', 1250, 116, 260, 'Giá thường', 'bevietnam', 36, grey, cream, { weight: 600, align: 'right' })
    t(p, 'Đầu cột hội viên', 1550, 116, 250, 'Hội viên', 'bevietnam', 36, green, tint, { weight: 700, align: 'right' })
    rule(p, 820, 192, 1000, ink, 4)
    const rows = [
      ['Gạo thơm', 'Túi 5 kg', '145.000đ', '125.000đ'],
      ['Trứng gà', 'Hộp 10 quả', '36.000đ', '29.000đ'],
      ['Sữa tươi', 'Lốc 4 hộp', '34.000đ', '28.000đ'],
      ['Dầu ăn', 'Chai 1 lít', '58.000đ', '49.000đ'],
      ['Nước mắm', 'Chai 500 ml', '45.000đ', '38.000đ'],
    ]
    rows.forEach(([what, pack, was, now], i) => {
      const y = 196 + i * 160
      t(p, `Mặt hàng ${i + 1}`, 820, y + 32, 420, what, 'bevietnam', 48, ink, cream, { weight: 700 })
      t(p, `Quy cách ${i + 1}`, 820, y + 98, 420, pack, 'bevietnam', 34, grey, cream)
      t(p, `Giá thường ${i + 1}`, 1250, y + 54, 260, was, 'montserrat', 44, grey, cream, { align: 'right' })
      t(p, `Giá hội viên ${i + 1}`, 1550, y + 47, 250, now, 'montserrat', 52, green, tint, { weight: 800, align: 'right' })
      rule(p, 820, y + 158, 1000, '#b9c2b6', 2)
    })
    return doc
  },
}

export default [goldenHour, twelve, lastDays, member]
