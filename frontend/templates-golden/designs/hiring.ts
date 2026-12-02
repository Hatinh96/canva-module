import { DocBuilder, type PageBuilder } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

/** Groups everything `draw` adds, so an illustration is one layer. */
function art(p: PageBuilder, name: string, draw: () => void): void {
  const from = p.objects.length
  draw()
  p.group(name, p.objects.slice(from))
}

/* ---------------------------------------------------------------- Barista, landscape */

const barista: TemplateDesign = {
  slug: 'hiring-barista-landscape',
  title: 'Tuyển pha chế và phục vụ',
  category: 'hiring',
  size: 'landscape',
  tags: ['tuyển dụng', 'pha chế', 'phục vụ', 'quán cà phê', 'hiring'],
  description: 'Tin tuyển dụng quán cà phê với hình tách cà phê lớn trên nền khung vòm xanh lá.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const cream = '#f5ecdb'
    const green = '#1f4a38'
    const rust = '#a8461f'
    const p = doc.page('Tuyển dụng', { type: 'solid', color: cream })

    p.path({ name: 'Khung vòm', d: 'M 1140 1080 V 460 A 340 340 0 0 1 1820 460 V 1080 Z', fill: green })
    art(p, 'Tách cà phê', () => {
      for (const [i, x] of [1390, 1480, 1570].entries()) {
        const top = i === 1 ? 230 : 290
        p.path({ name: 'Làn hơi', d: `M ${x} 500 C ${x - 55} 440 ${x + 55} ${top + 90} ${x} ${top}`, stroke: '#e9d9b8', strokeWidth: 18, round: true })
      }
      p.ellipse({ name: 'Đĩa lót', x: 1220, y: 820, w: 520, h: 100, fill: '#e9d9b8' })
      p.path({ name: 'Quai tách', d: 'M 1640 620 C 1770 600 1770 770 1620 780', stroke: '#fffaf0', strokeWidth: 38, round: true })
      p.path({ name: 'Thân tách', d: 'M 1300 570 H 1660 C 1660 760 1590 870 1480 870 C 1370 870 1300 760 1300 570 Z', fill: '#fffaf0' })
      p.ellipse({ name: 'Miệng tách', x: 1300, y: 535, w: 360, h: 72, fill: '#fffaf0' })
      p.ellipse({ name: 'Cà phê', x: 1320, y: 546, w: 320, h: 50, fill: '#6b3a1e' })
      p.path({ name: 'Lá latte', d: 'M 1420 571 C 1450 548 1510 548 1540 571 C 1510 592 1450 592 1420 571 Z', fill: '#d9b382' })
      p.path({ name: 'Dải trang trí', d: 'M 1316 680 C 1400 715 1560 715 1644 680 L 1634 725 C 1550 758 1410 758 1326 725 Z', fill: rust })
    })
    art(p, 'Hạt cà phê', () => {
      for (const [x, y, a] of [[1215, 975, -30], [1305, 1015, 25], [1690, 990, 40], [1760, 930, -15]] as const) {
        p.ellipse({ name: 'Hạt', x: x - 30, y: y - 42, w: 60, h: 84, fill: '#c98a4b', angle: a })
        p.path({ name: 'Rãnh hạt', d: `M ${x} ${y - 34} C ${x - 18} ${y - 10} ${x + 18} ${y + 10} ${x} ${y + 34}`, stroke: green, strokeWidth: 6, round: true, angle: a })
      }
    })

    p.text({ name: 'Tên quán', x: 120, y: 80, w: 700, text: 'Quán Mầm Nắng', font: 'fraunces', weight: 700, italic: true, size: 46, color: green, on: cream, lines: 1 })
    p.rect({ name: 'Nhãn', x: 120, y: 180, w: 420, h: 72, radius: 36, fill: rust })
    p.text({ name: 'Chữ nhãn', x: 120, y: 196, w: 420, text: 'ĐANG TUYỂN DỤNG', font: 'inter', weight: 800, size: 32, color: '#ffffff', on: rust, align: 'center', lines: 1 })
    p.text({ name: 'Tiêu đề', x: 116, y: 288, w: 1000, text: 'Pha chế &\nphục vụ', font: 'fraunces', weight: 800, size: 150, color: green, on: cream, lh: 1.02, lines: 2 })

    const rows = [
      ['clock', 'Ca 6 giờ, được chọn lịch linh hoạt'],
      ['briefcase', 'Thu nhập 25.000 – 32.000 đ mỗi giờ'],
      ['cap', 'Chưa có kinh nghiệm sẽ được đào tạo'],
    ] as const
    rows.forEach(([icon, text], i) => {
      const y = 676 + i * 84
      p.circle({ name: `Nền biểu tượng ${i + 1}`, cx: 150, cy: y + 25, r: 32, fill: green })
      p.icon({ name: `Biểu tượng ${i + 1}`, icon, x: 132, y: y + 7, size: 36, color: cream })
      p.text({ name: `Quyền lợi ${i + 1}`, x: 206, y, w: 880, text, font: 'inter', weight: 600, size: 40, color: '#2b2a25', on: cream, lines: 1 })
    })

    p.rect({ name: 'Đường kẻ', x: 120, y: 932, w: 920, h: 3, fill: '#d5c6a6' })
    p.text({ name: 'Liên hệ', x: 120, y: 958, w: 960, text: 'Nộp hồ sơ tại quầy hoặc gọi 0900 000 000', font: 'inter', weight: 700, size: 40, color: rust, on: cream, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Retail, portrait */

const retail: TemplateDesign = {
  slug: 'hiring-retail-portrait',
  title: 'Tuyển nhân viên bán hàng',
  category: 'hiring',
  size: 'portrait',
  tags: ['tuyển dụng', 'bán hàng', 'cửa hàng', 'thu ngân', 'hiring'],
  description: 'Thẻ nhân viên treo dây trên nền xanh dương, quyền lợi và số điện thoại ở nửa dưới.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const blue = '#2138b8'
    const ink = '#141b46'
    const coral = '#c73a24'
    const p = doc.page('Tuyển dụng', { type: 'solid', color: blue })

    p.circle({ name: 'Vòng trang trí trái', cx: 60, cy: 560, r: 230, fill: '#2b45cc' })
    p.circle({ name: 'Vòng trang trí phải', cx: 1010, cy: 230, r: 170, fill: '#2b45cc' })
    art(p, 'Thẻ nhân viên', () => {
      p.polygon({ name: 'Dây trái', points: [[300, 0], [370, 0], [545, 220], [495, 250]], fill: '#ffc83d' })
      p.polygon({ name: 'Dây phải', points: [[710, 0], [780, 0], [585, 250], [535, 220]], fill: '#f0b21f' })
      p.rect({ name: 'Kẹp thẻ', x: 495, y: 210, w: 90, h: 80, radius: 14, fill: '#d7dcf2' })
      p.rect({ name: 'Mặt thẻ', x: 305, y: 270, w: 470, h: 560, radius: 40, fill: '#ffffff', shadow: { color: '#0b145059', blur: 50, offsetX: 0, offsetY: 24 } })
      p.rect({ name: 'Khe kẹp', x: 485, y: 296, w: 110, h: 22, radius: 11, fill: blue })
      p.circle({ name: 'Nền ảnh', cx: 540, cy: 485, r: 130, fill: '#ffe3a1' })
      p.path({ name: 'Vai áo', d: 'M 445 574 C 455 505 495 490 540 490 C 585 490 625 505 635 574 C 580 628 500 628 445 574 Z', fill: coral })
      p.circle({ name: 'Đầu', cx: 540, cy: 442, r: 58, fill: '#f2b08a' })
      p.path({ name: 'Tóc', d: 'M 480 448 C 470 380 510 366 545 368 C 600 372 614 412 600 458 C 590 425 560 418 535 400 C 520 425 500 435 480 448 Z', fill: ink })
    })
    p.text({ name: 'Chức danh thẻ', x: 305, y: 645, w: 470, text: 'BẠN?', font: 'jakarta', weight: 800, size: 76, color: ink, on: '#ffffff', align: 'center', lines: 1 })
    p.rect({ name: 'Vạch thẻ dài', x: 400, y: 762, w: 280, h: 16, radius: 8, fill: '#c9cfee' })
    p.rect({ name: 'Vạch thẻ ngắn', x: 450, y: 792, w: 180, h: 16, radius: 8, fill: '#dfe3f6' })

    p.text({ name: 'Dòng dẫn', x: 80, y: 890, w: 920, text: 'Cửa hàng Nhà Mây tuyển', font: 'inter', weight: 600, size: 44, color: '#ffd467', on: blue, align: 'center', lines: 1 })
    p.text({ name: 'Tiêu đề', x: 60, y: 960, w: 960, text: 'NHÂN VIÊN\nBÁN HÀNG', font: 'jakarta', weight: 800, size: 118, color: '#ffffff', on: blue, align: 'center', lh: 1.08, lines: 2 })

    p.rect({ name: 'Tấm trắng', x: 0, y: 1275, w: 1080, h: 700, radius: 60, fill: '#ffffff' })
    const rows = ['Lương cứng 6 – 8 triệu và thưởng', 'Xoay ca sáng hoặc ca chiều', 'Đóng bảo hiểm sau thử việc']
    rows.forEach((text, i) => {
      const y = 1355 + i * 96
      p.circle({ name: `Nền dấu ${i + 1}`, cx: 122, cy: y + 27, r: 32, fill: '#e4e8fb' })
      p.icon({ name: `Dấu chọn ${i + 1}`, icon: 'check', x: 102, y: y + 7, size: 40, color: blue, width: 6 })
      p.text({ name: `Quyền lợi ${i + 1}`, x: 182, y, w: 840, text, font: 'inter', weight: 600, size: 45, color: ink, on: '#ffffff', lines: 1 })
    })
    p.rect({ name: 'Nút gọi', x: 90, y: 1645, w: 900, h: 150, radius: 75, fill: coral })
    p.icon({ name: 'Biểu tượng điện thoại', icon: 'phone', x: 248, y: 1686, size: 68, color: '#ffffff' })
    p.text({ name: 'Số điện thoại', x: 344, y: 1679, w: 520, text: '0900 000 000', font: 'jakarta', weight: 800, size: 68, color: '#ffffff', on: coral, align: 'left', lines: 1 })
    p.text({ name: 'Ghi chú', x: 80, y: 1816, w: 920, text: 'Phỏng vấn ngay tại cửa hàng', font: 'inter', size: 34, color: '#4a5278', on: '#ffffff', align: 'center', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Tech roles, 2k */

const team: TemplateDesign = {
  slug: 'hiring-team-roles-2k',
  title: 'Tuyển ba vị trí cho đội ngũ',
  category: 'hiring',
  size: '2k',
  tags: ['tuyển dụng', 'công nghệ', 'lập trình', 'thiết kế', 'kỹ thuật', 'văn phòng'],
  description: 'Ba thẻ vị trí tuyển dụng có biểu tượng riêng và mã QR ứng tuyển trên nền xanh đêm.',
  async build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const night = '#10142e'
    const card = '#1c2248'
    const lime = '#c8f560'
    const violet = '#a99bff'
    const peach = '#ffab8a'
    const soft = '#c3c8ea'
    const p = doc.page('Tuyển dụng', { type: 'solid', color: night })

    p.text({ name: 'Tên công ty', x: 140, y: 110, w: 900, text: 'XƯỞNG SỐ ÁNH SAO', font: 'inter', weight: 800, size: 46, color: lime, on: night, spacing: 120, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 134, y: 200, w: 1850, text: 'Về đội mình,\ncùng làm điều hay', font: 'jakarta', weight: 800, size: 158, color: '#ffffff', on: night, lh: 1.08, lines: 2 })

    p.rect({ name: 'Khung QR', x: 1960, y: 110, w: 460, h: 480, radius: 36, fill: '#ffffff' })
    await p.qr({ name: 'Mã QR ứng tuyển', x: 2040, y: 150, size: 300, spec: { text: 'https://anhsao.example/tuyendung', fg: night, bg: '#ffffff' } })
    p.text({ name: 'Chú thích QR', x: 1960, y: 484, w: 460, text: 'Quét để ứng tuyển', font: 'inter', weight: 700, size: 44, color: night, on: '#ffffff', align: 'center', lines: 1 })

    const roles = [
      { title: 'Lập trình viên', line1: 'Web và ứng dụng', line2: '18 – 30 triệu', color: lime },
      { title: 'Thiết kế đồ họa', line1: 'Ảnh và video quảng cáo', line2: '12 – 20 triệu', color: violet },
      { title: 'Kỹ thuật lắp đặt', line1: 'Màn hình tại cửa hàng', line2: '10 – 15 triệu', color: peach },
    ]
    roles.forEach((role, i) => {
      const x = 140 + i * 775
      p.rect({ name: `Thẻ ${i + 1}`, x, y: 660, w: 730, h: 560, radius: 40, fill: card })
      p.rect({ name: `Ô biểu tượng ${i + 1}`, x: x + 60, y: 720, w: 180, h: 180, radius: 40, fill: role.color })
      const cx = x + 150
      const cy = 810
      art(p, `Biểu tượng vị trí ${i + 1}`, () => {
        if (i === 0) {
          p.path({ name: 'Dấu ngoặc', d: `M ${cx - 30} ${cy - 40} L ${cx - 66} ${cy} L ${cx - 30} ${cy + 40} M ${cx + 30} ${cy - 40} L ${cx + 66} ${cy} L ${cx + 30} ${cy + 40}`, stroke: night, strokeWidth: 14, round: true })
          p.path({ name: 'Gạch chéo', d: `M ${cx + 12} ${cy - 54} L ${cx - 12} ${cy + 54}`, stroke: night, strokeWidth: 14, round: true })
        } else if (i === 1) {
          p.path({ name: 'Ngòi bút', d: `M ${cx} ${cy - 66} L ${cx + 46} ${cy + 8} L ${cx + 26} ${cy + 42} H ${cx - 26} L ${cx - 46} ${cy + 8} Z`, fill: night })
          p.path({ name: 'Rãnh ngòi', d: `M ${cx} ${cy - 60} V ${cy - 4}`, stroke: role.color, strokeWidth: 8, round: true })
          p.circle({ name: 'Lỗ ngòi', cx, cy: cy + 4, r: 12, fill: role.color })
          p.rect({ name: 'Đế bút', x: cx - 34, y: cy + 52, w: 68, h: 18, radius: 6, fill: night })
        } else {
          p.rect({ name: 'Màn hình', x: cx - 66, y: cy - 52, w: 132, h: 86, radius: 10, fill: night })
          p.rect({ name: 'Mặt kính', x: cx - 54, y: cy - 40, w: 108, h: 62, radius: 4, fill: role.color })
          p.polygon({ name: 'Nút phát', points: [[cx - 14, cy - 29], [cx + 22, cy - 9], [cx - 14, cy + 11]], fill: night })
          p.rect({ name: 'Chân màn', x: cx - 9, y: cy + 32, w: 18, h: 24, fill: night })
          p.rect({ name: 'Đế màn', x: cx - 40, y: cy + 52, w: 80, h: 14, radius: 7, fill: night })
        }
      })
      p.text({ name: `Vị trí ${i + 1}`, x: x + 60, y: 950, w: 640, text: role.title, font: 'jakarta', weight: 800, size: 66, color: '#ffffff', on: card, lines: 1 })
      p.text({ name: `Mô tả ${i + 1}`, x: x + 60, y: 1048, w: 640, text: role.line1, font: 'inter', size: 44, color: soft, on: card, lines: 1 })
      p.text({ name: `Mức lương ${i + 1}`, x: x + 60, y: 1115, w: 640, text: role.line2, font: 'inter', weight: 800, size: 48, color: role.color, on: card, lines: 1 })
    })

    p.rect({ name: 'Đường kẻ', x: 140, y: 1275, w: 2280, h: 3, fill: '#30386a' })
    p.icon({ name: 'Biểu tượng thư', icon: 'mail', x: 140, y: 1305, size: 56, color: lime })
    p.text({ name: 'Thư nhận hồ sơ', x: 220, y: 1303, w: 1000, text: 'tuyendung@anhsao.example', font: 'inter', weight: 600, size: 46, color: '#ffffff', on: night, lines: 1 })
    p.text({ name: 'Hạn nộp', x: 1520, y: 1303, w: 900, text: 'Nhận hồ sơ đến ngày 31/12', font: 'inter', weight: 600, size: 46, color: soft, on: night, align: 'right', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Kitchen, square */

const kitchen: TemplateDesign = {
  slug: 'hiring-kitchen-square',
  title: 'Tuyển phụ bếp',
  category: 'hiring',
  size: 'square',
  tags: ['tuyển dụng', 'phụ bếp', 'nhà hàng', 'quán ăn', 'đầu bếp'],
  description: 'Mũ đầu bếp lớn trên nền đỏ cà chua, thu nhập và số liên hệ ở dải kem phía dưới.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const red = '#b8321f'
    const cream = '#fff3dc'
    const brown = '#3a1b12'
    const p = doc.page('Tuyển dụng', { type: 'solid', color: red })

    p.circle({ name: 'Nền tròn', cx: 540, cy: 270, r: 218, fill: '#a32a19' })
    art(p, 'Mũ đầu bếp và dụng cụ', () => {
      // whisk, left
      p.path({ name: 'Lồng đánh trứng', d: 'M 215 300 C 135 260 140 120 215 105 C 290 120 295 260 215 300 Z M 215 300 C 180 230 182 140 215 105 C 248 140 250 230 215 300', stroke: '#ffd27a', strokeWidth: 10, round: true, angle: -18 })
      p.rect({ name: 'Cán đánh trứng', x: 252, y: 295, w: 30, h: 140, radius: 15, fill: '#ffd27a', angle: -18 })
      // spoon, right
      p.ellipse({ name: 'Lòng muỗng', x: 815, y: 95, w: 110, h: 160, fill: '#ffd27a', angle: 18 })
      p.rect({ name: 'Cán muỗng', x: 825, y: 240, w: 30, h: 190, radius: 15, fill: '#ffd27a', angle: 18 })
      // hat
      p.circle({ name: 'Phồng trái', cx: 435, cy: 235, r: 88, fill: '#ffffff' })
      p.circle({ name: 'Phồng phải', cx: 645, cy: 235, r: 88, fill: '#ffffff' })
      p.circle({ name: 'Phồng giữa', cx: 540, cy: 188, r: 112, fill: '#ffffff' })
      p.path({ name: 'Thân mũ', d: 'M 430 250 H 650 L 636 380 H 444 Z', fill: '#ffffff' })
      p.path({ name: 'Nếp mũ', d: 'M 492 295 L 497 366 M 540 280 V 366 M 588 295 L 583 366', stroke: '#e6d9c4', strokeWidth: 10, round: true })
      p.rect({ name: 'Vành mũ', x: 436, y: 380, w: 208, h: 56, radius: 14, fill: cream })
    })

    p.text({ name: 'Tiêu đề', x: 54, y: 500, w: 972, text: 'TUYỂN PHỤ BẾP', font: 'nunito', weight: 900, size: 108, color: '#ffffff', on: red, align: 'center', lines: 1 })
    p.text({ name: 'Mô tả', x: 54, y: 645, w: 972, text: 'Bếp Cơm Nhà Lá cần thêm 3 bạn', font: 'inter', weight: 600, size: 44, color: '#ffe3d6', on: red, align: 'center', lines: 1 })

    p.rect({ name: 'Dải kem', x: 0, y: 750, w: 1080, h: 330, fill: cream })
    p.text({ name: 'Nhãn thu nhập', x: 70, y: 795, w: 450, text: 'THU NHẬP', font: 'inter', weight: 800, size: 34, color: '#8a4b33', on: cream, spacing: 80, lines: 1 })
    p.text({ name: 'Mức thu nhập', x: 70, y: 842, w: 450, text: '7 – 9 triệu', font: 'nunito', weight: 900, size: 70, color: red, on: cream, lines: 1 })
    p.rect({ name: 'Vạch chia', x: 540, y: 800, w: 4, h: 135, fill: '#e8cfae' })
    p.text({ name: 'Nhãn ca làm', x: 590, y: 795, w: 430, text: 'CA LÀM', font: 'inter', weight: 800, size: 34, color: '#8a4b33', on: cream, spacing: 80, lines: 1 })
    p.text({ name: 'Giờ ca làm', x: 590, y: 842, w: 430, text: '8 giờ/ngày', font: 'nunito', weight: 900, size: 70, color: brown, on: cream, lines: 1 })
    p.rect({ name: 'Nền liên hệ', x: 70, y: 950, w: 940, h: 74, radius: 37, fill: brown })
    p.text({ name: 'Liên hệ', x: 70, y: 964, w: 940, text: 'Bao cơm ca · Gọi 0900 000 000', font: 'inter', weight: 700, size: 38, color: cream, on: brown, align: 'center', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Delivery drivers, landscape */

const delivery: TemplateDesign = {
  slug: 'hiring-delivery-driver-landscape',
  title: 'Tuyển tài xế giao hàng',
  category: 'hiring',
  size: 'landscape',
  tags: ['tuyển dụng', 'giao hàng', 'tài xế', 'shipper', 'xe máy'],
  description: 'Xe máy giao hàng chạy trên dải đường, nền vàng với mức thu nhập nổi bật.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const yellow = '#ffc62e'
    const ink = '#1d1d2b'
    const teal = '#0f7c70'
    const p = doc.page('Tuyển dụng', { type: 'solid', color: yellow })

    p.circle({ name: 'Mặt trời', cx: 1470, cy: 470, r: 400, fill: '#ffd766' })
    p.rect({ name: 'Mặt đường', x: 0, y: 860, w: 1920, h: 220, fill: ink })
    for (let i = 0; i < 8; i++) p.rect({ name: `Vạch đường ${i + 1}`, x: 60 + i * 245, y: 962, w: 130, h: 16, radius: 8, fill: '#ffffff' })

    art(p, 'Xe giao hàng', () => {
      p.path({ name: 'Vệt gió', d: 'M 1010 610 H 1100 M 960 680 H 1080 M 1020 750 H 1095', stroke: ink, strokeWidth: 14, round: true })
      for (const cx of [1250, 1700]) {
        p.circle({ name: 'Lốp', cx, cy: 775, r: 95, fill: ink })
        p.circle({ name: 'Mâm', cx, cy: 775, r: 46, fill: '#ffffff' })
        p.circle({ name: 'Trục', cx, cy: 775, r: 16, fill: ink })
      }
      p.rect({ name: 'Thùng hàng', x: 1130, y: 440, w: 230, h: 210, radius: 24, fill: teal })
      p.rect({ name: 'Nắp thùng', x: 1130, y: 440, w: 230, h: 55, radius: 20, fill: '#0a5f56' })
      p.path({ name: 'Dấu thùng', d: 'M 1205 575 L 1235 605 L 1290 545', stroke: '#ffffff', strokeWidth: 16, round: true })
      p.path({ name: 'Thân xe', d: 'M 1140 745 C 1140 665 1190 650 1260 650 H 1450 C 1470 650 1475 740 1520 740 H 1580 L 1640 545 L 1695 560 C 1680 630 1700 665 1760 705 L 1740 735 C 1690 705 1650 715 1610 790 H 1370 C 1350 700 1220 680 1140 745 Z', fill: '#d9402b' })
      p.rect({ name: 'Yên xe', x: 1310, y: 622, w: 180, h: 38, radius: 19, fill: ink })
      p.path({ name: 'Tay lái', d: 'M 1668 560 L 1640 485 H 1590', stroke: ink, strokeWidth: 20, round: true })
      p.circle({ name: 'Đèn xe', cx: 1700, cy: 578, r: 24, fill: '#fff3c4' })
      // rider
      p.path({ name: 'Chân người lái', d: 'M 1420 615 L 1545 625 L 1565 735', stroke: ink, strokeWidth: 52, round: true })
      p.path({ name: 'Thân người lái', d: 'M 1418 600 L 1470 450', stroke: teal, strokeWidth: 96, round: true })
      p.path({ name: 'Tay người lái', d: 'M 1478 462 L 1530 535 L 1600 487', stroke: '#0a5f56', strokeWidth: 36, round: true })
      p.circle({ name: 'Đầu', cx: 1505, cy: 360, r: 58, fill: '#eaa57d' })
      p.path({ name: 'Mũ bảo hiểm', d: 'M 1436 366 C 1436 262 1574 262 1576 354 L 1500 358 L 1478 388 H 1446 Z', fill: '#ffffff' })
      p.path({ name: 'Sọc mũ', d: 'M 1452 320 C 1480 288 1530 286 1558 312', stroke: '#d9402b', strokeWidth: 14, round: true })
    })

    p.rect({ name: 'Nhãn', x: 110, y: 90, w: 520, h: 76, radius: 38, fill: ink })
    p.text({ name: 'Chữ nhãn', x: 110, y: 108, w: 520, text: 'NHẬN VIỆC NGAY', font: 'inter', weight: 800, size: 34, color: yellow, on: ink, align: 'center', spacing: 60, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 104, y: 205, w: 1000, text: 'TUYỂN TÀI XẾ\nGIAO HÀNG', font: 'jakarta', weight: 800, size: 112, color: ink, on: [yellow, '#ffd766'], lh: 1.1, lines: 2 })
    p.text({ name: 'Thu nhập', x: 110, y: 500, w: 900, text: 'Đến 12 triệu/tháng', font: 'jakarta', weight: 800, size: 72, color: '#9c2414', on: yellow, lines: 1 })
    p.text({ name: 'Điều kiện', x: 110, y: 625, w: 860, text: 'Có xe máy và bằng lái A1\nGiao trong bán kính 5 km', font: 'inter', weight: 600, size: 42, color: ink, on: yellow, lh: 1.4, lines: 2 })
    p.rect({ name: 'Nền số điện thoại', x: 110, y: 775, w: 640, h: 130, radius: 28, fill: '#ffffff', shadow: { color: '#00000040', blur: 30, offsetX: 0, offsetY: 12 } })
    p.icon({ name: 'Biểu tượng điện thoại', icon: 'phone', x: 150, y: 810, size: 60, color: teal })
    p.text({ name: 'Số điện thoại', x: 230, y: 801, w: 500, text: '0900 000 000', font: 'jakarta', weight: 800, size: 64, color: ink, on: '#ffffff', align: 'center', lines: 1 })
    return doc
  },
}

export default [barista, retail, team, kitchen, delivery]
