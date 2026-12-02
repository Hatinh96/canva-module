/**
 * Menus: type does the work. One paper, one ink, one accent per template, a clear grid and ruled lists; no drawings.
 */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

type Extra = Partial<TextOptions>

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Thực đơn', { type: 'solid', color: bg })]
}

/** One line of text (pass `lines` and `lh` for more). */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Extra = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1, lines: 1, ...extra })
}

/** Text whose right edge sits on `right`. */
function tr(p: PageBuilder, name: string, right: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Extra = {}) {
  return t(p, name, right - w, y, w, text, font, size, color, on, { align: 'right', ...extra })
}

/** A single line scaled so that it spans exactly `width`. */
function span(p: PageBuilder, name: string, x: number, y: number, width: number, text: string, font: TextOptions['font'], color: string, on: string, extra: Extra = {}) {
  const probe: TextOptions = { name, x: 0, y: 0, w: 6000, text, font, size: 100, color, on, ...extra }
  const size = Math.floor((100 * width) / p.measure(probe).widest)
  return t(p, name, x, y, width + 12, text, font, size, color, on, extra)
}

const rule = (p: PageBuilder, name: string, x: number, y: number, w: number, fill: string, h = 2) => p.rect({ name, x, y, w, h, fill })

/* ---------------------------------------------------------------- 1. Cà phê phin */

const coffee: TemplateDesign = {
  slug: 'menu-ca-phe-phin-landscape',
  title: 'Thực đơn cà phê phin',
  category: 'menu',
  size: 'landscape',
  tags: ['thực đơn', 'cà phê', 'phin', 'quán nước', 'menu', 'coffee'],
  description: 'Chữ tiêu đề có chân rất lớn bên trái, sáu món kẻ dòng mảnh bên phải trên nền giấy kem.',
  featured: true,
  build() {
    const paper = '#efe7da'
    const ink = '#2a1a11'
    const accent = '#94451a'
    const [doc, p] = start(this.slug, 'landscape', paper)
    t(p, 'Tên quán', 120, 108, 640, 'QUÁN CÀ PHÊ GÓC PHỐ', 'bevietnam', 32, ink, paper, { weight: 700, spacing: 140 })
    t(p, 'Tiêu đề 1', 112, 250, 700, 'Cà phê', 'playfair', 190, ink, paper, { weight: 500, lh: 1.1 })
    t(p, 'Tiêu đề 2', 112, 462, 700, 'phin.', 'playfair', 250, accent, paper, { italic: true, weight: 500, lh: 1.1 })
    t(p, 'Lời dẫn', 120, 790, 600, 'Rang mộc, pha chậm\ntừng ly tại quầy.', 'lora', 40, ink, paper, { lh: 1.45, lines: 2 })
    t(p, 'Giờ mở cửa', 120, 940, 640, 'Mở cửa 6:00 – 22:00', 'bevietnam', 32, accent, paper, { weight: 600 })

    const items: [string, string][] = [
      ['Cà phê đen đá', '20.000'],
      ['Cà phê sữa đá', '25.000'],
      ['Bạc xỉu', '29.000'],
      ['Cà phê muối', '32.000'],
      ['Cà phê trứng', '35.000'],
      ['Sữa tươi cà phê', '32.000'],
    ]
    rule(p, 'Kẻ đầu bảng', 880, 108, 920, ink, 6)
    items.forEach(([item, price], i) => {
      const y = 150 + i * 144
      t(p, `Món ${i + 1}`, 880, y + 20, 640, item, 'lora', 56, ink, paper)
      tr(p, `Giá ${i + 1}`, 1800, y + 22, 260, price, 'bevietnam', 52, accent, paper, { weight: 600 })
      rule(p, `Kẻ dòng ${i + 1}`, 880, y + 118, 920, '#c9b9a2')
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Trà sữa */

const milkTea: TemplateDesign = {
  slug: 'menu-tra-sua-portrait',
  title: 'Thực đơn trà sữa',
  category: 'menu',
  size: 'portrait',
  tags: ['thực đơn', 'trà sữa', 'trân châu', 'đồ uống', 'menu'],
  description: 'Mảng màu mận phía trên, hai nhóm trà sữa và trà trái cây xếp danh sách, topping ở chân trang.',
  build() {
    const blush = '#f4e3dd'
    const plum = '#4b1f33'
    const rose = '#a8365a'
    const [doc, p] = start(this.slug, 'portrait', blush)
    p.rect({ name: 'Mảng đầu trang', x: 0, y: 0, w: 1080, h: 560, fill: plum })
    t(p, 'Tên quán', 90, 96, 900, 'TRÀ NHÀ MÂY', 'bevietnam', 34, '#f0b9c6', plum, { weight: 700, spacing: 200 })
    t(p, 'Tiêu đề 1', 82, 176, 920, 'Trà sữa', 'fraunces', 190, blush, plum, { weight: 500, lh: 1.1 })
    t(p, 'Tiêu đề 2', 82, 380, 920, '& trà trái cây', 'fraunces', 82, '#f0b9c6', plum, { italic: true, weight: 400, lh: 1.15 })

    const groups: [string, [string, string][]][] = [
      ['TRÀ SỮA', [['Truyền thống', '35.000'], ['Matcha', '42.000'], ['Khoai môn', '39.000']]],
      ['TRÀ TRÁI CÂY', [['Trà đào', '35.000'], ['Trà vải', '38.000'], ['Trà chanh', '30.000']]],
    ]
    let n = 0
    groups.forEach(([heading, items], g) => {
      const top = 640 + g * 462
      t(p, `Nhóm ${g + 1}`, 90, top, 600, heading, 'bevietnam', 34, rose, blush, { weight: 800, spacing: 160 })
      rule(p, `Kẻ nhóm ${g + 1}`, 90, top + 62, 900, plum, 4)
      items.forEach(([item, price], i) => {
        n += 1
        const y = top + 96 + i * 110
        t(p, `Món ${n}`, 90, y, 640, item, 'fraunces', 62, plum, blush)
        tr(p, `Giá ${n}`, 990, y + 4, 260, price, 'bevietnam', 54, plum, blush, { weight: 500 })
        if (i < items.length - 1) rule(p, `Kẻ món ${n}`, 90, y + 86, 900, '#d9b9b4')
      })
    })

    p.rect({ name: 'Mảng topping', x: 0, y: 1594, w: 1080, h: 326, fill: rose })
    t(p, 'Tiêu đề topping', 90, 1648, 900, 'THÊM TOPPING', 'bevietnam', 32, '#ffffff', rose, { weight: 800, spacing: 160 })
    const toppings: [string, string][] = [['Trân châu', '7.000'], ['Thạch dừa', '8.000'], ['Kem phô mai', '10.000']]
    toppings.forEach(([item, price], i) => {
      const x = 90 + i * 310
      t(p, `Topping ${i + 1}`, x, 1732, 290, item, 'bevietnam', 36, '#ffffff', rose)
      t(p, `Giá topping ${i + 1}`, x, 1790, 290, price, 'fraunces', 60, '#ffffff', rose, { weight: 600 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Phở bò */

const pho: TemplateDesign = {
  slug: 'menu-pho-bo-2k',
  title: 'Thực đơn phở bò',
  category: 'menu',
  size: '2k',
  tags: ['thực đơn', 'phở', 'phở bò', 'quán ăn', 'menu'],
  description: 'Chữ PHỞ khổ lớn trên mảng đỏ gạch, năm món và giá cỡ to trên nền giấy.',
  featured: true,
  build() {
    const paper = '#f2ead9'
    const brick = '#8c2415'
    const ink = '#221612'
    const [doc, p] = start(this.slug, '2k', paper)
    p.rect({ name: 'Mảng đỏ', x: 0, y: 0, w: 1040, h: 1440, fill: brick })
    t(p, 'Tên quán', 130, 120, 800, 'PHỞ GÁNH 1986', 'oswald', 52, '#f6d9a8', brick, { weight: 500, spacing: 200 })
    span(p, 'Tiêu đề', 126, 330, 780, 'PHỞ', 'anton', paper, brick, { lh: 1.2 })
    t(p, 'Tiêu đề phụ', 130, 890, 800, 'bò Hà Nội', 'playfair', 130, '#f6d9a8', brick, { italic: true, lh: 1.15 })
    rule(p, 'Kẻ mảng đỏ', 130, 1130, 780, '#c9836f', 3)
    t(p, 'Lời giới thiệu', 130, 1180, 800, 'Nước dùng ninh xương\ntừ 3 giờ sáng mỗi ngày', 'bevietnam', 46, paper, brick, { lh: 1.5, lines: 2 })

    const items: [string, string, string][] = [
      ['Phở tái', 'Thăn bò thái mỏng, chần tại bát', '50.000'],
      ['Phở chín nạm', 'Nạm bò luộc kỹ', '55.000'],
      ['Phở gầu', 'Gầu giòn, béo vừa', '60.000'],
      ['Phở bò viên', 'Bò viên gân dai giòn', '55.000'],
      ['Phở đặc biệt', 'Tái, nạm, gầu, viên và trứng', '75.000'],
    ]
    items.forEach(([item, note, price], i) => {
      const y = 112 + i * 222
      t(p, `Món ${i + 1}`, 1180, y, 900, item, 'playfair', 88, ink, paper, { weight: 600, lh: 1.1 })
      t(p, `Mô tả ${i + 1}`, 1180, y + 118, 900, note, 'bevietnam', 44, '#6d5c50', paper)
      tr(p, `Giá ${i + 1}`, 2430, y + 8, 340, price, 'oswald', 90, brick, paper, { weight: 500 })
      rule(p, `Kẻ dòng ${i + 1}`, 1180, y + 192, 1250, '#cdbfa6', 3)
    })
    t(p, 'Món thêm', 1180, 1270, 1250, 'Thêm: quẩy giòn 10.000  –  trứng chần 8.000', 'bevietnam', 44, ink, paper, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Bánh mì */

const banhMi: TemplateDesign = {
  slug: 'menu-banh-mi-square',
  title: 'Thực đơn bánh mì',
  category: 'menu',
  size: 'square',
  tags: ['thực đơn', 'bánh mì', 'ăn sáng', 'xe bánh mì', 'menu'],
  description: 'Áp phích chữ: tên món khổ lớn trên nền vàng nghệ, bốn loại bánh trong lưới kẻ ô.',
  build() {
    const yellow = '#f2b21b'
    const ink = '#1f140c'
    const red = '#8f1d0e'
    const [doc, p] = start(this.slug, 'square', yellow)
    t(p, 'Tên quán', 70, 62, 600, 'XE BÁNH MÌ CÔ BA', 'bevietnam', 32, ink, yellow, { weight: 800, spacing: 80 })
    tr(p, 'Giờ bán', 1010, 62, 300, '6:00 – 10:30', 'bevietnam', 32, ink, yellow, { weight: 600 })
    rule(p, 'Kẻ đầu trang', 70, 122, 940, ink, 6)
    span(p, 'Tiêu đề', 66, 222, 940, 'BÁNH MÌ', 'anton', ink, yellow, { lh: 1.2 })
    t(p, 'Phụ đề', 70, 580, 940, 'Ruột nóng, vỏ giòn, nướng mỗi sáng', 'playfair', 46, red, yellow, { italic: true, weight: 600, lh: 1.2 })

    rule(p, 'Kẻ lưới trên', 70, 668, 940, ink, 4)
    rule(p, 'Kẻ lưới giữa', 70, 844, 940, ink, 2)
    rule(p, 'Kẻ lưới dưới', 70, 1020, 940, ink, 4)
    p.rect({ name: 'Kẻ lưới dọc', x: 539, y: 668, w: 2, h: 352, fill: ink })
    const cells: [string, string][] = [['Thịt nguội', '25'], ['Heo quay', '30'], ['Xíu mại', '22'], ['Trứng ốp la', '20']]
    cells.forEach(([item, price], i) => {
      const x = i % 2 ? 574 : 70
      const y = 690 + Math.floor(i / 2) * 176
      t(p, `Món ${i + 1}`, x, y, 420, item, 'bevietnam', 38, ink, yellow, { weight: 600 })
      t(p, `Giá ${i + 1}`, x, y + 50, 420, `${price}K`, 'anton', 80, red, yellow, { lh: 1.1 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Cơm tấm */

const comTam: TemplateDesign = {
  slug: 'menu-com-tam-landscape',
  title: 'Thực đơn cơm tấm',
  category: 'menu',
  size: 'landscape',
  tags: ['thực đơn', 'cơm tấm', 'sườn nướng', 'cơm trưa', 'menu'],
  description: 'Bốn đĩa cơm tấm cỡ chữ lớn bên trái, món thêm và nước uống ở cột màu bên phải.',
  build() {
    const white = '#f7f3ec'
    const ink = '#1d1815'
    const red = '#b5301a'
    const dark = '#26201c'
    const [doc, p] = start(this.slug, 'landscape', white)
    p.rect({ name: 'Cột món thêm', x: 1260, y: 0, w: 660, h: 1080, fill: dark })
    t(p, 'Tên quán', 110, 84, 900, 'BẾP THAN NGÕ 12', 'bevietnam', 32, red, white, { weight: 800, spacing: 160 })
    t(p, 'Tiêu đề', 104, 148, 1080, 'CƠM TẤM', 'oswald', 190, ink, white, { weight: 700, lh: 1.2 })
    rule(p, 'Kẻ dưới tiêu đề', 110, 420, 1040, ink, 8)
    const dishes: [string, string, string][] = [
      ['Sườn nướng', 'Sườn cốt lết nướng than', '40.000'],
      ['Sườn trứng', 'Thêm trứng ốp la', '48.000'],
      ['Sườn bì chả', 'Đĩa đầy đủ, bán chạy nhất', '58.000'],
      ['Đùi gà nướng', 'Đùi góc tư ướp sả', '45.000'],
    ]
    dishes.forEach(([item, note, price], i) => {
      const y = 456 + i * 142
      t(p, `Món ${i + 1}`, 110, y, 720, item, 'bevietnam', 54, ink, white, { weight: 700 })
      t(p, `Mô tả ${i + 1}`, 110, y + 72, 720, note, 'bevietnam', 32, '#6a5f57', white)
      tr(p, `Giá ${i + 1}`, 1150, y + 8, 300, price, 'oswald', 68, red, white, { weight: 600 })
      if (i < 3) rule(p, `Kẻ dòng ${i + 1}`, 110, y + 122, 1040, '#d8cfc2')
    })

    const side: [string, [string, string][]][] = [
      ['MÓN THÊM', [['Trứng ốp la', '8.000'], ['Canh khổ qua', '15.000']]],
      ['NƯỚC UỐNG', [['Trà đá', '5.000'], ['Nước sâm', '12.000']]],
    ]
    let n = 0
    side.forEach(([heading, items], g) => {
      const top = 180 + g * 340
      t(p, `Nhóm ${g + 1}`, 1340, top, 500, heading, 'bevietnam', 32, '#f0a14a', dark, { weight: 800, spacing: 160 })
      rule(p, `Kẻ nhóm ${g + 1}`, 1340, top + 62, 500, '#f0a14a', 3)
      items.forEach(([item, price], i) => {
        n += 1
        const y = top + 100 + i * 96
        t(p, `Món thêm ${n}`, 1340, y, 320, item, 'bevietnam', 40, white, dark)
        tr(p, `Giá thêm ${n}`, 1840, y - 4, 180, price, 'oswald', 48, white, dark, { weight: 500 })
      })
    })
    t(p, 'Giờ bán', 1340, 940, 500, 'Bán từ 6:00 đến 21:00', 'bevietnam', 32, '#bfb3a8', dark)
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Lẩu */

const hotpot: TemplateDesign = {
  slug: 'menu-lau-combo-portrait',
  title: 'Thực đơn lẩu theo nhóm',
  category: 'menu',
  size: 'portrait',
  tags: ['thực đơn', 'lẩu', 'combo', 'nhà hàng', 'menu'],
  description: 'Ba combo lẩu đánh số người ăn cỡ lớn, chữ có chân trên nền nâu đậm.',
  build() {
    const bg = '#1e1411'
    const cream = '#f3e8d6'
    const ember = '#e9803f'
    const soft = '#bba694'
    const [doc, p] = start(this.slug, 'portrait', bg)
    t(p, 'Tên quán', 90, 100, 900, 'LẨU NHÀ BÊN', 'bevietnam', 32, ember, bg, { weight: 700, spacing: 260 })
    t(p, 'Tiêu đề 1', 82, 190, 920, 'Lẩu', 'lora', 240, cream, bg, { weight: 500, lh: 1.15 })
    t(p, 'Tiêu đề 2', 82, 454, 920, 'hai vị', 'lora', 240, ember, bg, { italic: true, weight: 400, lh: 1.15 })
    t(p, 'Phụ đề', 90, 780, 900, 'Thái chua cay và nấm thanh ngọt', 'bevietnam', 40, soft, bg)
    const combos: [string, string, string, string][] = [
      ['2', 'Bò, tôm, nấm', 'và rau theo mùa', '259.000'],
      ['4', 'Thêm mực', 'và bò viên', '469.000'],
      ['6', 'Hải sản đầy đủ', 'tặng nước uống', '689.000'],
    ]
    combos.forEach(([people, a, b, price], i) => {
      const y = 900 + i * 280
      rule(p, `Kẻ combo ${i + 1}`, 90, y, 900, '#5a453a')
      t(p, `Số người ${i + 1}`, 88, y + 40, 170, people, 'lora', 170, ember, bg, { lh: 1.1 })
      t(p, `Chữ người ${i + 1}`, 96, y + 220, 170, 'người', 'bevietnam', 32, soft, bg)
      t(p, `Giá ${i + 1}`, 300, y + 52, 690, price, 'lora', 92, cream, bg, { weight: 600, lh: 1.1 })
      t(p, `Mô tả ${i + 1}`, 300, y + 168, 690, `${a} ${b}`, 'bevietnam', 38, soft, bg)
    })
    rule(p, 'Kẻ cuối', 90, 1740, 900, '#5a453a')
    t(p, 'Đặt bàn', 90, 1788, 900, 'Đặt bàn 0900 000 000', 'bevietnam', 40, cream, bg, { weight: 700 })
    return doc
  },
}

export default [coffee, milkTea, pho, banhMi, comTam, hotpot]
