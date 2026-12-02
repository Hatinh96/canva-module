/** Sale templates: type, rules and flat colour; one photograph. Each uses two or three colours on a plain grid. */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Khuyến mãi', { type: 'solid', color: bg })]
}

/** A text box that must wrap exactly where its own line breaks say. */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.1, lines: text.split('\n').length, ...extra })
}

function rule(p: PageBuilder, x: number, y: number, w: number, color: string, h = 3) {
  p.rect({ name: 'Đường kẻ', x, y, w, h, fill: color })
}

/* ---------------------------------------------------------------- 1. Cuối tuần */

const flash: TemplateDesign = {
  slug: 'sale-flash-weekend-landscape',
  title: 'Giảm giá cuối tuần',
  category: 'sale',
  size: 'landscape',
  tags: ['khuyến mãi', 'giảm giá', 'cuối tuần', 'sale'],
  description: 'Con số giảm giá rất lớn trên nền đỏ gạch, tiêu đề và thời gian xếp theo lưới.',
  featured: true,
  build() {
    const red = '#b93a24'
    const cream = '#f7f0e3'
    const [doc, p] = start(this.slug, 'landscape', red)
    t(p, 'Tên cửa hàng', 100, 76, 800, 'NHÀ MÂY STORE', 'bevietnam', 36, cream, red, { weight: 700, spacing: 220 })
    t(p, 'Thời gian', 1020, 76, 800, 'Thứ Sáu đến Chủ Nhật', 'bevietnam', 36, cream, red, { align: 'right' })
    rule(p, 100, 156, 1720, cream)
    t(p, 'Tiêu đề', 96, 210, 800, 'Giảm giá\ncuối tuần', 'fraunces', 128, cream, red, { weight: 500, lh: 1.08 })
    t(p, 'Giảm đến', 100, 700, 600, 'Giảm đến', 'bevietnam', 48, cream, red, { weight: 500 })
    t(p, 'Phạm vi', 100, 772, 700, 'Toàn bộ cửa hàng', 'bevietnam', 48, cream, red, { weight: 700 })
    t(p, 'Mức giảm', 640, 350, 1188, '50%', 'anton', 520, cream, red, { align: 'right', lh: 1 })
    rule(p, 100, 962, 1720, cream)
    t(p, 'Địa chỉ web', 100, 984, 800, 'nhamay.example', 'bevietnam', 32, cream, red)
    t(p, 'Ghi chú', 1020, 984, 800, 'Không áp dụng cùng ưu đãi khác', 'bevietnam', 32, cream, red, { align: 'right' })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Xả hàng hè */

const summer: TemplateDesign = {
  slug: 'sale-summer-bags-portrait',
  title: 'Xả hàng hè',
  category: 'sale',
  size: 'portrait',
  tags: ['khuyến mãi', 'mùa hè', 'xả hàng', 'thời trang', 'summer sale'],
  description: 'Chữ xanh cô ban cỡ rất lớn trên nền vàng bơ, bảng mức giảm theo nhóm hàng.',
  build() {
    const butter = '#f6e7b4'
    const blue = '#17318f'
    const [doc, p] = start(this.slug, 'portrait', butter)
    t(p, 'Tên cửa hàng', 80, 84, 620, 'BIỂN XANH', 'montserrat', 40, blue, butter, { weight: 800, spacing: 200 })
    t(p, 'Thời gian', 560, 84, 440, '01.06 – 15.06', 'montserrat', 40, blue, butter, { weight: 500, align: 'right' })
    rule(p, 80, 166, 920, blue, 6)
    t(p, 'Tiêu đề', 72, 262, 640, 'XẢ\nHÀNG\nHÈ', 'anton', 274, blue, butter, { lh: 1.08 })
    t(p, 'Ngành hàng', 700, 360, 300, 'Thời trang\nđi biển', 'montserrat', 44, blue, butter, { weight: 600, align: 'right', lh: 1.3 })
    const rows = [
      ['Váy và đầm', '40%'],
      ['Áo thun', '30%'],
      ['Dép đi biển', '25%'],
      ['Phụ kiện', '20%'],
    ]
    rows.forEach(([what, off], i) => {
      const y = 1305 + i * 116
      rule(p, 80, y, 920, blue, 2)
      t(p, `Nhóm hàng ${i + 1}`, 80, y + 30, 620, what, 'montserrat', 48, blue, butter, { weight: 500 })
      t(p, `Mức giảm ${i + 1}`, 700, y + 12, 300, `-${off}`, 'anton', 72, blue, butter, { align: 'right' })
    })
    rule(p, 80, 1769, 920, blue, 2)
    t(p, 'Địa chỉ web', 80, 1812, 920, 'bienxanh.example', 'montserrat', 34, blue, butter, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Công nghệ */

const tech: TemplateDesign = {
  slug: 'sale-tech-deals-2k',
  title: 'Săn deal công nghệ',
  category: 'sale',
  size: '2k',
  tags: ['khuyến mãi', 'công nghệ', 'điện tử', 'phụ kiện', 'deal'],
  description: 'Ba cột sản phẩm chia bằng vạch mảnh, mức giảm màu xanh điện và giá cũ, giá mới.',
  build() {
    const white = '#f6f6f3'
    const ink = '#111317'
    const blue = '#1f4fe0'
    const grey = '#565b66'
    const [doc, p] = start(this.slug, '2k', white)
    t(p, 'Tên cửa hàng', 140, 108, 1200, 'ĐIỆN MÁY SAO KHUÊ', 'inter', 44, ink, white, { weight: 700, spacing: 160 })
    t(p, 'Thời gian', 1420, 108, 1000, 'Chỉ trong tuần này', 'inter', 44, grey, white, { align: 'right' })
    t(p, 'Tiêu đề', 132, 208, 2300, 'Săn deal công nghệ', 'jakarta', 190, ink, white, { weight: 800 })
    rule(p, 140, 500, 2280, ink, 6)
    const items = [
      { off: '35', name: 'Tai nghe chụp tai', spec: 'Pin 40 giờ, chống ồn', was: '990.000đ', now: '640.000đ' },
      { off: '30', name: 'Đồng hồ thông minh', spec: 'Đo nhịp tim, chống nước', was: '1.790.000đ', now: '1.250.000đ' },
      { off: '40', name: 'Loa không dây', spec: 'Nghe liên tục 18 giờ', was: '750.000đ', now: '450.000đ' },
    ]
    items.forEach((c, i) => {
      const x = 140 + i * 780
      if (i) p.rect({ name: 'Vạch cột', x: x - 62, y: 546, w: 3, h: 650, fill: '#c9cad0' })
      t(p, `Mức giảm ${i + 1}`, x - 8, 530, 700, `-${c.off}%`, 'anton', 270, blue, white)
      t(p, `Tên sản phẩm ${i + 1}`, x, 886, 680, c.name, 'jakarta', 60, ink, white, { weight: 700 })
      t(p, `Thông số ${i + 1}`, x, 970, 680, c.spec, 'inter', 44, grey, white)
      const was = t(p, `Giá cũ ${i + 1}`, x, 1060, 680, c.was, 'inter', 44, grey, white)
      rule(p, x - 4, 1084, was.widest + 8, grey, 4)
      t(p, `Giá mới ${i + 1}`, x, 1118, 680, c.now, 'jakarta', 84, ink, white, { weight: 800 })
    })
    p.rect({ name: 'Dải dưới', x: 0, y: 1268, w: 2560, h: 172, fill: ink })
    t(p, 'Ưu đãi thêm', 140, 1308, 1600, 'Trả góp 0% và giao miễn phí nội thành', 'inter', 44, white, ink, { weight: 500 })
    t(p, 'Điện thoại', 1720, 1308, 700, '0900 000 000', 'inter', 44, white, ink, { weight: 700, align: 'right' })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Mua 1 tặng 1 */

const bogo: TemplateDesign = {
  slug: 'sale-buy-one-get-one-square',
  title: 'Mua 1 tặng 1',
  category: 'sale',
  size: 'square',
  tags: ['mua 1 tặng 1', 'đồ uống', 'trà sữa', 'cà phê', 'khuyến mãi'],
  description: 'Hai nửa đảo màu mận và hồng phấn: mua một ở trên, tặng một ở dưới.',
  build() {
    const berry = '#6e1638'
    const blush = '#f4d3d2'
    const [doc, p] = start(this.slug, 'square', berry)
    p.rect({ name: 'Nửa dưới', x: 0, y: 540, w: 1080, h: 540, fill: blush })
    t(p, 'Tên cửa hàng', 70, 64, 600, 'Trà sữa Nhà Mận', 'bevietnam', 36, blush, berry, { weight: 600 })
    t(p, 'Ngày áp dụng', 600, 64, 410, 'Thứ Tư hằng tuần', 'bevietnam', 36, blush, berry, { align: 'right' })
    t(p, 'Mua một', 40, 168, 1000, 'MUA 1', 'anton', 250, blush, berry, { align: 'center' })
    t(p, 'Tặng một', 40, 628, 1000, 'TẶNG 1', 'anton', 242, berry, blush, { align: 'center' })
    rule(p, 70, 952, 940, berry)
    t(p, 'Giá', 70, 985, 600, 'Mọi ly cỡ lớn, từ 35K', 'bevietnam', 36, berry, blush, { weight: 600 })
    t(p, 'Hạn', 640, 985, 370, 'Đến 31/12', 'bevietnam', 36, berry, blush, { align: 'right' })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Thanh lý */

const clearance: TemplateDesign = {
  slug: 'sale-clearance-photo-landscape',
  title: 'Thanh lý đổi mùa',
  category: 'sale',
  size: 'landscape',
  tags: ['thanh lý', 'xả kho', 'đổi mùa', 'thời trang', 'túi'],
  description: 'Ảnh túi mua sắm bên phải, bảng ba mức ưu đãi bằng chữ bên trái.',
  async build() {
    const paper = '#f3efe8'
    const ink = '#1d1b18'
    const rust = '#a4411c'
    const [doc, p] = start(this.slug, 'landscape', paper)
    await p.photo({ name: 'Ảnh sản phẩm', file: 'sale-bags.webp', x: 1040, y: 0, w: 880, h: 1080, focusY: 0.6 })
    t(p, 'Tên cửa hàng', 110, 86, 800, 'TỦ ĐỒ NẮNG', 'montserrat', 34, ink, paper, { weight: 700, spacing: 300 })
    t(p, 'Tiêu đề', 102, 175, 900, 'Thanh lý\nđổi mùa', 'playfair', 158, ink, paper, { weight: 600, lh: 1.06 })
    const tiers = [
      ['Mua 1 món', '-20%'],
      ['Mua 2 món', '-35%'],
      ['Mua 3 món', '-50%'],
    ]
    tiers.forEach(([what, off], i) => {
      const y = 600 + i * 112
      rule(p, 110, y, 820, ink, 2)
      const color = i === 2 ? rust : ink
      t(p, `Số món ${i + 1}`, 110, y + 32, 500, what, 'montserrat', 44, color, paper, { weight: i === 2 ? 700 : 500 })
      t(p, `Mức giảm ${i + 1}`, 610, y + 17, 320, off, 'montserrat', 68, color, paper, { weight: 700, align: 'right' })
    })
    rule(p, 110, 936, 820, ink, 2)
    t(p, 'Thời gian', 110, 972, 820, 'Đến hết ngày 30/09 hoặc khi hết hàng', 'montserrat', 32, '#55504a', paper)
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Cao cấp */

const premium: TemplateDesign = {
  slug: 'sale-premium-gold-portrait',
  title: 'Ưu đãi nước hoa cao cấp',
  category: 'sale',
  size: 'portrait',
  tags: ['cao cấp', 'nước hoa', 'mỹ phẩm', 'quà tặng', 'vàng đen'],
  description: 'Nền đen ấm, con số giảm giá nét thanh màu vàng và nhiều khoảng trống.',
  build() {
    const black = '#14120f'
    const ivory = '#efe8da'
    const gold = '#c8a566'
    const [doc, p] = start(this.slug, 'portrait', black)
    t(p, 'Tên cửa hàng', 60, 130, 960, 'MAISON LAN HƯƠNG', 'montserrat', 36, ivory, black, { weight: 500, spacing: 360, align: 'center' })
    p.rect({ name: 'Vạch trên', x: 539, y: 230, w: 2, h: 150, fill: gold })
    t(p, 'Tiêu đề', 60, 440, 960, 'Hương thơm\nthượng hạng', 'playfair', 104, ivory, black, { italic: true, weight: 400, align: 'center', lh: 1.2 })
    t(p, 'Mức giảm', 20, 800, 1040, '30%', 'playfair', 420, gold, black, { weight: 400, align: 'center' })
    t(p, 'Sản phẩm', 60, 1330, 960, 'ƯU ĐÃI BỘ QUÀ TẶNG', 'montserrat', 44, ivory, black, { weight: 600, spacing: 200, align: 'center' })
    t(p, 'Giá', 60, 1420, 960, 'Giá còn từ 690.000đ', 'playfair', 52, ivory, black, { align: 'center' })
    p.rect({ name: 'Vạch dưới', x: 539, y: 1560, w: 2, h: 150, fill: gold })
    t(p, 'Hạn áp dụng', 60, 1770, 960, '15.12 – 31.12', 'montserrat', 36, gold, black, { weight: 500, spacing: 240, align: 'center' })
    return doc
  },
}

export default [flash, summer, tech, bogo, clearance, premium]
