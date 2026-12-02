/**
 * "Featured product" templates: editorial menu and shop posters. Type, rules and flat colour; real photographs (see
 * LICENSES.md) where one fits the product. No drawn food or objects.
 */
import { DocBuilder, rectPath, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Sản phẩm', { type: 'solid', color: bg })]
}

/** A text box that must wrap exactly where its own line breaks say. */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.1, lines: text.split('\n').length, ...extra })
}

function rule(p: PageBuilder, x: number, y: number, w: number, color: string, h = 3) {
  p.rect({ name: 'Đường kẻ', x, y, w, h, fill: color })
}

/* ---------------------------------------------------------------- signature dish */

const bunCha: TemplateDesign = {
  slug: 'featured-signature-bun-cha-landscape',
  title: 'Món đặc trưng – Bún chả than hoa',
  category: 'featured',
  size: 'landscape',
  tags: ['món đặc trưng', 'bún chả', 'quán ăn', 'ẩm thực', 'signature'],
  description: 'Tên món chữ có chân rất lớn, bên cạnh là các phần trong suất và giá.',
  featured: true,
  build() {
    const char = '#1b1816'
    const cream = '#f3eadb'
    const ember = '#e8833a'
    const [doc, p] = start(this.slug, 'landscape', char)
    t(p, 'Tên quán', 110, 86, 800, 'QUÁN CÔ MAI', 'montserrat', 34, cream, char, { weight: 700, spacing: 300 })
    t(p, 'Nhãn món', 110, 240, 900, 'Món đặc trưng của quán', 'playfair', 52, ember, char, { italic: true })
    t(p, 'Tên món', 98, 350, 1040, 'Bún chả\nthan hoa', 'playfair', 224, cream, char, { weight: 700, lh: 1.08 })
    t(p, 'Mô tả', 110, 938, 900, 'Thịt nướng tại chỗ trên than củi', 'montserrat', 36, '#bcb2a3', char)
    p.rect({ name: 'Vạch cột', x: 1210, y: 86, w: 2, h: 908, fill: '#5a5048' })
    t(p, 'Trong suất', 1290, 92, 520, 'TRONG MỘT SUẤT', 'montserrat', 34, ember, char, { weight: 700, spacing: 160 })
    const parts = ['Thịt ba chỉ nướng', 'Chả viên lá lốt', 'Bún tươi sợi nhỏ', 'Rau thơm, xà lách', 'Nước mắm pha mỗi sáng']
    parts.forEach((part, i) => {
      const y = 180 + i * 96
      t(p, `Thành phần ${i + 1}`, 1290, y + 24, 530, part, 'montserrat', 38, cream, char, { weight: 500 })
      rule(p, 1290, y + 96, 520, '#5a5048', 2)
    })
    t(p, 'Giá', 1290, 736, 530, '45K', 'playfair', 150, ember, char, { weight: 700 })
    t(p, 'Giờ bán', 1290, 952, 530, 'Bán từ 10:30 đến 14:00', 'montserrat', 34, cream, char)
    return doc
  },
}

/* ---------------------------------------------------------------- new drink */

const peachTea: TemplateDesign = {
  slug: 'featured-new-peach-tea-portrait',
  title: 'Món mới – Trà đào cam sả',
  category: 'featured',
  size: 'portrait',
  tags: ['món mới', 'trà đào', 'đồ uống', 'trà trái cây', 'cà phê'],
  description: 'Tên món xếp bốn dòng chữ cao trên nền màu đào, kèm giá hai cỡ ly.',
  build() {
    const peach = '#f6b48a'
    const brick = '#7d2410'
    const [doc, p] = start(this.slug, 'portrait', peach)
    t(p, 'Tên quán', 80, 84, 640, 'Tiệm trà Mùa Hạ', 'montserrat', 38, brick, peach, { weight: 700 })
    t(p, 'Nhãn mới', 720, 84, 280, 'Món mới', 'montserrat', 38, brick, peach, { align: 'right' })
    rule(p, 80, 164, 920, brick, 4)
    t(p, 'Tên món', 70, 245, 560, 'TRÀ\nĐÀO\nCAM\nSẢ', 'anton', 258, brick, peach, { lh: 1.09 })
    for (const [i, note] of ['Đào miếng\ngiòn ngọt', 'Cam vàng\nvắt tại quầy', 'Sả tươi\nđập dập'].entries()) {
      const y = 640 + i * 230
      rule(p, 660, y, 340, brick, 2)
      t(p, `Thành phần ${i + 1}`, 660, y + 30, 340, note, 'montserrat', 40, brick, peach, { weight: 500, lh: 1.35 })
    }
    rule(p, 80, 1610, 920, brick, 2)
    for (const [i, [size, price]] of [['Cỡ vừa', '39K'], ['Cỡ lớn', '49K']].entries()) {
      const x = 80 + i * 480
      t(p, `Cỡ ly ${i + 1}`, x, 1650, 440, size, 'montserrat', 36, brick, peach)
      t(p, `Giá ${i + 1}`, x, 1698, 440, price, 'anton', 128, brick, peach)
    }
    return doc
  },
}

/* ---------------------------------------------------------------- burger combo */

const burger: TemplateDesign = {
  slug: 'featured-combo-burger-square',
  title: 'Combo burger giòn',
  category: 'featured',
  size: 'square',
  tags: ['combo', 'burger', 'khoai tây chiên', 'đồ ăn nhanh', 'fast food'],
  description: 'Ảnh đĩa burger khoai chiên phía trên, tên combo và giá trên mảng vàng mù tạt.',
  async build() {
    const mustard = '#eeb42c'
    const ink = '#201408'
    const [doc, p] = start(this.slug, 'square', mustard)
    await p.photo({ name: 'Ảnh burger', file: 'cc0-burger-plate.webp', x: 0, y: 0, w: 1080, h: 660, focusY: 0.45 })
    t(p, 'Tiêu đề', 64, 684, 640, 'COMBO\nNO NÊ', 'anton', 94, ink, mustard, { lh: 1.14 })
    t(p, 'Giá', 600, 702, 416, '69K', 'anton', 200, ink, mustard, { align: 'right' })
    rule(p, 70, 954, 940, ink, 3)
    t(p, 'Gồm có', 70, 974, 640, 'Burger bò, khoai chiên, nước ngọt', 'bevietnam', 32, ink, mustard, { weight: 600 })
    t(p, 'Tên quán', 710, 974, 300, 'Bếp Giòn Tan', 'bevietnam', 32, ink, mustard, { weight: 800, align: 'right' })
    return doc
  },
}

/* ---------------------------------------------------------------- happy hour */

const happyHour: TemplateDesign = {
  slug: 'featured-happy-hour-banner',
  title: 'Happy hour đèn neon',
  category: 'featured',
  size: 'banner',
  tags: ['happy hour', 'giờ vàng', 'quán bar', 'bia', 'cocktail', 'banner'],
  description: 'Dải tối với một dòng chữ neon hồng, khung giờ lớn và hai ưu đãi.',
  build() {
    const night = '#120f17'
    const pink = '#ff6fae'
    const white = '#f6f2f4'
    const [doc, p] = start(this.slug, 'banner', night)
    t(p, 'Chữ neon', 90, 90, 720, 'Happy hour', 'dancing', 148, '#ffd9ea', night, { weight: 700, shadow: { color: pink, blur: 34, offsetX: 0, offsetY: 0 } })
    t(p, 'Tên quán', 100, 420, 700, 'QUÁN SAO ĐÊM, MỖI NGÀY', 'montserrat', 32, white, night, { weight: 600, spacing: 160 })
    t(p, 'Khung giờ', 860, 138, 520, '17–19h', 'oswald', 170, white, night, { weight: 600, align: 'center' })
    p.rect({ name: 'Vạch chia', x: 1400, y: 80, w: 2, h: 380, fill: pink })
    t(p, 'Ưu đãi một', 1460, 90, 380, 'Bia tươi', 'montserrat', 36, pink, night, { weight: 600 })
    t(p, 'Chi tiết một', 1460, 142, 390, 'Mua 2 tặng 1', 'montserrat', 48, white, night, { weight: 800 })
    rule(p, 1460, 268, 370, '#4a3f52', 2)
    t(p, 'Ưu đãi hai', 1460, 304, 380, 'Cocktail', 'montserrat', 36, pink, night, { weight: 600 })
    t(p, 'Chi tiết hai', 1460, 356, 390, 'Đồng giá 69K', 'montserrat', 48, white, night, { weight: 800 })
    return doc
  },
}

/* ---------------------------------------------------------------- skincare */

const serum: TemplateDesign = {
  slug: 'featured-new-serum-2k',
  title: 'Ra mắt serum dưỡng da',
  category: 'featured',
  size: '2k',
  tags: ['sản phẩm mới', 'mỹ phẩm', 'serum', 'dưỡng da', 'spa', 'ra mắt'],
  description: 'Bố cục mỹ phẩm tối giản: tên sản phẩm bên trái, ba con số nổi bật trên mảng màu đất.',
  build() {
    const sand = '#ebe3d8'
    const clay = '#8c4a36'
    const ink = '#2b201c'
    const white = '#fbf6ef'
    const [doc, p] = start(this.slug, '2k', sand)
    p.rect({ name: 'Mảng đất', x: 1560, y: 0, w: 1000, h: 1440, fill: clay })
    t(p, 'Thương hiệu', 160, 130, 900, 'LUMA SKIN LAB', 'montserrat', 44, ink, sand, { weight: 600, spacing: 360 })
    t(p, 'Nhãn mới', 160, 420, 900, 'Mới ra mắt', 'playfair', 72, clay, sand, { italic: true })
    t(p, 'Tên sản phẩm', 148, 540, 1360, 'Serum\nsáng da', 'playfair', 270, ink, sand, { weight: 400, lh: 1.06 })
    rule(p, 160, 1200, 1260, ink, 2)
    t(p, 'Giá', 160, 1244, 900, 'Giá giới thiệu 349.000đ', 'montserrat', 52, ink, sand, { weight: 600 })
    t(p, 'Dung tích', 1060, 1244, 360, '30 ml', 'montserrat', 52, ink, sand, { align: 'right' })
    const facts = [
      ['24 giờ', 'Giữ ẩm suốt cả ngày'],
      ['5%', 'Niacinamide làm đều màu da'],
      ['0%', 'Cồn khô và hương liệu'],
    ]
    facts.forEach(([figure, note], i) => {
      const y = 130 + i * 430
      t(p, `Con số ${i + 1}`, 1700, y, 740, figure, 'playfair', 170, white, clay)
      t(p, `Giải thích ${i + 1}`, 1710, y + 220, 740, note, 'montserrat', 46, white, clay)
      if (i < 2) rule(p, 1710, y + 350, 720, '#c9978a', 2)
    })
    return doc
  },
}

/* ---------------------------------------------------------------- sneaker wide */

const sneaker: TemplateDesign = {
  slug: 'featured-new-sneaker-wide',
  title: 'Giày mới về – Dải rộng',
  category: 'featured',
  size: 'wide',
  tags: ['sản phẩm mới', 'giày', 'thể thao', 'thời trang', 'màn ghép'],
  description: 'Chữ đen khổng lồ trên nền cam cho màn ghép, thông số và giá ở cột phải.',
  build() {
    const orange = '#f2571d'
    const black = '#120d0a'
    const [doc, p] = start(this.slug, 'wide', orange)
    t(p, 'Thương hiệu', 140, 80, 1400, 'SẢI BƯỚC STUDIO', 'montserrat', 52, black, orange, { weight: 800, spacing: 260 })
    t(p, 'Bộ sưu tập', 1560, 80, 1100, 'Mẫu chạy bộ mới về', 'montserrat', 52, black, orange, { weight: 500, align: 'right' })
    t(p, 'Tiêu đề', 128, 250, 2640, 'CHẠY NHẸ NHƯ GIÓ', 'anton', 330, black, orange)
    rule(p, 140, 790, 2520, black, 6)
    const specs = [
      ['Trọng lượng', '230 g'],
      ['Đế đệm', '34 mm'],
      ['Cỡ', '36 – 45'],
    ]
    specs.forEach(([label, value], i) => {
      const x = 140 + i * 860
      t(p, `Nhãn thông số ${i + 1}`, x, 830, 600, label, 'montserrat', 44, black, orange, { weight: 500 })
      t(p, `Thông số ${i + 1}`, x, 892, 760, value, 'montserrat', 100, black, orange, { weight: 800 })
    })
    p.rect({ name: 'Cột giá', x: 2800, y: 0, w: 1040, h: 1080, fill: black })
    t(p, 'Chữ giá từ', 2940, 270, 760, 'Giá từ', 'montserrat', 72, '#f6efe9', black, { weight: 500 })
    t(p, 'Giá', 2930, 380, 840, '890K', 'anton', 360, orange, black)
    t(p, 'Cửa hàng', 2940, 920, 800, 'Thử tại cửa hàng', 'montserrat', 56, '#f6efe9', black, { weight: 700 })
    return doc
  },
}

/* ---------------------------------------------------------------- bakery */

const croissant: TemplateDesign = {
  slug: 'featured-fresh-bakery-landscape',
  title: 'Bánh mới ra lò',
  category: 'featured',
  size: 'landscape',
  tags: ['bánh mì', 'bánh sừng bò', 'tiệm bánh', 'mới ra lò', 'bakery'],
  description: 'Bảng giờ ra lò trong ngày cạnh tiêu đề chữ có chân trên nền giấy ngà.',
  build() {
    const paper = '#f2e8d5'
    const brown = '#46230f'
    const crust = '#9c4d12'
    const cream = '#f8efdc'
    const [doc, p] = start(this.slug, 'landscape', paper)
    t(p, 'Tên tiệm', 110, 86, 800, 'TIỆM BÁNH HẠT LÚA', 'montserrat', 34, brown, paper, { weight: 700, spacing: 240 })
    t(p, 'Tiêu đề', 100, 250, 960, 'Bánh mới\nra lò', 'fraunces', 200, brown, paper, { weight: 600, lh: 1.08 })
    t(p, 'Món', 110, 800, 900, 'Croissant bơ, giòn nhiều lớp', 'lora', 52, brown, paper, { italic: true })
    rule(p, 110, 900, 820, brown, 2)
    t(p, 'Giá', 110, 934, 820, '25.000đ một chiếc', 'montserrat', 48, crust, paper, { weight: 700 })
    p.rect({ name: 'Bảng giờ', x: 1160, y: 0, w: 760, h: 1080, fill: brown })
    t(p, 'Giờ ra lò', 1270, 86, 560, 'GIỜ RA LÒ', 'montserrat', 36, cream, brown, { weight: 700, spacing: 300 })
    const batches = [
      ['07:00', 'Mẻ buổi sáng'],
      ['11:00', 'Mẻ giữa trưa'],
      ['16:00', 'Mẻ buổi chiều'],
    ]
    batches.forEach(([time, name], i) => {
      const y = 200 + i * 288
      rule(p, 1270, y, 540, '#8a6a52', 2)
      t(p, `Giờ mẻ ${i + 1}`, 1262, y + 34, 560, time, 'fraunces', 150, cream, brown, { weight: 400 })
      t(p, `Tên mẻ ${i + 1}`, 1270, y + 212, 540, name, 'montserrat', 34, '#e8c99a', brown, { weight: 500 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- ice cream */

const iceCream: TemplateDesign = {
  slug: 'featured-ice-cream-flavors-portrait',
  title: 'Kem ba vị mùa hè',
  category: 'featured',
  size: 'portrait',
  tags: ['kem', 'vị mới', 'mùa hè', 'tráng miệng', 'ice cream'],
  description: 'Ba dải màu theo ba vị kem, tên vị cỡ lớn và giá một cây.',
  build() {
    const cream = '#f8f1e4'
    const ink = '#33182f'
    const [doc, p] = start(this.slug, 'portrait', cream)
    t(p, 'Tên tiệm', 80, 80, 920, 'TIỆM KEM MÂY HỒNG', 'montserrat', 36, ink, cream, { weight: 700, spacing: 260 })
    t(p, 'Tiêu đề', 72, 160, 940, 'Kem ba vị', 'fraunces', 172, ink, cream, { italic: true, weight: 600 })
    const flavours = [
      ['Khoai\nmôn', 'Bùi và thơm sữa', '#c9b2dc'],
      ['Xoài\nchín', 'Xoài cát xay tươi', '#f6c453'],
      ['Dâu\ntươi', 'Chua nhẹ, mát lạnh', '#f09aa4'],
    ]
    flavours.forEach(([name, note, color], i) => {
      const y = 440 + i * 420
      p.rect({ name: `Dải màu ${i + 1}`, x: 0, y, w: 1080, h: 420, fill: color })
      t(p, `Tên vị ${i + 1}`, 76, y + 56, 640, name, 'fraunces', 130, ink, color, { weight: 700, lh: 1.08 })
      t(p, `Mô tả vị ${i + 1}`, 590, y + 316, 410, note, 'montserrat', 34, ink, color, { weight: 500, align: 'right' })
      t(p, `Số ${i + 1}`, 820, y + 40, 180, `0${i + 1}`, 'montserrat', 56, ink, color, { weight: 500, align: 'right' })
    })
    t(p, 'Giá', 80, 1754, 520, '35.000đ / cây', 'montserrat', 56, ink, cream, { weight: 800 })
    t(p, 'Ghi chú', 640, 1766, 360, 'Chỉ có mùa hè', 'montserrat', 40, ink, cream, { align: 'right' })
    return doc
  },
}

/* ---------------------------------------------------------------- breakfast banner */

const breakfast: TemplateDesign = {
  slug: 'featured-breakfast-combo-banner',
  title: 'Combo bữa sáng',
  category: 'featured',
  size: 'banner',
  tags: ['combo', 'bữa sáng', 'cà phê', 'bánh quy', 'banner'],
  description: 'Dải ngang: chữ và giá bên trái, ảnh ly cà phê và bánh bên phải.',
  async build() {
    const paper = '#f3ede2'
    const brown = '#35200f'
    const [doc, p] = start(this.slug, 'banner', paper)
    await p.photo({ name: 'Ảnh cà phê', file: 'cc0-cappuccino.webp', x: 1060, y: 0, w: 860, h: 540, focusY: 0.66, focusX: 0.6 })
    p.path({ name: 'Chuyển nền', d: rectPath(1058, 0, 140, 540), fill: { angle: 0, stops: [[0, '#f3ede2ff'], [1, '#f3ede200']] } })
    t(p, 'Tên quán', 90, 58, 760, 'QUÁN SỚM MAI', 'montserrat', 32, brown, paper, { weight: 700, spacing: 260 })
    t(p, 'Tiêu đề', 82, 130, 960, 'Combo bữa sáng', 'playfair', 112, brown, paper, { weight: 700 })
    t(p, 'Gồm có', 90, 304, 900, 'Cà phê sữa nóng và bánh quy bơ', 'montserrat', 38, brown, paper)
    rule(p, 90, 392, 900, brown, 2)
    t(p, 'Giá', 90, 416, 300, '35K', 'playfair', 76, '#9a4a14', paper, { weight: 700 })
    t(p, 'Giờ áp dụng', 440, 440, 550, 'Từ 6:00 đến 10:00', 'montserrat', 38, brown, paper, { weight: 600, align: 'right' })
    return doc
  },
}

/* ---------------------------------------------------------------- flower bouquet */

const bouquet: TemplateDesign = {
  slug: 'featured-weekly-bouquet-square',
  title: 'Bó hoa của tuần',
  category: 'featured',
  size: 'square',
  tags: ['hoa tươi', 'bó hoa', 'tiệm hoa', 'quà tặng', 'sản phẩm của tuần'],
  description: 'Thẻ giới thiệu bó hoa trong tuần: tên bó, các loại hoa và giá trên nền xanh rêu.',
  build() {
    const moss = '#233a30'
    const blush = '#efc3ba'
    const cream = '#f6efe2'
    const [doc, p] = start(this.slug, 'square', moss)
    t(p, 'Tên tiệm', 80, 76, 920, 'TIỆM HOA NẮNG SỚM', 'montserrat', 32, cream, moss, { weight: 600, spacing: 300 })
    t(p, 'Tiêu đề', 74, 160, 940, 'Bó hoa của tuần', 'playfair', 56, blush, moss, { italic: true })
    t(p, 'Tên bó hoa', 70, 252, 960, 'Hồng phấn\ndịu dàng', 'playfair', 166, cream, moss, { weight: 500, lh: 1.14 })
    const stems = [
      ['Hồng kem Đà Lạt', '7 bông'],
      ['Cẩm chướng hồng', '5 bông'],
      ['Lá bạc và baby trắng', 'điểm thêm'],
    ]
    stems.forEach(([stem, count], i) => {
      const y = 668 + i * 80
      rule(p, 80, y, 920, '#5f776b', 2)
      t(p, `Loại hoa ${i + 1}`, 80, y + 22, 600, stem, 'montserrat', 34, cream, moss)
      t(p, `Số lượng ${i + 1}`, 700, y + 22, 300, count, 'montserrat', 34, blush, moss, { align: 'right' })
    })
    rule(p, 80, 908, 920, '#5f776b', 2)
    t(p, 'Giá', 80, 938, 500, '290.000đ', 'playfair', 72, blush, moss, { weight: 600 })
    t(p, 'Đặt hoa', 580, 964, 420, 'Đặt: 0900 000 000', 'montserrat', 34, cream, moss, { align: 'right' })
    return doc
  },
}

const designs: TemplateDesign[] = [bunCha, peachTea, burger, happyHour, serum, sneaker, croissant, iceCream, breakfast, bouquet]
export default designs
