/** Event templates: typographic posters, each with at most one simple geometric idea. */
import { circlePath, DocBuilder } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

/* ---------------------------------------------------------------- Music night: six strings, one plucked */

const music: TemplateDesign = {
  slug: 'event-music-night-portrait',
  title: 'Đêm nhạc Acoustic',
  category: 'event',
  size: 'portrait',
  tags: ['sự kiện', 'đêm nhạc', 'acoustic', 'quán cà phê', 'music'],
  description: 'Áp phích chữ trên nền đất nung với sáu sợi dây đàn, một dây đang rung.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const rust = '#a63e1f'
    const cream = '#f8ecd8'
    const p = doc.page('Đêm nhạc', { type: 'solid', color: rust })

    p.text({ name: 'Dòng đầu', x: 80, y: 96, w: 920, text: 'Quán Sương Mai giới thiệu', font: 'bevietnam', size: 36, color: cream, on: rust, lines: 1 })
    p.rect({ name: 'Kẻ đầu', x: 80, y: 172, w: 920, h: 3, fill: cream })
    p.text({ name: 'Tiêu đề', x: 70, y: 230, w: 960, text: 'Đêm\nnhạc', font: 'playfair', italic: true, weight: 500, size: 300, color: cream, on: rust, lh: 1, lines: 2 })
    p.text({ name: 'Tiêu đề phụ', x: 80, y: 940, w: 920, text: 'ACOUSTIC', font: 'montserrat', weight: 300, size: 118, spacing: 160, color: cream, on: rust, lines: 1 })

    const strings = [0, 1, 2, 3, 4, 5].map((i) => {
      const y = 1130 + i * 42
      return i === 3 ? `M 0 ${y} C 360 ${y} 420 ${y - 30} 540 ${y - 30} C 660 ${y - 30} 720 ${y} 1080 ${y} M 0 ${y} C 360 ${y} 420 ${y + 30} 540 ${y + 30} C 660 ${y + 30} 720 ${y} 1080 ${y}` : `M 0 ${y} H 1080`
    })
    p.path({ name: 'Dây đàn', d: strings.join(' '), stroke: cream, strokeWidth: 3 })

    p.text({ name: 'Ngày', x: 72, y: 1430, w: 520, text: '19.12', font: 'playfair', weight: 500, size: 180, color: cream, on: rust, lines: 1 })
    p.text({ name: 'Giờ', x: 620, y: 1478, w: 380, text: 'Thứ Bảy\ntừ 19:30', font: 'bevietnam', weight: 500, size: 52, color: cream, on: rust, align: 'right', lh: 1.3, lines: 2 })
    p.rect({ name: 'Kẻ cuối', x: 80, y: 1690, w: 920, h: 3, fill: cream })
    p.text({ name: 'Giá vé', x: 80, y: 1730, w: 920, text: 'Vé 90.000₫ kèm một đồ uống', font: 'bevietnam', weight: 700, size: 44, color: cream, on: rust, lines: 1 })
    p.text({ name: 'Địa chỉ', x: 80, y: 1806, w: 920, text: 'Tầng 2, 18 đường Hoa Sữa  /  0900 000 000', font: 'bevietnam', size: 34, color: cream, on: rust, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Football: fixture board */

const football: TemplateDesign = {
  slug: 'event-football-night-2k',
  title: 'Xem bóng đá trực tiếp',
  category: 'event',
  size: '2k',
  tags: ['sự kiện', 'bóng đá', 'trực tiếp', 'quán', 'football'],
  description: 'Bảng đối đầu hai đội bằng chữ lớn trên nền sân cỏ, giờ phát sóng và ưu đãi.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const field = '#0d3b2a'
    const white = '#f4f6f0'
    const lime = '#cdee4a'
    const p = doc.page('Bóng đá', { type: 'solid', color: field })

    p.path({ name: 'Vạch sân', d: `M 1280 300 V 410 M 1280 800 V 960 ${circlePath(1280, 605, 195)}`, stroke: '#3d7059', strokeWidth: 6 })

    p.rect({ name: 'Ô trực tiếp', x: 140, y: 110, w: 330, h: 90, fill: lime })
    p.text({ name: 'Chữ trực tiếp', x: 140, y: 130, w: 330, text: 'TRỰC TIẾP', font: 'oswald', weight: 600, size: 44, spacing: 120, color: field, on: lime, align: 'center', lines: 1 })
    p.text({ name: 'Giải đấu', x: 1220, y: 122, w: 1200, text: 'Đêm chung kết, cổ vũ hết mình', font: 'bevietnam', size: 50, color: white, on: field, align: 'right', lines: 1 })
    p.rect({ name: 'Kẻ trên', x: 140, y: 260, w: 2280, h: 3, fill: '#3d7059' })

    p.text({ name: 'Đội nhà', x: 100, y: 372, w: 960, text: 'RỒNG\nXANH', font: 'anton', size: 270, color: white, on: field, align: 'center', lh: 1.08, lines: 2 })
    p.text({ name: 'Đội khách', x: 1500, y: 372, w: 960, text: 'HỔ\nCAM', font: 'anton', size: 270, color: white, on: field, align: 'center', lh: 1.08, lines: 2 })
    p.rect({ name: 'Màu đội nhà', x: 440, y: 1018, w: 280, h: 18, fill: '#3b82e8' })
    p.rect({ name: 'Màu đội khách', x: 1840, y: 1018, w: 280, h: 18, fill: '#f28a1c' })
    p.text({ name: 'Đấu', x: 1130, y: 540, w: 300, text: 'VS', font: 'oswald', weight: 300, size: 110, color: lime, on: field, align: 'center', lines: 1 })

    p.rect({ name: 'Dải thông tin', x: 0, y: 1100, w: 2560, h: 340, fill: white })
    const info = (name: string, x: number, w: number, label: string, value: string): void => {
      p.text({ name: `Nhãn ${name}`, x, y: 1166, w, text: label, font: 'bevietnam', size: 44, color: '#4c5a52', on: white, lines: 1 })
      p.text({ name, x, y: 1240, w, text: value, font: 'oswald', weight: 600, size: 100, color: field, on: white, lines: 1 })
    }
    info('Giờ phát', 140, 780, 'Thứ Bảy 12.12', '20:00')
    info('Địa điểm', 920, 640, 'Tại quán', 'Sân Cỏ 7')
    info('Ưu đãi', 1640, 800, 'Đặt bàn trước 18:00', 'Tặng đĩa mồi')
    p.rect({ name: 'Vạch chia 1', x: 840, y: 1170, w: 3, h: 200, fill: '#b7c0b8' })
    p.rect({ name: 'Vạch chia 2', x: 1560, y: 1170, w: 3, h: 200, fill: '#b7c0b8' })
    return doc
  },
}

/* ---------------------------------------------------------------- Pottery: rings of a thrown pot, seen from above */

const pottery: TemplateDesign = {
  slug: 'event-pottery-workshop-landscape',
  title: 'Workshop làm gốm',
  category: 'event',
  size: 'landscape',
  tags: ['sự kiện', 'workshop', 'gốm', 'thủ công', 'cuối tuần'],
  description: 'Những vòng gốm trên bàn xoay vẽ bằng nét, lịch học và học phí kẻ dòng.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const clay = '#e9dfd0'
    const earth = '#8f4a2e'
    const ink = '#33241b'
    const p = doc.page('Workshop gốm', { type: 'solid', color: clay })

    p.rect({ name: 'Mảng đất nung', x: 1160, y: 0, w: 760, h: 1080, fill: earth })
    // Slightly uneven spacing and centres, the way throwing rings sit on a pot.
    const rings: [number, number, number][] = [[1540, 540, 300], [1538, 538, 272], [1536, 536, 232], [1534, 535, 214], [1533, 533, 168], [1531, 532, 118], [1530, 531, 102], [1529, 530, 52]]
    p.path({ name: 'Vòng gốm', d: rings.map(([x, y, rr]) => circlePath(x, y, rr)).join(' '), stroke: '#f1dfc9', strokeWidth: 3 })

    p.text({ name: 'Dòng đầu', x: 130, y: 100, w: 940, text: 'Xưởng gốm Đất Lành', font: 'lora', italic: true, size: 42, color: earth, on: clay, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 124, y: 220, w: 980, text: 'Tự tay làm\nmột chiếc cốc', font: 'lora', weight: 500, size: 130, color: ink, on: clay, lh: 1.12, lines: 2 })
    p.text({ name: 'Mô tả', x: 130, y: 574, w: 940, text: 'Nặn, trang trí và mang tác phẩm về nhà', font: 'bevietnam', size: 36, color: '#6b5547', on: clay, lines: 1 })

    const rows = [
      ['Ngày', 'Chủ Nhật, 13 tháng 12'],
      ['Giờ', '09:00 – 11:30, lớp 10 người'],
      ['Học phí', '350.000₫, gồm đất và nung'],
    ] as const
    rows.forEach(([label, value], i) => {
      const y = 656 + i * 90
      p.rect({ name: `Kẻ dòng ${i + 1}`, x: 130, y, w: 900, h: 2, fill: '#b9a48f' })
      p.text({ name: `Mục ${i + 1}`, x: 130, y: y + 28, w: 200, text: label, font: 'bevietnam', size: 34, color: '#6b5547', on: clay, lines: 1 })
      p.text({ name: `Chi tiết ${i + 1}`, x: 340, y: y + 24, w: 690, text: value, font: 'bevietnam', weight: 600, size: 38, color: ink, on: clay, lines: 1 })
    })
    p.rect({ name: 'Kẻ cuối', x: 130, y: 926, w: 900, h: 2, fill: '#b9a48f' })
    p.text({ name: 'Nhãn đăng ký', x: 130, y: 972, w: 400, text: 'Giữ chỗ qua điện thoại', font: 'bevietnam', size: 32, color: '#6b5547', on: clay, lines: 1 })
    p.text({ name: 'Số điện thoại', x: 560, y: 956, w: 470, text: '0900 000 000', font: 'lora', weight: 600, size: 54, color: earth, on: clay, align: 'right', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Seminar: grid */

const seminar: TemplateDesign = {
  slug: 'event-seminar-digital-square',
  title: 'Hội thảo bán hàng thời số',
  category: 'event',
  size: 'square',
  tags: ['sự kiện', 'hội thảo', 'seminar', 'kinh doanh', 'chuyển đổi số'],
  description: 'Lưới chữ rõ ràng trên nền xanh đậm, ngày giờ lớn và mã QR đăng ký.',
  async build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const blue = '#1b2f9c'
    const white = '#ffffff'
    const pale = '#c4ccf2'
    const ink = '#0d1445'
    const p = doc.page('Hội thảo', { type: 'solid', color: blue })

    p.text({ name: 'Loại sự kiện', x: 72, y: 72, w: 936, text: 'Hội thảo miễn phí cho chủ cửa hàng', font: 'inter', weight: 500, size: 36, color: pale, on: blue, lines: 1 })
    p.rect({ name: 'Kẻ đầu', x: 72, y: 146, w: 936, h: 3, fill: white })
    p.text({ name: 'Chủ đề', x: 66, y: 190, w: 960, text: 'Bán hàng\nthời công\nnghệ số', font: 'inter', weight: 700, size: 136, spacing: -20, color: white, on: blue, lh: 1.04, lines: 3 })

    p.rect({ name: 'Nền dưới', x: 0, y: 700, w: 1080, h: 380, fill: white })
    p.text({ name: 'Ngày', x: 68, y: 740, w: 600, text: '17.12', font: 'inter', weight: 300, size: 150, color: blue, on: white, lines: 1 })
    p.text({ name: 'Giờ', x: 72, y: 924, w: 620, text: 'Thứ Năm, 14:00 – 17:00', font: 'inter', weight: 600, size: 40, color: ink, on: white, lines: 1 })
    p.text({ name: 'Địa điểm', x: 72, y: 984, w: 620, text: 'Hội trường Sen, tầng 3', font: 'inter', size: 36, color: '#4a5075', on: white, lines: 1 })
    await p.qr({ name: 'Mã QR đăng ký', x: 768, y: 740, size: 240, spec: { text: 'https://hoithao.example/dang-ky', fg: ink, bg: white } })
    p.text({ name: 'Chữ dưới mã', x: 738, y: 996, w: 300, text: 'Quét để giữ chỗ', font: 'inter', weight: 600, size: 32, color: ink, on: white, align: 'center', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Members' day: huge date, three columns */

const members: TemplateDesign = {
  slug: 'event-member-day-landscape',
  title: 'Ngày hội thành viên',
  category: 'event',
  size: 'landscape',
  tags: ['sự kiện', 'thành viên', 'tri ân', 'khách hàng', 'quà tặng'],
  description: 'Ngày diễn ra cỡ rất lớn và ba quyền lợi thành viên chia cột.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const plum = '#35143f'
    const coral = '#ff8a70'
    const cream = '#fbeee4'
    const soft = '#cdb5d3'
    const p = doc.page('Ngày hội thành viên', { type: 'solid', color: plum })

    p.text({ name: 'Dòng đầu', x: 110, y: 100, w: 900, text: 'Tri ân khách hàng thân thiết', font: 'bevietnam', size: 38, color: soft, on: plum, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 104, y: 196, w: 980, text: 'Ngày hội\nthành viên', font: 'fraunces', weight: 400, size: 164, color: cream, on: plum, lh: 1.04, lines: 2 })
    p.text({ name: 'Ngày', x: 1100, y: 110, w: 724, text: '20\n12', font: 'anton', size: 270, color: coral, on: plum, align: 'right', lh: 1, lines: 2 })

    p.rect({ name: 'Kẻ', x: 110, y: 760, w: 1710, h: 3, fill: soft })
    const perks = [
      ['Nhân đôi điểm', 'Cho mọi hóa đơn trong ngày'],
      ['Quà tại quầy', 'Cho 200 thành viên đến sớm'],
      ['Bốc thăm may mắn', 'Công bố lúc 18:00'],
    ] as const
    perks.forEach(([title, detail], i) => {
      const x = 110 + i * 590
      p.text({ name: `Quyền lợi ${i + 1}`, x, y: 812, w: 540, text: title, font: 'fraunces', weight: 600, size: 56, color: cream, on: plum, lines: 1 })
      p.text({ name: `Chi tiết ${i + 1}`, x, y: 900, w: 540, text: detail, font: 'bevietnam', size: 34, color: soft, on: plum, lines: 1 })
    })
    return doc
  },
}

export default [music, football, pottery, seminar, members]
