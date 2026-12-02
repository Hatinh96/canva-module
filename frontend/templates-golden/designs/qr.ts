/*
 * QR code templates: one clear headline, one large code on white with a quiet zone, and as little else as possible.
 * Every code holds a sample address on `.example`; the shop swaps in its own.
 */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Quảng cáo', { type: 'solid', color: bg })]
}

/** A text box that must wrap exactly where its own line breaks say. */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.1, lines: text.split('\n').length, ...extra })
}

function rule(p: PageBuilder, x: number, y: number, w: number, color: string, h = 3) {
  p.rect({ name: 'Đường kẻ', x, y, w, h, fill: color })
}

/**
 * A white square of side `box` with the code centred in it. The code image carries one module of margin; the white
 * around it (11 % of the box on each side) brings the quiet zone to four modules or more.
 */
async function code(p: PageBuilder, x: number, y: number, box: number, url: string, fg: string, name = 'Mã QR (thay bằng mã của bạn)'): Promise<void> {
  const pad = Math.round(box * 0.11)
  p.rect({ name: 'Nền mã QR', x, y, w: box, h: box, fill: '#ffffff' })
  await p.qr({ name, x: x + pad, y: y + pad, size: box - pad * 2, spec: { text: url, fg, bg: '#ffffff' } })
}

/* ---------------------------------------------------------------- 1. Đánh giá */

const review: TemplateDesign = {
  slug: 'qr-danh-gia-sao-landscape',
  title: 'Quét mã đánh giá quán',
  category: 'qr',
  size: 'landscape',
  tags: ['qr', 'đánh giá', 'góp ý', 'review', 'sao', 'khách hàng'],
  description: 'Câu hỏi chữ có chân thật lớn, năm sao nhỏ và mã QR trên mảng đỏ rượu.',
  featured: true,
  async build() {
    const cream = '#f5eee1'
    const wine = '#6d1f2a'
    const [doc, p] = start(this.slug, 'landscape', cream)
    p.rect({ name: 'Mảng đỏ', x: 1200, y: 0, w: 720, h: 1080, fill: wine })
    t(p, 'Tên quán', 110, 86, 900, 'QUÁN NHÀ LÁ', 'montserrat', 34, wine, cream, { weight: 700, spacing: 300 })
    for (let i = 0; i < 5; i++) p.star({ name: `Sao ${i + 1}`, cx: 148 + i * 100, cy: 262, size: 76, points: 5, innerRatio: 0.45, fill: '#c98a1b' })
    t(p, 'Tiêu đề', 100, 360, 1060, 'Hôm nay\nbạn thấy\nthế nào?', 'playfair', 160, wine, cream, { weight: 600, lh: 1.1 })
    t(p, 'Lời mời', 110, 950, 1000, 'Một đánh giá của bạn giúp quán tốt hơn', 'montserrat', 36, '#4a2b26', cream, { weight: 500 })
    await code(p, 1320, 250, 480, 'https://danhgia.quannhala.example', wine)
    t(p, 'Quét mã', 1260, 790, 600, 'Quét để đánh giá', 'montserrat', 48, '#ffffff', wine, { weight: 700, align: 'center' })
    t(p, 'Thời gian', 1260, 868, 600, 'Chỉ mất khoảng 30 giây', 'montserrat', 34, '#f0cfc9', wine, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Zalo */

const zalo: TemplateDesign = {
  slug: 'qr-quan-tam-zalo-portrait',
  title: 'Quan tâm trang Zalo',
  category: 'qr',
  size: 'portrait',
  tags: ['qr', 'zalo', 'quan tâm', 'theo dõi', 'tin nhắn', 'follow'],
  description: 'Nền xanh một màu, tiêu đề canh trái, mã QR lớn và ba bước đánh số.',
  async build() {
    const blue = '#0a4fc4'
    const white = '#ffffff'
    const pale = '#d5e3ff'
    const [doc, p] = start(this.slug, 'portrait', blue)
    t(p, 'Tên tiệm', 100, 96, 880, 'Tiệm Mây Xanh', 'montserrat', 40, white, blue, { weight: 700 })
    t(p, 'Tiêu đề', 92, 220, 920, 'Quan tâm\nZalo của tiệm', 'jakarta', 118, white, blue, { weight: 800, lh: 1.16 })
    t(p, 'Quyền lợi', 100, 530, 880, 'Nhận tin món mới và ưu đãi sớm', 'montserrat', 38, pale, blue)
    await code(p, 100, 650, 880, 'https://zalo.tiemmayxanh.example', '#06245c')
    const steps = ['Mở ứng dụng Zalo', 'Quét mã trên màn hình', 'Bấm Quan tâm']
    steps.forEach((step, i) => {
      const y = 1590 + i * 90
      rule(p, 100, y, 880, '#6a95dc', 2)
      t(p, `Số bước ${i + 1}`, 100, y + 22, 80, String(i + 1), 'montserrat', 40, pale, blue, { weight: 500 })
      t(p, `Bước ${i + 1}`, 190, y + 22, 790, step, 'montserrat', 40, white, blue, { weight: 600 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Mạng xã hội */

const social: TemplateDesign = {
  slug: 'qr-theo-doi-ba-kenh-wide',
  title: 'Theo dõi ba kênh',
  category: 'qr',
  size: 'wide',
  tags: ['qr', 'mạng xã hội', 'theo dõi', 'video ngắn', 'social', 'màn hình ghép'],
  description: 'Dải rộng nền trắng ngà chia ba cột mã QR cho trang tin, video ngắn và nhóm trò chuyện.',
  async build() {
    const paper = '#f3f1ec'
    const ink = '#161616'
    const accent = '#b8401c'
    const [doc, p] = start(this.slug, 'wide', paper)
    t(p, 'Tên cửa hàng', 140, 90, 1100, 'NHÀ SÁCH TRĂNG NON', 'montserrat', 44, ink, paper, { weight: 700, spacing: 200 })
    t(p, 'Tiêu đề', 128, 280, 1100, 'Theo dõi\nnhà sách', 'fraunces', 200, ink, paper, { weight: 600, lh: 1.08 })
    t(p, 'Tiêu đề phụ', 140, 920, 1100, 'Chọn kênh bạn thích rồi quét mã', 'montserrat', 48, accent, paper, { weight: 600 })
    const channels = [
      ['Trang tin', 'Sách mới mỗi tuần', 'https://trangtin.trangnon.example'],
      ['Video ngắn', 'Điểm sách 60 giây', 'https://video.trangnon.example'],
      ['Nhóm chat', 'Hỏi đáp cùng bạn đọc', 'https://nhom.trangnon.example'],
    ]
    for (const [i, [title, sub, url]] of channels.entries()) {
      const x = 1340 + i * 830
      p.rect({ name: 'Vạch cột', x, y: 90, w: 3, h: 900, fill: '#c6c1b6' })
      t(p, `Tên kênh ${i + 1}`, x + 80, 90, 700, title, 'fraunces', 84, ink, paper, { weight: 600 })
      await code(p, x + 80, 230, 640, url, ink, `Mã QR ${title}`)
      t(p, `Mô tả ${i + 1}`, x + 80, 925, 700, sub, 'montserrat', 48, ink, paper)
    }
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Xem thực đơn */

const menu: TemplateDesign = {
  slug: 'qr-xem-thuc-don-square',
  title: 'Quét mã xem thực đơn',
  category: 'qr',
  size: 'square',
  tags: ['qr', 'thực đơn', 'menu', 'nhà hàng', 'quán ăn', 'gọi món'],
  description: 'Ảnh món ăn phía trên, phía dưới là chữ thực đơn và mã QR trên nền xanh rêu.',
  async build() {
    const green = '#16352b'
    const ivory = '#f3ecdc'
    const brass = '#d9b26a'
    const [doc, p] = start(this.slug, 'square', green)
    await p.photo({ name: 'Ảnh món', file: 'cc0-burger-plate.webp', x: 0, y: 0, w: 1080, h: 540, focusY: 0.45 })
    t(p, 'Tên nhà hàng', 70, 604, 560, 'BẾP VƯỜN CAU', 'montserrat', 32, brass, green, { weight: 700, spacing: 260 })
    t(p, 'Tiêu đề', 62, 700, 540, 'Thực đơn', 'playfair', 108, ivory, green, { italic: true, weight: 500 })
    t(p, 'Hướng dẫn', 70, 900, 520, 'Quét mã để xem\nvà chọn món', 'montserrat', 40, ivory, green, { lh: 1.4 })
    await code(p, 610, 600, 420, 'https://thucdon.bepvuoncau.example', green)
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Thành viên */

const member: TemplateDesign = {
  slug: 'qr-dang-ky-thanh-vien-2k',
  title: 'Đăng ký thành viên',
  category: 'qr',
  size: '2k',
  tags: ['qr', 'thành viên', 'tích điểm', 'đăng ký', 'ưu đãi', 'member'],
  description: 'Ba quyền lợi đánh số bên trái, mã đăng ký trên mảng màu mận bên phải.',
  async build() {
    const blush = '#f4e3df'
    const plum = '#481a3c'
    const rose = '#a82f55'
    const [doc, p] = start(this.slug, '2k', blush)
    t(p, 'Tên cửa hàng', 160, 130, 1200, 'MỸ PHẨM HẠ VY', 'montserrat', 44, plum, blush, { weight: 700, spacing: 300 })
    t(p, 'Tiêu đề', 148, 270, 1400, 'Làm thành viên,\nnhận thêm quà.', 'playfair', 144, plum, blush, { weight: 600, lh: 1.16 })
    const perks = ['Tích điểm mỗi lần mua', 'Quà nhỏ ngày sinh nhật', 'Biết trước chương trình mới']
    perks.forEach((perk, i) => {
      const y = 760 + i * 180
      rule(p, 160, y, 1320, plum, 2)
      t(p, `Số quyền lợi ${i + 1}`, 160, y + 44, 160, `0${i + 1}`, 'playfair', 72, rose, blush, { italic: true })
      t(p, `Quyền lợi ${i + 1}`, 340, y + 56, 1140, perk, 'montserrat', 60, plum, blush, { weight: 500 })
    })
    rule(p, 160, 1300, 1320, plum, 2)
    p.rect({ name: 'Mảng mận', x: 1640, y: 0, w: 920, h: 1440, fill: plum })
    await code(p, 1780, 300, 640, 'https://thanhvien.havy.example', plum)
    t(p, 'Quét mã', 1720, 1030, 760, 'Quét để đăng ký', 'playfair', 76, '#ffffff', plum, { align: 'center' })
    t(p, 'Miễn phí', 1720, 1160, 760, 'Miễn phí, mất chưa đến 1 phút', 'montserrat', 44, '#ecc9d3', plum, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Thanh toán tại quầy */

const pay: TemplateDesign = {
  slug: 'qr-thanh-toan-tai-quay-portrait',
  title: 'Thanh toán tại quầy',
  category: 'qr',
  size: 'portrait',
  tags: ['qr', 'thanh toán', 'quầy thu ngân', 'chuyển khoản', 'pay'],
  description: 'Bảng quầy thu ngân: tiêu đề trên dải vàng, mã QR mẫu và ba bước thanh toán.',
  async build() {
    const yellow = '#f5c518'
    const black = '#151515'
    const white = '#ffffff'
    const [doc, p] = start(this.slug, 'portrait', white)
    p.rect({ name: 'Dải vàng', x: 0, y: 0, w: 1080, h: 520, fill: yellow })
    t(p, 'Tên cửa hàng', 90, 84, 900, 'Tạp hóa Cô Ba', 'montserrat', 40, black, yellow, { weight: 700 })
    t(p, 'Tiêu đề', 82, 175, 940, 'Quét mã\nthanh toán', 'montserrat', 116, black, yellow, { weight: 800, lh: 1.14 })
    await code(p, 140, 560, 800, 'https://thanhtoan.coba.example/mau', black, 'Mã QR mẫu')
    t(p, 'Nhãn mẫu', 90, 1352, 900, 'MÃ MẪU – THAY MÃ CỦA BẠN', 'bevietnam', 32, '#5a5a5a', white, { weight: 600, spacing: 80, align: 'center' })
    const steps = ['Mở ứng dụng thanh toán', 'Quét mã, nhập số tiền', 'Đưa màn hình cho thu ngân']
    steps.forEach((step, i) => {
      const y = 1450 + i * 130
      rule(p, 90, y, 900, black, i === 0 ? 5 : 2)
      t(p, `Số ${i + 1}`, 90, y + 30, 90, String(i + 1), 'montserrat', 56, black, white, { weight: 800 })
      t(p, `Bước ${i + 1}`, 200, y + 40, 790, step, 'montserrat', 44, black, white, { weight: 500 })
    })
    rule(p, 90, 1840, 900, black, 2)
    return doc
  },
}

/* ---------------------------------------------------------------- 7. Gọi món tại bàn */

const table: TemplateDesign = {
  slug: 'qr-goi-mon-tai-ban-banner',
  title: 'Gọi món tại bàn',
  category: 'qr',
  size: 'banner',
  tags: ['qr', 'gọi món', 'tại bàn', 'quán nước', 'băng ngang', 'order'],
  description: 'Băng ngang gồm ảnh món ăn, lời hướng dẫn ngắn và mã QR gọi món ở bên phải.',
  async build() {
    const brown = '#2c1a10'
    const cream = '#f6eee0'
    const amber = '#e9a64a'
    const [doc, p] = start(this.slug, 'banner', brown)
    await p.photo({ name: 'Ảnh món', file: 'cc0-burger-wide.webp', x: 0, y: 0, w: 620, h: 540, focusY: 0.5 })
    t(p, 'Tên quán', 700, 70, 700, 'BẾP NHÀ MÌNH', 'montserrat', 32, amber, brown, { weight: 700, spacing: 300 })
    t(p, 'Tiêu đề', 694, 152, 780, 'Gọi món\ntại bàn', 'playfair', 112, cream, brown, { weight: 600, lh: 1.08 })
    t(p, 'Mô tả', 700, 438, 740, 'Quét mã và nhớ chọn số bàn', 'montserrat', 36, cream, brown)
    await code(p, 1460, 60, 420, 'https://goimon.bepnhaminh.example', brown)
    return doc
  },
}

/* ---------------------------------------------------------------- 8. Góp ý */

const survey: TemplateDesign = {
  slug: 'qr-gop-y-dich-vu-landscape',
  title: 'Góp ý dịch vụ',
  category: 'qr',
  size: 'landscape',
  tags: ['qr', 'góp ý', 'khảo sát', 'hài lòng', 'dịch vụ', 'survey'],
  description: 'Phiếu góp ý tối giản: câu hỏi lớn, ba mức hài lòng bằng chữ và mã QR.',
  async build() {
    const mist = '#dfe9e6'
    const ink = '#10322f'
    const [doc, p] = start(this.slug, 'landscape', mist)
    t(p, 'Tên tiệm', 110, 90, 900, 'TIỆM GIẶT NẮNG SỚM', 'montserrat', 34, ink, mist, { weight: 700, spacing: 260 })
    t(p, 'Tiêu đề', 100, 230, 1100, 'Mình làm\nđã ổn chưa?', 'fraunces', 164, ink, mist, { weight: 600, lh: 1.14 })
    t(p, 'Mô tả', 110, 650, 1000, 'Góp ý giúp tiệm, chỉ khoảng 1 phút', 'montserrat', 44, ink, mist)
    rule(p, 110, 840, 1010, ink, 4)
    for (const [i, mood] of ['Rất thích', 'Tạm được', 'Chưa vui'].entries()) {
      const x = 110 + i * 350
      if (i) p.rect({ name: 'Vạch chia', x: x - 40, y: 880, w: 2, h: 110, fill: ink })
      t(p, `Mức ${i + 1}`, x, 900, 300, mood, 'fraunces', 58, ink, mist, { italic: true })
    }
    p.rect({ name: 'Thẻ trắng', x: 1260, y: 90, w: 560, h: 900, fill: '#ffffff' })
    await code(p, 1280, 190, 520, 'https://gopy.nangsom.example', ink)
    t(p, 'Quét mã', 1290, 760, 500, 'Quét để góp ý', 'montserrat', 52, ink, '#ffffff', { weight: 700, align: 'center' })
    t(p, 'Cảm ơn', 1290, 850, 500, 'Cảm ơn bạn đã ghé', 'montserrat', 34, ink, '#ffffff', { align: 'center' })
    return doc
  },
}

const designs: TemplateDesign[] = [review, zalo, social, menu, member, pay, table, survey]
export default designs
