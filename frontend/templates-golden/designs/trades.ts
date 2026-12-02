/**
 * More trades: one message in large type per screen, a strict grid, and where it helps a plain geometric figure
 * (lens rings, a floor plan, cake diameters, book spines). All businesses, prices and contacts are invented samples.
 */
import { DocBuilder, ringPath, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Quảng cáo', { type: 'solid', color: bg })]
}

/** One line of text (pass `lines` and `lh` for more). */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.1, lines: 1, ...extra })
}

/** Text whose right edge sits on `right`. */
function tr(p: PageBuilder, name: string, right: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return t(p, name, right - w, y, w, text, font, size, color, on, { align: 'right', ...extra })
}

const rect = (p: PageBuilder, name: string, x: number, y: number, w: number, h: number, fill: string) => p.rect({ name, x, y, w, h, fill })

/* ---------------------------------------------------------------- 1. Nha khoa */

const dental: TemplateDesign = {
  slug: 'industry-nha-khoa-portrait',
  title: 'Phòng nha: đặt hẹn khám răng',
  category: 'industry',
  size: 'portrait',
  tags: ['nha khoa', 'răng', 'đặt hẹn', 'cạo vôi', 'dental'],
  description: 'Lời mời đặt hẹn cỡ lớn trên mảng xanh biển, ba dịch vụ có giá kẻ dòng bên dưới.',
  build() {
    const white = '#f6f8f9'
    const blue = '#0d4a6b'
    const ice = '#a8dbe8'
    const ink = '#102532'
    const line = '#c3d3db'
    const [doc, p] = start(this.slug, 'portrait', white)
    rect(p, 'Mảng xanh', 0, 0, 1080, 900, blue)
    t(p, 'Tên phòng nha', 90, 100, 900, 'NHA KHOA NỤ SÁNG', 'jakarta', 36, ice, blue, { weight: 800, spacing: 180 })
    t(p, 'Tiêu đề 1', 82, 290, 920, 'Hẹn khám', 'jakarta', 170, white, blue, { weight: 800 })
    t(p, 'Tiêu đề 2', 82, 520, 920, 'răng.', 'jakarta', 170, ice, blue, { weight: 800 })
    t(p, 'Lời dẫn', 90, 770, 900, 'Đặt giờ trước, đến là khám', 'jakarta', 44, white, blue)
    const rows: [string, string][] = [['Khám, tư vấn', '50.000'], ['Cạo vôi răng', '200.000'], ['Trám răng', 'từ 250.000']]
    rows.forEach(([what, price], i) => {
      const y = 960 + i * 180
      t(p, `Dịch vụ ${i + 1}`, 90, y + 56, 480, what, 'jakarta', 52, ink, white, { weight: 600 })
      tr(p, `Giá ${i + 1}`, 990, y + 56, 390, price, 'jakarta', 52, blue, white, { weight: 800 })
      rect(p, `Kẻ dòng ${i + 1}`, 90, y + 174, 900, 2, line)
    })
    t(p, 'Giờ làm việc', 90, 1570, 900, '8:00 – 20:00, cả Chủ nhật', 'jakarta', 40, ink, white)
    rect(p, 'Mảng đặt hẹn', 0, 1670, 1080, 250, ice)
    t(p, 'Nhãn đặt hẹn', 90, 1714, 900, 'Gọi đặt hẹn', 'jakarta', 38, ink, ice, { weight: 600 })
    t(p, 'Số đặt hẹn', 90, 1778, 900, '0900 000 000', 'jakarta', 76, ink, ice, { weight: 800 })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Kính mắt */

const optician: TemplateDesign = {
  slug: 'industry-kinh-mat-landscape',
  title: 'Tiệm kính mắt: đo mắt và cắt kính',
  category: 'industry',
  size: 'landscape',
  tags: ['kính mắt', 'gọng kính', 'đo mắt', 'cắt kính', 'optician'],
  description: 'Gọng kính tròn vẽ bằng hai vòng lớn, câu tiêu đề bên trái và giá trọn bộ.',
  build() {
    const sand = '#ece6da'
    const ink = '#1c1f26'
    const rust = '#9a3f1e'
    const [doc, p] = start(this.slug, 'landscape', sand)
    rect(p, 'Mảng kính', 1000, 0, 920, 1080, ink)
    p.path({ name: 'Tròng trái', d: ringPath(1250, 500, 190, 164), fill: sand })
    p.path({ name: 'Tròng phải', d: ringPath(1670, 500, 190, 164), fill: sand })
    p.path({ name: 'Cầu kính', d: 'M 1425 450 C 1445 410 1475 410 1495 450', stroke: sand, strokeWidth: 24, round: true })
    t(p, 'Chú thích gọng', 1060, 850, 800, 'Hơn 300 mẫu gọng', 'montserrat', 48, sand, ink, { weight: 600, align: 'center' })
    t(p, 'Tên tiệm', 110, 90, 820, 'KÍNH MẮT TRONG VEO', 'montserrat', 34, rust, sand, { weight: 700, spacing: 160 })
    t(p, 'Tiêu đề 1', 102, 230, 860, 'Đo mắt,', 'playfair', 170, ink, sand, { weight: 500 })
    t(p, 'Tiêu đề 2', 102, 436, 880, 'chọn gọng.', 'playfair', 144, rust, sand, { italic: true, weight: 500 })
    t(p, 'Lời dẫn', 110, 660, 820, 'Lấy kính ngay trong ngày', 'montserrat', 42, ink, sand)
    rect(p, 'Kẻ giá', 110, 780, 780, 3, ink)
    t(p, 'Nhãn giá', 110, 824, 780, 'Gọng và tròng trọn bộ từ', 'montserrat', 36, ink, sand)
    t(p, 'Giá trọn bộ', 106, 892, 780, '490.000đ', 'montserrat', 96, ink, sand, { weight: 800 })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Tiệm vàng */

const jeweller: TemplateDesign = {
  slug: 'industry-tiem-vang-trang-suc-portrait',
  title: 'Tiệm vàng: trang sức cưới',
  category: 'industry',
  size: 'portrait',
  tags: ['tiệm vàng', 'trang sức', 'nhẫn cưới', 'khắc tên', 'jewellery'],
  description: 'Hai vòng nhẫn lồng nhau trên nền đỏ rượu, tiêu đề chữ có chân và ba dịch vụ tại tiệm.',
  build() {
    const wine = '#3d0f18'
    const gold = '#e0bd77'
    const ivory = '#f5ead7'
    const line = '#7a4a42'
    const [doc, p] = start(this.slug, 'portrait', wine)
    t(p, 'Tên tiệm', 60, 100, 960, 'KIM HOÀN PHÚC LAI', 'montserrat', 36, gold, wine, { weight: 600, spacing: 240, align: 'center' })
    p.path({ name: 'Nhẫn trái', d: ringPath(430, 470, 220, 206), fill: gold })
    p.path({ name: 'Nhẫn phải', d: ringPath(650, 470, 220, 206), fill: gold })
    t(p, 'Tiêu đề 1', 60, 790, 960, 'Trang sức', 'playfair', 150, ivory, wine, { align: 'center' })
    t(p, 'Tiêu đề 2', 60, 972, 960, 'ngày cưới', 'playfair', 150, gold, wine, { italic: true, align: 'center' })
    const services = ['Đặt nhẫn theo cỡ tay', 'Khắc tên theo yêu cầu', 'Làm sạch miễn phí']
    services.forEach((s, i) => {
      const y = 1240 + i * 136
      rect(p, `Kẻ dịch vụ ${i + 1}`, 90, y, 900, 2, line)
      t(p, `Dịch vụ ${i + 1}`, 90, y + 42, 900, s, 'montserrat', 48, ivory, wine, { align: 'center' })
    })
    rect(p, 'Kẻ cuối', 90, 1648, 900, 2, line)
    t(p, 'Giờ mở cửa', 90, 1698, 900, 'Mở cửa 8:00 – 21:00', 'montserrat', 38, gold, wine, { align: 'center' })
    t(p, 'Số điện thoại', 90, 1766, 900, '0900 000 000', 'montserrat', 64, ivory, wine, { weight: 700, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Ô tô */

const showroom: TemplateDesign = {
  slug: 'industry-showroom-o-to-2k',
  title: 'Đại lý ô tô: lái thử cuối tuần',
  category: 'industry',
  size: '2k',
  tags: ['ô tô', 'xe hơi', 'lái thử', 'showroom', 'car'],
  description: 'Chữ lái thử cỡ rất lớn trên nền đen xám, ba thông số của xe mẫu chia cột và dải cam đăng ký.',
  build() {
    const dark = '#14181d'
    const white = '#f2f3f4'
    const orange = '#ff7a2f'
    const soft = '#a9b1ba'
    const line = '#3a424c'
    const [doc, p] = start(this.slug, '2k', dark)
    t(p, 'Tên đại lý', 150, 110, 1400, 'Ô TÔ ĐƯỜNG DÀI', 'montserrat', 46, orange, dark, { weight: 800, spacing: 200 })
    tr(p, 'Thời gian', 2410, 110, 900, 'Thứ Bảy và Chủ nhật', 'montserrat', 46, white, dark, { weight: 500 })
    t(p, 'Tiêu đề', 140, 330, 2300, 'LÁI THỬ', 'anton', 370, white, dark, { lh: 1.2 })
    t(p, 'Dòng xe', 150, 770, 2200, 'Mẫu gầm cao bảy chỗ mới', 'montserrat', 70, orange, dark, { weight: 600 })
    const facts: [string, string][] = [['7', 'chỗ ngồi'], ['5 năm', 'bảo hành'], ['689 triệu', 'giá từ']]
    const xs = [150, 760, 1560]
    facts.forEach(([big, label], i) => {
      const x = xs[i]
      if (i > 0) rect(p, `Kẻ cột ${i}`, x - 80, 940, 3, 220, line)
      t(p, `Thông số ${i + 1}`, x, 930, 800, big, 'oswald', 130, white, dark, { weight: 500, lh: 1.15 })
      t(p, `Chú thích ${i + 1}`, x, 1112, 500, label, 'montserrat', 42, soft, dark)
    })
    rect(p, 'Dải đăng ký', 0, 1230, 2560, 210, orange)
    t(p, 'Đăng ký', 150, 1303, 1300, 'Đăng ký giờ lái thử', 'montserrat', 58, dark, orange, { weight: 700 })
    tr(p, 'Số điện thoại', 2410, 1278, 900, '0900 000 000', 'oswald', 100, dark, orange, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Nhà phố */

const property: TemplateDesign = {
  slug: 'industry-nha-pho-mo-ban-landscape',
  title: 'Mở bán nhà phố kèm mặt bằng',
  category: 'industry',
  size: 'landscape',
  tags: ['bất động sản', 'nhà phố', 'mở bán', 'mặt bằng', 'real estate'],
  description: 'Giá từ cỡ lớn bên trái, sơ đồ mặt bằng tầng trệt vẽ bằng nét thẳng bên phải.',
  build() {
    const paper = '#f1f0ea'
    const green = '#183c32'
    const clay = '#a0461f'
    const ink = '#17211e'
    const [doc, p] = start(this.slug, 'landscape', paper)
    t(p, 'Tên dự án', 110, 90, 900, 'KHU PHỐ HÀNG ME', 'montserrat', 34, clay, paper, { weight: 700, spacing: 220 })
    t(p, 'Tiêu đề', 102, 210, 980, 'Nhà phố\nmở bán', 'lora', 170, green, paper, { weight: 600, lh: 1.15, lines: 2 })
    t(p, 'Thông số', 110, 660, 940, '5 × 18 m  ·  3 tầng  ·  4 phòng ngủ', 'montserrat', 40, ink, paper, { weight: 500 })
    rect(p, 'Kẻ giá', 110, 768, 900, 4, green)
    t(p, 'Nhãn giá', 110, 812, 400, 'Giá từ', 'montserrat', 38, ink, paper)
    t(p, 'Giá bán', 106, 868, 460, '4,2 tỷ', 'montserrat', 106, clay, paper, { weight: 800 })
    tr(p, 'Nhãn liên hệ', 1010, 882, 420, 'Xem nhà mẫu', 'montserrat', 36, ink, paper)
    tr(p, 'Số điện thoại', 1010, 938, 440, '0900 000 000', 'montserrat', 48, green, paper, { weight: 800 })

    rect(p, 'Nền mặt bằng', 1120, 0, 800, 1080, green)
    const wall = '#e9e4d2'
    const rooms: [string, number, number, number, number][] = [
      ['Sân trước', 1240, 100, 560, 180],
      ['Phòng khách', 1240, 280, 560, 300],
      ['Bếp, ăn', 1240, 580, 340, 220],
      ['WC', 1580, 580, 220, 220],
      ['Sân sau', 1240, 800, 560, 140],
    ]
    rooms.forEach(([name, x, y, w, h], i) => {
      p.rect({ name: `Phòng ${i + 1}`, x, y, w, h, fill: green, stroke: wall, strokeWidth: 8 })
      t(p, `Tên phòng ${i + 1}`, x + 10, y + h / 2 - 22, w - 20, name, 'montserrat', 38, wall, green, { weight: 600, align: 'center' })
    })
    t(p, 'Chú thích mặt bằng', 1240, 980, 560, 'Tầng trệt (minh họa)', 'montserrat', 32, wall, green, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Điện máy */

const electronics: TemplateDesign = {
  slug: 'industry-dien-may-square',
  title: 'Cửa hàng điện máy: giá tuần này',
  category: 'industry',
  size: 'square',
  tags: ['điện máy', 'điện tử', 'gia dụng', 'tivi', 'tủ lạnh', 'electronics'],
  description: 'Bốn món điện máy trong lưới hai nhân hai, giá cỡ lớn trên nền xanh đậm.',
  build() {
    const blue = '#0b2a6b'
    const white = '#ffffff'
    const yellow = '#ffd23f'
    const ink = '#101a33'
    const [doc, p] = start(this.slug, 'square', blue)
    t(p, 'Tên cửa hàng', 70, 62, 900, 'ĐIỆN MÁY SÁNG ĐÈN', 'bevietnam', 34, yellow, blue, { weight: 800, spacing: 140 })
    t(p, 'Tiêu đề', 64, 132, 960, 'Giá tuần này', 'bevietnam', 108, white, blue, { weight: 800 })
    const goods: [string, string, string][] = [
      ['Tivi', '43 inch', '5.990.000'],
      ['Tủ lạnh', '260 lít', '6.490.000'],
      ['Máy giặt', '9 kg', '4.790.000'],
      ['Quạt đứng', '5 cánh', '590.000'],
    ]
    goods.forEach(([name, spec, price], i) => {
      const x = i % 2 ? 550 : 70
      const y = 310 + Math.floor(i / 2) * 320
      rect(p, `Ô hàng ${i + 1}`, x, y, 460, 300, white)
      t(p, `Tên hàng ${i + 1}`, x + 36, y + 36, 400, name, 'bevietnam', 54, ink, white, { weight: 700 })
      t(p, `Quy cách ${i + 1}`, x + 36, y + 112, 400, spec, 'bevietnam', 34, ink, white)
      t(p, `Giá ${i + 1}`, x + 36, y + 184, 400, price, 'oswald', 74, blue, white, { weight: 600 })
    })
    t(p, 'Giao hàng', 70, 970, 940, 'Giao và lắp đặt trong nội thành', 'bevietnam', 38, white, blue, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 7. Bánh sinh nhật */

const cakes: TemplateDesign = {
  slug: 'industry-banh-sinh-nhat-portrait',
  title: 'Đặt bánh sinh nhật theo cỡ',
  category: 'industry',
  size: 'portrait',
  tags: ['bánh sinh nhật', 'bánh kem', 'tiệm bánh', 'đặt bánh', 'cake'],
  description: 'Ba cỡ bánh vẽ bằng vòng tròn lớn dần, kèm số người ăn và giá.',
  build() {
    const blush = '#f7e4df'
    const berry = '#8e2346'
    const ink = '#3a1824'
    const line = '#d9b5b4'
    const white = '#ffffff'
    const [doc, p] = start(this.slug, 'portrait', blush)
    t(p, 'Tên tiệm', 90, 100, 900, 'LÒ BÁNH HẠT ĐƯỜNG', 'bevietnam', 34, berry, blush, { weight: 700, spacing: 200 })
    t(p, 'Tiêu đề 1', 82, 196, 920, 'Bánh', 'fraunces', 170, ink, blush, { weight: 600 })
    t(p, 'Tiêu đề 2', 82, 386, 920, 'sinh nhật', 'fraunces', 170, berry, blush, { italic: true, weight: 400 })
    // Radii in proportion to the diameters.
    const sizes: [string, string, string, number][] = [
      ['16 cm', '4 – 6 người', '250.000', 92],
      ['20 cm', '8 – 10 người', '350.000', 115],
      ['24 cm', '12 – 15 người', '480.000', 138],
    ]
    sizes.forEach(([size, people, price, r], i) => {
      const y = 650 + i * 316
      rect(p, `Kẻ cỡ ${i + 1}`, 90, y, 900, 3, line)
      p.circle({ name: `Mặt bánh ${i + 1}`, cx: 230, cy: y + 158, r, fill: berry })
      p.path({ name: `Viền kem ${i + 1}`, d: ringPath(230, y + 158, r - 16, r - 22), fill: blush })
      t(p, `Cỡ bánh ${i + 1}`, 430, y + 50, 560, size, 'fraunces', 76, ink, blush, { weight: 600 })
      t(p, `Số người ${i + 1}`, 430, y + 150, 560, people, 'bevietnam', 38, ink, blush)
      t(p, `Giá ${i + 1}`, 430, y + 214, 560, price, 'bevietnam', 56, berry, blush, { weight: 800 })
    })
    rect(p, 'Mảng đặt bánh', 0, 1620, 1080, 300, berry)
    t(p, 'Hẹn trước', 90, 1676, 900, 'Đặt trước một ngày', 'bevietnam', 44, white, berry)
    t(p, 'Số đặt bánh', 90, 1762, 900, '0900 000 000', 'bevietnam', 76, white, berry, { weight: 800 })
    return doc
  },
}

/* ---------------------------------------------------------------- 8. Hiệu sách */

const bookshop: TemplateDesign = {
  slug: 'industry-hieu-sach-landscape',
  title: 'Hiệu sách: sách mới về',
  category: 'industry',
  size: 'landscape',
  tags: ['hiệu sách', 'nhà sách', 'sách mới', 'đọc sách', 'bookshop'],
  description: 'Hàng gáy sách nhiều màu dựng trên kệ, tiêu đề chữ có chân và ưu đãi thành viên.',
  build() {
    const paper = '#f3ecdd'
    const ink = '#202a3c'
    const brick = '#9d3b24'
    const ochre = '#c8932f'
    const moss = '#4f6d5a'
    const [doc, p] = start(this.slug, 'landscape', paper)
    t(p, 'Tên hiệu sách', 110, 90, 860, 'HIỆU SÁCH GIÓ ĐỌC', 'montserrat', 34, brick, paper, { weight: 700, spacing: 180 })
    t(p, 'Tiêu đề 1', 102, 230, 900, 'Sách mới', 'lora', 180, ink, paper, { weight: 600 })
    t(p, 'Tiêu đề 2', 102, 438, 900, 'vừa về.', 'lora', 180, brick, paper, { italic: true, weight: 400 })
    t(p, 'Lời mời', 110, 690, 860, 'Ngồi đọc thử ngay tại tiệm', 'montserrat', 42, ink, paper)
    t(p, 'Ưu đãi', 110, 844, 860, 'Thành viên giảm 10%', 'montserrat', 54, ink, paper, { weight: 800 })
    t(p, 'Giờ mở cửa', 110, 940, 860, 'Mở cửa 8:00 – 21:30', 'montserrat', 36, ink, paper)
    const spines: [number, number, string][] = [
      [84, 650, ink], [60, 560, brick], [112, 720, ochre], [72, 600, moss],
      [96, 690, brick], [56, 530, ink], [104, 640, moss], [70, 740, ochre],
    ]
    let x = 1066
    spines.forEach(([w, h, color], i) => {
      const top = 920 - h
      const book = [
        rect(p, `Gáy ${i + 1}`, x, top, w, h, color),
        rect(p, `Nẹp trên ${i + 1}`, x, top + 56, w, 10, paper),
        rect(p, `Nẹp dưới ${i + 1}`, x, 846, w, 10, paper),
      ]
      p.group(`Cuốn sách ${i + 1}`, book)
      x += w + 12
    })
    rect(p, 'Mặt kệ', 1046, 920, x - 1046 + 8, 18, ink)
    return doc
  },
}

export default [dental, optician, jeweller, showroom, property, electronics, cakes, bookshop]
