/**
 * Photo-led templates: one real photograph (CC0 / public domain, see LICENSES.md), large type, and very little else.
 */
import { DocBuilder, rectPath } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

const coffee: TemplateDesign = {
  slug: 'featured-photo-coffee-landscape',
  title: 'Cà phê sáng (ảnh thật)',
  category: 'featured',
  size: 'landscape',
  tags: ['cà phê', 'ảnh thật', 'quán', 'cappuccino'],
  description: 'Ảnh ly cà phê tràn màn, tên món cỡ lớn và hai mức giá.',
  featured: true,
  async build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const dark = '#14110f'
    const p = doc.page('Cà phê', { type: 'solid', color: dark })
    await p.photo({ name: 'Ảnh cà phê', file: 'cc0-cappuccino.webp', x: 640, y: 0, w: 1280, h: 1080, focusY: 0.6 })
    p.path({ name: 'Chuyển nền', d: rectPath(630, 0, 530, 1080), fill: { angle: 0, stops: [[0, '#14110fff'], [0.04, '#14110fff'], [1, '#14110f00']] } })
    p.text({ name: 'Tên quán', x: 130, y: 120, w: 700, text: 'Hiên Nhà', font: 'playfair', italic: true, size: 52, color: '#d9b98c', on: dark, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 124, y: 270, w: 900, text: 'Buổi sáng\nchậm lại.', font: 'playfair', weight: 600, size: 146, color: '#fbf6ee', on: dark, lh: 1.04, lines: 2 })
    p.rect({ name: 'Vạch', x: 132, y: 660, w: 90, h: 3, fill: '#d9b98c' })
    for (const [i, [item, price]] of [['Cappuccino', '45'], ['Latte bánh quy', '59']].entries()) {
      const y = 724 + i * 92
      p.text({ name: `Món ${i + 1}`, x: 130, y, w: 500, text: item, font: 'bevietnam', size: 46, color: '#fbf6ee', on: dark, lines: 1 })
      p.text({ name: `Giá ${i + 1}`, x: 640, y, w: 160, text: `${price}K`, font: 'bevietnam', weight: 600, size: 46, color: '#d9b98c', on: dark, align: 'right', lines: 1 })
    }
    p.text({ name: 'Giờ phục vụ', x: 130, y: 954, w: 700, text: 'Phục vụ từ 6:30 đến 10:30', font: 'bevietnam', size: 32, color: '#a99c8d', on: dark, lines: 1 })
    return doc
  },
}

const burger: TemplateDesign = {
  slug: 'featured-photo-burger-portrait',
  title: 'Burger nướng (ảnh thật)',
  category: 'featured',
  size: 'portrait',
  tags: ['burger', 'ảnh thật', 'đồ ăn nhanh'],
  description: 'Burger trên nền đen, chữ tiêu đề rất lớn và giá.',
  featured: true,
  async build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const black = '#0b0912'
    const p = doc.page('Burger', { type: 'solid', color: black })
    await p.photo({ name: 'Ảnh burger', file: 'pd-burger-black.webp', x: 0, y: 640, w: 1080, h: 880, focusX: 0.47, zoom: 1.02 })
    p.path({ name: 'Mờ mép trên', d: rectPath(0, 640, 1080, 220), fill: { angle: 90, stops: [[0, '#0b0912ff'], [1, '#0b091200']] } })
    p.path({ name: 'Mờ mép dưới', d: rectPath(0, 1380, 1080, 140), fill: { angle: 90, stops: [[0, '#0b091200'], [1, '#0b0912ff']] } })
    p.text({ name: 'Tên quán', x: 80, y: 110, w: 920, text: 'BẾP LỬA 36', font: 'oswald', weight: 500, size: 40, spacing: 420, color: '#e8a33d', on: black, align: 'center', lines: 1 })
    p.text({ name: 'Tiêu đề', x: 40, y: 220, w: 1000, text: 'BÒ NƯỚNG\nLỬA THAN', font: 'anton', size: 196, color: '#fdf7ec', on: black, align: 'center', lh: 1.12, lines: 2 })
    p.text({ name: 'Mô tả', x: 80, y: 1560, w: 920, text: 'Thịt bò xay tại bếp, xà lách giòn, sốt nhà làm', font: 'bevietnam', size: 36, color: '#c8bfb2', on: black, align: 'center', lines: 1 })
    p.text({ name: 'Giá', x: 80, y: 1650, w: 920, text: '69.000đ', font: 'anton', size: 120, color: '#e8a33d', on: black, align: 'center', lh: 1.2, lines: 1 })
    return doc
  },
}

const lunch: TemplateDesign = {
  slug: 'featured-photo-lunch-2k',
  title: 'Suất trưa (ảnh thật)',
  category: 'featured',
  size: '2k',
  tags: ['suất trưa', 'ảnh thật', 'nhà hàng', 'combo'],
  description: 'Ảnh đĩa ăn chiếm hơn nửa màn, cột chữ giấy kem bên phải.',
  async build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const paper = '#f4efe6'
    const ink = '#1d1a16'
    const p = doc.page('Suất trưa', { type: 'solid', color: paper })
    await p.photo({ name: 'Ảnh món', file: 'cc0-burger-plate.webp', x: 0, y: 0, w: 1560, h: 1440, focusX: 0.45 })
    p.text({ name: 'Tên quán', x: 1700, y: 150, w: 700, text: 'QUÁN NGÕ NHỎ', font: 'montserrat', weight: 600, size: 44, spacing: 260, color: '#8a4b23', on: paper, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 1692, y: 320, w: 780, text: 'Suất\ntrưa\nno lâu', font: 'playfair', weight: 700, size: 208, color: ink, on: paper, lh: 1.02, lines: 3 })
    p.text({ name: 'Thành phần', x: 1700, y: 1050, w: 780, text: 'Burger phô mai xanh, khoai chiên, sốt bơ', font: 'bevietnam', size: 38, color: '#5c5348', on: paper, lines: 1 })
    p.rect({ name: 'Vạch', x: 1700, y: 1150, w: 720, h: 3, fill: ink })
    p.text({ name: 'Giá', x: 1700, y: 1180, w: 400, text: '99K', font: 'montserrat', weight: 800, size: 130, color: ink, on: paper, lines: 1 })
    p.text({ name: 'Giờ', x: 2020, y: 1232, w: 400, text: '11:00 – 14:00', font: 'montserrat', weight: 500, size: 46, color: '#5c5348', on: paper, align: 'right', lines: 1 })
    return doc
  },
}

const banner: TemplateDesign = {
  slug: 'featured-photo-grill-banner',
  title: 'Dải quảng cáo món nướng (ảnh thật)',
  category: 'featured',
  size: 'banner',
  tags: ['dải ngang', 'ảnh thật', 'món nướng'],
  description: 'Dải ngang: ảnh bên trái, một câu và số điện thoại bên phải.',
  async build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 540, unit: 'px' })
    const green = '#17261f'
    const p = doc.page('Dải', { type: 'solid', color: green })
    await p.photo({ name: 'Ảnh món', file: 'cc0-burger-wide.webp', x: 0, y: 0, w: 1080, h: 540, focusX: 0.5, focusY: 0.55 })
    p.path({ name: 'Chuyển nền', d: rectPath(760, 0, 332, 540), fill: { angle: 0, stops: [[0, '#17261f00'], [0.95, '#17261fff'], [1, '#17261fff']] } })
    p.text({ name: 'Tên quán', x: 1140, y: 82, w: 680, text: 'Vườn Sau Kitchen', font: 'dancing', weight: 700, size: 56, color: '#d8c691', on: green, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 1136, y: 176, w: 720, text: 'Nướng tại bàn', font: 'playfair', weight: 600, size: 98, color: '#f6f1e4', on: green, lines: 1 })
    p.text({ name: 'Thông tin', x: 1140, y: 340, w: 700, text: 'Mở cửa 17:00 – 23:00', font: 'bevietnam', size: 38, color: '#f6f1e4', on: green, lines: 1 })
    p.text({ name: 'Đặt bàn', x: 1140, y: 404, w: 700, text: 'Đặt bàn 0900 000 000', font: 'bevietnam', weight: 700, size: 38, color: '#d8c691', on: green, lines: 1 })
    return doc
  },
}

export default [coffee, burger, lunch, banner]
