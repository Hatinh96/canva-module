/** Welcome templates: quiet, generous layouts for lobbies and doors. One uses a CC0 photograph (see LICENSES.md). */
import { circlePath, DocBuilder, rectPath, type PageBuilder, type TextOptions } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

const r = (n: number): number => Math.round(n * 100) / 100
const rad = (deg: number): number => (deg * Math.PI) / 180

/** A thin framed spot for the business logo. */
function logoBox(p: PageBuilder, x: number, y: number, w: number, h: number, ink: string, fill: string, size: number, font: TextOptions['font'] = 'montserrat'): void {
  const box = p.rect({ name: 'Khung logo', x, y, w, h, fill, stroke: ink, strokeWidth: 2 })
  const label = p.text({ name: 'Chữ logo', x, y: y + h / 2 - size * 0.565, w, text: 'LOGO', font, weight: 600, size, color: ink, on: fill, align: 'center', spacing: 300, lh: 1, lines: 1 })
  p.group('Logo của bạn', [box, label.obj])
}

/** An arch (round-headed window) with its left edge at x. */
function arch(x: number, w: number, top: number, base: number): string {
  const k = w / 2
  return `M ${x} ${base} V ${top + k} A ${k} ${k} 0 0 1 ${x + w} ${top + k} V ${base} Z`
}

/* ---------------------------------------------------------------- hotel */

const hotel: TemplateDesign = {
  slug: 'welcome-hotel-arch-landscape',
  title: 'Khách sạn – Cửa vòm chiều tà',
  category: 'welcome',
  size: 'landscape',
  tags: ['chào mừng', 'khách sạn', 'resort', 'lễ tân', 'welcome', 'hotel'],
  description: 'Một ô vòm mang màu trời chiều và đường chân biển bên lời chào có chân thanh mảnh.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const sand = '#f1e8dc'
    const ink = '#2b2724'
    const bronze = '#8a5a35'
    const p = doc.page('Chào mừng', { type: 'solid', color: sand })

    p.path({ name: 'Trời chiều', d: arch(1180, 620, 100, 980), fill: { angle: 90, stops: [[0, '#2f4a6b'], [0.45, '#b98597'], [0.72, '#f0ae7a'], [1, '#f6cf94']] } })
    p.circle({ name: 'Mặt trời', cx: 1490, cy: 706, r: 74, fill: '#fbe8c0' })
    p.rect({ name: 'Mặt biển', x: 1180, y: 740, w: 620, h: 240, fill: { angle: 90, stops: [[0, '#5d6f85'], [1, '#1f334d']] } })
    p.path({ name: 'Ánh nước', d: 'M 1440 764 H 1540 M 1462 792 H 1518 M 1448 826 H 1532 M 1474 868 H 1506', stroke: '#f3d6ab', strokeWidth: 4, round: true })

    logoBox(p, 130, 100, 220, 90, bronze, sand, 32)
    p.text({ name: 'Chào mừng', x: 122, y: 340, w: 980, text: 'Chào mừng', font: 'playfair', italic: true, size: 144, color: ink, on: sand, lines: 1 })
    p.text({ name: 'Quý khách', x: 126, y: 516, w: 980, text: 'quý khách', font: 'playfair', size: 144, color: ink, on: sand, lines: 1 })
    p.rect({ name: 'Vạch', x: 134, y: 748, w: 110, h: 3, fill: bronze })
    p.text({ name: 'Tên khách sạn', x: 130, y: 800, w: 960, text: 'KHÁCH SẠN BIỂN LỤA', font: 'montserrat', weight: 600, size: 38, spacing: 220, color: bronze, on: sand, lines: 1 })
    p.text({ name: 'Giờ nhận phòng', x: 132, y: 928, w: 960, text: 'Nhận phòng 14:00  /  Trả phòng 12:00', font: 'montserrat', size: 36, color: '#5f554c', on: sand, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- office banner */

const office: TemplateDesign = {
  slug: 'welcome-office-partners-banner',
  title: 'Văn phòng – Chào mừng đối tác',
  category: 'welcome',
  size: 'banner',
  tags: ['chào mừng', 'đối tác', 'văn phòng', 'công ty', 'doanh nghiệp', 'banner'],
  description: 'Dải ngang chia hai phần: công ty đón tiếp bên trái, tên đoàn khách cỡ lớn bên phải.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 540, unit: 'px' })
    const white = '#f7f7f4'
    const navy = '#10233f'
    const copper = '#b8693a'
    const p = doc.page('Chào đối tác', { type: 'solid', color: white })
    p.rect({ name: 'Mảng xanh', x: 0, y: 0, w: 600, h: 540, fill: navy })

    logoBox(p, 80, 72, 200, 84, '#ffffff', navy, 32)
    p.text({ name: 'Tên công ty', x: 80, y: 310, w: 480, text: 'Công ty Cổ phần\nHải Đăng Việt', font: 'bevietnam', weight: 600, size: 44, color: '#ffffff', on: navy, lh: 1.3, lines: 2 })
    p.text({ name: 'Tầng', x: 80, y: 438, w: 480, text: 'Trụ sở chính', font: 'bevietnam', size: 32, color: '#aab6ca', on: navy, lines: 1 })

    p.text({ name: 'Tiêu đề', x: 700, y: 76, w: 1140, text: 'Chào mừng quý đối tác', font: 'bevietnam', size: 46, color: copper, on: white, lines: 1 })
    p.text({ name: 'Tên đoàn khách', x: 694, y: 160, w: 1150, text: 'Đoàn công tác\nTập đoàn Sông Xanh', font: 'jakarta', weight: 700, size: 88, color: navy, on: white, lh: 1.12, lines: 2 })
    p.rect({ name: 'Kẻ', x: 700, y: 402, w: 1140, h: 3, fill: navy })
    p.text({ name: 'Lịch đón', x: 700, y: 436, w: 700, text: 'Phòng họp tầng 8', font: 'bevietnam', weight: 500, size: 38, color: navy, on: white, lines: 1 })
    p.text({ name: 'Giờ đón', x: 1340, y: 436, w: 500, text: '09:00 hôm nay', font: 'bevietnam', weight: 500, size: 38, color: navy, on: white, align: 'right', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- restaurant: a laid plate in fine line */

const restaurant: TemplateDesign = {
  slug: 'welcome-restaurant-table-portrait',
  title: 'Nhà hàng – Bàn tiệc đã sẵn',
  category: 'welcome',
  size: 'portrait',
  tags: ['chào mừng', 'nhà hàng', 'quán ăn', 'đặt bàn', 'restaurant'],
  description: 'Kiểu thiệp đặt bàn: đĩa và dao nĩa vẽ nét mảnh, tên quán đặt giữa đĩa.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const olive = '#2f3624'
    const cream = '#efe6d2'
    const gold = '#c9aa6a'
    const p = doc.page('Nhà hàng', { type: 'solid', color: olive })

    logoBox(p, 440, 100, 200, 84, gold, olive, 32, 'lora')
    p.text({ name: 'Chào mừng', x: 60, y: 290, w: 960, text: 'Mời bạn vào bàn', font: 'lora', italic: true, size: 88, color: cream, on: olive, align: 'center', lines: 1 })
    p.text({ name: 'Phụ đề', x: 60, y: 440, w: 960, text: 'Cơm quê thơm lửa mỗi ngày', font: 'bevietnam', size: 38, color: gold, on: olive, align: 'center', lines: 1 })

    const from = p.objects.length
    p.path({ name: 'Đĩa', d: `${circlePath(540, 1010, 340)} ${circlePath(540, 1010, 318)} ${circlePath(540, 1010, 252)}`, stroke: gold, strokeWidth: 3 })
    p.path({ name: 'Nĩa', d: 'M 90 780 V 880 C 90 920 144 920 144 880 V 780 M 117 780 V 876 M 117 910 V 1240', stroke: gold, strokeWidth: 5, round: true })
    p.path({ name: 'Dao', d: 'M 966 1240 V 780 C 1000 810 1004 920 990 990 H 966', stroke: gold, strokeWidth: 5, round: true })
    p.group('Bộ đồ ăn', p.objects.slice(from))

    p.text({ name: 'Tên nhà hàng', x: 330, y: 902, w: 420, text: 'Bếp\nNhà Sen', font: 'lora', weight: 600, size: 90, color: cream, on: olive, align: 'center', lh: 1.14, lines: 2 })

    p.text({ name: 'Hướng dẫn', x: 60, y: 1500, w: 960, text: 'Vui lòng chờ lễ tân xếp bàn', font: 'lora', weight: 500, size: 52, color: cream, on: olive, align: 'center', lines: 1 })
    p.rect({ name: 'Vạch', x: 480, y: 1630, w: 120, h: 3, fill: gold })
    p.text({ name: 'Đặt bàn', x: 60, y: 1700, w: 960, text: 'Đặt bàn 0900 000 000', font: 'bevietnam', size: 40, color: gold, on: olive, align: 'center', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- showroom wide: name and floor directory */

const showroom: TemplateDesign = {
  slug: 'welcome-showroom-furniture-wide',
  title: 'Showroom nội thất – Dải rộng',
  category: 'welcome',
  size: 'wide',
  tags: ['chào mừng', 'showroom', 'nội thất', 'trưng bày', 'màn ghép'],
  description: 'Dải màn ghép: tên showroom cỡ rất lớn và bảng chỉ dẫn các khu trưng bày theo tầng.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 3840, height: 1080, unit: 'px' })
    const stone = '#e8e3da'
    const ink = '#232620'
    const moss = '#3d4a39'
    const clay = '#9a4a28'
    const p = doc.page('Showroom', { type: 'solid', color: stone })
    p.rect({ name: 'Mảng rêu', x: 2480, y: 0, w: 1360, h: 1080, fill: moss })

    logoBox(p, 180, 110, 260, 100, ink, stone, 38, 'montserrat')
    p.text({ name: 'Chào mừng', x: 180, y: 390, w: 2000, text: 'Chào mừng đến với', font: 'lora', italic: true, size: 88, color: clay, on: stone, lines: 1 })
    p.text({ name: 'Tên showroom', x: 168, y: 520, w: 2240, text: 'Nhà Gỗ An Yên', font: 'lora', weight: 500, size: 250, color: ink, on: stone, lines: 1 })
    p.text({ name: 'Mô tả', x: 180, y: 874, w: 1800, text: 'Mời quý khách tham quan và ngồi thử thoải mái', font: 'bevietnam', size: 54, color: '#55584f', on: stone, lines: 1 })
    p.text({ name: 'Địa chỉ web', x: 180, y: 968, w: 1800, text: 'anyen.example  /  0900 000 000', font: 'bevietnam', weight: 600, size: 40, color: ink, on: stone, lines: 1 })

    const rows = [
      ['Phòng khách', 'Tầng 1'],
      ['Phòng ăn và bếp', 'Tầng 2'],
      ['Phòng ngủ', 'Tầng 3'],
      ['Bàn làm việc', 'Tầng 4'],
    ] as const
    rows.forEach(([room, floor], i) => {
      const y = 130 + i * 210
      p.rect({ name: `Kẻ khu ${i + 1}`, x: 2640, y, w: 1040, h: 3, fill: '#8d9a86' })
      p.text({ name: `Khu ${i + 1}`, x: 2640, y: y + 70, w: 720, text: room, font: 'lora', size: 72, color: '#f2eee4', on: moss, lines: 1 })
      p.text({ name: `Tầng ${i + 1}`, x: 3380, y: y + 88, w: 300, text: floor, font: 'bevietnam', size: 46, color: '#d5ddce', on: moss, align: 'right', lines: 1 })
    })
    p.rect({ name: 'Kẻ cuối', x: 2640, y: 970, w: 1040, h: 3, fill: '#8d9a86' })
    return doc
  },
}

/* ---------------------------------------------------------------- school: alphabet blocks */

const school: TemplateDesign = {
  slug: 'welcome-school-first-day-2k',
  title: 'Trường học – Ngày đầu đến lớp',
  category: 'welcome',
  size: '2k',
  tags: ['chào mừng', 'trường học', 'mầm non', 'tiểu học', 'khai giảng', 'học sinh'],
  description: 'Hàng ô chữ cái tiếng Việt nhiều màu dưới lời chào lớn, gọn và vui.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const paper = '#fbf6ea'
    const navy = '#182d55'
    const p = doc.page('Ngày đầu đến lớp', { type: 'solid', color: paper })

    p.text({ name: 'Tên trường', x: 140, y: 110, w: 1600, text: 'Trường Mầm non Hạt Dẻ', font: 'baloo', weight: 600, size: 62, color: navy, on: paper, lines: 1 })
    p.text({ name: 'Năm học', x: 1720, y: 110, w: 700, text: 'Năm học mới', font: 'baloo', size: 62, color: '#a63a22', on: paper, align: 'right', lines: 1 })
    p.rect({ name: 'Kẻ', x: 140, y: 242, w: 2280, h: 4, fill: navy })

    p.text({ name: 'Chào mừng', x: 130, y: 330, w: 2300, text: 'Chào mừng\ncác bé đến lớp', font: 'baloo', weight: 700, size: 230, color: navy, on: paper, lh: 1.02, lines: 2 })
    p.text({ name: 'Lời nhắn', x: 140, y: 910, w: 2000, text: 'Mỗi ngày đến trường là một ngày thật vui', font: 'patrick', size: 78, color: '#4a5a78', on: paper, lines: 1 })

    const blocks = [
      ['A', '#d9512c', '#ffffff'],
      ['Ă', '#f2b233', navy],
      ['Â', '#2f7d5b', '#ffffff'],
      ['B', '#2d5fb8', '#ffffff'],
      ['C', '#e98a9b', navy],
      ['D', navy, '#ffffff'],
      ['Đ', '#d9512c', '#ffffff'],
      ['E', '#f2b233', navy],
    ] as const
    blocks.forEach(([letter, fill, color], i) => {
      const x = i * 320
      const box = p.rect({ name: `Ô chữ ${i + 1}`, x, y: 1090, w: 320, h: 350, fill })
      const text = p.text({ name: `Chữ ${letter}`, x, y: 1138, w: 320, text: letter, font: 'baloo', weight: 700, size: 190, color, on: fill, align: 'center', lines: 1 })
      p.group(`Ô ${letter}`, [box, text.obj])
    })
    return doc
  },
}

/* ---------------------------------------------------------------- clinic */

const clinic: TemplateDesign = {
  slug: 'welcome-clinic-care-square',
  title: 'Phòng khám – Ân cần đón tiếp',
  category: 'welcome',
  size: 'square',
  tags: ['chào mừng', 'phòng khám', 'nha khoa', 'y tế', 'sức khỏe', 'clinic'],
  description: 'Lời chào rõ ràng, nhiều khoảng thở, kèm hướng dẫn lấy số và giờ khám.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const white = '#f6f8f6'
    const teal = '#0f5650'
    const grey = '#52625f'
    const p = doc.page('Phòng khám', { type: 'solid', color: white })

    logoBox(p, 80, 80, 200, 84, teal, white, 32, 'jakarta')
    // A plain cross as the clinic's mark, aligned with the logo box and the right margin.
    p.path({ name: 'Dấu cộng', d: `${rectPath(944, 80, 28, 84)} ${rectPath(916, 108, 84, 28)}`, fill: teal })

    p.text({ name: 'Tiêu đề', x: 74, y: 280, w: 940, text: 'Xin chào\nquý khách', font: 'jakarta', weight: 600, size: 150, spacing: -15, color: teal, on: white, lh: 1.08, lines: 2 })
    p.text({ name: 'Tên phòng khám', x: 80, y: 650, w: 920, text: 'Phòng khám Đa khoa Mầm Xanh', font: 'bevietnam', size: 42, color: grey, on: white, lines: 1 })

    p.rect({ name: 'Mảng hướng dẫn', x: 0, y: 790, w: 1080, h: 290, fill: teal })
    p.text({ name: 'Hướng dẫn', x: 80, y: 846, w: 920, text: 'Vui lòng lấy số tại quầy lễ tân', font: 'bevietnam', weight: 600, size: 48, color: '#ffffff', on: teal, lines: 1 })
    p.rect({ name: 'Kẻ', x: 80, y: 944, w: 920, h: 2, fill: '#7fb0a8' })
    p.text({ name: 'Giờ khám', x: 80, y: 982, w: 460, text: 'Giờ khám 07:00 – 19:00', font: 'bevietnam', size: 34, color: '#d3eae5', on: teal, lines: 1 })
    p.text({ name: 'Tổng đài', x: 560, y: 982, w: 440, text: 'Tổng đài 0900 000 000', font: 'bevietnam', size: 34, color: '#d3eae5', on: teal, align: 'right', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- café door */

const cafe: TemplateDesign = {
  slug: 'welcome-cafe-open-door-portrait',
  title: 'Quán cà phê – Mời vào',
  category: 'welcome',
  size: 'portrait',
  tags: ['chào mừng', 'quán cà phê', 'mở cửa', 'tiệm', 'cafe', 'open'],
  description: 'Ảnh ly cà phê chiếm phần lớn màn, tên quán và giờ mở cửa trên nền tối.',
  async build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const dark = '#1d1a16'
    const cream = '#f5ede0'
    const tan = '#d3ae7c'
    const p = doc.page('Mời vào', { type: 'solid', color: dark })
    await p.photo({ name: 'Ảnh cà phê', file: 'cc0-cappuccino.webp', x: 0, y: 520, w: 1080, h: 1120, focusX: 0.58 })

    p.text({ name: 'Chào bạn', x: 80, y: 100, w: 920, text: 'Mời bạn ghé vào', font: 'bevietnam', size: 40, color: tan, on: dark, lines: 1 })
    p.text({ name: 'Tên quán', x: 72, y: 190, w: 940, text: 'Tiệm Nắng', font: 'fraunces', weight: 500, size: 168, color: cream, on: dark, lines: 1 })
    p.text({ name: 'Trạng thái', x: 80, y: 430, w: 920, text: 'ĐANG MỞ CỬA', font: 'montserrat', weight: 600, size: 42, spacing: 300, color: cream, on: dark, lines: 1 })

    p.text({ name: 'Nhãn giờ', x: 80, y: 1696, w: 400, text: 'Mỗi ngày', font: 'bevietnam', size: 34, color: tan, on: dark, lines: 1 })
    p.text({ name: 'Giờ mở', x: 78, y: 1750, w: 520, text: '07:00 – 22:00', font: 'fraunces', size: 66, color: cream, on: dark, lines: 1 })
    p.rect({ name: 'Vạch chia', x: 640, y: 1700, w: 2, h: 130, fill: '#6b6055' })
    p.text({ name: 'Wifi', x: 660, y: 1706, w: 340, text: 'Wi-Fi: TiemNang\nMật khẩu: 88888888', font: 'bevietnam', size: 32, color: cream, on: dark, align: 'right', lh: 1.5, lines: 2 })
    return doc
  },
}

/* ---------------------------------------------------------------- VIP guests: a single gold fan */

const vip: TemplateDesign = {
  slug: 'welcome-vip-guests-deco-landscape',
  title: 'Đón khách quý – Quạt vàng',
  category: 'welcome',
  size: 'landscape',
  tags: ['chào mừng', 'khách quý', 'đại biểu', 'hội nghị', 'sự kiện', 'vip'],
  description: 'Một nan quạt vàng mảnh ở chân màn, lời chào trang trọng canh giữa trên nền xanh đêm.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const navy = '#0f1a2e'
    const gold = '#d9b974'
    const cream = '#f8f0df'
    const p = doc.page('Khách quý', { type: 'solid', color: navy })

    const point = (radius: number, a: number): string => `${r(960 + radius * Math.cos(rad(a)))} ${r(1080 + radius * Math.sin(rad(a)))}`
    const rays = Array.from({ length: 23 }, (_, i) => `M ${point(70, 191.25 + i * 7.2)} L ${point(250, 191.25 + i * 7.2)}`)
    const arcs = [250, 262, 70].map((radius) => `M ${point(radius, 180)} A ${radius} ${radius} 0 0 1 ${point(radius, 360)}`)
    p.path({ name: 'Quạt vàng', d: [...rays, ...arcs].join(' '), stroke: gold, strokeWidth: 3 })

    logoBox(p, 860, 80, 200, 84, gold, navy, 32)
    p.text({ name: 'Tiêu đề', x: 160, y: 262, w: 1600, text: 'NHIỆT LIỆT CHÀO MỪNG', font: 'montserrat', weight: 400, size: 46, spacing: 480, color: gold, on: navy, align: 'center', lines: 1 })
    p.text({ name: 'Đối tượng', x: 160, y: 366, w: 1600, text: 'Quý Khách Hàng', font: 'playfair', italic: true, size: 170, color: cream, on: navy, align: 'center', lines: 1 })
    p.text({ name: 'Sự kiện', x: 160, y: 606, w: 1600, text: 'đến dự Hội nghị tri ân cuối năm', font: 'playfair', size: 54, color: cream, on: navy, align: 'center', lines: 1 })
    p.text({ name: 'Đơn vị tổ chức', x: 360, y: 722, w: 1200, text: 'Công ty TNHH Thiên Phúc An  /  Sảnh Hoa Sen', font: 'montserrat', size: 34, color: gold, on: navy, align: 'center', lines: 1 })
    return doc
  },
}

const designs: TemplateDesign[] = [hotel, office, restaurant, showroom, school, clinic, cafe, vip]
export default designs
