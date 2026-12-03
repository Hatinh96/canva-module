/** Community notices: what, when and where in large words. All places and groups are invented. */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

function start(slug: string, size: SizeKey, bg: string, name: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page(name, { type: 'solid', color: bg })]
}

/** A text box that must wrap exactly where its own line breaks say. */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.1, lines: text.split('\n').length, ...extra })
}

/* ---------------------------------------------------------------- 1. Giờ thư viện */

const library: TemplateDesign = {
  slug: 'community-library-hours-portrait',
  title: 'Giờ mở cửa thư viện',
  category: 'community',
  size: 'portrait',
  tags: ['thư viện', 'giờ mở cửa', 'đọc sách', 'mượn sách', 'library'],
  description: 'Hàng gáy sách vẽ bằng khối màu phía trên, dưới là ba khung giờ mở cửa cỡ lớn.',
  build() {
    const paper = '#f3eee2'
    const ink = '#1f2a44'
    const rust = '#a4472a'
    const [doc, p] = start(this.slug, 'portrait', paper, 'Giờ thư viện')
    const spines: [number, number, string][] = [
      [84, 300, ink], [56, 250, rust], [110, 330, '#5d7a68'], [62, 280, '#c9973f'], [92, 240, ink], [70, 320, rust],
      [54, 270, '#5d7a68'], [100, 300, ink], [66, 230, '#c9973f'], [88, 310, rust],
    ]
    let x = 90
    const books = spines.map(([w, h, fill], i) => {
      const book = p.rect({ name: `Gáy sách ${i + 1}`, x, y: 430 - h, w, h, fill })
      x += w + 13
      return book
    })
    p.group('Hàng sách', books)
    p.rect({ name: 'Kệ sách', x: 90, y: 430, w: 900, h: 10, fill: ink })

    t(p, 'Tên thư viện', 90, 500, 900, 'THƯ VIỆN PHƯỜNG SEN TRẮNG', 'montserrat', 36, rust, paper, { weight: 700, spacing: 120 })
    t(p, 'Tiêu đề', 82, 590, 940, 'Giờ đọc\nsách', 'lora', 190, ink, paper, { weight: 600, lh: 1.14 })
    const rows = [
      ['Thứ Hai – Thứ Sáu', '08:00 – 19:00'],
      ['Thứ Bảy', '08:00 – 17:00'],
      ['Chủ Nhật', '08:00 – 11:30'],
    ] as const
    rows.forEach(([day, time], i) => {
      const y = 1100 + i * 210
      p.rect({ name: `Kẻ ${i + 1}`, x: 90, y, w: 900, h: 3, fill: ink })
      t(p, `Ngày ${i + 1}`, 90, y + 30, 900, day, 'bevietnam', 44, ink, paper)
      t(p, `Giờ ${i + 1}`, 90, y + 92, 900, time, 'lora', 80, ink, paper, { weight: 700 })
    })
    p.rect({ name: 'Kẻ cuối', x: 90, y: 1730, w: 900, h: 3, fill: ink })
    t(p, 'Lời mời', 90, 1775, 900, 'Vào cửa tự do cho mọi người', 'bevietnam', 44, rust, paper, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Hiến máu */

const blood: TemplateDesign = {
  slug: 'community-blood-donation-portrait',
  title: 'Ngày hội hiến máu',
  category: 'community',
  size: 'portrait',
  tags: ['hiến máu', 'tình nguyện', 'ngày hội', 'sức khỏe', 'cộng đồng', 'blood donation'],
  description: 'Một giọt máu lớn trên nền đỏ, bên dưới là ngày, giờ, địa điểm và việc cần nhớ.',
  featured: true,
  build() {
    const red = '#9f1724'
    const cream = '#fbf3ea'
    const ink = '#2b0d10'
    const [doc, p] = start(this.slug, 'portrait', red, 'Hiến máu')
    t(p, 'Đơn vị', 90, 96, 900, 'PHƯỜNG SEN TRẮNG TỔ CHỨC', 'montserrat', 34, cream, red, { weight: 700, spacing: 180 })
    p.path({ name: 'Giọt máu', d: 'M 540 220 C 600 340 750 480 750 635 C 750 751 656 845 540 845 C 424 845 330 751 330 635 C 330 480 480 340 540 220 Z', fill: cream })
    t(p, 'Tiêu đề', 60, 920, 960, 'Hiến máu\ntình nguyện', 'jakarta', 132, cream, red, { weight: 800, align: 'center', lh: 1.18 })
    p.rect({ name: 'Mảng thông tin', x: 0, y: 1300, w: 1080, h: 620, fill: cream })
    t(p, 'Ngày', 90, 1370, 900, 'Chủ Nhật 20/12', 'jakarta', 94, red, cream, { weight: 800 })
    t(p, 'Giờ', 90, 1510, 900, '07:30 – 11:30', 'jakarta', 66, ink, cream, { weight: 600 })
    t(p, 'Địa điểm', 90, 1620, 900, 'Nhà văn hóa Sen Trắng', 'bevietnam', 48, ink, cream)
    p.rect({ name: 'Kẻ', x: 90, y: 1720, w: 900, h: 3, fill: red })
    t(p, 'Ghi nhớ', 90, 1760, 900, 'Nhớ mang giấy tờ tùy thân', 'bevietnam', 44, ink, cream, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Tổng vệ sinh */

const cleanup: TemplateDesign = {
  slug: 'community-neighbourhood-cleanup-landscape',
  title: 'Tổng vệ sinh khu phố',
  category: 'community',
  size: 'landscape',
  tags: ['tổng vệ sinh', 'dọn dẹp', 'khu phố', 'môi trường', 'tổ dân phố', 'clean up'],
  description: 'Tiêu đề lớn trên nền xanh lá, cột bên phải ghi giờ hẹn, điểm tập trung và đồ cần mang.',
  build() {
    const green = '#1d5b3a'
    const cream = '#f1f0e2'
    const leaf = '#c9e265'
    const [doc, p] = start(this.slug, 'landscape', green, 'Tổng vệ sinh')
    t(p, 'Tổ dân phố', 110, 96, 1000, 'TỔ DÂN PHỐ SỐ 5', 'montserrat', 40, leaf, green, { weight: 700, spacing: 240 })
    t(p, 'Tiêu đề', 100, 220, 1100, 'Cùng\ndọn sạch\nkhu phố', 'jakarta', 170, cream, green, { weight: 800, lh: 1.14 })
    t(p, 'Lời mời', 110, 920, 1050, 'Mỗi nhà góp một người nhé', 'bevietnam', 48, leaf, green, { weight: 500 })
    p.rect({ name: 'Cột thông tin', x: 1240, y: 0, w: 680, h: 1080, fill: cream })
    t(p, 'Giờ hẹn', 1330, 100, 520, '07:00', 'oswald', 200, green, cream, { weight: 700 })
    t(p, 'Ngày hẹn', 1336, 360, 520, 'Thứ Bảy 19/12', 'jakarta', 60, green, cream, { weight: 700 })
    p.rect({ name: 'Kẻ 1', x: 1336, y: 480, w: 490, h: 4, fill: green })
    t(p, 'Nhãn tập trung', 1336, 522, 520, 'Tập trung tại', 'bevietnam', 36, green, cream)
    t(p, 'Điểm tập trung', 1336, 578, 520, 'Sân sinh\nhoạt chung', 'bevietnam', 54, green, cream, { weight: 700, lh: 1.3 })
    p.rect({ name: 'Kẻ 2', x: 1336, y: 760, w: 490, h: 4, fill: green })
    t(p, 'Nhãn mang theo', 1336, 802, 520, 'Mang theo', 'bevietnam', 36, green, cream)
    t(p, 'Đồ mang theo', 1336, 858, 520, 'Găng tay, chổi,\nnón và nước uống', 'bevietnam', 44, green, cream, { weight: 600, lh: 1.35 })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Quyên góp */

const charity: TemplateDesign = {
  slug: 'community-charity-collection-square',
  title: 'Quyên góp áo ấm và sách vở',
  category: 'community',
  size: 'square',
  tags: ['quyên góp', 'từ thiện', 'áo ấm', 'sách vở', 'thiện nguyện', 'charity'],
  description: 'Lời kêu gọi chữ lớn, ba món đồ đang cần xếp thành hàng và nơi, hạn nhận đồ.',
  build() {
    const sand = '#f3e7d3'
    const navy = '#18324f'
    const brick = '#9c3f22'
    const [doc, p] = start(this.slug, 'square', sand, 'Quyên góp')
    t(p, 'Tên nhóm', 76, 72, 928, 'NHÓM THIỆN NGUYỆN BẾP LỬA', 'montserrat', 32, brick, sand, { weight: 700, spacing: 180 })
    t(p, 'Tiêu đề', 68, 150, 960, 'Góp áo ấm,\ngửi mùa đông', 'playfair', 116, navy, sand, { weight: 700, lh: 1.2 })
    const items = ['Áo ấm', 'Chăn mền', 'Sách vở']
    items.forEach((item, i) => {
      const y = 480 + i * 100
      p.rect({ name: `Kẻ món ${i + 1}`, x: 76, y, w: 928, h: 3, fill: navy })
      t(p, `Món ${i + 1}`, 76, y + 22, 520, item, 'bevietnam', 50, navy, sand, { weight: 600 })
      t(p, `Tình trạng ${i + 1}`, 600, y + 30, 404, ['còn mặc tốt', 'giặt sạch', 'mới hoặc còn tốt'][i], 'bevietnam', 36, navy, sand, { align: 'right' })
    })
    p.rect({ name: 'Dải nơi nhận', x: 0, y: 800, w: 1080, h: 280, fill: navy })
    t(p, 'Nơi nhận', 76, 845, 928, 'Nhận tại 12 Đường Hoa Gạo', 'bevietnam', 50, '#ffffff', navy, { weight: 700 })
    t(p, 'Hạn nhận', 76, 935, 928, 'Đến hết ngày 25/12', 'bevietnam', 40, sand, navy)
    t(p, 'Điện thoại', 76, 998, 928, 'Liên hệ 0900 000 000', 'bevietnam', 36, sand, navy)
    return doc
  },
}

const designs: TemplateDesign[] = [library, blood, cleanup, charity]
export default designs
