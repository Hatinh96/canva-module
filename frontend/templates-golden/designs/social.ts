/**
 * Social templates: one prompt per screen (follow, watch live, check in, join a draw, read what a guest said).
 * No platform marks. Codes hold sample addresses on `.example`; draw rules and the quote are sample text.
 */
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

/** A white square with the code centred in it; the white around the code is its quiet zone. */
async function code(p: PageBuilder, x: number, y: number, box: number, url: string, fg: string): Promise<void> {
  const pad = Math.round(box * 0.11)
  p.rect({ name: 'Nền mã QR', x, y, w: box, h: box, fill: '#ffffff' })
  await p.qr({ name: 'Mã QR (thay bằng mã của bạn)', x: x + pad, y: y + pad, size: box - pad * 2, spec: { text: url, fg, bg: '#ffffff' } })
}

/* ---------------------------------------------------------------- 1. Theo dõi trang */

const follow: TemplateDesign = {
  slug: 'social-follow-page-portrait',
  title: 'Theo dõi trang của quán',
  category: 'social',
  size: 'portrait',
  tags: ['theo dõi', 'trang của quán', 'mạng xã hội', 'mã qr', 'follow'],
  description: 'Chữ Theo dõi rất lớn trên nền cam đất, bên dưới là mã QR và địa chỉ trang.',
  async build() {
    const clay = '#a8411f'
    const cream = '#fbf1e4'
    const ink = '#2a120a'
    const [doc, p] = start(this.slug, 'portrait', clay, 'Theo dõi')
    t(p, 'Tên quán', 90, 100, 900, 'TIỆM CHÈ HOA CAU', 'montserrat', 38, cream, clay, { weight: 700, spacing: 260 })
    t(p, 'Tiêu đề', 82, 220, 950, 'Theo\ndõi\nquán', 'fraunces', 270, cream, clay, { weight: 600, lh: 1.02 })
    p.rect({ name: 'Mảng kem', x: 0, y: 1170, w: 1080, h: 750, fill: cream })
    await code(p, 90, 1250, 500, 'https://trang.hoacau.example', ink)
    t(p, 'Quét mã', 640, 1320, 380, 'Quét mã\nrồi bấm\ntheo dõi', 'montserrat', 62, ink, cream, { weight: 700, lh: 1.25 })
    p.rect({ name: 'Vạch', x: 644, y: 1600, w: 110, h: 8, fill: clay })
    t(p, 'Quyền lợi', 640, 1640, 380, 'Biết món mới\nmỗi tuần', 'montserrat', 40, ink, cream, { lh: 1.35 })
    t(p, 'Địa chỉ trang', 90, 1800, 900, 'trang.hoacau.example', 'montserrat', 40, clay, cream, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Livestream tối nay */

const live: TemplateDesign = {
  slug: 'social-livestream-tonight-landscape',
  title: 'Livestream tối nay',
  category: 'social',
  size: 'landscape',
  tags: ['livestream', 'phát trực tiếp', 'tối nay', 'bán hàng', 'live'],
  description: 'Giờ phát sóng cỡ rất lớn trên nền tối, chấm đỏ báo trực tiếp và mã QR vào xem.',
  featured: true,
  async build() {
    const night = '#121417'
    const white = '#ffffff'
    const grey = '#b9bec6'
    const coral = '#ff6a4d'
    const [doc, p] = start(this.slug, 'landscape', night, 'Livestream')
    p.circle({ name: 'Chấm trực tiếp', cx: 134, cy: 137, r: 22, fill: coral })
    t(p, 'Nhãn', 182, 110, 900, 'TỐI NAY PHÁT TRỰC TIẾP', 'montserrat', 44, coral, night, { weight: 700, spacing: 140 })
    t(p, 'Giờ phát', 100, 220, 1150, '20:00', 'oswald', 400, white, night, { weight: 700, lh: 1.1 })
    t(p, 'Chủ đề', 110, 730, 1100, 'Mở thùng hàng mới về', 'jakarta', 80, white, night, { weight: 700 })
    p.rect({ name: 'Kẻ', x: 112, y: 878, w: 1050, h: 3, fill: '#454a52' })
    t(p, 'Tên cửa hàng', 110, 920, 1100, 'Thứ Sáu 18/12  ·  Tủ Đồ Nhà Mây', 'bevietnam', 44, grey, night)
    await code(p, 1300, 220, 510, 'https://live.tudonhamay.example', night)
    t(p, 'Quét mã', 1300, 770, 510, 'Quét để vào xem', 'montserrat', 50, white, night, { weight: 700, align: 'center' })
    t(p, 'Nhắc lịch', 1300, 850, 510, 'Nhớ bật nhắc lịch', 'montserrat', 38, grey, night, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Check-in nhận quà */

const checkin: TemplateDesign = {
  slug: 'social-checkin-gift-square',
  title: 'Check-in nhận quà',
  category: 'social',
  size: 'square',
  tags: ['check-in', 'nhận quà', 'chụp ảnh', 'đăng bài', 'tặng quà'],
  description: 'Chữ Check-in lớn trên nền vàng nghệ và ba bước đánh số để nhận quà.',
  build() {
    const gold = '#f2b624'
    const ink = '#1d1a12'
    const [doc, p] = start(this.slug, 'square', gold, 'Check-in')
    t(p, 'Tên quán', 76, 72, 900, 'CÀ PHÊ HIÊN NẮNG', 'montserrat', 34, ink, gold, { weight: 700, spacing: 260 })
    t(p, 'Tiêu đề', 66, 150, 990, 'Check-in', 'jakarta', 200, ink, gold, { weight: 800 })
    t(p, 'Tiêu đề phụ', 76, 400, 940, 'nhận một phần bánh', 'fraunces', 82, ink, gold, { italic: true, weight: 500 })
    const steps = ['Chụp một tấm tại quán', 'Đăng ảnh, ghi tên quán', 'Đưa bài đăng cho quầy']
    steps.forEach((step, i) => {
      const y = 580 + i * 120
      p.rect({ name: `Kẻ bước ${i + 1}`, x: 76, y, w: 928, h: 3, fill: ink })
      t(p, `Số bước ${i + 1}`, 76, y + 30, 80, String(i + 1), 'jakarta', 52, ink, gold, { weight: 800 })
      t(p, `Bước ${i + 1}`, 176, y + 34, 828, step, 'bevietnam', 46, ink, gold, { weight: 500 })
    })
    p.rect({ name: 'Kẻ cuối', x: 76, y: 940, w: 928, h: 3, fill: ink })
    t(p, 'Điều kiện', 76, 970, 928, 'Mỗi khách một phần mỗi ngày', 'bevietnam', 34, ink, gold)
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Rút thăm */

const giveaway: TemplateDesign = {
  slug: 'social-giveaway-rules-2k',
  title: 'Rút thăm tặng quà',
  category: 'social',
  size: '2k',
  tags: ['rút thăm', 'tặng quà', 'minigame', 'thể lệ', 'giveaway'],
  description: 'Tên chương trình bên trái, ba điều kiện mẫu đánh số và mã QR tham gia.',
  async build() {
    const teal = '#0e4c4a'
    const cream = '#f4efe2'
    const lime = '#d6e57a'
    const [doc, p] = start(this.slug, '2k', cream, 'Rút thăm')
    p.rect({ name: 'Mảng xanh', x: 0, y: 0, w: 1180, h: 1440, fill: teal })
    t(p, 'Tên cửa hàng', 140, 140, 900, 'NHÀ SÁCH LÁ BÀNG', 'montserrat', 44, lime, teal, { weight: 700, spacing: 240 })
    t(p, 'Tiêu đề', 130, 330, 1000, 'Rút\nthăm\ntặng quà', 'fraunces', 200, cream, teal, { weight: 600, lh: 1.1 })
    t(p, 'Giải thưởng', 140, 1120, 940, '05 phần quà đọc sách', 'montserrat', 64, lime, teal, { weight: 700 })
    t(p, 'Hạn tham gia', 140, 1240, 940, 'Đến hết ngày 31/12', 'montserrat', 48, cream, teal)

    t(p, 'Nhãn thể lệ', 1320, 140, 1100, 'Thể lệ (nội dung mẫu)', 'montserrat', 48, teal, cream, { weight: 700 })
    const rules = ['Theo dõi trang nhà sách', 'Bình luận cuốn bạn thích', 'Mỗi người một lượt']
    rules.forEach((rule, i) => {
      const y = 260 + i * 160
      p.rect({ name: `Kẻ ${i + 1}`, x: 1320, y, w: 1100, h: 3, fill: teal })
      t(p, `Số ${i + 1}`, 1320, y + 42, 110, String(i + 1), 'fraunces', 70, teal, cream, { weight: 600 })
      t(p, `Điều kiện ${i + 1}`, 1450, y + 50, 970, rule, 'bevietnam', 60, teal, cream)
    })
    p.rect({ name: 'Kẻ cuối', x: 1320, y: 740, w: 1100, h: 3, fill: teal })
    await code(p, 1320, 820, 500, 'https://ruttham.labang.example', teal)
    t(p, 'Quét mã', 1900, 920, 520, 'Quét để\ntham gia', 'fraunces', 100, teal, cream, { weight: 600, lh: 1.2 })
    t(p, 'Công bố', 1900, 1200, 520, 'Công bố ngày 05/01', 'bevietnam', 44, teal, cream)
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Lời khách */

const quote: TemplateDesign = {
  slug: 'social-review-quote-banner',
  title: 'Lời khách nhận xét',
  category: 'social',
  size: 'banner',
  tags: ['đánh giá', 'nhận xét', 'khách hàng', 'trích lời', 'review'],
  description: 'Băng ngang trích một câu nhận xét mẫu bằng chữ lớn, kèm năm ngôi sao.',
  build() {
    const plum = '#3d1f35'
    const blush = '#f6e6df'
    const apricot = '#f0a868'
    const [doc, p] = start(this.slug, 'banner', blush, 'Lời khách')
    p.rect({ name: 'Mảng mận', x: 0, y: 0, w: 520, h: 540, fill: plum })
    for (let i = 0; i < 5; i++) p.star({ name: `Sao ${i + 1}`, cx: 100 + i * 80, cy: 160, size: 62, points: 5, innerRatio: 0.45, fill: apricot })
    t(p, 'Tiêu đề', 60, 250, 420, 'Khách\nnói gì?', 'playfair', 84, blush, plum, { weight: 600, lh: 1.18 })
    t(p, 'Lời trích', 610, 46, 1260, '“Tóc gọn đúng ý,\nthợ nhẹ tay lắm.”', 'playfair', 124, plum, blush, { italic: true, weight: 500, lh: 1.2 })
    p.rect({ name: 'Vạch', x: 618, y: 406, w: 90, h: 5, fill: plum })
    t(p, 'Người nói', 740, 388, 1100, 'Chị A., khách quen (lời mẫu)', 'montserrat', 34, plum, blush, { weight: 500 })
    t(p, 'Tên tiệm', 618, 456, 1100, 'TIỆM TÓC MÂY CHIỀU', 'montserrat', 32, plum, blush, { weight: 700, spacing: 240 })
    return doc
  },
}

const designs: TemplateDesign[] = [follow, live, checkin, giveaway, quote]
export default designs
