/**
 * Apartment and building screens: plain notices from the management board.
 * Every cell of a list or table is its own text box. Names, fees, dates and numbers are invented samples.
 */
import { circlePath, DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

type Extra = Partial<TextOptions>

function start(slug: string, size: SizeKey, bg: string, pageName: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page(pageName, { type: 'solid', color: bg })]
}

/** One line of text (pass `lines` and `lh` for more). */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Extra = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.2, lines: 1, ...extra })
}

const rule = (p: PageBuilder, name: string, x: number, y: number, w: number, fill: string, h = 2) => p.rect({ name, x, y, w, h, fill })

/* ---------------------------------------------------------------- 1. Water cut */

const water: TemplateDesign = {
  slug: 'residence-water-cut-landscape',
  title: 'Thông báo tạm cắt nước',
  category: 'residence',
  size: 'landscape',
  tags: ['cắt nước', 'cắt điện', 'chung cư', 'thông báo', 'bảo trì'],
  description: 'Giờ cắt nước chữ rất lớn, khu vực ảnh hưởng và việc cần làm; đổi được thành cắt điện.',
  featured: true,
  build() {
    const blue = '#0d4f8b'
    const white = '#ffffff'
    const ice = '#cfe4f6'
    const ink = '#10263c'
    const [doc, p] = start(this.slug, 'landscape', blue, 'Cắt nước')

    p.path({ name: 'Giọt nước', d: 'M 168 90 C 168 90 120 152 120 188 C 120 215 141 236 168 236 C 195 236 216 215 216 188 C 216 152 168 90 168 90 Z', fill: ice })
    t(p, 'Người gửi', 260, 100, 1200, 'Ban quản lý chung cư An Hòa', 'bevietnam', 36, ice, blue)
    t(p, 'Tiêu đề', 260, 150, 1500, 'Tạm ngưng cấp nước', 'bevietnam', 72, white, blue, { weight: 700 })
    t(p, 'Ngày', 112, 316, 1200, 'Thứ Bảy, ngày 12 tháng 12', 'bevietnam', 52, ice, blue)
    t(p, 'Giờ cắt nước', 100, 396, 1720, '08:00 – 16:00', 'oswald', 290, white, blue, { weight: 600, lh: 1.2 })

    p.rect({ name: 'Dải chi tiết', x: 0, y: 810, w: 1920, h: 270, fill: white })
    const facts = [
      [120, 540, 'Khu vực', 'Tòa A, tầng 1 – 18'],
      [720, 520, 'Lý do', 'Vệ sinh bể chứa'],
      [1300, 520, 'Xin lưu ý', 'Trữ nước từ tối thứ Sáu'],
    ] as const
    facts.forEach(([x, w, label, value], i) => {
      if (i) p.rect({ name: `Kẻ cột ${i}`, x: x - 54, y: 868, w: 2, h: 154, fill: '#c3d3e2' })
      t(p, `Nhãn ${i + 1}`, x, 868, w, label, 'bevietnam', 34, blue, white, { weight: 600 })
      t(p, `Nội dung ${i + 1}`, x, 930, w, value, 'bevietnam', 38, ink, white, { weight: 700 })
    })
    t(p, 'Liên hệ', 112, 740, 1200, 'Hỗ trợ kỹ thuật: 0900 000 000', 'bevietnam', 34, white, blue)
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Management fee */

const fee: TemplateDesign = {
  slug: 'residence-fee-reminder-square',
  title: 'Nhắc đóng phí quản lý',
  category: 'residence',
  size: 'square',
  tags: ['phí quản lý', 'chung cư', 'nhắc nộp phí', 'thanh toán', 'tòa nhà'],
  description: 'Hạn nộp phí là con số lớn nhất trang, kèm ba cách đóng phí xếp dòng.',
  build() {
    const cream = '#f4efe3'
    const ink = '#22231f'
    const rust = '#a5431f'
    const grey = '#63625a'
    const line = '#cfc7b2'
    const [doc, p] = start(this.slug, 'square', cream, 'Phí quản lý')

    t(p, 'Tiêu đề', 70, 76, 940, 'Phí quản lý tháng 12', 'jakarta', 74, ink, cream, { weight: 700 })
    t(p, 'Người gửi', 72, 182, 940, 'Ban quản lý chung cư An Hòa', 'inter', 34, grey, cream)
    rule(p, 'Kẻ đầu', 72, 256, 936, ink, 4)

    t(p, 'Nhãn hạn', 72, 296, 520, 'Hạn nộp trước ngày', 'inter', 38, rust, cream, { weight: 600 })
    t(p, 'Ngày hạn', 60, 340, 480, '10', 'fraunces', 330, rust, cream, { weight: 600, lh: 1.1 })
    t(p, 'Tháng hạn', 560, 462, 440, 'tháng 12\nnăm 2026', 'fraunces', 66, ink, cream, { lh: 1.25, lines: 2 })
    rule(p, 'Kẻ giữa', 72, 730, 936, line)

    const ways = [
      ['Chuyển khoản', 'Ghi mã căn hộ'],
      ['Tại quầy', 'Tầng 1, 8:00 – 17:00'],
      ['Ứng dụng cư dân', 'Mục Hóa đơn'],
    ] as const
    ways.forEach(([way, note], i) => {
      const y = 756 + i * 84
      t(p, `Cách đóng ${i + 1}`, 72, y, 440, way, 'inter', 38, ink, cream, { weight: 700 })
      t(p, `Ghi chú ${i + 1}`, 530, y, 478, note, 'inter', 36, grey, cream, { align: 'right' })
      rule(p, `Kẻ dòng ${i + 1}`, 72, y + 64, 936, line)
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Residents' meeting */

const meeting: TemplateDesign = {
  slug: 'residence-meeting-portrait',
  title: 'Mời họp cư dân',
  category: 'residence',
  size: 'portrait',
  tags: ['họp cư dân', 'hội nghị', 'chung cư', 'ban quản trị', 'thư mời'],
  description: 'Thư mời họp với ngày giờ nổi trên khối màu và chương trình đánh số.',
  build() {
    const white = '#fbfaf7'
    const forest = '#1f4437'
    const gold = '#ecc66b'
    const ink = '#1d211f'
    const grey = '#59605c'
    const line = '#d4d6cf'
    const [doc, p] = start(this.slug, 'portrait', white, 'Họp cư dân')

    p.rect({ name: 'Khối đầu trang', x: 0, y: 0, w: 1080, h: 880, fill: forest })
    t(p, 'Người gửi', 90, 100, 900, 'Kính mời cư dân tòa B', 'bevietnam', 40, gold, forest)
    t(p, 'Tiêu đề', 86, 180, 920, 'Họp cư dân\ncuối năm', 'lora', 128, '#ffffff', forest, { weight: 600, lh: 1.2, lines: 2 })
    rule(p, 'Kẻ vàng', 90, 530, 900, gold, 3)
    t(p, 'Giờ họp', 86, 566, 900, '19:30', 'lora', 130, gold, forest, { weight: 500 })
    t(p, 'Ngày họp', 90, 730, 900, 'Chủ Nhật, 20 tháng 12', 'bevietnam', 48, '#ffffff', forest, { weight: 600 })
    t(p, 'Nơi họp', 90, 802, 900, 'Phòng sinh hoạt cộng đồng, tầng 2', 'bevietnam', 36, '#d5e2dc', forest)

    t(p, 'Tên chương trình', 90, 952, 900, 'Chương trình', 'lora', 62, forest, white, { weight: 600 })
    const items = [
      ['Báo cáo thu chi cả năm', 'Ban quản trị trình bày'],
      ['Kế hoạch sơn lại hành lang', 'Lấy ý kiến cư dân'],
      ['An toàn phòng cháy', 'Hướng dẫn lối thoát hiểm'],
      ['Hỏi đáp', 'Mỗi hộ một lượt phát biểu'],
    ] as const
    items.forEach(([title, note], i) => {
      const y = 1070 + i * 178
      rule(p, `Kẻ mục ${i + 1}`, 90, y, 900, line)
      t(p, `Số mục ${i + 1}`, 90, y + 30, 90, String(i + 1), 'lora', 72, forest, white, { weight: 500 })
      t(p, `Nội dung ${i + 1}`, 210, y + 34, 790, title, 'bevietnam', 44, ink, white, { weight: 600 })
      t(p, `Diễn giải ${i + 1}`, 210, y + 102, 790, note, 'bevietnam', 34, grey, white)
    })
    rule(p, 'Kẻ cuối', 90, 1782, 900, forest, 4)
    t(p, 'Xác nhận', 90, 1808, 900, 'Xác nhận tham dự: 0900 000 000', 'bevietnam', 36, forest, white, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Parcels */

const parcel: TemplateDesign = {
  slug: 'residence-parcel-pickup-banner',
  title: 'Nhận bưu phẩm tại sảnh',
  category: 'residence',
  size: 'banner',
  tags: ['bưu phẩm', 'nhận hàng', 'lễ tân', 'chung cư', 'giao hàng'],
  description: 'Dải ngang nhắc cư dân nhận bưu phẩm, có giờ nhận và thời hạn lưu giữ.',
  build() {
    const dark = '#202124'
    const orange = '#f08a3c'
    const white = '#ffffff'
    const grey = '#bfc1c6'
    const [doc, p] = start(this.slug, 'banner', dark, 'Bưu phẩm')

    p.rect({ name: 'Ô biểu tượng', x: 0, y: 0, w: 480, h: 540, fill: orange })
    // A closed carton seen from the front, drawn in lines.
    p.path({ name: 'Thùng hàng', d: 'M 130 190 H 350 V 370 H 130 Z M 130 190 L 170 140 H 310 L 350 190 M 215 140 L 205 190 V 258 L 240 236 L 275 258 V 190 L 265 140', stroke: dark, strokeWidth: 14, round: true })

    t(p, 'Tiêu đề', 566, 70, 1260, 'Bạn có bưu phẩm?', 'jakarta', 108, white, dark, { weight: 800 })
    t(p, 'Hướng dẫn', 570, 226, 1260, 'Nhận tại quầy lễ tân, mang theo mã căn hộ', 'jakarta', 46, grey, dark)
    rule(p, 'Kẻ giữa', 570, 328, 1260, '#4b4d53', 3)
    t(p, 'Nhãn giờ', 570, 360, 520, 'Giờ nhận hàng', 'jakarta', 34, grey, dark)
    t(p, 'Giờ nhận', 570, 412, 620, '07:00 – 21:00', 'jakarta', 66, orange, dark, { weight: 700 })
    t(p, 'Nhãn lưu giữ', 1300, 360, 530, 'Lưu giữ tối đa', 'jakarta', 34, grey, dark)
    t(p, 'Thời hạn', 1300, 412, 530, '3 ngày', 'jakarta', 66, orange, dark, { weight: 700 })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Waste sorting */

const waste: TemplateDesign = {
  slug: 'residence-waste-sorting-portrait',
  title: 'Phân loại rác tại nguồn',
  category: 'residence',
  size: 'portrait',
  tags: ['phân loại rác', 'môi trường', 'chung cư', 'thùng rác', 'tái chế'],
  description: 'Ba dải màu cho ba loại rác, mỗi dải ghi ví dụ từng dòng và màu thùng.',
  build() {
    const paper = '#f3f2ec'
    const ink = '#1c1f1b'
    const white = '#ffffff'
    const [doc, p] = start(this.slug, 'portrait', paper, 'Phân loại rác')

    t(p, 'Tiêu đề', 80, 90, 920, 'Bỏ rác đúng thùng', 'bevietnam', 88, ink, paper, { weight: 800 })
    t(p, 'Phụ đề', 84, 226, 920, 'Phân loại ngay tại nhà trước khi mang xuống', 'bevietnam', 36, '#55584f', paper)

    const kinds = [
      ['#2c6e3f', 'Thực phẩm', 'Thùng xanh lá', ['Vỏ rau, củ, quả', 'Cơm và thức ăn thừa', 'Bã trà, bã cà phê']],
      ['#1d5791', 'Tái chế', 'Thùng xanh dương', ['Giấy, bìa các tông', 'Chai nhựa đã tráng', 'Lon, hộp kim loại']],
      ['#4d4f55', 'Rác còn lại', 'Thùng xám', ['Khăn giấy đã dùng', 'Hộp xốp dính bẩn', 'Đồ sành sứ vỡ']],
    ] as const
    let n = 0
    kinds.forEach(([color, name, bin, items], k) => {
      const y = 340 + k * 480
      p.rect({ name: `Dải ${k + 1}`, x: 0, y, w: 1080, h: 460, fill: color })
      t(p, `Loại rác ${k + 1}`, 80, y + 44, 640, name, 'bevietnam', 68, white, color, { weight: 700 })
      t(p, `Màu thùng ${k + 1}`, 80, y + 142, 640, bin, 'bevietnam', 36, white, color)
      items.forEach((item, i) => {
        n += 1
        rule(p, `Kẻ ví dụ ${n}`, 80, y + 214 + i * 74, 920, '#ffffff66')
        t(p, `Ví dụ ${n}`, 80, y + 232 + i * 74, 920, item, 'bevietnam', 38, white, color, { weight: 500 })
      })
      t(p, `Số thứ tự ${k + 1}`, 780, y + 28, 220, String(k + 1), 'bevietnam', 130, white, color, { weight: 800, align: 'right' })
    })
    t(p, 'Giờ thu gom', 80, 1812, 920, 'Thu gom hằng ngày lúc 18:00 – 20:00', 'bevietnam', 36, ink, paper, { weight: 600, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Lift etiquette */

const lift: TemplateDesign = {
  slug: 'residence-lift-etiquette-portrait',
  title: 'Văn hóa đi thang máy',
  category: 'residence',
  size: 'portrait',
  tags: ['thang máy', 'nội quy', 'ứng xử', 'chung cư', 'văn minh'],
  description: 'Bốn điều cần nhớ khi đi thang máy, mỗi điều một khối có số lớn.',
  build() {
    const yellow = '#f4cf47'
    const ink = '#1b1b19'
    const soft = '#3f3a22'
    const [doc, p] = start(this.slug, 'portrait', yellow, 'Thang máy')

    // Call buttons: two discs, one arrow up and one down.
    p.path({ name: 'Nút lên', d: circlePath(870, 168, 62), fill: ink })
    p.path({ name: 'Mũi tên lên', d: 'M 870 134 L 904 190 H 836 Z', fill: yellow })
    p.path({ name: 'Nút xuống', d: circlePath(870, 318, 62), fill: ink })
    p.path({ name: 'Mũi tên xuống', d: 'M 870 352 L 836 296 H 904 Z', fill: yellow })
    t(p, 'Phụ đề', 84, 100, 660, 'Khi đi cùng hàng xóm', 'bevietnam', 40, ink, yellow, { weight: 600 })
    t(p, 'Tiêu đề', 80, 196, 700, 'Văn minh\nthang máy', 'oswald', 154, ink, yellow, { weight: 700, lh: 1.2, lines: 2 })
    rule(p, 'Kẻ đầu', 80, 596, 920, ink, 10)

    const rules = [
      ['Người ra trước', 'Đứng sang bên chờ cửa mở hết'],
      ['Nhường chỗ', 'Ưu tiên người già, trẻ nhỏ, xe đẩy'],
      ['Giữ vệ sinh', 'Không hút thuốc, không để rác lại'],
      ['Khi có cháy', 'Dùng thang bộ, không dùng thang máy'],
    ] as const
    rules.forEach(([title, note], i) => {
      const y = 650 + i * 280
      t(p, `Số ${i + 1}`, 80, y, 170, String(i + 1), 'oswald', 150, ink, yellow, { weight: 300 })
      t(p, `Quy tắc ${i + 1}`, 270, y + 28, 730, title, 'bevietnam', 60, ink, yellow, { weight: 800 })
      t(p, `Giải thích ${i + 1}`, 270, y + 126, 730, note, 'bevietnam', 36, soft, yellow, { weight: 500 })
      rule(p, `Kẻ dòng ${i + 1}`, 80, y + 232, 920, ink, 2)
    })
    t(p, 'Sự cố', 80, 1790, 920, 'Kẹt thang: bấm chuông hoặc gọi 0900 000 000', 'bevietnam', 36, ink, yellow, { weight: 700, align: 'center' })
    return doc
  },
}

export default [water, fee, meeting, parcel, waste, lift]
