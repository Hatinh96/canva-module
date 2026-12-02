/**
 * Price lists: ruled tables on a clear grid, one accent per template, no drawings.
 * Every service and price is its own text box.
 */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

type Extra = Partial<TextOptions>

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Bảng giá', { type: 'solid', color: bg })]
}

/** One line of text (pass `lines` and `lh` for more). */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Extra = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1, lines: 1, ...extra })
}

/** Text whose right edge sits on `right`. */
function tr(p: PageBuilder, name: string, right: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Extra = {}) {
  return t(p, name, right - w, y, w, text, font, size, color, on, { align: 'right', ...extra })
}

const rule = (p: PageBuilder, name: string, x: number, y: number, w: number, fill: string, h = 2) => p.rect({ name, x, y, w, h, fill })
const upright = (p: PageBuilder, name: string, x: number, y: number, h: number, fill: string, w = 2) => p.rect({ name, x, y, w, h, fill })

/* ---------------------------------------------------------------- 1. Salon */

const salon: TemplateDesign = {
  slug: 'price-list-hair-salon-landscape',
  title: 'Bảng giá salon tóc',
  category: 'price-list',
  size: 'landscape',
  tags: ['bảng giá', 'salon', 'cắt tóc', 'uốn', 'nhuộm'],
  description: 'Tên tiệm chữ có chân khổ lớn, hai nhóm dịch vụ kẻ dòng mảnh trên nền xanh rêu đậm.',
  featured: true,
  build() {
    const forest = '#1c2b25'
    const cream = '#eee8da'
    const sage = '#a9bfae'
    const line = '#3d5248'
    const [doc, p] = start(this.slug, 'landscape', forest)
    t(p, 'Tên tiệm', 110, 96, 900, 'Tóc Mộc', 'playfair', 150, cream, forest, { italic: true, weight: 500, lh: 1.15 })
    tr(p, 'Loại tiệm', 1810, 134, 700, 'SALON TÓC NAM VÀ NỮ', 'montserrat', 32, sage, forest, { weight: 600, spacing: 160 })
    tr(p, 'Giờ mở cửa', 1810, 196, 700, 'Mở cửa 9:00 – 20:30', 'montserrat', 32, cream, forest)
    rule(p, 'Kẻ đầu trang', 110, 306, 1700, cream, 3)

    const groups: [string, [string, string][]][] = [
      ['Cắt & tạo kiểu', [['Cắt tóc nam', '90.000'], ['Cắt tóc nữ', '150.000'], ['Gội, sấy tạo kiểu', '100.000'], ['Uốn xoăn tự nhiên', '550.000']]],
      ['Màu & phục hồi', [['Nhuộm thời trang', '600.000'], ['Phủ bạc', '350.000'], ['Duỗi thẳng', '700.000'], ['Hấp phục hồi', '300.000']]],
    ]
    let n = 0
    groups.forEach(([heading, items], g) => {
      const x = 110 + g * 890
      t(p, `Nhóm ${g + 1}`, x, 376, 810, heading, 'playfair', 62, sage, forest, { weight: 500, lh: 1.2 })
      items.forEach(([name, price], i) => {
        n += 1
        const y = 506 + i * 128
        t(p, `Dịch vụ ${n}`, x, y, 560, name, 'montserrat', 42, cream, forest, { weight: 500 })
        tr(p, `Giá ${n}`, x + 810, y - 2, 240, price, 'montserrat', 44, cream, forest, { weight: 700 })
        rule(p, `Kẻ dòng ${n}`, x, y + 78, 810, line)
      })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Rửa xe */

const carwash: TemplateDesign = {
  slug: 'price-list-car-wash-portrait',
  title: 'Bảng giá rửa xe',
  category: 'price-list',
  size: 'portrait',
  tags: ['bảng giá', 'rửa xe', 'chăm sóc ô tô', 'car wash'],
  description: 'Tiêu đề cao nén trên nền xanh dương, bảng giá hai cột cho xe 5 chỗ và 7 chỗ.',
  build() {
    const blue = '#0b2f8a'
    const white = '#ffffff'
    const yellow = '#ffd21f'
    const pale = '#b7c8f5'
    const line = '#3c5bab'
    const [doc, p] = start(this.slug, 'portrait', blue)
    t(p, 'Tên tiệm', 80, 90, 920, 'TRẠM RỬA XE BỌT TRẮNG', 'bevietnam', 34, yellow, blue, { weight: 800, spacing: 100 })
    t(p, 'Tiêu đề', 74, 232, 940, 'RỬA XE', 'anton', 290, white, blue, { lh: 1.2 })
    t(p, 'Tiêu đề phụ', 80, 618, 940, 'Mở cửa 7:00 – 21:00, không cần hẹn', 'bevietnam', 38, pale, blue)

    rule(p, 'Kẻ đầu bảng', 80, 700, 920, white, 6)
    t(p, 'Cột dịch vụ', 80, 742, 400, 'DỊCH VỤ', 'bevietnam', 32, pale, blue, { weight: 700, spacing: 100 })
    tr(p, 'Cột 5 chỗ', 800, 742, 180, '5 CHỖ', 'bevietnam', 32, pale, blue, { weight: 700 })
    tr(p, 'Cột 7 chỗ', 1000, 742, 180, '7 CHỖ', 'bevietnam', 32, pale, blue, { weight: 700 })
    rule(p, 'Kẻ tiêu đề cột', 80, 806, 920, line)
    const items = [
      ['Rửa ngoài', '60K', '80K'],
      ['Rửa và hút bụi', '90K', '110K'],
      ['Rửa khoang máy', '200K', '250K'],
      ['Dọn nội thất', '450K', '550K'],
      ['Phủ sáp bóng', '300K', '380K'],
      ['Tẩy ố kính', '180K', '220K'],
    ]
    items.forEach(([name, small, large], i) => {
      const y = 848 + i * 128
      t(p, `Dịch vụ ${i + 1}`, 80, y + 10, 480, name, 'bevietnam', 44, white, blue, { weight: 500 })
      tr(p, `Giá 5 chỗ ${i + 1}`, 800, y, 200, small, 'oswald', 62, white, blue, { weight: 500 })
      tr(p, `Giá 7 chỗ ${i + 1}`, 1000, y, 180, large, 'oswald', 62, white, blue, { weight: 500 })
      rule(p, `Kẻ dòng ${i + 1}`, 80, y + 96, 920, line)
    })
    p.rect({ name: 'Mảng ưu đãi', x: 0, y: 1660, w: 1080, h: 260, fill: yellow })
    t(p, 'Ưu đãi', 80, 1712, 920, 'Rửa 5 lần, tặng 1 lần', 'bevietnam', 66, blue, yellow, { weight: 800 })
    t(p, 'Hạn ưu đãi', 80, 1820, 920, 'Đến hết 31/12. Gọi 0900 000 000', 'bevietnam', 36, blue, yellow, { weight: 500 })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Spa */

const spa: TemplateDesign = {
  slug: 'price-list-spa-2k',
  title: 'Bảng giá spa thư giãn',
  category: 'price-list',
  size: '2k',
  tags: ['bảng giá', 'spa', 'massage', 'chăm sóc da', 'gội dưỡng sinh'],
  description: 'Ba cột dịch vụ ngăn bằng đường kẻ mảnh, nhiều khoảng thở, chữ có chân trên nền màu đá.',
  build() {
    const stone = '#e6e1d8'
    const ink = '#2f2b25'
    const clay = '#815033'
    const soft = '#625b50'
    const line = '#bdb4a5'
    const [doc, p] = start(this.slug, '2k', stone)
    t(p, 'Tiêu đề', 160, 130, 1300, 'An Nhiên Spa', 'lora', 150, ink, stone, { weight: 400, lh: 1.15 })
    t(p, 'Dòng phụ', 166, 340, 1200, 'Nghỉ một giờ, nhẹ cả tuần.', 'lora', 52, clay, stone, { italic: true, lh: 1.2 })
    tr(p, 'Đặt lịch nhãn', 2400, 186, 700, 'ĐẶT LỊCH TRƯỚC', 'jakarta', 44, soft, stone, { weight: 600, spacing: 160 })
    tr(p, 'Số điện thoại', 2400, 256, 700, '0900 000 000', 'lora', 76, ink, stone, { weight: 500, lh: 1.2 })
    rule(p, 'Kẻ đầu trang', 160, 476, 2240, ink, 3)

    const groups: [string, [string, string, string][]][] = [
      ['Massage', [['Cổ vai gáy', '45 phút', '220.000'], ['Toàn thân', '75 phút', '380.000'], ['Đá nóng', '90 phút', '480.000']]],
      ['Chăm sóc da', [['Làm sạch sâu', '60 phút', '250.000'], ['Cấp ẩm chuyên sâu', '70 phút', '350.000'], ['Thải độc, nâng cơ', '80 phút', '450.000']]],
      ['Gội dưỡng sinh', [['Gội thảo mộc', '40 phút', '120.000'], ['Gội, ấn huyệt đầu', '60 phút', '180.000'], ['Trọn gói thư giãn', '90 phút', '290.000']]],
    ]
    let n = 0
    groups.forEach(([heading, items], g) => {
      const x = 160 + g * 773
      if (g > 0) upright(p, `Kẻ cột ${g}`, x - 60, 556, 640, line)
      t(p, `Nhóm ${g + 1}`, x, 566, 660, heading, 'lora', 64, clay, stone, { italic: true, weight: 500, lh: 1.2 })
      items.forEach(([name, time, price], i) => {
        n += 1
        const y = 718 + i * 174
        t(p, `Dịch vụ ${n}`, x, y, 660, name, 'jakarta', 54, ink, stone, { weight: 600, lh: 1.2 })
        t(p, `Thời lượng ${n}`, x, y + 86, 280, time, 'jakarta', 44, soft, stone)
        tr(p, `Giá ${n}`, x + 650, y + 78, 340, price, 'lora', 60, ink, stone, { weight: 500 })
      })
    })
    rule(p, 'Kẻ cuối trang', 160, 1262, 2240, line)
    t(p, 'Ưu đãi', 160, 1312, 2240, 'Giảm 15% cho khách đến trước 12 giờ, từ Thứ Hai đến Thứ Năm.', 'jakarta', 46, ink, stone, { weight: 500 })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Sửa điện thoại */

const repair: TemplateDesign = {
  slug: 'price-list-phone-repair-landscape',
  title: 'Bảng giá sửa điện thoại',
  category: 'price-list',
  size: 'landscape',
  tags: ['bảng giá', 'sửa điện thoại', 'thay màn hình', 'thay pin'],
  description: 'Con số 30 phút cỡ rất lớn bên trái, bảng giá theo dòng máy trên nền trắng.',
  build() {
    const white = '#f6f6f3'
    const ink = '#131416'
    const orange = '#ff5c1f'
    const soft = '#5b5e63'
    const line = '#d3d3cd'
    const [doc, p] = start(this.slug, 'landscape', white)
    p.rect({ name: 'Mảng cam', x: 0, y: 0, w: 600, h: 1080, fill: orange })
    t(p, 'Tên tiệm', 80, 86, 480, 'PHỐ MÁY CARE', 'inter', 34, ink, orange, { weight: 800, spacing: 120 })
    t(p, 'Số phút', 68, 220, 500, '30', 'anton', 380, ink, orange, { lh: 1.15 })
    t(p, 'Tiêu đề', 80, 690, 480, 'phút thay pin,\nlấy ngay', 'inter', 56, ink, orange, { weight: 800, lh: 1.25, lines: 2 })
    t(p, 'Gọi nhãn', 80, 900, 480, 'Gọi giữ chỗ', 'inter', 32, ink, orange, { weight: 600 })
    t(p, 'Điện thoại liên hệ', 80, 954, 480, '0900 000 000', 'inter', 52, ink, orange, { weight: 800 })

    const rights = [1420, 1630, 1840]
    t(p, 'Cột dòng máy', 700, 96, 400, 'Dòng máy', 'inter', 32, soft, white, { weight: 600 })
    ;['Màn hình', 'Pin', 'Mặt lưng'].forEach((label, i) => tr(p, `Tên cột ${i + 1}`, rights[i], 96, 200, label, 'inter', 32, soft, white, { weight: 600 }))
    rule(p, 'Kẻ tiêu đề cột', 700, 160, 1140, ink, 5)
    const rows = [
      ['Máy phổ thông', '450K', '250K', '150K'],
      ['Máy tầm trung', '750K', '320K', '200K'],
      ['Máy cận cao cấp', '1,3 triệu', '450K', '300K'],
      ['Máy cao cấp', '2,5 triệu', '650K', '500K'],
      ['Máy màn gập', '5,9 triệu', '900K', '700K'],
      ['Máy tính bảng', '1,6 triệu', '600K', '450K'],
    ]
    rows.forEach(([model, ...prices], i) => {
      const y = 204 + i * 118
      t(p, `Dòng máy ${i + 1}`, 700, y, 430, model, 'inter', 42, ink, white, { weight: 600 })
      prices.forEach((price, c) => tr(p, `Giá ${i + 1}.${c + 1}`, rights[c], y, 205, price, 'inter', 42, ink, white))
      rule(p, `Kẻ hàng ${i + 1}`, 700, y + 76, 1140, line)
    })
    t(p, 'Cam kết 1', 700, 954, 380, 'Bảo hành 6 tháng', 'inter', 38, ink, white, { weight: 800 })
    t(p, 'Cam kết 2', 1130, 954, 380, 'Xem máy miễn phí', 'inter', 38, ink, white, { weight: 800 })
    tr(p, 'Cam kết 3', 1840, 954, 300, 'Giá đã gồm công', 'inter', 32, soft, white)
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Phòng tập */

const gym: TemplateDesign = {
  slug: 'price-list-gym-square',
  title: 'Bảng giá phòng tập',
  category: 'price-list',
  size: 'square',
  tags: ['bảng giá', 'gym', 'phòng tập', 'gói tập', 'thể hình'],
  description: 'Ba gói tập xếp thành ba hàng, giá cỡ lớn căn phải, gói 12 tháng tô màu chanh.',
  build() {
    const black = '#111210'
    const lime = '#cdf545'
    const white = '#f4f5ef'
    const soft = '#a6a99e'
    const line = '#3b3d35'
    const [doc, p] = start(this.slug, 'square', black)
    t(p, 'Tên phòng tập', 70, 66, 940, 'THÉP XANH FITNESS', 'inter', 32, lime, black, { weight: 800, spacing: 160 })
    t(p, 'Tiêu đề', 66, 150, 950, 'CHỌN GÓI TẬP', 'anton', 128, white, black, { lh: 1.25 })
    p.rect({ name: 'Nền gói nổi bật', x: 0, y: 690, w: 1080, h: 190, fill: lime })
    const plans = [
      { name: '1 tháng', note: 'Giờ tự do, tủ đồ riêng', price: '450K' },
      { name: '6 tháng', note: 'Mọi lớp nhóm, 2 buổi HLV', price: '2,2TR' },
      { name: '12 tháng', note: 'Mọi lớp nhóm, 4 buổi HLV', price: '3,6TR' },
    ]
    rule(p, 'Kẻ đầu bảng', 70, 328, 940, white, 4)
    plans.forEach((plan, i) => {
      const y = 330 + i * 180
      const hot = i === 2
      const on = hot ? lime : black
      const ink = hot ? black : white
      t(p, `Tên gói ${i + 1}`, 70, y + 42, 520, plan.name, 'inter', 58, ink, on, { weight: 800 })
      t(p, `Quyền lợi ${i + 1}`, 70, y + 122, 560, plan.note, 'inter', 32, hot ? black : soft, on)
      tr(p, `Giá gói ${i + 1}`, 1010, y + 30, 380, plan.price, 'anton', 108, ink, on, { lh: 1.15 })
      if (i === 0) rule(p, 'Kẻ gói 1', 70, 508, 940, line)
    })
    t(p, 'Ưu đãi', 70, 926, 940, 'Đăng ký trước 31/12, tặng thêm 1 tháng.', 'inter', 38, white, black, { weight: 600 })
    t(p, 'Liên hệ', 70, 994, 940, 'Tư vấn 0900 000 000', 'inter', 32, lime, black, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Tiệm nail */

const nail: TemplateDesign = {
  slug: 'price-list-nail-portrait',
  title: 'Bảng giá tiệm nail',
  category: 'price-list',
  size: 'portrait',
  tags: ['bảng giá', 'nail', 'làm móng', 'sơn gel', 'tiệm móng'],
  description: 'Tên tiệm chữ nghiêng, bảy dịch vụ kẻ dòng trên nền phấn hồng, giá combo ở mảng đỏ rượu.',
  build() {
    const blush = '#f1ded8'
    const wine = '#5e1227'
    const ink = '#3a1a20'
    const rose = '#e9b6b0'
    const line = '#d3b1ab'
    const [doc, p] = start(this.slug, 'portrait', blush)
    t(p, 'Loại tiệm', 90, 100, 900, 'TIỆM NAIL', 'montserrat', 32, wine, blush, { weight: 700, spacing: 300, align: 'center' })
    t(p, 'Tiêu đề', 40, 176, 1000, 'Móng Xinh', 'playfair', 180, wine, blush, { italic: true, weight: 400, align: 'center', lh: 1.2 })
    t(p, 'Dòng phụ', 90, 430, 900, 'Làm kỹ từng ngón, không vội', 'lora', 40, ink, blush, { align: 'center' })
    rule(p, 'Kẻ đầu bảng', 100, 546, 880, wine, 3)
    const items: [string, string][] = [
      ['Cắt da, tạo dáng', '50.000'],
      ['Sơn thường', '70.000'],
      ['Sơn gel', '150.000'],
      ['Đắp bột', '280.000'],
      ['Nối móng gel', '320.000'],
      ['Vẽ trang trí', '80.000'],
      ['Chăm sóc gót chân', '120.000'],
    ]
    items.forEach(([name, price], i) => {
      const y = 592 + i * 118
      t(p, `Dịch vụ ${i + 1}`, 100, y, 600, name, 'lora', 48, ink, blush)
      tr(p, `Giá ${i + 1}`, 980, y + 2, 260, price, 'montserrat', 44, wine, blush, { weight: 600 })
      rule(p, `Kẻ dòng ${i + 1}`, 100, y + 80, 880, line)
    })
    p.rect({ name: 'Mảng combo', x: 0, y: 1470, w: 1080, h: 450, fill: wine })
    t(p, 'Tên combo', 90, 1528, 900, 'Combo sơn gel tay và chân', 'lora', 46, rose, wine, { italic: true, align: 'center' })
    t(p, 'Giá combo', 90, 1614, 900, '199.000', 'playfair', 170, blush, wine, { weight: 500, align: 'center', lh: 1.1 })
    t(p, 'Hạn combo', 90, 1832, 900, 'Thứ Hai đến Thứ Năm, hết 31/12', 'montserrat', 32, rose, wine, { align: 'center' })
    return doc
  },
}

export default [salon, carwash, spa, repair, gym, nail]
