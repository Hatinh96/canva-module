import { DocBuilder, circlePath, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

/* Templates by trade. All business names are invented; contacts are samples. */

function art(p: PageBuilder, name: string, draw: () => void): void {
  const from = p.objects.length
  draw()
  p.group(name, p.objects.slice(from))
}

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Quảng cáo', { type: 'solid', color: bg })]
}

/** One line of text, left aligned unless told otherwise. */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string | string[], extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.1, lines: 1, ...extra })
}

/** Logo spot: a mark to replace with the word LOGO, and the business name beside it. */
function brand(p: PageBuilder, x: number, y: number, d: number, name: string, mark: string, markInk: string, color: string, on: string, w: number): void {
  p.rect({ name: 'Ô logo', x, y, w: d, h: d, radius: d * 0.5, fill: mark })
  t(p, 'Chữ LOGO', x, y + d * 0.37, d, 'LOGO', 'montserrat', d * 0.23, markInk, mark, { weight: 800, align: 'center', lh: 1 })
  t(p, 'Tên đơn vị', x + d * 1.25, y + d * 0.28, w, name, 'montserrat', d * 0.38, color, on, { weight: 700, lh: 1 })
}

/** A round tick followed by one line. */
function tick(p: PageBuilder, x: number, y: number, size: number, text: string, font: TextOptions['font'], dot: string, mark: string, color: string, on: string, w: number): void {
  const r = size * 0.55
  art(p, `Dấu tích ${text}`, () => {
    p.circle({ name: 'Nền tích', cx: x + r, cy: y + size * 0.55, r, fill: dot })
    p.path({ name: 'Nét tích', d: `M ${x + r * 0.52} ${y + size * 0.56} L ${x + r * 0.86} ${y + size * 0.55 + r * 0.34} L ${x + r * 1.5} ${y + size * 0.55 - r * 0.34}`, stroke: mark, strokeWidth: size * 0.13, round: true })
  })
  t(p, text, x + r * 2 + size * 0.45, y, w, text, font, size, color, on, { weight: 600 })
}

function pill(p: PageBuilder, name: string, x: number, y: number, w: number, h: number, text: string, font: TextOptions['font'], size: number, fill: string, color: string, weight = 700): void {
  p.rect({ name: `Nền ${name}`, x, y, w, h, radius: h / 2, fill })
  t(p, name, x, y + (h - size * 1.2) / 2, w, text, font, size, color, fill, { weight, align: 'center', lh: 1 })
}

const plus = (cx: number, cy: number, s: number): string => {
  const a = s / 6
  const b = s / 2
  return `M ${cx - a} ${cy - b} H ${cx + a} V ${cy - a} H ${cx + b} V ${cy + a} H ${cx + a} V ${cy + b} H ${cx - a} V ${cy + a} H ${cx - b} V ${cy - a} H ${cx - a} Z`
}

const leafPath = (x: number, y: number, len: number, h: number): string =>
  `M ${x} ${y} C ${x + len * 0.25} ${y - h} ${x + len * 0.75} ${y - h * 0.7} ${x + len} ${y} C ${x + len * 0.75} ${y + h * 0.7} ${x + len * 0.25} ${y + h} ${x} ${y} Z`

/* ---------------------------------------------------------------- 1. Phòng khám */

const clinic: TemplateDesign = {
  slug: 'industry-phong-kham-landscape',
  title: 'Phòng khám đa khoa',
  category: 'industry',
  size: 'landscape',
  tags: ['phòng khám', 'bác sĩ', 'sức khỏe', 'đặt lịch', 'y tế', 'clinic'],
  description: 'Bác sĩ vẽ trên vòng tròn xanh ngọc, ba tiện ích và số đặt lịch khám.',
  featured: true,
  build() {
    const mint = '#eef9f7'
    const teal = '#0b6e6e'
    const navy = '#10304a'
    const [doc, p] = start(this.slug, 'landscape', mint)
    p.circle({ name: 'Vòng lớn', cx: 1500, cy: 560, r: 440, fill: '#bfe8e0' })
    p.circle({ name: 'Vòng trong', cx: 1500, cy: 560, r: 340, fill: '#9fdcd2' })
    art(p, 'Bác sĩ', () => {
      p.path({ name: 'Áo blouse', d: 'M 1230 1080 C 1230 790 1340 690 1500 690 C 1660 690 1770 790 1770 1080 Z', fill: '#ffffff' })
      p.polygon({ name: 'Áo trong', points: [[1438, 696], [1562, 696], [1500, 860]], fill: teal })
      p.rect({ name: 'Cổ', x: 1460, y: 610, w: 80, h: 100, radius: 30, fill: '#e9ac84' })
      p.circle({ name: 'Tóc', cx: 1500, cy: 500, r: 160, fill: '#2a1d1a' })
      p.ellipse({ name: 'Khuôn mặt', x: 1385, y: 400, w: 230, h: 260, fill: '#f7c6a0' })
      p.path({ name: 'Tóc mái', d: 'M 1382 500 C 1370 340 1630 340 1618 500 C 1560 470 1520 430 1500 405 C 1475 450 1440 480 1382 500 Z', fill: '#2a1d1a' })
      for (const x of [1455, 1545]) p.circle({ name: 'Mắt', cx: x, cy: 535, r: 11, fill: navy })
      p.path({ name: 'Miệng cười', d: 'M 1462 590 Q 1500 624 1538 590', stroke: '#a8483c', strokeWidth: 10, round: true })
      p.path({ name: 'Ống nghe', d: 'M 1418 718 C 1390 860 1420 930 1480 930 C 1540 930 1570 860 1582 718', stroke: navy, strokeWidth: 16, round: true })
      p.circle({ name: 'Mặt nghe', cx: 1480, cy: 962, r: 36, fill: '#c9d4dc', stroke: navy, strokeWidth: 12 })
      p.path({ name: 'Phù hiệu', d: plus(1660, 900, 66), fill: '#5cc3b4' })
    })
    art(p, 'Dấu cộng trang trí', () => {
      p.path({ name: 'Cộng lớn', d: plus(1810, 150, 100), fill: teal })
      p.path({ name: 'Cộng nhỏ', d: plus(1130, 310, 54), fill: '#5cc3b4' })
      p.path({ name: 'Cộng vừa', d: plus(1150, 900, 70), fill: '#5cc3b4' })
    })
    brand(p, 110, 80, 110, 'Phòng khám An Khê', teal, '#ffffff', navy, mint, 760)
    t(p, 'Tiêu đề 1', 104, 270, 1000, 'Chăm sóc', 'lora', 128, navy, mint, { weight: 700 })
    t(p, 'Tiêu đề 2', 104, 420, 1000, 'cả gia đình', 'lora', 128, teal, mint, { weight: 700, italic: true })
    ;['Đặt lịch trước, không chờ lâu', 'Khám cả sáng thứ Bảy', 'Hồ sơ lưu lại cho lần sau'].forEach((line, i) => tick(p, 110, 620 + i * 82, 44, line, 'bevietnam', teal, '#ffffff', navy, mint, 880))
    pill(p, 'Đặt lịch', 110, 900, 800, 112, 'Đặt lịch: 0900 000 000', 'bevietnam', 52, navy, '#ffffff', 800)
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
  description: 'Kệ thuốc, chai lọ và cối giã trên nền xanh lá, giờ mở cửa rõ ràng.',
  build() {
    const green = '#0f5c3d'
    const cream = '#f4f7e8'
    const lime = '#b8dd63'
    const [doc, p] = start(this.slug, 'portrait', cream)
    p.path({ name: 'Vòm xanh', d: 'M 70 1330 V 610 C 70 350 280 180 540 180 C 800 180 1010 350 1010 610 V 1330 Z', fill: green })
    brand(p, 70, 60, 90, 'Nhà thuốc Lá Lành', green, '#ffffff', green, cream, 700)
    t(p, 'Tiêu đề 1', 110, 330, 860, 'Cần thuốc,', 'quicksand', 108, '#ffffff', green, { weight: 700, align: 'center' })
    t(p, 'Tiêu đề 2', 110, 460, 860, 'có ngay đây', 'quicksand', 108, lime, green, { weight: 700, align: 'center' })
    art(p, 'Kệ thuốc', () => {
      p.rect({ name: 'Mặt kệ', x: 130, y: 1070, w: 820, h: 30, radius: 12, fill: '#d9a566' })
      p.rect({ name: 'Chai siro', x: 190, y: 760, w: 170, h: 310, radius: 40, fill: '#c5762f' })
      p.rect({ name: 'Cổ chai', x: 235, y: 705, w: 80, h: 70, radius: 10, fill: '#c5762f' })
      p.rect({ name: 'Nắp chai', x: 225, y: 670, w: 100, h: 46, radius: 12, fill: '#ffffff' })
      p.rect({ name: 'Nhãn chai', x: 190, y: 860, w: 170, h: 130, fill: cream })
      p.path({ name: 'Dấu cộng chai', d: plus(275, 925, 74), fill: green })
      p.rect({ name: 'Hộp thuốc', x: 400, y: 830, w: 250, h: 240, radius: 18, fill: '#ffffff' })
      p.rect({ name: 'Dải hộp', x: 400, y: 880, w: 250, h: 56, fill: '#3fa7a0' })
      p.path({ name: 'Dấu cộng hộp', d: plus(525, 1002, 76), fill: green })
      p.path({ name: 'Cối giã', d: 'M 690 900 H 930 C 925 1000 880 1040 860 1045 L 872 1070 H 748 L 760 1045 C 740 1040 695 1000 690 900 Z', fill: '#e9e4d4' })
      p.rect({ name: 'Chày', x: 835, y: 745, w: 50, h: 190, radius: 25, fill: '#d9a566', angle: 35 })
      p.rect({ name: 'Miệng cối', x: 676, y: 884, w: 268, h: 34, radius: 17, fill: '#ffffff' })
    })
    art(p, 'Viên thuốc và lá', () => {
      p.rect({ name: 'Viên nang nửa đỏ', x: 180, y: 1160, w: 100, h: 56, radius: 28, fill: '#ff7a59', angle: -20 })
      p.rect({ name: 'Viên nang nửa trắng', x: 244, y: 1136, w: 74, h: 56, radius: 28, fill: '#ffffff', angle: -20 })
      p.circle({ name: 'Viên tròn', cx: 860, cy: 1210, r: 38, fill: '#ffffff' })
      p.line({ name: 'Rãnh viên', x1: 835, y1: 1235, x2: 885, y2: 1185, color: '#9bb3a6', width: 6 })
      p.path({ name: 'Lá trái', d: leafPath(430, 1190, 130, 55), fill: lime, angle: -18 })
      p.path({ name: 'Lá phải', d: leafPath(550, 1170, 120, 50), fill: '#7cc07a', angle: 22 })
    })
    ;['Dược sĩ tư vấn tại quầy', 'Giao tận nhà trong phường', 'Đo huyết áp tại chỗ'].forEach((line, i) => tick(p, 130, 1405 + i * 96, 48, line, 'montserrat', green, lime, green, cream, 780))
    p.rect({ name: 'Bảng giờ', x: 70, y: 1720, w: 940, h: 140, radius: 36, fill: lime })
    t(p, 'Giờ mở cửa', 70, 1740, 940, 'Mở cửa 7:00 – 22:00', 'montserrat', 54, green, lime, { weight: 800, align: 'center' })
    t(p, 'Điện thoại', 70, 1808, 940, 'Gọi 0900 000 000', 'quicksand', 36, green, lime, { weight: 700, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Tuyển sinh */

function kid(p: PageBuilder, cx: number, base: number, shirt: string, hair: string, bag: string, name: string): void {
  art(p, name, () => {
    p.rect({ name: 'Cặp sách', x: cx - 105, y: base - 250, w: 210, h: 180, radius: 50, fill: bag })
    for (const dx of [-45, 15]) p.rect({ name: 'Chân', x: cx + dx, y: base - 90, w: 30, h: 90, radius: 14, fill: '#2f3a56' })
    p.path({ name: 'Áo', d: `M ${cx - 80} ${base - 70} C ${cx - 80} ${base - 290} ${cx + 80} ${base - 290} ${cx + 80} ${base - 70} Z`, fill: shirt })
    p.polygon({ name: 'Khăn quàng', points: [[cx - 42, base - 232], [cx + 42, base - 232], [cx, base - 160]], fill: '#e23b3b' })
    p.circle({ name: 'Đầu', cx, cy: base - 300, r: 82, fill: '#f8c9a3' })
    p.path({ name: 'Tóc', d: `M ${cx - 86} ${base - 296} C ${cx - 100} ${base - 420} ${cx + 100} ${base - 420} ${cx + 86} ${base - 296} C ${cx + 40} ${base - 352} ${cx - 30} ${base - 340} ${cx - 86} ${base - 296} Z`, fill: hair })
    for (const dx of [-28, 28]) p.circle({ name: 'Mắt', cx: cx + dx, cy: base - 296, r: 8, fill: '#2f3a56' })
    p.path({ name: 'Cười', d: `M ${cx - 26} ${base - 264} Q ${cx} ${base - 238} ${cx + 26} ${base - 264}`, stroke: '#a8483c', strokeWidth: 8, round: true })
  })
}

const school: TemplateDesign = {
  slug: 'industry-tuyen-sinh-truong-2k',
  title: 'Trường tuyển sinh năm học mới',
  category: 'industry',
  size: '2k',
  tags: ['tuyển sinh', 'trường học', 'mầm non', 'tiểu học', 'nhập học', 'school'],
  description: 'Ngôi trường, mặt trời và các bé đeo cặp trên nền trời, thông tin tuyển sinh bên trái.',
  build() {
    const sky = '#cdeaff'
    const ink = '#1c2f6b'
    const red = '#c62f3b'
    const [doc, p] = start(this.slug, '2k', sky)
    art(p, 'Mặt trời và mây', () => {
      p.circle({ name: 'Mặt trời', cx: 2340, cy: 210, r: 120, fill: '#ffc933' })
      for (const [x, y] of [[1450, 190], [2200, 420]]) {
        p.rect({ name: 'Mây đáy', x, y, w: 300, h: 90, radius: 45, fill: '#ffffff' })
        p.circle({ name: 'Mây bồng', cx: x + 110, cy: y + 10, r: 70, fill: '#ffffff' })
        p.circle({ name: 'Mây nhỏ', cx: x + 195, cy: y + 18, r: 50, fill: '#ffffff' })
      }
    })
    p.path({ name: 'Đồi cỏ', d: 'M 0 1180 C 500 1060 900 1230 1400 1160 C 1900 1090 2200 1130 2560 1170 V 1440 H 0 Z', fill: '#79c267' })
    art(p, 'Ngôi trường', () => {
      p.rect({ name: 'Tòa nhà', x: 1450, y: 700, w: 960, h: 500, fill: '#fff1cc' })
      p.polygon({ name: 'Mái giữa', points: [[1730, 640], [1930, 460], [2130, 640]], fill: red })
      p.rect({ name: 'Khối giữa', x: 1760, y: 630, w: 340, h: 570, fill: '#ffe2a0' })
      p.rect({ name: 'Mái ngang', x: 1420, y: 660, w: 1020, h: 60, radius: 16, fill: red })
      p.circle({ name: 'Đồng hồ', cx: 1930, cy: 590, r: 52, fill: '#ffffff', stroke: ink, strokeWidth: 10 })
      p.path({ name: 'Kim đồng hồ', d: 'M 1930 560 V 590 L 1954 604', stroke: ink, strokeWidth: 9, round: true })
      for (const x of [1500, 1630, 2150, 2280]) for (const y of [780, 940]) p.rect({ name: 'Cửa sổ', x, y, w: 90, h: 110, radius: 12, fill: '#6bb8ee', stroke: '#ffffff', strokeWidth: 8 })
      p.path({ name: 'Cửa chính', d: 'M 1855 1200 V 960 C 1855 860 2005 860 2005 960 V 1200 Z', fill: ink })
      p.line({ name: 'Cột cờ', x1: 1930, y1: 466, x2: 1930, y2: 330, color: ink, width: 10 })
      p.path({ name: 'Cờ', d: 'M 1935 335 C 1990 315 2030 365 2090 340 V 405 C 2030 430 1990 380 1935 400 Z', fill: '#ffc933' })
    })
    kid(p, 1480, 1360, '#ffffff', '#33241d', '#f2762e', 'Bé bên trái')
    kid(p, 2300, 1370, '#ffffff', '#5a3418', '#7a5cd0', 'Bé bên phải')
    brand(p, 130, 100, 130, 'Trường Hoa Hướng Dương', ink, '#ffffff', ink, sky, 900)
    t(p, 'Chữ lớn 1', 124, 320, 1250, 'TUYỂN SINH', 'baloo', 190, red, sky, { weight: 800, lh: 1.05 })
    t(p, 'Chữ lớn 2', 130, 540, 1250, 'Năm học mới', 'baloo', 130, ink, sky, { weight: 700 })
    pill(p, 'Lớp nhận', 130, 730, 900, 110, 'Mầm non và lớp 1 – lớp 5', 'quicksand', 52, ink, '#ffffff')
    ;['Lớp học tối đa 28 bé', 'Có bán trú và xe đưa đón', 'Tham quan trường thứ Bảy'].forEach((line, i) => tick(p, 134, 900 + i * 90, 50, line, 'quicksand', red, '#ffffff', ink, sky, 1100))
    p.rect({ name: 'Bảng liên hệ', x: 130, y: 1240, w: 1000, h: 130, radius: 40, fill: '#ffffff' })
    t(p, 'Liên hệ', 130, 1275, 1000, 'Ghi danh: 0900 000 000', 'baloo', 58, ink, '#ffffff', { weight: 700, align: 'center' })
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
  description: 'Các bóng thoại chào hỏi nhiều thứ tiếng xếp chồng trên nền san hô.',
  build() {
    const coral = '#ff6b57'
    const ink = '#231b4d'
    const cream = '#fff6ea'
    const yellow = '#ffd447'
    const [doc, p] = start(this.slug, 'square', cream)
    p.rect({ name: 'Nửa trên', x: 0, y: 0, w: 1080, h: 560, fill: coral })
    const talk = (name: string, x: number, y: number, w: number, h: number, fill: string, color: string, text: string, size: number, left: boolean, angle: number) => {
      art(p, `Bóng thoại ${name}`, () => {
        const tx = left ? x + 80 : x + w - 80
        p.polygon({ name: 'Đuôi', points: [[tx - 30, y + h - 20], [tx + 30, y + h - 20], [tx + (left ? -40 : 40), y + h + 44]], fill })
        p.rect({ name: 'Khung', x, y, w, h, radius: 60, fill })
      })
      t(p, name, x, y + (h - size * 1.2) / 2, w, text, 'paytone', size, color, fill, { align: 'center', lh: 1, angle })
    }
    brand(p, 60, 44, 90, 'Anh ngữ Cầu Vồng', ink, '#ffffff', ink, coral, 700)
    talk('Hello', 70, 180, 480, 190, '#ffffff', ink, 'Hello!', 100, true, 0)
    talk('Xin chào', 570, 250, 440, 160, ink, yellow, 'Xin chào!', 66, false, 0)
    talk('Bonjour', 240, 440, 340, 130, yellow, ink, 'Bonjour', 54, true, 0)
    art(p, 'Chấm vui', () => {
      p.star({ name: 'Sao vàng', cx: 990, cy: 150, size: 90, points: 8, innerRatio: 0.55, fill: yellow })
      p.circle({ name: 'Chấm trắng', cx: 680, cy: 190, r: 22, fill: '#ffffff' })
      p.circle({ name: 'Chấm mực', cx: 130, cy: 470, r: 30, fill: ink })
    })
    t(p, 'Tiêu đề', 60, 630, 960, 'Nói tự tin hơn', 'paytone', 100, ink, cream, { align: 'center' })
    t(p, 'Mô tả', 60, 778, 960, 'Lớp nhỏ cho trẻ em và người đi làm', 'bevietnam', 42, ink, cream, { align: 'center', weight: 600 })
    pill(p, 'Học thử', 90, 880, 520, 120, 'Học thử 1 buổi', 'paytone', 50, ink, yellow, 400)
    t(p, 'Khai giảng nhãn', 650, 890, 370, 'Khai giảng', 'bevietnam', 34, ink, cream, { weight: 600, align: 'center' })
    t(p, 'Khai giảng ngày', 650, 940, 370, 'Thứ Hai tới', 'paytone', 52, '#b83222', cream, { align: 'center' })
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
  description: 'Toàn cảnh các tòa tháp bên sông lúc hoàng hôn, chữ lớn và lịch xem nhà mẫu.',
  async build() {
    const navy = '#0e1f3a'
    const gold = '#e9c27a'
    const ivory = '#fbf4e6'
    const [doc, p] = start(this.slug, 'wide', navy)
    p.circle({ name: 'Trăng vàng', cx: 2380, cy: 420, r: 300, fill: { angle: 90, stops: [[0, '#f7d99c'], [1, '#d98a5c']] } })
    art(p, 'Tòa tháp xa', () => {
      for (const [x, y, w] of [[1650, 520, 170], [2800, 500, 160], [3620, 470, 170]] as const) p.rect({ name: 'Tháp xa', x, y, w, h: 900 - y, fill: '#233a60' })
    })
    art(p, 'Cụm tháp', () => {
      const towers: [number, number, number, string][] = [[1830, 330, 250, '#35537f'], [2150, 170, 290, '#476a99'], [2480, 290, 260, '#35537f'], [2960, 120, 300, '#476a99'], [3300, 250, 270, '#35537f']]
      for (const [x, y, w, c] of towers) {
        p.rect({ name: 'Mái tháp', x: x + 30, y: y - 30, w: w - 60, h: 34, fill: gold })
        p.rect({ name: 'Thân tháp', x, y, w, h: 900 - y, fill: c })
        let n = 0
        for (let wy = y + 36; wy < 830; wy += 66) for (let wx = x + 28; wx + 36 < x + w - 10; wx += 62) p.rect({ name: 'Cửa sổ', x: wx, y: wy, w: 36, h: 36, fill: (n++ * 7) % 5 < 2 ? '#ffdf9a' : '#1b3057' })
      }
    })
    art(p, 'Cây xanh', () => {
      for (const x of [1760, 1850, 2120, 2780, 2870, 3560, 3650, 3750]) {
        p.rect({ name: 'Thân cây', x: x - 7, y: 840, w: 14, h: 60, fill: '#8a6644' })
        p.circle({ name: 'Tán cây', cx: x, cy: 820, r: 48, fill: '#3f7f6a' })
      }
    })
    p.rect({ name: 'Sông', x: 0, y: 900, w: 3840, h: 180, fill: '#16355c' })
    art(p, 'Gợn sóng', () => {
      for (const [x, y, w] of [[1900, 940, 300], [2260, 990, 240], [2650, 950, 200], [3000, 1010, 320], [3400, 945, 220], [200, 980, 260], [900, 1030, 220]] as const) p.rect({ name: 'Sóng', x, y, w, h: 10, radius: 5, fill: gold, opacity: 0.6 })
    })
    brand(p, 170, 90, 110, 'Khu căn hộ Bến Liễu', gold, navy, ivory, navy, 900)
    t(p, 'Tiêu đề 1', 164, 270, 1450, 'Về nhà bên sông', 'playfair', 154, ivory, navy, { weight: 700 })
    t(p, 'Mô tả', 170, 486, 1400, 'Căn hộ 2 và 3 phòng ngủ, ban công rộng', 'montserrat', 56, gold, navy, { weight: 500 })
    p.rect({ name: 'Vạch vàng', x: 170, y: 604, w: 220, h: 8, fill: gold })
    pill(p, 'Nhà mẫu', 170, 668, 860, 120, 'XEM NHÀ MẪU MỖI CUỐI TUẦN', 'montserrat', 40, gold, navy, 800)
    t(p, 'Hotline', 1070, 701, 560, '0900 000 000', 'montserrat', 56, ivory, navy, { weight: 800 })
    t(p, 'Trang web', 170, 836, 1000, 'benlieu.example', 'montserrat', 38, '#c9d5ea', navy, { weight: 500 })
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
  description: 'Lịch sáu lớp trong ngày dạng bảng trên nền đen, vạch chéo vàng chanh và tạ đòn.',
  build() {
    const black = '#101114'
    const lime = '#d4ff3f'
    const row = '#1d1f25'
    const [doc, p] = start(this.slug, 'portrait', black)
    art(p, 'Vạch chéo', () => {
      p.polygon({ name: 'Vạch lớn', points: [[760, 0], [940, 0], [700, 520], [520, 520]], fill: '#23252c' })
      p.polygon({ name: 'Vạch chanh', points: [[980, 0], [1080, 0], [1080, 90], [880, 520], [740, 520]], fill: lime })
    })
    brand(p, 70, 60, 96, 'Lò Tập Sắt Thép', lime, black, '#ffffff', black, 600)
    t(p, 'Tiêu đề 1', 66, 210, 800, 'LỊCH LỚP', 'anton', 164, '#ffffff', [black, '#23252c'], { lh: 1.1 })
    t(p, 'Tiêu đề 2', 70, 400, 640, 'THỨ HAI – THỨ BẢY', 'bevietnam', 44, lime, [black, '#23252c'], { weight: 800 })
    art(p, 'Tạ đòn', () => {
      p.rect({ name: 'Đòn tạ', x: 70, y: 538, w: 940, h: 22, radius: 11, fill: '#aeb4c0' })
      for (const [x, h, w] of [[130, 120, 40], [178, 90, 30], [910, 120, 40], [872, 90, 30]] as const) p.rect({ name: 'Bánh tạ', x, y: 549 - h / 2, w, h, radius: 10, fill: lime })
    })
    const classes: [string, string, string][] = [
      ['06:00', 'Yoga buổi sáng', 'HLV Thảo'],
      ['07:30', 'Đạp xe nhóm', 'HLV Dũng'],
      ['12:00', 'Cơ bụng 30 phút', 'HLV Minh'],
      ['17:30', 'Nhảy sôi động', 'HLV Linh'],
      ['18:45', 'Sức mạnh toàn thân', 'HLV Khoa'],
      ['20:00', 'Giãn cơ thư giãn', 'HLV Thảo'],
    ]
    classes.forEach(([time, name, coach], i) => {
      const y = 640 + i * 168
      p.rect({ name: `Dòng ${name}`, x: 70, y, w: 940, h: 148, radius: 20, fill: row })
      p.rect({ name: `Mốc ${name}`, x: 70, y, w: 250, h: 148, radius: 20, fill: i % 2 === 0 ? lime : '#ffffff' })
      t(p, `Giờ ${name}`, 70, y + 40, 250, time, 'anton', 62, black, i % 2 === 0 ? lime : '#ffffff', { align: 'center', lh: 1.1 })
      t(p, `Lớp ${name}`, 356, y + 26, 630, name, 'bevietnam', 50, '#ffffff', row, { weight: 700 })
      t(p, `Huấn luyện viên ${name}`, 356, y + 92, 630, coach, 'bevietnam', 34, '#b9c0cd', row, { weight: 500 })
    })
    pill(p, 'Đăng ký', 70, 1700, 940, 140, 'TẬP THỬ MIỄN PHÍ 1 BUỔI', 'anton', 62, lime, black, 400)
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
  description: 'Hoàng hôn trên biển nhìn qua khung vòm cửa sổ, chữ viết tay và nút đặt phòng.',
  build() {
    const sand = '#f4e7d6'
    const ink = '#2b3a55'
    const rust = '#a8462e'
    const [doc, p] = start(this.slug, 'landscape', sand)
    art(p, 'Khung vòm biển', () => {
      p.path({ name: 'Viền vòm', d: 'M 970 1080 V 500 C 970 220 1180 50 1410 50 C 1640 50 1850 220 1850 500 V 1080 Z', fill: '#ffffff' })
      p.path({ name: 'Bầu trời', d: 'M 1000 1080 V 505 C 1000 245 1195 82 1410 82 C 1625 82 1820 245 1820 505 V 1080 Z', fill: { angle: 90, stops: [[0, '#6d6aa8'], [0.45, '#f08f78'], [0.68, '#ffd08a']] } })
      p.circle({ name: 'Mặt trời lặn', cx: 1410, cy: 640, r: 150, fill: '#fff0b8' })
      p.rect({ name: 'Mặt biển', x: 1000, y: 690, w: 820, h: 390, fill: '#2f6f8f' })
      for (const [x, y, w] of [[1300, 712, 220], [1340, 756, 140], [1280, 806, 260], [1360, 862, 110], [1060, 780, 120], [1660, 830, 120]] as const) p.rect({ name: 'Ánh nước', x, y, w, h: 12, radius: 6, fill: '#ffd9a0' })
      p.polygon({ name: 'Cánh buồm', points: [[1180, 560], [1180, 680], [1100, 680]], fill: '#ffffff' })
      p.path({ name: 'Thân thuyền', d: 'M 1085 686 H 1215 L 1190 712 H 1110 Z', fill: ink })
      p.path({ name: 'Bãi cát', d: 'M 1000 940 C 1200 880 1420 1000 1820 920 V 1080 H 1000 Z', fill: '#e8c18e' })
      p.path({ name: 'Thân dừa', d: 'M 1700 1020 C 1710 800 1690 640 1650 520', stroke: '#5b3b2a', strokeWidth: 26, round: true })
      for (const d of ['M 1650 520 C 1580 450 1500 470 1460 540 C 1540 500 1600 510 1650 520 Z', 'M 1650 520 C 1610 420 1530 390 1470 410 C 1560 420 1610 470 1650 520 Z', 'M 1650 520 C 1680 420 1750 390 1810 420 C 1730 430 1690 470 1650 520 Z', 'M 1650 520 C 1720 480 1790 500 1815 580 C 1750 530 1700 520 1650 520 Z']) p.path({ name: 'Lá dừa', d, fill: '#23533f' })
    })
    brand(p, 110, 80, 104, 'Khách sạn Sóng Êm', ink, '#ffffff', ink, sand, 640)
    t(p, 'Chữ viết tay', 106, 250, 800, 'Nghỉ một chút', 'dancing', 124, rust, sand, { weight: 700 })
    t(p, 'Tiêu đề 1', 104, 420, 820, 'Thức dậy', 'playfair', 140, ink, sand, { weight: 700 })
    t(p, 'Tiêu đề 2', 104, 590, 820, 'cùng biển', 'playfair', 140, ink, sand, { weight: 700 })
    t(p, 'Mô tả', 110, 790, 820, 'Phòng hướng biển, kèm bữa sáng', 'lora', 46, ink, sand, { weight: 500 })
    pill(p, 'Đặt phòng', 110, 890, 720, 110, 'Đặt phòng: songem.example', 'lora', 42, rust, '#ffffff')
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
  description: 'Chú chó và mèo ngồi cạnh nhau, dấu chân rải quanh trên nền tím nhạt.',
  build() {
    const lilac = '#e8dcff'
    const ink = '#33215c'
    const orange = '#f59a3d'
    const [doc, p] = start(this.slug, 'square', lilac)
    const paw = (cx: number, cy: number, s: number, angle: number) => {
      art(p, 'Dấu chân', () => {
        p.ellipse({ name: 'Đệm lớn', x: cx - s * 0.32, y: cy, w: s * 0.64, h: s * 0.5, fill: '#bba2ee' })
        for (const [dx, dy] of [[-0.42, -0.1], [-0.16, -0.34], [0.16, -0.34], [0.42, -0.1]]) p.circle({ name: 'Ngón', cx: cx + dx * s, cy: cy + dy * s, r: s * 0.12, fill: '#bba2ee' })
      })
      p.objects[p.objects.length - 1].set({ angle })
    }
    paw(90, 440, 80, -25)
    paw(985, 420, 90, 20)
    paw(995, 700, 60, -10)
    paw(85, 720, 62, 15)
    brand(p, 60, 48, 90, 'Tiệm Thú Cưng Bông Gòn', ink, '#ffffff', ink, lilac, 800)
    t(p, 'Tiêu đề', 40, 168, 1000, 'Boss sạch thơm', 'baloo', 120, ink, lilac, { weight: 800, align: 'center' })
    t(p, 'Phụ đề', 40, 306, 1000, 'sen vui cả ngày!', 'patrick', 76, '#a1480a', lilac, { align: 'center' })
    p.ellipse({ name: 'Thảm', x: 130, y: 790, w: 820, h: 120, fill: '#c9b3f5' })
    art(p, 'Chú chó', () => {
      p.path({ name: 'Thân chó', d: 'M 220 840 C 200 650 270 590 360 590 C 450 590 520 650 500 840 Z', fill: orange })
      p.ellipse({ name: 'Bụng chó', x: 300, y: 660, w: 120, h: 180, fill: '#ffe3bd' })
      for (const x of [262, 398]) p.rect({ name: 'Chân chó', x, y: 790, w: 60, h: 70, radius: 28, fill: '#ffe3bd' })
      p.ellipse({ name: 'Tai trái', x: 218, y: 420, w: 80, h: 190, fill: '#a85a1c', angle: 20 })
      p.ellipse({ name: 'Tai phải', x: 422, y: 420, w: 80, h: 190, fill: '#a85a1c', angle: -20 })
      p.circle({ name: 'Đầu chó', cx: 360, cy: 530, r: 128, fill: orange })
      p.ellipse({ name: 'Mõm', x: 295, y: 545, w: 130, h: 95, fill: '#ffe3bd' })
      for (const x of [315, 405]) p.circle({ name: 'Mắt chó', cx: x, cy: 502, r: 15, fill: ink })
      p.ellipse({ name: 'Mũi chó', x: 336, y: 552, w: 48, h: 34, fill: ink })
      p.path({ name: 'Lưỡi', d: 'M 340 610 C 340 660 382 660 382 610 Z', fill: '#f06a7a' })
      p.path({ name: 'Miệng chó', d: 'M 322 600 Q 342 620 360 600 Q 380 620 398 600', stroke: ink, strokeWidth: 7, round: true })
    })
    art(p, 'Bé mèo', () => {
      p.path({ name: 'Đuôi mèo', d: 'M 790 830 C 920 840 940 720 880 660', stroke: '#6d6f86', strokeWidth: 38, round: true })
      p.path({ name: 'Thân mèo', d: 'M 610 840 C 600 680 650 620 720 620 C 790 620 840 680 830 840 Z', fill: '#6d6f86' })
      p.ellipse({ name: 'Bụng mèo', x: 678, y: 690, w: 84, h: 150, fill: '#e9eaf2' })
      p.polygon({ name: 'Tai mèo trái', points: [[624, 530], [636, 430], [712, 490]], fill: '#6d6f86' })
      p.polygon({ name: 'Tai mèo phải', points: [[816, 530], [804, 430], [728, 490]], fill: '#6d6f86' })
      p.ellipse({ name: 'Đầu mèo', x: 612, y: 466, w: 216, h: 186, fill: '#6d6f86' })
      for (const x of [680, 760]) {
        p.ellipse({ name: 'Mắt mèo', x: x - 18, y: 528, w: 36, h: 42, fill: '#ffd84d' })
        p.ellipse({ name: 'Con ngươi', x: x - 5, y: 534, w: 10, h: 30, fill: ink })
      }
      p.polygon({ name: 'Mũi mèo', points: [[707, 584], [733, 584], [720, 600]], fill: '#ff9db0' })
      for (const [x1, y1, x2, y2] of [[668, 596, 580, 580], [668, 612, 584, 622], [772, 596, 860, 580], [772, 612, 856, 622]]) p.line({ name: 'Ria', x1, y1, x2, y2, color: '#ffffff', width: 5, round: true })
    })
    pill(p, 'Dịch vụ', 90, 932, 900, 100, 'Tắm tỉa · Thức ăn · Trông giữ', 'baloo', 46, ink, '#ffffff')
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
  description: 'Giỏ rau củ đầy màu sắc bên phải băng ngang xanh đậm, chữ lớn bên trái.',
  build() {
    const green = '#1d6b34'
    const cream = '#fdf6df'
    const yellow = '#ffd23f'
    const [doc, p] = start(this.slug, 'banner', green)
    p.path({ name: 'Mảng kem', d: 'M 1230 0 H 1920 V 540 H 1130 C 1060 380 1140 150 1230 0 Z', fill: cream })
    art(p, 'Rau lá', () => {
      for (const [x, y, a, c] of [[1330, 250, -60, '#5cae3f'], [1370, 220, -90, '#7cc653'], [1420, 250, -120, '#4a9a34']] as const) p.path({ name: 'Lá cải', d: leafPath(x - 90, y, 180, 90), fill: c, angle: a })
    })
    art(p, 'Cà rốt', () => {
      for (const [x, a] of [[1680, 18], [1750, 34]] as const) {
        p.path({ name: 'Củ cà rốt', d: `M ${x - 36} 160 C ${x - 36} 130 ${x + 36} 130 ${x + 36} 160 L ${x} 380 Z`, fill: '#f28a24', angle: a })
        p.path({ name: 'Lá cà rốt', d: leafPath(x + 8, 105, 100, 34), fill: '#4a9a34', angle: a - 75 })
      }
    })
    art(p, 'Trái cây', () => {
      p.circle({ name: 'Cà chua', cx: 1480, cy: 300, r: 82, fill: '#e53935' })
      p.star({ name: 'Cuống cà chua', cx: 1480, cy: 232, size: 70, points: 5, innerRatio: 0.35, fill: '#2e7d32' })
      p.circle({ name: 'Cam', cx: 1620, cy: 300, r: 90, fill: '#ffa726' })
      p.path({ name: 'Lá cam', d: leafPath(1620, 214, 80, 30), fill: '#2e7d32', angle: -20 })
      p.ellipse({ name: 'Cà tím', x: 1255, y: 260, w: 150, h: 92, fill: '#6a2c8f', angle: -22 })
      p.ellipse({ name: 'Ánh cà chua', x: 1442, y: 260, w: 24, h: 40, fill: '#ffffff', opacity: 0.5, angle: 35 })
    })
    art(p, 'Giỏ tre', () => {
      p.path({ name: 'Thân giỏ', d: 'M 1240 330 H 1820 L 1765 495 Q 1755 515 1730 515 H 1330 Q 1305 515 1295 495 Z', fill: '#c98a45' })
      for (const y of [385, 445]) p.line({ name: 'Nan ngang', x1: 1285, y1: y, x2: 1775, y2: y, color: '#8f5a26', width: 10 })
      for (let x = 1330; x <= 1740; x += 82) p.line({ name: 'Nan dọc', x1: x, y1: 345, x2: x, y2: 505, color: '#8f5a26', width: 10 })
      p.rect({ name: 'Miệng giỏ', x: 1220, y: 316, w: 620, h: 36, radius: 18, fill: '#e0a860' })
    })
    t(p, 'Tên siêu thị', 90, 60, 900, 'LOGO · SIÊU THỊ VƯỜN XANH', 'bevietnam', 36, yellow, green, { weight: 800 })
    t(p, 'Tiêu đề', 84, 135, 1030, 'Rau quả tươi', 'paytone', 140, '#ffffff', green, { lh: 1.1 })
    t(p, 'Mô tả', 90, 322, 1000, 'Hàng mới về mỗi sáng, đóng gói trong ngày', 'bevietnam', 42, cream, green, { weight: 600 })
    pill(p, 'Giờ nhập', 90, 408, 620, 84, 'Mở cửa từ 6 giờ sáng', 'bevietnam', 40, yellow, '#173d22', 800)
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
  description: 'Chiếc xe tay ga vẽ lớn trên sàn xưởng, bốn hạng mục bảo dưỡng và băng cảnh báo.',
  build() {
    const dark = '#1c2127'
    const amber = '#ffb400'
    const red = '#e2462f'
    const [doc, p] = start(this.slug, 'landscape', dark)
    p.circle({ name: 'Vòng bánh răng', cx: 1420, cy: 500, r: 390, fill: '#2a313a' })
    art(p, 'Răng bánh răng', () => {
      for (let a = 0; a < 360; a += 30) {
        const r = (a * Math.PI) / 180
        p.rect({ name: 'Răng', x: 1420 + Math.cos(r) * 405 - 35, y: 500 + Math.sin(r) * 405 - 35, w: 70, h: 70, radius: 10, fill: '#2a313a', angle: a })
      }
    })
    p.rect({ name: 'Sàn xưởng', x: 960, y: 840, w: 900, h: 16, radius: 8, fill: '#56606d' })
    art(p, 'Xe tay ga', () => {
      p.path({ name: 'Phuộc trước', d: 'M 1680 730 L 1600 420', stroke: '#cfd6de', strokeWidth: 34, round: true })
      p.path({ name: 'Ghi đông', d: 'M 1612 430 L 1578 330 L 1520 318', stroke: '#cfd6de', strokeWidth: 28, round: true })
      p.path({ name: 'Mặt nạ', d: 'M 1560 360 C 1650 380 1700 500 1690 640 L 1600 760 H 1520 C 1590 640 1590 500 1530 400 Z', fill: red })
      p.path({ name: 'Sàn để chân', d: 'M 1300 700 H 1580 L 1540 765 H 1320 Z', fill: '#8d97a3' })
      p.path({ name: 'Thân sau', d: 'M 1010 640 C 1030 540 1150 520 1260 550 C 1350 575 1380 640 1390 720 L 1340 765 C 1300 640 1140 600 1075 720 Z', fill: red })
      p.path({ name: 'Yên xe', d: 'M 1040 545 C 1060 480 1180 485 1300 500 C 1350 508 1370 540 1350 565 C 1260 540 1140 530 1040 565 Z', fill: '#0e1114' })
      p.circle({ name: 'Đèn trước', cx: 1648, cy: 430, r: 34, fill: '#fff3b0' })
      p.rect({ name: 'Đèn sau', x: 995, y: 600, w: 36, h: 52, radius: 14, fill: amber })
      for (const cx of [1130, 1680]) {
        p.circle({ name: 'Lốp', cx, cy: 736, r: 104, fill: '#0e1114', stroke: '#6b7480', strokeWidth: 8 })
        p.circle({ name: 'Mâm', cx, cy: 736, r: 52, fill: '#cfd6de' })
        p.circle({ name: 'Trục', cx, cy: 736, r: 18, fill: dark })
      }
      p.path({ name: 'Chắn bùn', d: 'M 1565 690 C 1600 590 1750 590 1800 700', stroke: red, strokeWidth: 30, round: true })
    })
    art(p, 'Băng cảnh báo', () => {
      p.rect({ name: 'Nền vàng', x: 0, y: 960, w: 1920, h: 120, fill: amber })
      for (let x = 30; x < 1840; x += 140) p.polygon({ name: 'Sọc đen', points: [[x + 60, 960], [x + 120, 960], [x + 60, 1080], [x, 1080]], fill: dark })
    })
    brand(p, 100, 64, 100, 'Xưởng Xe Hai Bánh', amber, dark, '#ffffff', dark, 640)
    t(p, 'Tiêu đề 1', 96, 210, 880, 'BẢO DƯỠNG', 'oswald', 164, amber, dark, { weight: 700, lh: 1.1 })
    t(p, 'Tiêu đề 2', 100, 400, 860, 'XE MÁY ĐỊNH KỲ', 'oswald', 90, '#ffffff', [dark, '#2a313a'], { weight: 600 })
    ;['Thay nhớt, lọc gió', 'Kiểm tra phanh, lốp', 'Vệ sinh kim phun'].forEach((line, i) => tick(p, 104, 560 + i * 82, 46, line, 'bevietnam', amber, dark, '#ffffff', dark, 700))
    t(p, 'Điện thoại', 104, 844, 780, 'Hẹn lịch 0900 000 000', 'oswald', 64, amber, dark, { weight: 600 })
    return doc
  },
}

/* ---------------------------------------------------------------- 11. Tiết kiệm */

const bank: TemplateDesign = {
  slug: 'industry-ngan-hang-tiet-kiem-2k',
  title: 'Thông báo quầy tiết kiệm',
  category: 'industry',
  size: '2k',
  tags: ['ngân hàng', 'tiết kiệm', 'quỹ', 'giao dịch', 'thông báo', 'bank'],
  description: 'Heo đất và chồng đồng xu mọc mầm, giờ giao dịch trong hai ô lớn.',
  build() {
    const white = '#f7f9fc'
    const navy = '#0d2a57'
    const green = '#17805a'
    const [doc, p] = start(this.slug, '2k', white)
    p.rect({ name: 'Mảng xanh', x: 1560, y: 0, w: 1000, h: 1440, fill: '#dbeee6' })
    p.rect({ name: 'Mặt bàn', x: 1560, y: 1150, w: 1000, h: 290, fill: navy })
    art(p, 'Chồng đồng xu', () => {
      const stack = (x: number, n: number) => {
        for (let i = 0; i < n; i++) {
          p.ellipse({ name: 'Cạnh xu', x, y: 1096 - i * 46, w: 200, h: 70, fill: '#c9901f' })
          p.ellipse({ name: 'Mặt xu', x, y: 1076 - i * 46, w: 200, h: 70, fill: '#f6c445', stroke: '#c9901f', strokeWidth: 6 })
        }
      }
      stack(2140, 6)
      stack(2300, 3)
    })
    art(p, 'Mầm cây', () => {
      p.path({ name: 'Thân mầm', d: 'M 2240 875 C 2245 790 2225 730 2240 650', stroke: green, strokeWidth: 22, round: true })
      p.path({ name: 'Lá trái', d: 'M 2237 720 C 2150 740 2090 680 2085 610 C 2170 605 2230 650 2237 720 Z', fill: '#2fa577' })
      p.path({ name: 'Lá phải', d: 'M 2240 660 C 2245 570 2320 520 2400 530 C 2395 615 2330 665 2240 660 Z', fill: green })
    })
    art(p, 'Heo đất', () => {
      for (const x of [1700, 1790, 1960, 2040]) p.rect({ name: 'Chân heo', x, y: 1050, w: 70, h: 100, radius: 22, fill: '#e87f96' })
      p.path({ name: 'Đuôi heo', d: 'M 1670 900 C 1600 890 1610 820 1650 840 C 1680 860 1640 900 1610 880', stroke: '#e87f96', strokeWidth: 18, round: true })
      p.ellipse({ name: 'Thân heo', x: 1660, y: 750, w: 470, h: 360, fill: '#f6a0b3' })
      p.polygon({ name: 'Tai heo', points: [[1950, 790], [2015, 690], [2060, 810]], fill: '#e87f96' })
      p.ellipse({ name: 'Mũi heo', x: 2060, y: 880, w: 130, h: 110, fill: '#e87f96' })
      for (const x of [2100, 2150]) p.ellipse({ name: 'Lỗ mũi', x: x - 11, y: 915, w: 22, h: 40, fill: '#8f3a50' })
      p.circle({ name: 'Mắt heo', cx: 2000, cy: 865, r: 18, fill: navy })
      p.rect({ name: 'Khe xu', x: 1830, y: 778, w: 130, h: 22, radius: 11, fill: '#8f3a50' })
      p.circle({ name: 'Xu đang bỏ', cx: 1895, cy: 640, r: 80, fill: '#f6c445', stroke: '#c9901f', strokeWidth: 12 })
      p.path({ name: 'Vòng xu', d: circlePath(1895, 640, 40), stroke: '#c9901f', strokeWidth: 10 })
    })
    brand(p, 140, 110, 130, 'Ngân hàng Mầm Xanh', navy, '#ffffff', navy, white, 1100)
    pill(p, 'Nhãn thông báo', 140, 330, 400, 90, 'THÔNG BÁO', 'montserrat', 44, green, '#ffffff', 800)
    t(p, 'Tiêu đề 1', 134, 470, 1400, 'Quầy tiết kiệm', 'lora', 150, navy, white, { weight: 700 })
    t(p, 'Tiêu đề 2', 134, 650, 1400, 'mở thêm sáng thứ Bảy', 'lora', 100, green, white, { weight: 600, italic: true })
    const slots: [string, string, string][] = [['Thứ Hai – Thứ Sáu', '8:00 – 17:00', navy], ['Thứ Bảy', '8:00 – 11:30', green]]
    slots.forEach(([day, hours, fill], i) => {
      const x = 140 + i * 700
      p.rect({ name: `Ô ${day}`, x, y: 870, w: 640, h: 280, radius: 36, fill })
      t(p, `Ngày ${day}`, x, 918, 640, day, 'montserrat', 48, '#ffffff', fill, { weight: 600, align: 'center' })
      t(p, `Giờ ${day}`, x, 1010, 640, hours, 'montserrat', 80, '#ffffff', fill, { weight: 800, align: 'center' })
    })
    t(p, 'Ghi chú', 140, 1230, 1400, 'Vui lòng mang theo giấy tờ tùy thân khi giao dịch.', 'montserrat', 44, navy, white, { weight: 500 })
    t(p, 'Tổng đài', 140, 1310, 1400, 'Tổng đài 0900 000 000 · mamxanh.example', 'montserrat', 44, green, white, { weight: 700 })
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
  description: 'Máy giặt lồng ngang và bong bóng xà phòng, ba bước gửi đồ trên nền xanh nước.',
  build() {
    const aqua = '#d8f3f8'
    const deep = '#0a4a68'
    const blue = '#1479a8'
    const pink = '#ff8fab'
    const [doc, p] = start(this.slug, 'portrait', aqua)
    art(p, 'Bong bóng', () => {
      for (const [x, y, r] of [[110, 560, 60], [180, 690, 28], [960, 520, 80], [900, 660, 34], [90, 1120, 36], [990, 1060, 50], [940, 160, 56], [1010, 290, 24]] as const) {
        p.circle({ name: 'Bóng', cx: x, cy: y, r, fill: '#ffffff', stroke: '#7fc9de', strokeWidth: 6 })
        p.circle({ name: 'Ánh bóng', cx: x - r * 0.35, cy: y - r * 0.35, r: r * 0.18, fill: '#7fc9de' })
      }
    })
    brand(p, 80, 70, 96, 'Giặt Ủi Mây Trắng', deep, '#ffffff', deep, aqua, 640)
    t(p, 'Chữ viết tay', 60, 210, 960, 'Gửi đồ buổi sáng', 'dancing', 96, blue, aqua, { weight: 700, align: 'center' })
    t(p, 'Tiêu đề', 60, 338, 960, 'Chiều thơm tho', 'quicksand', 112, deep, aqua, { weight: 700, align: 'center' })
    art(p, 'Máy giặt', () => {
      p.rect({ name: 'Thân máy', x: 220, y: 540, w: 640, h: 720, radius: 56, fill: '#ffffff', stroke: deep, strokeWidth: 12 })
      p.line({ name: 'Vạch bảng điều khiển', x1: 226, y1: 680, x2: 854, y2: 680, color: deep, width: 10 })
      p.rect({ name: 'Ngăn bột giặt', x: 265, y: 580, w: 190, h: 60, radius: 16, fill: aqua })
      p.circle({ name: 'Núm xoay', cx: 640, cy: 610, r: 38, fill: pink })
      p.circle({ name: 'Nút', cx: 760, cy: 610, r: 24, fill: blue })
      p.circle({ name: 'Viền cửa', cx: 540, cy: 962, r: 232, fill: '#b9c9d3', stroke: deep, strokeWidth: 10 })
      p.circle({ name: 'Lồng giặt', cx: 540, cy: 962, r: 178, fill: '#a8e0f0' })
      p.rect({ name: 'Áo hồng', x: 435, y: 900, w: 120, h: 90, radius: 30, fill: pink, angle: 24 })
      p.rect({ name: 'Áo vàng', x: 560, y: 890, w: 90, h: 120, radius: 28, fill: '#ffd166', angle: -30 })
      p.path({ name: 'Nước', d: 'M 364 988 C 430 940 490 1040 560 994 C 620 955 670 1000 717 978 C 705 1075 630 1140 540 1140 C 450 1140 375 1080 364 988 Z', fill: blue, opacity: 0.85 })
      p.path({ name: 'Ánh kính', d: 'M 420 890 C 450 840 490 815 540 812', stroke: '#ffffff', strokeWidth: 18, round: true })
    })
    const steps = ['Gửi đồ tại tiệm', 'Giặt, sấy, gấp gọn', 'Giao lại tận nhà']
    steps.forEach((step, i) => {
      const y = 1350 + i * 124
      p.rect({ name: `Nền bước ${i + 1}`, x: 140, y, w: 800, h: 104, radius: 52, fill: '#ffffff' })
      p.circle({ name: `Vòng số ${i + 1}`, cx: 194, cy: y + 52, r: 40, fill: deep })
      t(p, `Số ${i + 1}`, 154, y + 28, 80, String(i + 1), 'quicksand', 42, '#ffffff', deep, { weight: 700, align: 'center' })
      t(p, `Bước ${i + 1}`, 266, y + 28, 650, step, 'quicksand', 46, deep, '#ffffff', { weight: 700 })
    })
    p.rect({ name: 'Chân trang', x: 0, y: 1750, w: 1080, h: 170, fill: deep })
    t(p, 'Gọi nhận đồ', 60, 1804, 960, 'Gọi nhận đồ: 0900 000 000', 'quicksand', 52, '#ffffff', deep, { weight: 700, align: 'center' })
    return doc
  },
}

const designs: TemplateDesign[] = [clinic, pharmacy, school, language, estate, gym, hotel, pet, market, moto, bank, laundry]
export default designs
