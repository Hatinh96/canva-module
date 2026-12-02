/**
 * Templates by trade: large type on a strict grid, ruled information, one accent each; a photograph only where it
 * says more than words (photos: see photos-credits-a.md). All business names are invented; contacts are samples.
 */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

type Extra = Partial<TextOptions>

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Quảng cáo', { type: 'solid', color: bg })]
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

/* ---------------------------------------------------------------- 1. Phòng khám */

const clinic: TemplateDesign = {
  slug: 'industry-phong-kham-landscape',
  title: 'Phòng khám đa khoa',
  category: 'industry',
  size: 'landscape',
  tags: ['phòng khám', 'bác sĩ', 'sức khỏe', 'đặt lịch', 'y tế', 'clinic'],
  description: 'Tiêu đề chữ có chân bên trái, bảng giờ khám và số đặt lịch trên cột xanh ngọc đậm.',
  featured: true,
  build() {
    const white = '#f7f8f6'
    const navy = '#102a3c'
    const teal = '#0c5a59'
    const mint = '#a9d8d0'
    const line = '#3d7d7b'
    const [doc, p] = start(this.slug, 'landscape', white)
    p.rect({ name: 'Cột giờ khám', x: 1200, y: 0, w: 720, h: 1080, fill: teal })
    t(p, 'Tên đơn vị', 120, 100, 960, 'PHÒNG KHÁM AN KHÊ', 'jakarta', 32, teal, white, { weight: 700, spacing: 180 })
    t(p, 'Tiêu đề 1', 112, 270, 1040, 'Chăm sóc', 'lora', 170, navy, white, { weight: 500, lh: 1.15 })
    t(p, 'Tiêu đề 2', 112, 468, 1040, 'cả gia đình.', 'lora', 170, teal, white, { weight: 500, italic: true, lh: 1.15 })
    t(p, 'Mô tả', 120, 756, 940, 'Đặt lịch trước, không chờ lâu.\nHồ sơ được lưu cho lần khám sau.', 'jakarta', 42, navy, white, { lh: 1.55, lines: 2 })
    t(p, 'Khoa khám', 120, 950, 960, 'Nội tổng quát · Nhi · Tai mũi họng', 'jakarta', 34, teal, white, { weight: 600 })

    t(p, 'Nhãn giờ khám', 1290, 108, 540, 'GIỜ KHÁM', 'jakarta', 32, mint, teal, { weight: 700, spacing: 180 })
    const hours: [string, string][] = [['Thứ Hai – Thứ Sáu', '7:00 – 20:00'], ['Thứ Bảy', '7:00 – 17:00'], ['Chủ nhật', '8:00 – 11:30']]
    hours.forEach(([day, time], i) => {
      const y = 196 + i * 170
      rule(p, `Kẻ ngày ${i + 1}`, 1290, y, 540, line)
      t(p, `Ngày ${i + 1}`, 1290, y + 34, 540, day, 'jakarta', 36, mint, teal)
      t(p, `Giờ ${i + 1}`, 1290, y + 88, 540, time, 'lora', 58, white, teal, { weight: 500 })
    })
    rule(p, 'Kẻ cuối giờ', 1290, 706, 540, line)
    t(p, 'Nhãn đặt lịch', 1290, 848, 540, 'Đặt lịch khám', 'jakarta', 36, mint, teal)
    t(p, 'Số đặt lịch', 1290, 912, 560, '0900 000 000', 'jakarta', 68, white, teal, { weight: 700, lh: 1.15 })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Nhà thuốc */

const pharmacy: TemplateDesign = {
  slug: 'industry-nha-thuoc-portrait',
  title: 'Nhà thuốc gần nhà',
  category: 'industry',
  size: 'portrait',
  tags: ['nhà thuốc', 'dược', 'tư vấn', 'giao tận nơi', 'pharmacy'],
  description: 'Giờ đóng cửa cỡ rất lớn trên nền xanh lá đậm, ba dịch vụ kẻ dòng ở mảng sáng bên dưới.',
  build() {
    const green = '#0e4a33'
    const cream = '#eff1e4'
    const lime = '#c4e26a'
    const ink = '#132b20'
    const line = '#c6cbb4'
    const [doc, p] = start(this.slug, 'portrait', cream)
    p.rect({ name: 'Mảng xanh', x: 0, y: 0, w: 1080, h: 1060, fill: green })
    t(p, 'Tên đơn vị', 90, 100, 900, 'NHÀ THUỐC LÁ LÀNH', 'bevietnam', 34, lime, green, { weight: 700, spacing: 200 })
    t(p, 'Tiêu đề', 90, 240, 900, 'Cần thuốc?\nChúng tôi mở đến', 'bevietnam', 76, cream, green, { weight: 600, lh: 1.35, lines: 2 })
    t(p, 'Giờ đóng cửa', 78, 520, 940, '22:00', 'oswald', 380, lime, green, { weight: 600, lh: 1.15 })
    t(p, 'Ngày mở', 90, 984, 900, 'Tất cả các ngày, từ 7:00', 'bevietnam', 38, cream, green)

    const services: [string, string][] = [
      ['Dược sĩ tư vấn', 'Hỏi tại quầy, không mất phí'],
      ['Giao tận nhà', 'Trong phường, từ 8:00 đến 20:00'],
      ['Đo huyết áp', 'Đo tại chỗ khi bạn ghé'],
    ]
    services.forEach(([name, note], i) => {
      const y = 1130 + i * 188
      t(p, `Dịch vụ ${i + 1}`, 90, y, 900, name, 'bevietnam', 56, ink, cream, { weight: 700 })
      t(p, `Ghi chú ${i + 1}`, 90, y + 82, 900, note, 'bevietnam', 36, green, cream)
      rule(p, `Kẻ dòng ${i + 1}`, 90, y + 156, 900, line)
    })
    t(p, 'Gọi nhãn', 90, 1766, 360, 'Gọi đặt thuốc', 'bevietnam', 36, ink, cream)
    tr(p, 'Số điện thoại', 990, 1750, 520, '0900 000 000', 'oswald', 76, ink, cream, { weight: 600, lh: 1.15 })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Tuyển sinh */

const school: TemplateDesign = {
  slug: 'industry-tuyen-sinh-truong-2k',
  title: 'Trường tuyển sinh năm học mới',
  category: 'industry',
  size: '2k',
  tags: ['tuyển sinh', 'trường học', 'mầm non', 'tiểu học', 'nhập học', 'school'],
  description: 'Năm học cỡ khổng lồ làm trọng tâm, ba thông tin tuyển sinh chia cột ở chân trang.',
  build() {
    const paper = '#f3efe4'
    const ink = '#172554'
    const red = '#b93a26'
    const [doc, p] = start(this.slug, '2k', paper)
    t(p, 'Tên đơn vị', 150, 120, 1400, 'TRƯỜNG HOA HƯỚNG DƯƠNG', 'montserrat', 46, ink, paper, { weight: 700, spacing: 160 })
    tr(p, 'Cấp học', 2410, 120, 800, 'Mầm non và Tiểu học', 'montserrat', 46, red, paper, { weight: 600 })
    rule(p, 'Kẻ đầu trang', 150, 208, 2260, ink, 5)
    t(p, 'Tiêu đề', 142, 292, 1500, 'Tuyển sinh', 'fraunces', 220, ink, paper, { weight: 500, lh: 1.2 })
    t(p, 'Năm học', 134, 560, 2400, '2027–2028', 'montserrat', 350, red, paper, { weight: 800, lh: 1.1 })
    rule(p, 'Kẻ giữa trang', 150, 1000, 2260, ink, 3)

    const facts: [string, string][] = [
      ['Lớp nhỏ', 'Tối đa 28 bé\nmỗi lớp'],
      ['Bán trú', 'Ăn tại trường,\ncó xe đưa đón'],
      ['Ngày mở cửa', 'Mời tham quan\nsáng Thứ Bảy'],
    ]
    facts.forEach(([head, body], i) => {
      const x = 150 + i * 560
      if (i > 0) upright(p, `Kẻ cột ${i}`, x - 50, 1060, 250, ink)
      t(p, `Mục ${i + 1}`, x, 1070, 480, head, 'montserrat', 50, ink, paper, { weight: 800 })
      t(p, `Nội dung ${i + 1}`, x, 1160, 480, body, 'montserrat', 44, ink, paper, { lh: 1.5, lines: 2 })
    })
    p.rect({ name: 'Khung ghi danh', x: 1810, y: 1058, w: 600, h: 256, fill: ink })
    t(p, 'Ghi danh nhãn', 1860, 1108, 500, 'Ghi danh', 'montserrat', 44, paper, ink, { weight: 500 })
    t(p, 'Số ghi danh', 1860, 1190, 520, '0900 000 000', 'montserrat', 62, '#ffd66b', ink, { weight: 800, lh: 1.15 })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Ngoại ngữ */

const language: TemplateDesign = {
  slug: 'industry-trung-tam-ngoai-ngu-square',
  title: 'Trung tâm ngoại ngữ',
  category: 'industry',
  size: 'square',
  tags: ['ngoại ngữ', 'tiếng Anh', 'khóa học', 'học thử', 'trung tâm', 'english'],
  description: 'Ba lời chào ba thứ tiếng xếp chồng cỡ lớn trên nền đỏ cam, thông tin khai giảng ở chân.',
  build() {
    const coral = '#ee5a3a'
    const ink = '#1a1233'
    const cream = '#fff3e4'
    const [doc, p] = start(this.slug, 'square', coral)
    t(p, 'Tên đơn vị', 70, 66, 700, 'ANH NGỮ CẦU VỒNG', 'jakarta', 32, ink, coral, { weight: 800, spacing: 140 })
    t(p, 'Lời chào 1', 62, 156, 950, 'Hello.', 'fraunces', 200, ink, coral, { weight: 800, lh: 1.1 })
    t(p, 'Lời chào 2', 62, 376, 950, 'Bonjour.', 'fraunces', 200, cream, coral, { weight: 400, italic: true, lh: 1.15 })
    t(p, 'Lời chào 3', 62, 600, 950, 'Xin chào.', 'fraunces', 180, ink, coral, { weight: 300, lh: 1.15 })
    p.rect({ name: 'Mảng thông tin', x: 0, y: 840, w: 1080, h: 240, fill: ink })
    t(p, 'Tiêu đề', 70, 882, 620, 'Nói tự tin hơn', 'jakarta', 54, cream, ink, { weight: 800 })
    t(p, 'Mô tả', 70, 962, 620, 'Lớp nhỏ cho trẻ và người đi làm', 'jakarta', 32, cream, ink)
    tr(p, 'Học thử', 1010, 896, 320, 'Học thử 1 buổi', 'jakarta', 34, '#ffb39d', ink, { weight: 700 })
    tr(p, 'Khai giảng', 1010, 962, 340, 'Khai giảng Thứ Hai', 'jakarta', 32, cream, ink)
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Bất động sản */

const estate: TemplateDesign = {
  slug: 'industry-can-ho-mo-ban-wide',
  title: 'Giới thiệu căn hộ',
  category: 'industry',
  size: 'wide',
  tags: ['bất động sản', 'căn hộ', 'dự án', 'nhà mẫu', 'real estate'],
  description: 'Dải siêu rộng: tên dự án chữ có chân, ba thông số căn hộ chia cột và số liên hệ.',
  build() {
    const navy = '#101c2c'
    const gold = '#d6b377'
    const ivory = '#f4eee1'
    const line = '#46566b'
    const [doc, p] = start(this.slug, 'wide', navy)
    t(p, 'Tên đơn vị', 180, 120, 1300, 'KHU CĂN HỘ BẾN LIỄU', 'montserrat', 40, gold, navy, { weight: 600, spacing: 260 })
    t(p, 'Tiêu đề 1', 170, 276, 1500, 'Về nhà', 'playfair', 230, ivory, navy, { weight: 400, lh: 1.15 })
    t(p, 'Tiêu đề 2', 170, 540, 1500, 'bên sông', 'playfair', 230, gold, navy, { weight: 400, italic: true, lh: 1.15 })
    t(p, 'Mô tả', 180, 912, 1400, 'Nhà mẫu mở cửa mỗi cuối tuần', 'montserrat', 44, ivory, navy)

    const facts: [string, string, string][] = [
      ['2–3', 'phòng ngủ', 'Ban công rộng'],
      ['68', 'm² trở lên', 'Cửa sổ hai hướng'],
      ['5', 'phút đi bộ', 'Công viên ven sông'],
    ]
    facts.forEach(([big, unit, note], i) => {
      const x = 1800 + i * 460
      upright(p, `Kẻ cột ${i + 1}`, x - 60, 300, 440, line, 3)
      t(p, `Thông số ${i + 1}`, x, 300, 390, big, 'playfair', 180, ivory, navy, { lh: 1.15 })
      t(p, `Đơn vị ${i + 1}`, x, 570, 390, unit, 'montserrat', 58, gold, navy, { weight: 600 })
      t(p, `Ghi chú ${i + 1}`, x, 670, 395, note, 'montserrat', 38, ivory, navy)
    })
    p.rect({ name: 'Mảng liên hệ', x: 3200, y: 0, w: 640, h: 1080, fill: gold })
    t(p, 'Đợt mở bán', 3280, 280, 500, 'Mở bán\nđợt một', 'playfair', 96, navy, gold, { italic: true, lh: 1.25, lines: 2 })
    t(p, 'Nhãn liên hệ', 3280, 680, 500, 'Đặt lịch xem nhà', 'montserrat', 40, navy, gold, { weight: 600 })
    t(p, 'Hotline', 3280, 756, 510, '0900 000 000', 'montserrat', 62, navy, gold, { weight: 800, lh: 1.15 })
    t(p, 'Trang web', 3280, 912, 500, 'benlieu.example', 'montserrat', 40, navy, gold, { weight: 500 })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Lịch tập gym */

const gym: TemplateDesign = {
  slug: 'industry-lich-lop-gym-portrait',
  title: 'Lịch lớp phòng tập',
  category: 'industry',
  size: 'portrait',
  tags: ['gym', 'phòng tập', 'lịch lớp', 'yoga', 'thể hình', 'fitness'],
  description: 'Thời khóa biểu sáu lớp kẻ dòng trên nền đen, tiêu đề đặt trong mảng vàng chanh.',
  build() {
    const black = '#111214'
    const lime = '#d3f65a'
    const white = '#f3f4ef'
    const soft = '#a2a69c'
    const line = '#34362f'
    const [doc, p] = start(this.slug, 'portrait', black)
    p.rect({ name: 'Mảng đầu trang', x: 0, y: 0, w: 1080, h: 540, fill: lime })
    t(p, 'Tên đơn vị', 80, 80, 920, 'LÒ TẬP SẮT THÉP', 'bevietnam', 34, black, lime, { weight: 800, spacing: 180 })
    t(p, 'Tiêu đề', 72, 190, 940, 'LỊCH LỚP', 'anton', 220, black, lime, { lh: 1.2 })
    t(p, 'Ngày học', 80, 468, 920, 'Thứ Hai đến Thứ Bảy', 'bevietnam', 38, black, lime, { weight: 600 })

    const classes: [string, string, string][] = [
      ['06:00', 'Yoga buổi sáng', 'HLV Thảo'],
      ['07:30', 'Đạp xe nhóm', 'HLV Dũng'],
      ['12:00', 'Cơ bụng 30 phút', 'HLV Minh'],
      ['17:30', 'Nhảy sôi động', 'HLV Linh'],
      ['18:45', 'Sức mạnh toàn thân', 'HLV Khoa'],
      ['20:00', 'Giãn cơ thư giãn', 'HLV Thảo'],
    ]
    classes.forEach(([time, name, coach], i) => {
      const y = 590 + i * 184
      t(p, `Giờ ${i + 1}`, 80, y + 26, 240, time, 'anton', 76, lime, black, { lh: 1.15 })
      t(p, `Lớp ${i + 1}`, 360, y + 28, 650, name, 'bevietnam', 52, white, black, { weight: 700 })
      t(p, `Huấn luyện viên ${i + 1}`, 360, y + 106, 640, coach, 'bevietnam', 34, soft, black)
      rule(p, `Kẻ dòng ${i + 1}`, 80, y + 172, 920, line)
    })
    t(p, 'Đăng ký', 80, 1736, 920, 'Tập thử miễn phí 1 buổi', 'bevietnam', 52, lime, black, { weight: 800 })
    t(p, 'Liên hệ', 80, 1820, 920, 'Ghi tên tại quầy hoặc gọi 0900 000 000', 'bevietnam', 34, white, black)
    return doc
  },
}

/* ---------------------------------------------------------------- 7. Khách sạn */

const hotel: TemplateDesign = {
  slug: 'industry-khach-san-bien-landscape',
  title: 'Khách sạn nghỉ biển',
  category: 'industry',
  size: 'landscape',
  tags: ['khách sạn', 'nghỉ dưỡng', 'biển', 'đặt phòng', 'du lịch', 'hotel'],
  description: 'Ảnh bãi biển chụp từ trên cao chiếm nửa phải, chữ có chân thoáng trên nền cát.',
  async build() {
    const sand = '#f1ebdf'
    const ink = '#13343b'
    const sea = '#0c6670'
    const [doc, p] = start(this.slug, 'landscape', sand)
    await p.photo({ name: 'Ảnh bãi biển', file: 'cc0-beach-aerial.webp', x: 960, y: 0, w: 960, h: 1080 })
    t(p, 'Tên đơn vị', 120, 108, 780, 'KHÁCH SẠN SÓNG ÊM', 'montserrat', 32, sea, sand, { weight: 600, spacing: 220 })
    t(p, 'Tiêu đề 1', 112, 304, 820, 'Thức dậy', 'playfair', 156, ink, sand, { weight: 400, lh: 1.15 })
    t(p, 'Tiêu đề 2', 112, 486, 820, 'cùng biển.', 'playfair', 156, sea, sand, { weight: 400, italic: true, lh: 1.15 })
    t(p, 'Mô tả', 120, 728, 780, 'Phòng hướng biển, kèm bữa sáng', 'montserrat', 38, ink, sand)
    rule(p, 'Kẻ liên hệ', 120, 868, 720, ink)
    t(p, 'Đặt phòng nhãn', 120, 908, 720, 'Đặt phòng trực tiếp', 'montserrat', 32, sea, sand, { weight: 500 })
    t(p, 'Địa chỉ web', 120, 962, 720, 'songem.example', 'montserrat', 48, ink, sand, { weight: 700 })
    return doc
  },
}

/* ---------------------------------------------------------------- 8. Thú cưng */

const pet: TemplateDesign = {
  slug: 'industry-cua-hang-thu-cung-square',
  title: 'Cửa hàng thú cưng',
  category: 'industry',
  size: 'square',
  tags: ['thú cưng', 'chó mèo', 'tắm tỉa', 'pet shop', 'chăm sóc'],
  description: 'Ảnh chú chó ngồi trên nền sáng, một câu lớn ở trên và ba dịch vụ ở chân trang.',
  async build() {
    const cream = '#f2eee4'
    const ink = '#2b211a'
    const clay = '#9b4718'
    const [doc, p] = start(this.slug, 'square', cream)
    await p.photo({ name: 'Ảnh chú chó', file: 'cc0-dog-sitting.webp', x: 0, y: 370, w: 1080, h: 580, focusY: 0.15 })
    t(p, 'Tên đơn vị', 70, 60, 940, 'TIỆM THÚ CƯNG BÔNG GÒN', 'bevietnam', 32, clay, cream, { weight: 700, spacing: 140 })
    t(p, 'Tiêu đề', 64, 128, 960, 'Boss sạch thơm,', 'fraunces', 108, ink, cream, { weight: 700, lh: 1.15 })
    t(p, 'Phụ đề', 64, 252, 960, 'sen vui cả ngày.', 'fraunces', 76, clay, cream, { italic: true, weight: 400, lh: 1.2 })
    p.rect({ name: 'Mảng dịch vụ', x: 0, y: 950, w: 1080, h: 130, fill: ink })
    t(p, 'Dịch vụ 1', 70, 996, 260, 'Tắm tỉa', 'bevietnam', 38, cream, ink, { weight: 600 })
    t(p, 'Dịch vụ 2', 400, 996, 280, 'Thức ăn', 'bevietnam', 38, cream, ink, { weight: 600, align: 'center' })
    tr(p, 'Dịch vụ 3', 1010, 996, 260, 'Trông giữ', 'bevietnam', 38, cream, ink, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 9. Siêu thị */

const market: TemplateDesign = {
  slug: 'industry-sieu-thi-rau-tuoi-banner',
  title: 'Siêu thị rau quả tươi',
  category: 'industry',
  size: 'banner',
  tags: ['siêu thị', 'rau củ', 'trái cây', 'thực phẩm tươi', 'băng ngang', 'fresh'],
  description: 'Dải ngang: câu tiêu đề bên trái, ba mặt hàng với giá cỡ lớn chia cột bên phải.',
  build() {
    const green = '#14472a'
    const cream = '#f6f1df'
    const yellow = '#f5cb3d'
    const [doc, p] = start(this.slug, 'banner', green)
    p.rect({ name: 'Mảng giá', x: 880, y: 0, w: 1040, h: 540, fill: cream })
    t(p, 'Tên siêu thị', 80, 62, 740, 'SIÊU THỊ VƯỜN XANH', 'bevietnam', 32, yellow, green, { weight: 700, spacing: 160 })
    t(p, 'Tiêu đề', 74, 146, 790, 'Rau quả\ntươi mỗi sáng', 'fraunces', 96, cream, green, { weight: 600, lh: 1.2, lines: 2 })
    t(p, 'Giờ mở cửa', 80, 436, 740, 'Mở cửa từ 6 giờ sáng', 'bevietnam', 36, cream, green)

    const goods: [string, string, string][] = [
      ['Cải ngọt', '12K', 'bó 500 g'],
      ['Cà chua', '25K', '1 kg'],
      ['Cam sành', '29K', '1 kg'],
    ]
    goods.forEach(([item, price, unit], i) => {
      const x = 960 + i * 316
      if (i > 0) upright(p, `Kẻ cột ${i}`, x - 40, 100, 340, '#c9c2a4')
      t(p, `Mặt hàng ${i + 1}`, x, 112, 260, item, 'bevietnam', 44, green, cream, { weight: 700 })
      t(p, `Giá ${i + 1}`, x, 210, 260, price, 'oswald', 138, '#a8331b', cream, { weight: 600, lh: 1.15 })
      t(p, `Đơn vị ${i + 1}`, x, 396, 260, unit, 'bevietnam', 34, green, cream)
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 10. Sửa xe máy */

const moto: TemplateDesign = {
  slug: 'industry-bao-duong-xe-may-landscape',
  title: 'Bảo dưỡng xe máy',
  category: 'industry',
  size: 'landscape',
  tags: ['xe máy', 'sửa xe', 'bảo dưỡng', 'thay nhớt', 'garage'],
  description: 'Tiêu đề cao nén bên trái, bốn hạng mục bảo dưỡng đánh số bên phải, chân trang màu hổ phách.',
  build() {
    const dark = '#17191b'
    const amber = '#ffae0d'
    const white = '#f2f1ec'
    const soft = '#a5a8ab'
    const line = '#3a3e42'
    const [doc, p] = start(this.slug, 'landscape', dark)
    t(p, 'Tên đơn vị', 110, 90, 800, 'XƯỞNG XE HAI BÁNH', 'bevietnam', 32, amber, dark, { weight: 800, spacing: 180 })
    t(p, 'Tiêu đề 1', 102, 190, 860, 'BẢO DƯỠNG', 'oswald', 170, white, dark, { weight: 700, lh: 1.25 })
    t(p, 'Tiêu đề 2', 102, 420, 860, 'XE MÁY', 'oswald', 170, amber, dark, { weight: 700, lh: 1.25 })
    t(p, 'Mô tả', 110, 704, 760, 'Nên ghé xưởng sau mỗi\n3.000 km hoặc ba tháng.', 'bevietnam', 40, soft, dark, { lh: 1.5, lines: 2 })

    const jobs: [string, string][] = [['Thay nhớt, lọc gió', '15 phút'], ['Kiểm tra phanh, lốp', '10 phút'], ['Vệ sinh kim phun', '20 phút'], ['Chỉnh nhông sên dĩa', '15 phút']]
    jobs.forEach(([job, time], i) => {
      const y = 176 + i * 170
      rule(p, `Kẻ hạng mục ${i + 1}`, 1030, y, 780, line)
      t(p, `Số ${i + 1}`, 1030, y + 44, 110, `0${i + 1}`, 'oswald', 60, amber, dark, { weight: 500, lh: 1.15 })
      t(p, `Hạng mục ${i + 1}`, 1170, y + 42, 640, job, 'bevietnam', 46, white, dark, { weight: 700 })
      t(p, `Thời gian ${i + 1}`, 1170, y + 108, 640, time, 'bevietnam', 32, soft, dark)
    })
    p.rect({ name: 'Mảng hẹn lịch', x: 0, y: 900, w: 1920, h: 180, fill: amber })
    t(p, 'Hẹn lịch', 110, 966, 900, 'Hẹn lịch trước, không phải chờ', 'bevietnam', 44, dark, amber, { weight: 600 })
    tr(p, 'Số điện thoại', 1810, 940, 640, '0900 000 000', 'oswald', 80, dark, amber, { weight: 700, lh: 1.15 })
    return doc
  },
}

/* ---------------------------------------------------------------- 11. Ngân hàng */

const bank: TemplateDesign = {
  slug: 'industry-ngan-hang-tiet-kiem-2k',
  title: 'Thông báo quầy tiết kiệm',
  category: 'industry',
  size: '2k',
  tags: ['ngân hàng', 'tiết kiệm', 'quỹ', 'giao dịch', 'thông báo', 'bank'],
  description: 'Thông báo giờ giao dịch rõ ràng: tiêu đề lớn bên trái, hai khung giờ kẻ dòng bên phải.',
  build() {
    const white = '#f5f6f3'
    const navy = '#0f2545'
    const green = '#11704f'
    const grey = '#4d5a6b'
    const line = '#c9d0d3'
    const [doc, p] = start(this.slug, '2k', white)
    p.rect({ name: 'Dải màu trái', x: 0, y: 0, w: 48, h: 1440, fill: green })
    t(p, 'Tên đơn vị', 190, 130, 1200, 'NGÂN HÀNG MẦM XANH', 'jakarta', 44, navy, white, { weight: 800, spacing: 160 })
    t(p, 'Loại thông báo', 190, 372, 1100, 'Thông báo', 'jakarta', 52, green, white, { weight: 700 })
    t(p, 'Tiêu đề', 180, 470, 1220, 'Quầy tiết kiệm\nmở thêm sáng\nThứ Bảy', 'jakarta', 140, navy, white, { weight: 700, lh: 1.25, lines: 3 })
    t(p, 'Ghi chú', 190, 1230, 1200, 'Vui lòng mang giấy tờ tùy thân khi giao dịch.', 'jakarta', 44, grey, white)

    rule(p, 'Kẻ đầu bảng', 1530, 380, 840, navy, 6)
    t(p, 'Ngày 1', 1530, 442, 840, 'Thứ Hai – Thứ Sáu', 'jakarta', 52, grey, white, { weight: 500 })
    t(p, 'Giờ 1', 1522, 540, 860, '8:00 – 17:00', 'jakarta', 130, navy, white, { weight: 300, lh: 1.15 })
    rule(p, 'Kẻ giữa bảng', 1530, 754, 840, line, 3)
    t(p, 'Ngày 2', 1530, 816, 840, 'Thứ Bảy', 'jakarta', 52, green, white, { weight: 700 })
    t(p, 'Giờ 2', 1522, 914, 860, '8:00 – 11:30', 'jakarta', 130, green, white, { weight: 700, lh: 1.15 })
    rule(p, 'Kẻ cuối bảng', 1530, 1128, 840, line, 3)
    t(p, 'Tổng đài', 1530, 1230, 840, 'Tổng đài 0900 000 000', 'jakarta', 48, navy, white, { weight: 700 })
    return doc
  },
}

/* ---------------------------------------------------------------- 12. Giặt ủi */

const laundry: TemplateDesign = {
  slug: 'industry-tiem-giat-ui-portrait',
  title: 'Tiệm giặt ủi',
  category: 'industry',
  size: 'portrait',
  tags: ['giặt ủi', 'giặt sấy', 'giao nhận', 'laundry', 'tiệm giặt'],
  description: 'Câu tiêu đề chữ có chân, ba bước đánh số cỡ lớn và giá theo ký trên nền xanh nhạt.',
  build() {
    const sky = '#dceaf0'
    const ink = '#0e3147'
    const blue = '#14597c'
    const line = '#a9c5d1'
    const [doc, p] = start(this.slug, 'portrait', sky)
    t(p, 'Tên đơn vị', 90, 100, 900, 'GIẶT ỦI MÂY TRẮNG', 'jakarta', 34, blue, sky, { weight: 800, spacing: 200 })
    t(p, 'Tiêu đề 1', 82, 220, 920, 'Gửi buổi sáng,', 'fraunces', 112, ink, sky, { weight: 400, lh: 1.2 })
    t(p, 'Tiêu đề 2', 82, 360, 920, 'chiều thơm tho.', 'fraunces', 112, blue, sky, { italic: true, weight: 400, lh: 1.2 })

    const steps: [string, string][] = [
      ['Gửi đồ', 'Mang đến tiệm trước 10:00'],
      ['Giặt, sấy, gấp', 'Giặt riêng từng khách'],
      ['Giao tận nhà', 'Nhận lại trước 19:00'],
    ]
    steps.forEach(([head, note], i) => {
      const y = 640 + i * 250
      rule(p, `Kẻ bước ${i + 1}`, 90, y, 900, line, 3)
      t(p, `Số bước ${i + 1}`, 84, y + 40, 170, `${i + 1}`, 'fraunces', 160, blue, sky, { weight: 300, lh: 1.15 })
      t(p, `Bước ${i + 1}`, 290, y + 66, 700, head, 'jakarta', 58, ink, sky, { weight: 700 })
      t(p, `Ghi chú bước ${i + 1}`, 290, y + 148, 700, note, 'jakarta', 36, ink, sky)
    })
    p.rect({ name: 'Mảng giá', x: 0, y: 1440, w: 1080, h: 480, fill: ink })
    t(p, 'Giá nhãn', 90, 1504, 900, 'Giặt sấy trọn gói từ', 'jakarta', 38, sky, ink)
    t(p, 'Giá', 82, 1578, 920, '18.000đ/kg', 'fraunces', 138, '#ffffff', ink, { weight: 600, lh: 1.2 })
    t(p, 'Gọi nhận đồ', 90, 1808, 900, 'Gọi nhận đồ 0900 000 000', 'jakarta', 40, sky, ink, { weight: 700 })
    return doc
  },
}

export default [clinic, pharmacy, school, language, estate, gym, hotel, pet, market, moto, bank, laundry]
