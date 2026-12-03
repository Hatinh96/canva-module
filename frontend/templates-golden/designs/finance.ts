/**
 * Rate boards and a fee table. Every figure is invented, in an obviously patterned series, and each board says it is
 * sample data. Each cell is its own text box.
 */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

function start(slug: string, size: SizeKey, bg: string, page: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page(page, { type: 'solid', color: bg })]
}

function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.15, lines: text.split('\n').length, ...extra })
}

function rule(p: PageBuilder, x: number, y: number, w: number, color: string, h = 3) {
  p.rect({ name: 'Đường kẻ', x, y, w, h, fill: color })
}

/* ---------------------------------------------------------------- 1. Tỷ giá */

const exchange: TemplateDesign = {
  slug: 'finance-ty-gia-ngoai-te-landscape',
  title: 'Bảng tỷ giá ngoại tệ',
  category: 'finance',
  size: 'landscape',
  tags: ['tỷ giá', 'ngoại tệ', 'đổi tiền', 'usd', 'bảng điện tử'],
  description: 'Bảng tỷ giá nền xanh đêm với ba cột giá canh phải, số liệu chỉ là ví dụ.',
  featured: true,
  build() {
    const navy = '#0e1b2e'
    const band = '#172842'
    const white = '#f4f6fa'
    const muted = '#a9b7cd'
    const mint = '#7fd6b4'
    const [doc, p] = start(this.slug, 'landscape', navy, 'Tỷ giá')
    t(p, 'Tiêu đề', 96, 62, 1100, 'Tỷ giá ngoại tệ', 'jakarta', 84, white, navy, { weight: 700 })
    t(p, 'Quầy giao dịch', 1220, 66, 604, 'Quầy đổi tiền Hoa Mẫu', 'inter', 36, white, navy, { weight: 600, align: 'right' })
    t(p, 'Cập nhật', 1220, 122, 604, 'Cập nhật lúc 08:00', 'inter', 32, muted, navy, { align: 'right' })
    rule(p, 96, 196, 1728, mint, 4)

    const cols = [800, 1160, 1520]
    t(p, 'Đầu cột ngoại tệ', 128, 232, 400, 'Ngoại tệ', 'inter', 32, muted, navy, { weight: 600 })
    ;['Mua tiền mặt', 'Mua chuyển khoản', 'Bán ra'].forEach((head, i) => {
      t(p, `Đầu cột ${i + 1}`, cols[i] - 40, 232, 312, head, 'inter', 32, muted, navy, { weight: 600, align: 'right' })
    })

    const rows = [
      ['USD', 'Đô la Mỹ', '12.340', '12.450', '12.560'],
      ['EUR', 'Euro', '23.450', '23.560', '23.670'],
      ['GBP', 'Bảng Anh', '34.560', '34.670', '34.780'],
      ['JPY', 'Yên Nhật', '123', '124', '125'],
      ['AUD', 'Đô la Úc', '11.220', '11.330', '11.440'],
      ['SGD', 'Đô la Singapore', '13.240', '13.350', '13.460'],
    ]
    rows.forEach(([code, name, ...prices], i) => {
      const y = 292 + i * 110
      const under = i % 2 === 0 ? band : navy
      if (under === band) p.rect({ name: `Nền dòng ${i + 1}`, x: 96, y, w: 1728, h: 110, fill: band })
      t(p, `Mã tiền ${i + 1}`, 128, y + 27, 180, code, 'jakarta', 48, mint, under, { weight: 800 })
      t(p, `Tên tiền ${i + 1}`, 320, y + 33, 420, name, 'inter', 36, white, under)
      prices.forEach((price, j) => {
        t(p, `Giá ${code} cột ${j + 1}`, cols[j] - 40, y + 23, 312, price, 'jakarta', 56, white, under, { weight: j === 2 ? 800 : 500, align: 'right' })
      })
    })
    rule(p, 96, 972, 1728, band, 3)
    t(p, 'Đơn vị', 96, 1000, 700, 'Đơn vị: đồng cho 1 ngoại tệ', 'inter', 32, muted, navy)
    t(p, 'Ghi chú số liệu', 820, 1000, 1004, 'Số liệu mẫu, vui lòng thay trước khi trình chiếu', 'inter', 32, mint, navy, { weight: 600, align: 'right' })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Lãi suất */

const savings: TemplateDesign = {
  slug: 'finance-lai-suat-tiet-kiem-portrait',
  title: 'Bảng lãi suất tiết kiệm',
  category: 'finance',
  size: 'portrait',
  tags: ['lãi suất', 'tiết kiệm', 'tiền gửi', 'quỹ tín dụng', 'kỳ hạn'],
  description: 'Kỳ hạn và hai mức lãi suất xếp thành bảng dọc trên nền giấy ngà, số liệu chỉ là ví dụ.',
  build() {
    const paper = '#f5f1e8'
    const green = '#14503c'
    const ink = '#1d2420'
    const grey = '#56605a'
    const [doc, p] = start(this.slug, 'portrait', paper, 'Lãi suất')
    p.rect({ name: 'Mảng đầu trang', x: 0, y: 0, w: 1080, h: 520, fill: green })
    t(p, 'Tên đơn vị', 80, 84, 920, 'QUỸ TÍN DỤNG VÍ DỤ', 'montserrat', 36, paper, green, { weight: 600, spacing: 200 })
    t(p, 'Tiêu đề', 74, 148, 940, 'Lãi suất\ntiết kiệm', 'fraunces', 120, paper, green, { weight: 500, lh: 1.08 })
    t(p, 'Đơn vị tính', 80, 458, 920, 'Phần trăm một năm, lãi cuối kỳ', 'bevietnam', 34, '#cfe3d8', green)

    t(p, 'Đầu cột kỳ hạn', 80, 576, 400, 'Kỳ hạn', 'bevietnam', 34, grey, paper, { weight: 600 })
    t(p, 'Đầu cột tại quầy', 450, 576, 250, 'Tại quầy', 'bevietnam', 34, grey, paper, { weight: 600, align: 'right' })
    t(p, 'Đầu cột trực tuyến', 720, 576, 280, 'Trực tuyến', 'bevietnam', 34, green, paper, { weight: 700, align: 'right' })
    rule(p, 80, 640, 920, ink, 4)
    const rows = [
      ['1 tháng', '1,10', '1,20'],
      ['3 tháng', '2,20', '2,30'],
      ['6 tháng', '3,30', '3,40'],
      ['9 tháng', '3,50', '3,60'],
      ['12 tháng', '4,40', '4,50'],
      ['18 tháng', '4,60', '4,70'],
      ['24 tháng', '5,50', '5,60'],
    ]
    rows.forEach(([term, desk, online], i) => {
      const y = 644 + i * 138
      t(p, `Kỳ hạn ${i + 1}`, 80, y + 44, 360, term, 'bevietnam', 46, ink, paper, { weight: 500 })
      t(p, `Lãi tại quầy ${i + 1}`, 450, y + 33, 250, `${desk}%`, 'fraunces', 64, ink, paper, { align: 'right' })
      t(p, `Lãi trực tuyến ${i + 1}`, 720, y + 33, 280, `${online}%`, 'fraunces', 64, green, paper, { weight: 700, align: 'right' })
      rule(p, 80, y + 136, 920, '#cdc6b6', 2)
    })
    t(p, 'Ghi chú số liệu', 80, 1660, 920, 'Lãi suất trong bảng là số liệu mẫu', 'bevietnam', 38, green, paper, { weight: 700 })
    t(p, 'Ghi chú điều kiện', 80, 1722, 920, 'Vui lòng hỏi giao dịch viên về điều kiện áp dụng', 'bevietnam', 32, grey, paper)
    t(p, 'Điện thoại', 80, 1806, 920, 'Tư vấn: 0900 000 000', 'bevietnam', 36, ink, paper, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Giá vàng */

const gold: TemplateDesign = {
  slug: 'finance-gia-vang-portrait',
  title: 'Bảng giá vàng trong ngày',
  category: 'finance',
  size: 'portrait',
  tags: ['giá vàng', 'tiệm vàng', 'trang sức', 'mua vào', 'bán ra'],
  description: 'Mỗi loại vàng một khối với giá mua vào và bán ra cỡ lớn trên nền nâu đen, số liệu chỉ là ví dụ.',
  build() {
    const dark = '#1c1710'
    const gilt = '#e2bd6c'
    const ivory = '#f3ecdc'
    const muted = '#b5a98f'
    const line = '#4a3f2b'
    const [doc, p] = start(this.slug, 'portrait', dark, 'Giá vàng')
    t(p, 'Tên tiệm', 80, 92, 920, 'TIỆM VÀNG MẪU ĐƠN', 'montserrat', 36, gilt, dark, { weight: 600, spacing: 240, align: 'center' })
    t(p, 'Tiêu đề', 60, 180, 960, 'Giá vàng hôm nay', 'playfair', 100, ivory, dark, { weight: 500, align: 'center' })
    t(p, 'Đơn vị', 80, 330, 920, 'Đơn vị: đồng mỗi chỉ', 'bevietnam', 34, muted, dark, { align: 'center' })
    rule(p, 80, 420, 920, gilt, 4)

    const rows = [
      ['Vàng miếng 9999', '1.111.000', '1.222.000'],
      ['Nhẫn tròn trơn 9999', '1.100.000', '1.200.000'],
      ['Nữ trang 24K', '1.000.000', '1.150.000'],
      ['Nữ trang 18K', '700.000', '850.000'],
    ]
    rows.forEach(([kind, buy, sell], i) => {
      const y = 424 + i * 318
      t(p, `Loại vàng ${i + 1}`, 80, y + 48, 920, kind, 'playfair', 58, gilt, dark, { italic: true })
      t(p, `Nhãn mua ${i + 1}`, 80, y + 154, 440, 'Mua vào', 'bevietnam', 32, muted, dark)
      t(p, `Nhãn bán ${i + 1}`, 560, y + 154, 440, 'Bán ra', 'bevietnam', 32, muted, dark, { align: 'right' })
      t(p, `Giá mua ${i + 1}`, 80, y + 204, 440, buy, 'montserrat', 70, ivory, dark, { weight: 500 })
      t(p, `Giá bán ${i + 1}`, 560, y + 204, 440, sell, 'montserrat', 70, ivory, dark, { weight: 700, align: 'right' })
      rule(p, 80, y + 316, 920, line, 2)
    })
    t(p, 'Ghi chú số liệu', 80, 1742, 920, 'Giá trong bảng là số liệu mẫu', 'bevietnam', 38, gilt, dark, { weight: 700, align: 'center' })
    t(p, 'Giờ cập nhật', 80, 1806, 920, 'Cập nhật lúc 09:00  ·  0900 000 000', 'bevietnam', 32, muted, dark, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Biểu phí */

const fees: TemplateDesign = {
  slug: 'finance-bieu-phi-dich-vu-2k',
  title: 'Biểu phí dịch vụ tại quầy',
  category: 'finance',
  size: '2k',
  tags: ['biểu phí', 'phí dịch vụ', 'giao dịch', 'chuyển tiền', 'quầy'],
  description: 'Cột tiêu đề màu bên trái, bảng sáu loại phí rõ từng dòng bên phải, số liệu chỉ là ví dụ.',
  build() {
    const white = '#f7f7f4'
    const teal = '#0f4c5c'
    const ink = '#17232a'
    const grey = '#54636b'
    const pale = '#cde3e7'
    const [doc, p] = start(this.slug, '2k', white, 'Biểu phí')
    p.rect({ name: 'Cột tiêu đề', x: 0, y: 0, w: 820, h: 1440, fill: teal })
    t(p, 'Tên đơn vị', 110, 120, 640, 'Điểm giao dịch Ví Dụ', 'inter', 44, pale, teal, { weight: 600 })
    t(p, 'Tiêu đề', 102, 340, 660, 'Biểu phí\ndịch vụ', 'jakarta', 150, white, teal, { weight: 800, lh: 1.08 })
    p.rect({ name: 'Vạch tiêu đề', x: 110, y: 740, w: 160, h: 8, fill: pale })
    t(p, 'Phạm vi', 110, 800, 640, 'Áp dụng cho giao dịch\ntại quầy', 'inter', 46, white, teal, { lh: 1.4 })
    t(p, 'Ghi chú số liệu', 110, 1170, 640, 'Mức phí là số liệu mẫu', 'inter', 44, white, teal, { weight: 700 })
    t(p, 'Điện thoại', 110, 1250, 640, 'Hỗ trợ: 0900 000 000', 'inter', 44, pale, teal)

    t(p, 'Đầu cột dịch vụ', 940, 120, 900, 'Dịch vụ', 'inter', 40, grey, white, { weight: 600 })
    t(p, 'Đầu cột mức phí', 1960, 120, 480, 'Mức phí', 'inter', 40, grey, white, { weight: 600, align: 'right' })
    rule(p, 940, 192, 1500, ink, 5)
    const rows = [
      ['Mở tài khoản', 'Lần đầu', 'Miễn phí'],
      ['Chuyển tiền trong hệ thống', 'Mỗi giao dịch', '1.000đ'],
      ['Chuyển tiền ngoài hệ thống', 'Mỗi giao dịch', '11.000đ'],
      ['In sao kê', 'Mỗi trang', '2.000đ'],
      ['Cấp lại thẻ', 'Mỗi lần', '55.000đ'],
      ['Xác nhận số dư', 'Mỗi bản', '22.000đ'],
    ]
    rows.forEach(([what, unit, fee], i) => {
      const y = 196 + i * 186
      t(p, `Dịch vụ ${i + 1}`, 940, y + 34, 1060, what, 'inter', 54, ink, white, { weight: 600 })
      t(p, `Đơn vị tính ${i + 1}`, 940, y + 110, 1060, unit, 'inter', 38, grey, white)
      t(p, `Mức phí ${i + 1}`, 2000, y + 52, 440, fee, 'jakarta', 68, i === 0 ? teal : ink, white, { weight: 800, align: 'right' })
      rule(p, 940, y + 184, 1500, '#c9d0d3', 2)
    })
    t(p, 'Thuế', 940, 1346, 1500, 'Mức phí đã gồm thuế giá trị gia tăng (nội dung mẫu)', 'inter', 40, grey, white)
    return doc
  },
}

export default [exchange, savings, gold, fees]
