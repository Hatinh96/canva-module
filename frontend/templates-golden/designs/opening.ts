import { DocBuilder, circlePath, type PageBuilder } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

/** Groups whatever `draw` adds, so a drawing is one layer for the shop. */
function art(p: PageBuilder, name: string, draw: () => void): void {
  const from = p.objects.length
  draw()
  p.group(name, p.objects.slice(from))
}

const rad = (deg: number): number => (deg * Math.PI) / 180

/** A balloon with its knot, shine and string. (cx, cy) is the middle of the body. */
function balloon(p: PageBuilder, cx: number, cy: number, rx: number, color: string, string: string, tie: readonly [number, number]): void {
  const ry = rx * 1.22
  art(p, 'Bóng bay', () => {
    const y = cy + ry + rx * 0.14
    p.path({ name: 'Dây bóng', d: `M ${cx} ${y} C ${cx} ${y + (tie[1] - y) * 0.45} ${tie[0]} ${y + (tie[1] - y) * 0.55} ${tie[0]} ${tie[1]}`, stroke: string, strokeWidth: 4, round: true })
    p.ellipse({ name: 'Thân bóng', x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2, fill: color })
    p.polygon({ name: 'Nút thắt', points: [[cx, cy + ry - 6], [cx + rx * 0.17, y + 4], [cx - rx * 0.17, y + 4]], fill: color })
    p.path({ name: 'Ánh bóng', d: `M ${cx - rx * 0.66} ${cy - ry * 0.08} C ${cx - rx * 0.66} ${cy - ry * 0.48} ${cx - rx * 0.4} ${cy - ry * 0.72} ${cx - rx * 0.1} ${cy - ry * 0.76}`, stroke: '#ffffff', strokeWidth: rx * 0.12, round: true, opacity: 0.65 })
  })
}

/** Confetti at the given places: strips, dots and triangles in turn. */
function confetti(p: PageBuilder, places: readonly (readonly [number, number])[], colors: readonly string[], s = 1): void {
  art(p, 'Hoa giấy', () => {
    places.forEach(([x, y], i) => {
      const fill = colors[i % colors.length]
      const angle = ((i * 67) % 180) - 90
      if (i % 3 === 0) p.rect({ name: 'Dải giấy', x: x - 18 * s, y: y - 6 * s, w: 36 * s, h: 12 * s, radius: 3 * s, fill, angle })
      else if (i % 3 === 1) p.circle({ name: 'Chấm giấy', cx: x, cy: y, r: 9 * s, fill })
      else p.polygon({ name: 'Mảnh giấy', points: [[x, y - 14 * s], [x + 13 * s, y + 9 * s], [x - 13 * s, y + 6 * s]], fill, angle })
    })
  })
}

/* ---------------------------------------------------------------- 1. Bóng bay */

const balloons: TemplateDesign = {
  slug: 'opening-bong-bay-landscape',
  title: 'Khai trương bóng bay',
  category: 'opening',
  size: 'landscape',
  tags: ['khai trương', 'bóng bay', 'cửa hàng mới', 'ưu đãi', 'grand opening'],
  description: 'Chữ khai trương lớn bên trái, chùm bóng bay nhiều màu bên phải trên nền kem.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const cream = '#fff4e4'
    const navy = '#1d2a5b'
    const coral = '#d8392f'
    const p = doc.page('Khai trương', { type: 'solid', color: cream })
    p.circle({ name: 'Nền tròn', cx: 1520, cy: 480, r: 430, fill: '#ffe1c2' })
    const string = '#8a7a72'
    const tie = [1525, 943] as const
    balloon(p, 1330, 300, 125, '#f2a516', string, tie)
    balloon(p, 1730, 330, 120, '#2f8f83', string, tie)
    balloon(p, 1530, 240, 150, coral, string, tie)
    balloon(p, 1250, 560, 105, '#2f5fb3', string, tie)
    balloon(p, 1790, 600, 100, '#e75a86', string, tie)
    balloon(p, 1420, 520, 130, '#e75a86', string, tie)
    balloon(p, 1630, 500, 135, '#f2a516', string, tie)
    art(p, 'Nơ buộc bóng', () => {
      p.path({ name: 'Cánh nơ trái', d: 'M 1525 936 C 1440 880 1420 990 1525 950 Z', fill: coral })
      p.path({ name: 'Cánh nơ phải', d: 'M 1525 936 C 1610 880 1630 990 1525 950 Z', fill: coral })
      p.path({ name: 'Đuôi nơ', d: 'M 1520 950 L 1470 1020 M 1530 950 L 1580 1020', stroke: coral, strokeWidth: 16, round: true })
      p.circle({ name: 'Nút nơ', cx: 1525, cy: 943, r: 22, fill: '#a8231c' })
    })
    confetti(p, [[80, 60], [330, 90], [620, 56], [880, 110], [1060, 70], [1130, 250], [1090, 470], [1150, 760], [1050, 960], [820, 1010], [960, 880], [1280, 90], [1850, 110], [1860, 860], [1300, 930], [1760, 970], [60, 1000], [60, 520]], [coral, '#f2a516', '#2f8f83', '#2f5fb3', '#e75a86'], 1.2)

    p.text({ name: 'Tên cửa hàng', x: 120, y: 150, w: 900, text: 'TIỆM HOA NẮNG MAI', font: 'jakarta', weight: 700, size: 42, color: navy, on: cream, spacing: 140, lh: 1, lines: 1 })
    p.text({ name: 'Tiêu đề trên', x: 112, y: 232, w: 960, text: 'KHAI', font: 'jakarta', weight: 800, size: 220, color: coral, on: cream, lh: 1, lines: 1 })
    p.text({ name: 'Tiêu đề dưới', x: 112, y: 458, w: 1000, text: 'TRƯƠNG', font: 'jakarta', weight: 800, size: 200, color: navy, on: cream, lh: 1, lines: 1 })
    p.rect({ name: 'Nền ưu đãi', x: 120, y: 718, w: 760, h: 112, radius: 56, fill: coral })
    p.text({ name: 'Ưu đãi', x: 120, y: 746, w: 760, text: 'Giảm 30% ngày đầu tiên', font: 'jakarta', weight: 800, size: 50, color: '#ffffff', on: coral, align: 'center', lh: 1, lines: 1 })
    p.icon({ name: 'Biểu tượng lịch', icon: 'calendar', x: 124, y: 868, size: 46, color: navy, width: 4 })
    p.text({ name: 'Ngày giờ', x: 190, y: 872, w: 850, text: '8:00 Chủ Nhật, 20/12', font: 'inter', weight: 700, size: 40, color: navy, on: cream, lh: 1, lines: 1 })
    p.icon({ name: 'Biểu tượng địa chỉ', icon: 'pin', x: 124, y: 936, size: 46, color: navy, width: 4 })
    p.text({ name: 'Địa chỉ', x: 190, y: 940, w: 850, text: '12 Đường Hoa Sữa, Phường 3', font: 'inter', weight: 500, size: 40, color: navy, on: cream, lh: 1, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Cắt băng */

const ribbon: TemplateDesign = {
  slug: 'opening-cat-bang-portrait',
  title: 'Lễ cắt băng khai trương',
  category: 'opening',
  size: 'portrait',
  tags: ['khai trương', 'cắt băng', 'sang trọng', 'đỏ vàng', 'lễ khai trương'],
  description: 'Dải băng đỏ thắt nơ và chiếc kéo vàng, bố cục trang trọng cho màn dọc.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const wine = '#5a0b14'
    const gold = '#f1c667'
    const cream = '#fff3da'
    const red = '#d3202c'
    const p = doc.page('Khai trương', { type: 'solid', color: wine })
    p.rect({ name: 'Khung vàng ngoài', x: 54, y: 54, w: 972, h: 1812, radius: 12, fill: wine, stroke: gold, strokeWidth: 5 })
    p.rect({ name: 'Khung vàng trong', x: 74, y: 74, w: 932, h: 1772, radius: 6, fill: wine, stroke: '#a9812f', strokeWidth: 2 })
    art(p, 'Tia sáng', () => {
      for (let i = 0; i <= 12; i++) {
        const a = rad(180 + i * 15)
        p.line({ name: 'Tia', x1: 540 + 112 * Math.cos(a), y1: 262 + 112 * Math.sin(a), x2: 540 + (i % 2 ? 146 : 170) * Math.cos(a), y2: 262 + (i % 2 ? 146 : 170) * Math.sin(a), color: gold, width: 7, round: true })
      }
    })
    p.star({ name: 'Ngôi sao', cx: 540, cy: 232, size: 150, points: 5, innerRatio: 0.45, fill: gold })
    p.text({ name: 'Lời mời', x: 110, y: 330, w: 860, text: 'TRÂN TRỌNG KÍNH MỜI', font: 'inter', weight: 600, size: 40, color: cream, on: wine, align: 'center', spacing: 200, lh: 1, lines: 1 })
    p.text({ name: 'Tiêu đề trên', x: 90, y: 420, w: 900, text: 'Khai', font: 'fraunces', italic: true, weight: 700, size: 230, color: gold, on: wine, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Tiêu đề dưới', x: 90, y: 650, w: 900, text: 'Trương', font: 'fraunces', italic: true, weight: 700, size: 230, color: gold, on: wine, align: 'center', lh: 1, lines: 1 })

    art(p, 'Băng khánh thành', () => {
      p.path({ name: 'Dải băng trái', d: 'M 54 990 C 220 950 380 1070 540 1050 L 540 1150 C 380 1170 220 1050 54 1090 Z', fill: red })
      p.path({ name: 'Dải băng phải', d: 'M 540 1050 C 700 1030 860 950 1026 990 L 1026 1090 C 860 1050 700 1130 540 1150 Z', fill: '#b9141f' })
      p.path({ name: 'Viền băng', d: 'M 54 1006 C 220 966 380 1086 540 1066 C 700 1046 860 966 1026 1006 M 54 1074 C 220 1034 380 1154 540 1134 C 700 1114 860 1034 1026 1074', stroke: gold, strokeWidth: 4 })
      p.path({ name: 'Đuôi nơ trái', d: 'M 510 1110 L 400 1280 L 456 1262 L 478 1310 L 556 1130 Z', fill: '#b9141f' })
      p.path({ name: 'Đuôi nơ phải', d: 'M 570 1110 L 680 1280 L 624 1262 L 602 1310 L 524 1130 Z', fill: red })
      p.path({ name: 'Cánh nơ trái', d: 'M 540 1090 C 440 960 320 970 330 1070 C 338 1170 460 1170 540 1110 Z', fill: red, stroke: gold, strokeWidth: 4 })
      p.path({ name: 'Cánh nơ phải', d: 'M 540 1090 C 640 960 760 970 750 1070 C 742 1170 620 1170 540 1110 Z', fill: red, stroke: gold, strokeWidth: 4 })
      p.path({ name: 'Nếp nơ', d: 'M 500 1086 C 450 1040 400 1036 380 1060 M 580 1086 C 630 1040 680 1036 700 1060', stroke: '#8d0c16', strokeWidth: 10, round: true })
      p.rect({ name: 'Nút nơ', x: 502, y: 1058, w: 76, h: 86, radius: 28, fill: '#e83b45', stroke: gold, strokeWidth: 4 })
    })
    art(p, 'Kéo vàng', () => {
      p.path({ name: 'Lưỡi kéo một', d: 'M 806 1192 L 934 1052 L 944 1062 L 836 1214 Z', fill: '#ffe3a0' })
      p.path({ name: 'Lưỡi kéo hai', d: 'M 806 1214 L 960 1122 L 966 1136 L 826 1240 Z', fill: gold })
      p.circle({ name: 'Quai kéo một', cx: 770, cy: 1214, r: 38, fill: 'transparent', stroke: gold, strokeWidth: 17 })
      p.circle({ name: 'Quai kéo hai', cx: 804, cy: 1274, r: 38, fill: 'transparent', stroke: gold, strokeWidth: 17 })
      p.circle({ name: 'Chốt kéo', cx: 828, cy: 1208, r: 11, fill: wine, stroke: gold, strokeWidth: 5 })
    })
    confetti(p, [[150, 420], [180, 560], [112, 760], [150, 940], [930, 420], [905, 570], [970, 700], [920, 930], [170, 1190], [250, 1270], [140, 130], [940, 140], [300, 180], [790, 190]], [gold, '#ff7a6b', cream], 1.1)

    p.text({ name: 'Tên cửa hàng', x: 110, y: 1370, w: 860, text: 'NỘI THẤT AN GIA', font: 'jakarta', weight: 800, size: 68, color: cream, on: wine, align: 'center', lh: 1, lines: 1 })
    p.rect({ name: 'Nền ngày', x: 150, y: 1478, w: 780, h: 180, radius: 20, fill: cream })
    p.text({ name: 'Ngày', x: 170, y: 1514, w: 370, text: '20.12', font: 'fraunces', weight: 900, size: 110, color: wine, on: cream, align: 'center', lh: 1, lines: 1 })
    p.line({ name: 'Vạch chia', x1: 560, y1: 1508, x2: 560, y2: 1628, color: '#c79a3d', width: 4 })
    p.text({ name: 'Giờ', x: 580, y: 1520, w: 330, text: '9 giờ sáng', font: 'jakarta', weight: 800, size: 48, color: wine, on: cream, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Thứ', x: 580, y: 1588, w: 330, text: 'Chủ Nhật', font: 'inter', weight: 600, size: 38, color: wine, on: cream, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Địa chỉ', x: 110, y: 1710, w: 860, text: '88 Đại lộ Bình Minh, Quận Trung Tâm', font: 'inter', weight: 500, size: 38, color: cream, on: wine, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Quà tặng', x: 110, y: 1774, w: 860, text: 'Tặng quà cho 100 khách đầu tiên', font: 'inter', weight: 700, size: 38, color: gold, on: wine, align: 'center', lh: 1, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Mặt tiền cửa hàng */

function plant(p: PageBuilder, x: number, ground: number): void {
  art(p, 'Chậu cây', () => {
    for (const [dx, dy, a] of [[-50, -190, -34], [46, -200, 32], [0, -246, 0], [-68, -128, -62], [66, -134, 60]]) {
      p.ellipse({ name: 'Lá', x: x + dx - 30, y: ground + dy - 62, w: 60, h: 124, fill: a === 0 ? '#2f8a4c' : '#3fa35a', angle: a })
    }
    p.polygon({ name: 'Chậu', points: [[x - 72, ground - 112], [x + 72, ground - 112], [x + 52, ground], [x - 52, ground]], fill: '#c45a33' })
    p.rect({ name: 'Miệng chậu', x: x - 82, y: ground - 128, w: 164, h: 30, radius: 8, fill: '#d97047' })
  })
}

const storefront: TemplateDesign = {
  slug: 'opening-mat-tien-2k',
  title: 'Cửa hàng mới mở cửa',
  category: 'opening',
  size: '2k',
  tags: ['khai trương', 'cửa hàng mới', 'mở cửa', 'quán mới', 'mặt tiền'],
  description: 'Hình vẽ mặt tiền cửa hàng với mái hiên sọc và cờ treo, lời mời lớn bên trái.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const sky = '#bfe6f2'
    const ink = '#123a55'
    const red = '#e0492f'
    const p = doc.page('Khai trương', { type: 'solid', color: sky })
    art(p, 'Mây', () => {
      for (const [x, y, k] of [[1010, 170, 1], [2330, 120, 0.8]]) {
        for (const [dx, dy, r] of [[-70, 10, 48], [0, -18, 74], [78, 8, 54]]) p.circle({ name: 'Đám mây', cx: x + dx * k, cy: y + dy * k, r: r * k, fill: '#ffffff' })
        p.rect({ name: 'Đáy mây', x: x - 118 * k, y: y + 10 * k, w: 250 * k, h: 52 * k, radius: 26 * k, fill: '#ffffff' })
      }
    })
    p.rect({ name: 'Vỉa hè', x: 0, y: 1270, w: 2560, h: 170, fill: '#e8d9bd' })
    p.rect({ name: 'Mép vỉa hè', x: 0, y: 1270, w: 2560, h: 22, fill: '#c9b48f' })

    art(p, 'Mặt tiền cửa hàng', () => {
      p.rect({ name: 'Tường', x: 1290, y: 230, w: 1140, h: 1050, radius: 12, fill: '#fff5e1' })
      p.rect({ name: 'Mái', x: 1260, y: 200, w: 1200, h: 62, radius: 14, fill: ink })
      p.rect({ name: 'Bảng hiệu', x: 1390, y: 356, w: 940, h: 128, radius: 24, fill: ink })
      for (let i = 0; i < 10; i++) {
        const x = 1270 + i * 118
        const fill = i % 2 ? '#ffffff' : red
        p.polygon({ name: 'Sọc mái hiên', points: [[x + 20, 500], [x + 138, 500], [x + 118, 650], [x, 650]], fill })
        p.path({ name: 'Diềm mái hiên', d: `M ${x} 650 A 59 50 0 0 0 ${x + 118} 650 Z`, fill })
      }
      p.rect({ name: 'Khung kính', x: 1360, y: 750, w: 600, h: 440, radius: 16, fill: ink })
      p.rect({ name: 'Kính', x: 1382, y: 772, w: 556, h: 396, radius: 8, fill: '#8fd0e6' })
      p.path({ name: 'Ánh kính', d: 'M 1430 1000 L 1580 810 M 1480 1060 L 1700 790', stroke: '#ffffff', strokeWidth: 26, round: true, opacity: 0.55 })
      p.rect({ name: 'Kệ trưng bày', x: 1382, y: 1070, w: 556, h: 20, fill: ink })
      for (const [x, h, c] of [[1430, 90, '#f2a516'], [1540, 130, red], [1650, 76, '#2f8a4c'], [1750, 112, '#e75a86'], [1850, 94, '#f2a516']] as const) {
        p.rect({ name: 'Hộp quà', x, y: 1070 - h, w: 76, h, radius: 8, fill: c })
        p.rect({ name: 'Dây quà', x: x + 31, y: 1070 - h, w: 14, h, fill: '#fff5e1' })
      }
      p.rect({ name: 'Khung cửa', x: 2040, y: 730, w: 320, h: 540, radius: 18, fill: ink })
      p.rect({ name: 'Cánh cửa', x: 2066, y: 756, w: 268, h: 514, radius: 8, fill: '#8fd0e6' })
      p.path({ name: 'Ánh cửa', d: 'M 2100 920 L 2200 800', stroke: '#ffffff', strokeWidth: 22, round: true, opacity: 0.55 })
      p.rect({ name: 'Tay nắm', x: 2092, y: 990, w: 20, h: 120, radius: 10, fill: '#f2c14e' })
      p.rect({ name: 'Bệ tường', x: 1290, y: 1226, w: 750, h: 54, fill: '#d9bd8f' })
    })
    p.text({ name: 'Tên trên bảng hiệu', x: 1390, y: 383, w: 940, text: 'NHÀ SÁCH LÁ XANH', font: 'jakarta', weight: 800, size: 68, color: '#fff5e1', on: ink, align: 'center', lh: 1, lines: 1 })
    p.rect({ name: 'Bảng mở cửa', x: 2092, y: 830, w: 216, h: 96, radius: 14, fill: red, angle: -4 })
    p.text({ name: 'Chữ mở cửa', x: 2092, y: 854, w: 216, text: 'MỞ CỬA', font: 'jakarta', weight: 800, size: 44, color: '#ffffff', on: red, align: 'center', angle: -4, lh: 1, lines: 1 })
    plant(p, 1280, 1290)
    plant(p, 2430, 1290)
    art(p, 'Dây cờ', () => {
      p.path({ name: 'Dây', d: 'M 1262 262 Q 1860 322 2458 262', stroke: ink, strokeWidth: 5 })
      const colors = [red, '#f2a516', '#2f8a4c', '#e75a86']
      for (let i = 1; i < 14; i++) {
        const t = i / 14
        const x = 1262 + 1196 * t
        const y = 262 + 120 * t * (1 - t)
        p.polygon({ name: 'Cờ đuôi nheo', points: [[x - 28, y - 2], [x + 28, y - 2], [x, y + 46]], fill: colors[i % 4] })
      }
    })

    p.rect({ name: 'Nhãn tin vui', x: 150, y: 190, w: 560, h: 92, radius: 46, fill: ink })
    p.text({ name: 'Tin vui', x: 150, y: 214, w: 560, text: 'TIN VUI KHU PHỐ', font: 'jakarta', weight: 800, size: 44, color: '#ffffff', on: ink, align: 'center', spacing: 80, lh: 1, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 140, y: 340, w: 1080, text: 'KHAI\nTRƯƠNG', font: 'nunito', weight: 900, size: 236, color: ink, on: sky, lh: 0.98, lines: 2 })
    p.text({ name: 'Ngày', x: 150, y: 908, w: 1040, text: 'Thứ Bảy, 19/12 từ 8:00', font: 'nunito', weight: 800, size: 74, color: ink, on: sky, lh: 1, lines: 1 })
    p.rect({ name: 'Nền ưu đãi', x: 150, y: 1032, w: 900, h: 140, radius: 28, fill: '#b9321b' })
    p.text({ name: 'Ưu đãi', x: 150, y: 1069, w: 900, text: 'Mua 2 tặng 1 cả tuần', font: 'nunito', weight: 900, size: 66, color: '#ffffff', on: '#b9321b', align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Địa chỉ', x: 320, y: 1306, w: 1500, text: '25 Phố Cây Bàng, Phường Hoa Mai', font: 'inter', weight: 600, size: 52, color: ink, on: '#e8d9bd', lh: 1, lines: 1 })
    p.icon({ name: 'Biểu tượng địa chỉ', icon: 'pin', x: 240, y: 1300, size: 62, color: ink, width: 5 })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Pháo hoa */

function firework(p: PageBuilder, cx: number, cy: number, r: number, color: string, second: string, n: number): void {
  art(p, 'Chùm pháo hoa', () => {
    for (let i = 0; i < n; i++) {
      const a = rad((360 / n) * i)
      const at = (k: number): [number, number] => [cx + r * k * Math.cos(a), cy + r * k * Math.sin(a)]
      const [x1, y1] = at(0.42)
      const [x2, y2] = at(0.82)
      p.line({ name: 'Tia pháo', x1, y1, x2, y2, color, width: Math.max(4, r * 0.045), round: true })
      const [dx, dy] = at(1)
      p.circle({ name: 'Đốm sáng', cx: dx, cy: dy, r: Math.max(4, r * 0.045), fill: second })
      const b = a + rad(180 / n)
      p.circle({ name: 'Đốm trong', cx: cx + r * 0.3 * Math.cos(b), cy: cy + r * 0.3 * Math.sin(b), r: Math.max(3, r * 0.03), fill: second })
    }
  })
}

const fireworks: TemplateDesign = {
  slug: 'opening-phao-hoa-square',
  title: 'Khai trương pháo hoa',
  category: 'opening',
  size: 'square',
  tags: ['khai trương', 'pháo hoa', 'đêm hội', 'tưng bừng', 'ưu đãi'],
  description: 'Pháo hoa rực rỡ trên nền đêm và dãy phố, chữ khai trương nằm chính giữa.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const night = '#14123a'
    const gold = '#ffd35a'
    const pink = '#ff6fa8'
    const teal = '#4fe0d0'
    const p = doc.page('Khai trương', { type: 'solid', color: night })
    firework(p, 180, 164, 138, gold, '#fff0b8', 16)
    firework(p, 890, 160, 140, pink, '#ffd0e2', 14)
    firework(p, 936, 836, 84, teal, '#c8fff7', 12)
    firework(p, 142, 846, 72, pink, '#ffd0e2', 10)
    firework(p, 545, 108, 70, teal, '#c8fff7', 12)
    art(p, 'Dãy phố', () => {
      const blocks: [number, number, number][] = [[0, 120, 128], [114, 96, 82], [204, 130, 108], [740, 110, 96], [844, 124, 136], [962, 118, 90]]
      for (const [x, w, h] of blocks) {
        p.rect({ name: 'Tòa nhà', x, y: 1080 - h, w, h, fill: '#27245e' })
        for (let c = 0; c < 3; c++) for (let row = 0; row < Math.floor((h - 24) / 34); row++) {
          if ((c + row + x) % 3 !== 0) p.rect({ name: 'Cửa sổ', x: x + 18 + c * ((w - 36 - 16) / 2), y: 1080 - h + 18 + row * 34, w: 16, h: 18, fill: '#ffd35a' })
        }
      }
    })
    p.text({ name: 'Tưng bừng', x: 90, y: 292, w: 900, text: 'TƯNG BỪNG', font: 'jakarta', weight: 800, size: 62, color: teal, on: night, align: 'center', spacing: 260, lh: 1, lines: 1 })
    p.text({ name: 'Tiêu đề trên', x: 40, y: 376, w: 1000, text: 'KHAI', font: 'jakarta', weight: 800, size: 190, color: '#ffffff', on: night, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Tiêu đề dưới', x: 40, y: 572, w: 1000, text: 'TRƯƠNG', font: 'jakarta', weight: 800, size: 190, color: gold, on: night, align: 'center', lh: 1, lines: 1 })
    p.rect({ name: 'Nền ngày', x: 290, y: 804, w: 500, h: 90, radius: 45, fill: pink })
    p.text({ name: 'Ngày giờ', x: 290, y: 827, w: 500, text: '18:00  |  24/12', font: 'jakarta', weight: 800, size: 44, color: night, on: pink, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Tên cửa hàng', x: 340, y: 920, w: 400, text: 'Karaoke Sao Đêm', font: 'jakarta', weight: 700, size: 42, color: '#ffffff', on: night, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Ưu đãi', x: 340, y: 984, w: 400, text: 'Giảm 20% giờ hát', font: 'inter', weight: 600, size: 34, color: gold, on: night, align: 'center', lh: 1, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Ba ngày vàng */

function gift(p: PageBuilder, cx: number, cy: number, box: string, tie: string): void {
  art(p, 'Hộp quà', () => {
    p.rect({ name: 'Thân hộp', x: cx - 78, y: cy - 20, w: 156, h: 112, radius: 10, fill: box })
    p.rect({ name: 'Nắp hộp', x: cx - 94, y: cy - 50, w: 188, h: 40, radius: 10, fill: box, stroke: tie, strokeWidth: 3 })
    p.rect({ name: 'Dây dọc', x: cx - 15, y: cy - 50, w: 30, h: 142, fill: tie })
    p.path({ name: 'Nơ trái', d: `M ${cx} ${cy - 50} C ${cx - 90} ${cy - 120} ${cx - 90} ${cy - 30} ${cx} ${cy - 50} Z`, fill: 'transparent', stroke: tie, strokeWidth: 15, round: true })
    p.path({ name: 'Nơ phải', d: `M ${cx} ${cy - 50} C ${cx + 90} ${cy - 120} ${cx + 90} ${cy - 30} ${cx} ${cy - 50} Z`, fill: 'transparent', stroke: tie, strokeWidth: 15, round: true })
  })
}

const threeDays: TemplateDesign = {
  slug: 'opening-ba-ngay-vang-landscape',
  title: 'Ba ngày vàng khai trương',
  category: 'opening',
  size: 'landscape',
  tags: ['khai trương', 'ưu đãi', 'ba ngày vàng', 'quà tặng', 'lịch ưu đãi'],
  description: 'Ba cột ưu đãi theo từng ngày với hộp quà, tiêu đề chạy ngang phía trên.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const teal = '#0d4f4a'
    const cream = '#fdf3dc'
    const mustard = '#f4b928'
    const clay = '#c4492c'
    const p = doc.page('Khai trương', { type: 'solid', color: teal })
    art(p, 'Hình khối góc', () => {
      p.path({ name: 'Cung vàng', d: 'M 1920 0 V 330 A 330 330 0 0 1 1590 0 Z', fill: mustard })
      p.path({ name: 'Cung đỏ', d: 'M 1920 0 V 190 A 190 190 0 0 1 1730 0 Z', fill: clay })
      p.path({ name: 'Nửa tròn', d: 'M 1420 0 A 75 75 0 0 0 1570 0 Z', fill: '#2f8f83' })
      p.circle({ name: 'Chấm kem', cx: 1520, cy: 210, r: 28, fill: cream })
    })
    p.text({ name: 'Nhãn', x: 100, y: 76, w: 1250, text: 'KHAI TRƯƠNG SIÊU THỊ MINI AN VUI', font: 'jakarta', weight: 700, size: 42, color: mustard, on: teal, spacing: 100, lh: 1, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 94, y: 158, w: 1320, text: '3 ngày vàng', font: 'fraunces', weight: 900, size: 184, color: cream, on: teal, lh: 1, lines: 1 })

    const days: [string, string, string, string, string, string, string, string][] = [
      ['Thứ Sáu', '18/12', '-30%', 'Toàn bộ rau củ', cream, teal, clay, mustard],
      ['Thứ Bảy', '19/12', '1+1', 'Mua một tặng một', mustard, teal, clay, cream],
      ['Chủ Nhật', '20/12', 'QUÀ', 'Cho mọi hóa đơn', clay, '#ffffff', mustard, teal],
    ]
    days.forEach(([day, date, deal, note, card, ink, box, tie], i) => {
      const x = 100 + i * 588
      p.rect({ name: `Cột ${day}`, x, y: 420, w: 544, h: 532, radius: 272 / 3, fill: card })
      p.text({ name: `Thứ ${i + 1}`, x, y: 466, w: 544, text: day, font: 'jakarta', weight: 800, size: 52, color: ink, on: card, align: 'center', lh: 1, lines: 1 })
      p.text({ name: `Ngày ${i + 1}`, x, y: 536, w: 544, text: date, font: 'inter', weight: 600, size: 38, color: ink, on: card, align: 'center', lh: 1, lines: 1 })
      gift(p, x + 272, 680, box, tie)
      p.text({ name: `Ưu đãi ${i + 1}`, x, y: 800, w: 544, text: deal, font: 'jakarta', weight: 800, size: 88, color: ink, on: card, align: 'center', lh: 1, lines: 1 })
      p.text({ name: `Chi tiết ${i + 1}`, x, y: 898, w: 544, text: note, font: 'inter', weight: 600, size: 36, color: ink, on: card, align: 'center', lh: 1, lines: 1 })
    })
    p.text({ name: 'Địa chỉ', x: 100, y: 982, w: 1720, text: '45 Đường Lúa Vàng, Xã Phú An  |  Hotline 0900 000 000', font: 'inter', weight: 500, size: 36, color: cream, on: teal, align: 'center', lh: 1, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Lẵng hoa */

function flower(p: PageBuilder, cx: number, cy: number, r: number, petal: string, heart: string, n = 6): void {
  art(p, 'Bông hoa', () => {
    for (let i = 0; i < n; i++) {
      const a = rad((360 / n) * i - 90)
      p.path({ name: 'Cánh hoa', d: circlePath(cx + r * 0.56 * Math.cos(a), cy + r * 0.56 * Math.sin(a), r * 0.46), fill: petal, stroke: '#ffffff', strokeWidth: 3 })
    }
    p.circle({ name: 'Nhụy', cx, cy, r: r * 0.36, fill: heart })
  })
}

function sprig(p: PageBuilder, x: number, y: number, len: number, deg: number, fill: string): void {
  art(p, 'Cành lá', () => {
    const ux = Math.cos(rad(deg))
    const uy = Math.sin(rad(deg))
    p.line({ name: 'Cuống', x1: x, y1: y, x2: x + ux * len, y2: y + uy * len, color: fill, width: 8, round: true })
    for (let i = 1; i <= 4; i++) {
      for (const side of [-1, 1]) {
        const k = (i / 4.4) * len
        p.ellipse({ name: 'Lá', x: x + ux * k - uy * side * 24 - 30, y: y + uy * k + ux * side * 24 - 13, w: 60, h: 26, fill, angle: deg + side * 38 })
      }
    }
    p.ellipse({ name: 'Lá ngọn', x: x + ux * len - 30, y: y + uy * len - 13, w: 60, h: 26, fill, angle: deg })
  })
}

const flowers: TemplateDesign = {
  slug: 'opening-lang-hoa-portrait',
  title: 'Mừng ngày khai trương',
  category: 'opening',
  size: 'portrait',
  tags: ['khai trương', 'lẵng hoa', 'spa', 'tiệm đẹp', 'thanh lịch'],
  description: 'Vòng hoa lá mềm mại trên và dưới, lời đón khách thanh lịch cho spa, tiệm làm đẹp.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const paper = '#fbf6ef'
    const green = '#2f5a45'
    const rose = '#a83a5b'
    const leafA = '#7ba386'
    const leafB = '#4f7f64'
    const p = doc.page('Khai trương', { type: 'solid', color: paper })

    sprig(p, 250, 210, 260, 12, leafA)
    sprig(p, 190, 280, 280, 70, leafB)
    sprig(p, 160, 190, 200, -42, leafB)
    sprig(p, 300, 130, 250, -8, leafA)
    flower(p, 168, 190, 158, '#ee9bb0', '#f6c453')
    flower(p, 388, 124, 96, '#f7c3a8', '#c4492c', 5)
    flower(p, 112, 408, 92, '#c8466c', '#fbe08a', 5)
    flower(p, 330, 290, 54, '#f6d06a', '#a8641c')

    sprig(p, 850, 1690, 280, 192, leafA)
    sprig(p, 900, 1630, 290, 250, leafB)
    sprig(p, 920, 1720, 190, 138, leafB)
    sprig(p, 780, 1790, 270, 172, leafA)
    flower(p, 912, 1720, 164, '#ee9bb0', '#f6c453')
    flower(p, 680, 1796, 100, '#f7c3a8', '#c4492c', 5)
    flower(p, 966, 1488, 94, '#c8466c', '#fbe08a', 5)
    flower(p, 742, 1626, 56, '#f6d06a', '#a8641c')

    flower(p, 930, 190, 52, '#f6d06a', '#a8641c')

    p.ellipse({ name: 'Khung bầu dục', x: 80, y: 430, w: 920, h: 1060, fill: paper, stroke: '#d8b36a', strokeWidth: 4 })
    p.text({ name: 'Tên cửa hàng', x: 190, y: 570, w: 700, text: 'MỘC LAN SPA', font: 'jakarta', weight: 700, size: 46, color: green, on: paper, align: 'center', spacing: 200, lh: 1, lines: 1 })
    p.line({ name: 'Gạch trang trí', x1: 460, y1: 654, x2: 620, y2: 654, color: '#d8b36a', width: 5, round: true })
    p.text({ name: 'Tiêu đề trên', x: 90, y: 704, w: 900, text: 'Khai', font: 'fraunces', weight: 600, size: 200, color: rose, on: paper, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Tiêu đề dưới', x: 90, y: 906, w: 900, text: 'trương', font: 'fraunces', italic: true, weight: 600, size: 200, color: rose, on: paper, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Ngày', x: 190, y: 1178, w: 700, text: 'Ngày 15 tháng 01', font: 'fraunces', weight: 600, size: 58, color: green, on: paper, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Lời mời', x: 190, y: 1264, w: 700, text: 'Hân hạnh đón tiếp quý khách', font: 'inter', weight: 500, size: 38, color: green, on: paper, align: 'center', lh: 1, lines: 1 })
    p.rect({ name: 'Nền ưu đãi', x: 100, y: 1584, w: 420, h: 104, radius: 50, fill: green })
    p.text({ name: 'Ưu đãi', x: 100, y: 1608, w: 420, text: 'Giảm 40%', font: 'jakarta', weight: 800, size: 50, color: '#ffffff', on: green, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Địa chỉ', x: 100, y: 1730, w: 420, text: '16 Ngõ Trúc Xanh', font: 'inter', weight: 600, size: 38, color: green, on: paper, align: 'center', lh: 1, lines: 1 })
    return doc
  },
}

export default [balloons, ribbon, storefront, fireworks, threeDays, flowers]
