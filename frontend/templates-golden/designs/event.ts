import type { FabricObject } from 'fabric'
/** Original event templates: music night, football screening, workshop, seminar, members' day. */
import { circlePath, DocBuilder, type PageBuilder } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

const r = (n: number): number => Math.round(n * 100) / 100

/** Maps local coordinates to the page: rotated by `deg` about (cx, cy). */
function turned(cx: number, cy: number, deg: number): (x: number, y: number) => string {
  const a = (deg * Math.PI) / 180
  return (x, y) => `${r(cx + x * Math.cos(a) - y * Math.sin(a))} ${r(cy + x * Math.sin(a) + y * Math.cos(a))}`
}

/** A quaver: head, stem and flag. */
function note(p: PageBuilder, name: string, x: number, y: number, k: number, color: string, opacity = 1): void {
  const t = turned(x, y, -8)
  const head = `M ${t(-22 * k, 0)} C ${t(-22 * k, -22 * k)} ${t(22 * k, -26 * k)} ${t(22 * k, -4 * k)} C ${t(22 * k, 18 * k)} ${t(-22 * k, 22 * k)} ${t(-22 * k, 0)} Z`
  const stem = `M ${t(15 * k, -6 * k)} L ${t(15 * k, -96 * k)} L ${t(22 * k, -96 * k)} C ${t(26 * k, -68 * k)} ${t(62 * k, -66 * k)} ${t(50 * k, -28 * k)} C ${t(50 * k, -54 * k)} ${t(34 * k, -58 * k)} ${t(22 * k, -62 * k)} L ${t(22 * k, -6 * k)} Z`
  p.path({ name, d: `${head} ${stem}`, fill: color, opacity })
}

const music: TemplateDesign = {
  slug: 'event-music-night-portrait',
  title: 'Đêm nhạc Acoustic',
  category: 'event',
  size: 'portrait',
  tags: ['sự kiện', 'đêm nhạc', 'acoustic', 'quán cà phê', 'music'],
  description: 'Cây đàn guitar dưới ánh đèn sân khấu, ngày giờ và giá vé ở phía dưới.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const bg = '#150d30'
    const p = doc.page('Đêm nhạc', { type: 'solid', color: bg })
    p.polygon({ name: 'Đèn trái', points: [[40, 0], [150, 0], [760, 1420], [160, 1420]], fill: { angle: 90, stops: [[0, '#ff7ab6'], [1, '#150d30']] }, opacity: 0.26 })
    p.polygon({ name: 'Đèn phải', points: [[930, 0], [1040, 0], [920, 1420], [320, 1420]], fill: { angle: 90, stops: [[0, '#5fd8ff'], [1, '#150d30']] }, opacity: 0.24 })
    p.rect({ name: 'Chụp đèn trái', x: 50, y: -20, w: 90, h: 56, radius: 14, fill: '#ffd9ea', angle: -24 })
    p.rect({ name: 'Chụp đèn phải', x: 940, y: -20, w: 90, h: 56, radius: 14, fill: '#d6f4ff', angle: 24 })

    p.text({ name: 'Dòng đầu', x: 60, y: 96, w: 960, text: 'QUÁN SƯƠNG MAI GIỚI THIỆU', font: 'inter', weight: 600, size: 34, spacing: 220, color: '#c9bdf2', on: bg, align: 'center', lines: 1 })
    p.text({ name: 'Tiêu đề', x: 60, y: 160, w: 960, text: 'Đêm nhạc', font: 'fraunces', italic: true, weight: 600, size: 188, color: '#ffffff', on: bg, align: 'center', lh: 1.1, lines: 1 })
    p.text({ name: 'Tiêu đề phụ', x: 60, y: 372, w: 960, text: 'ACOUSTIC', font: 'jakarta', weight: 800, size: 156, spacing: 40, color: '#ffc45c', on: bg, align: 'center', lh: 1.1, lines: 1 })

    // Halo and guitar
    p.circle({ name: 'Vầng sáng', cx: 540, cy: 955, r: 382, fill: '#ff6f91' })
    p.circle({ name: 'Vòng trong', cx: 540, cy: 955, r: 320, fill: '#ff8a7a' })
    p.ellipse({ name: 'Sân khấu', x: 110, y: 1295, w: 860, h: 110, fill: '#2d1d58' })

    const spin = turned(540, 1032, 24)
    const t = (x: number, y: number): string => spin(x * 0.9, y * 0.9)
    const body = (g: number): string =>
      `M ${t(0, -122 - g)} C ${t(96 + g, -126 - g)} ${t(152 + g, -78)} ${t(142 + g, -12)} C ${t(136 + g, 32)} ${t(100 + g, 46)} ${t(112 + g, 82)} C ${t(130 + g, 112)} ${t(196 + g, 128)} ${t(192 + g, 214)} C ${t(188 + g, 310 + g)} ${t(96, 346 + g)} ${t(0, 346 + g)} C ${t(-96, 346 + g)} ${t(-188 - g, 310 + g)} ${t(-192 - g, 214)} C ${t(-196 - g, 128)} ${t(-130 - g, 112)} ${t(-112 - g, 82)} C ${t(-100 - g, 46)} ${t(-136 - g, 32)} ${t(-142 - g, -12)} C ${t(-152 - g, -78)} ${t(-96 - g, -126 - g)} ${t(0, -122 - g)} Z`
    const box = (x: number, y: number, w: number, h: number): string => `M ${t(x, y)} L ${t(x + w, y)} L ${t(x + w, y + h)} L ${t(x, y + h)} Z`
    const parts: FabricObject[] = [
      p.path({ name: 'Viền đàn', d: body(14), fill: '#3a1637' }),
      p.path({ name: 'Mặt đàn', d: body(0), fill: { angle: 90, stops: [[0, '#ffd27a'], [1, '#e8873c']] } }),
      p.path({ name: 'Cần đàn', d: box(-27, -438, 54, 440), fill: '#4a2233' }),
      p.path({ name: 'Đầu đàn', d: `M ${t(-30, -436)} L ${t(-46, -560)} C ${t(-20, -580)} ${t(20, -580)} ${t(46, -560)} L ${t(30, -436)} Z`, fill: '#3a1637' }),
      p.path({
        name: 'Khóa dây',
        d: [-542, -506, -470].map((y) => `${box(-70, y, 28, 18)} ${box(42, y, 28, 18)}`).join(' '),
        fill: '#fff3dc',
      }),
      p.path({ name: 'Phím đàn', d: [-396, -350, -304, -258, -212, -166].map((y) => box(-27, y, 54, 5)).join(' '), fill: '#d9a79a' }),
    ]
    const [hx, hy] = t(0, 70).split(' ').map(Number)
    parts.push(
      p.circle({ name: 'Viền lỗ thoát âm', cx: hx, cy: hy, r: 74, fill: '#fff3dc' }),
      p.circle({ name: 'Lỗ thoát âm', cx: hx, cy: hy, r: 58, fill: '#2a1030' }),
      p.path({ name: 'Ngựa đàn', d: box(-74, 222, 148, 28), fill: '#3a1637' }),
      p.path({ name: 'Dây đàn', d: [-16, -8, 0, 8, 16].map((x) => `M ${t(x, -438)} L ${t(x * 1.5, 232)}`).join(' '), stroke: '#fffaf0', strokeWidth: 2.4 }),
    )
    p.group('Đàn guitar', parts)

    note(p, 'Nốt nhạc 1', 190, 790, 1.15, '#ffffff')
    note(p, 'Nốt nhạc 2', 130, 1100, 0.8, '#ffc45c')
    note(p, 'Nốt nhạc 3', 880, 1120, 1.05, '#ffffff')
    note(p, 'Nốt nhạc 4', 956, 700, 0.75, '#5fd8ff')

    p.text({ name: 'Nhãn ngày', x: 70, y: 1458, w: 450, text: 'THỨ BẢY', font: 'inter', weight: 700, size: 38, spacing: 160, color: '#ff9bb4', on: bg, align: 'center', lines: 1 })
    p.text({ name: 'Ngày', x: 70, y: 1512, w: 450, text: '19.12', font: 'jakarta', weight: 800, size: 130, color: '#ffffff', on: bg, align: 'center', lh: 1.1, lines: 1 })
    p.rect({ name: 'Vạch chia', x: 538, y: 1468, w: 4, h: 188, fill: '#4b3a80' })
    p.text({ name: 'Nhãn giờ', x: 560, y: 1458, w: 450, text: 'BẮT ĐẦU', font: 'inter', weight: 700, size: 38, spacing: 160, color: '#ff9bb4', on: bg, align: 'center', lines: 1 })
    p.text({ name: 'Giờ', x: 560, y: 1512, w: 450, text: '19:30', font: 'jakarta', weight: 800, size: 130, color: '#ffffff', on: bg, align: 'center', lh: 1.1, lines: 1 })
    p.rect({ name: 'Khung vé', x: 90, y: 1704, w: 900, h: 112, radius: 56, fill: '#ffc45c' })
    p.text({ name: 'Giá vé', x: 90, y: 1735, w: 900, text: 'Vé 90.000₫ kèm một đồ uống', font: 'inter', weight: 800, size: 42, color: '#2a1030', on: '#ffc45c', align: 'center', lines: 1 })
    p.text({ name: 'Địa chỉ', x: 60, y: 1838, w: 960, text: 'Tầng 2, 18 đường Hoa Sữa · 0900 000 000', font: 'inter', size: 32, color: '#c9bdf2', on: bg, align: 'center', lines: 1 })
    return doc
  },
}

function crest(p: PageBuilder, name: string, cx: number, cy: number, fill: string, mark: string, letters: string): void {
  const shield = (k: number): string =>
    `M ${r(cx - 120 * k)} ${r(cy - 130 * k)} L ${r(cx + 120 * k)} ${r(cy - 130 * k)} L ${r(cx + 120 * k)} ${r(cy + 14 * k)} C ${r(cx + 120 * k)} ${r(cy + 86 * k)} ${r(cx + 60 * k)} ${r(cy + 126 * k)} ${cx} ${r(cy + 150 * k)} C ${r(cx - 60 * k)} ${r(cy + 126 * k)} ${r(cx - 120 * k)} ${r(cy + 86 * k)} ${r(cx - 120 * k)} ${r(cy + 14 * k)} Z`
  const outer = p.path({ name: `Khiên ${name}`, d: shield(1), fill: '#ffffff' })
  const inner = p.path({ name: `Nền khiên ${name}`, d: shield(0.9), fill })
  const text = p.text({ name: `Chữ tắt ${name}`, x: cx - 110, y: cy - 70, w: 220, text: letters, font: 'jakarta', weight: 800, size: 100, color: mark, on: fill, align: 'center', lh: 1.1, lines: 1 })
  p.group(`Huy hiệu ${name}`, [outer, inner, text.obj])
}

const football: TemplateDesign = {
  slug: 'event-football-night-2k',
  title: 'Xem bóng đá trực tiếp',
  category: 'event',
  size: '2k',
  tags: ['sự kiện', 'bóng đá', 'trực tiếp', 'quán', 'football'],
  description: 'Sân cỏ sọc xanh, quả bóng lớn, hai đội và giờ phát sóng.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const bg = '#06331f'
    const p = doc.page('Bóng đá', { type: 'solid', color: bg })
    for (let i = 0; i < 4; i++) p.rect({ name: `Sọc cỏ ${i + 1}`, x: 320 + i * 640, y: 0, w: 320, h: 1440, fill: '#083c25' })
    p.path({ name: 'Vạch giữa sân', d: `M 1960 0 L 1960 1140 ${circlePath(1960, 600, 520)}`, stroke: '#2f7a56', strokeWidth: 10 })

    // Ball
    const [bx, by, R] = [1960, 600, 420]
    const at = (deg: number, d: number): [number, number] => [r(bx + d * Math.cos((deg * Math.PI) / 180)), r(by + d * Math.sin((deg * Math.PI) / 180))]
    const pt = (deg: number, d: number): string => at(deg, d).join(' ')
    const parts: FabricObject[] = [
      p.ellipse({ name: 'Bóng đổ', x: bx - 360, y: by + R - 20, w: 720, h: 90, fill: '#032014' }),
      p.circle({ name: 'Quả bóng', cx: bx, cy: by, r: R, fill: { radial: true, stops: [[0, '#ffffff'], [0.7, '#eef3f0'], [1, '#b9c9c0']] } }),
    ]
    const angles = [-90, -18, 54, 126, 198]
    parts.push(p.path({ name: 'Đường may', d: angles.map((a) => `M ${pt(a, 150)} L ${pt(a, 270)} L ${pt(a - 21, 360)} M ${pt(a, 270)} L ${pt(a + 21, 360)} M ${pt(a + 21, 360)} L ${pt(a + 51, 360)}`).join(' '), stroke: '#1d2b26', strokeWidth: 9, round: true }))
    parts.push(p.polygon({ name: 'Múi giữa', points: angles.map((a) => at(a, 150)), fill: '#12211c' }))
    parts.push(
      p.path({
        name: 'Múi ngoài',
        d: angles.map((a) => `M ${pt(a + 36, 300)} L ${pt(a + 21, 360)} L ${pt(a + 22, R - 4)} A ${R - 4} ${R - 4} 0 0 1 ${pt(a + 50, R - 4)} L ${pt(a + 51, 360)} Z`).join(' '),
        fill: '#12211c',
      }),
    )
    p.group('Quả bóng đá', parts)

    p.rect({ name: 'Nhãn trực tiếp', x: 150, y: 120, w: 450, h: 92, radius: 46, fill: '#e5252a' })
    p.circle({ name: 'Chấm phát sóng', cx: 210, cy: 166, r: 16, fill: '#ffffff' })
    p.text({ name: 'Chữ trực tiếp', x: 246, y: 138, w: 320, text: 'TRỰC TIẾP', font: 'inter', weight: 800, size: 46, spacing: 60, color: '#ffffff', on: '#e5252a', align: 'center', lines: 1 })
    p.text({ name: 'Tiêu đề trên', x: 146, y: 252, w: 1260, text: 'ĐÊM CHUNG KẾT', font: 'jakarta', weight: 800, size: 124, color: '#ffffff', on: bg, lh: 1.1, lines: 1 })
    p.text({ name: 'Tiêu đề lớn', x: 146, y: 400, w: 1260, text: 'CỔ VŨ HẾT MÌNH', font: 'jakarta', weight: 800, size: 124, color: '#d8ff3e', on: [bg, '#083c25'], lh: 1.1, lines: 1 })

    crest(p, 'Rồng Xanh', 300, 780, '#1558c0', '#ffffff', 'RX')
    crest(p, 'Hổ Cam', 1070, 780, '#f28a17', '#1d1200', 'HC')
    p.text({ name: 'Đấu', x: 520, y: 716, w: 330, text: 'VS', font: 'jakarta', weight: 800, size: 130, italic: true, color: '#d8ff3e', on: [bg, '#083c25'], align: 'center', lh: 1.1, lines: 1 })
    p.text({ name: 'Đội nhà', x: 100, y: 964, w: 400, text: 'Rồng Xanh', font: 'inter', weight: 700, size: 56, color: '#ffffff', on: [bg, '#083c25'], align: 'center', lines: 1 })
    p.text({ name: 'Đội khách', x: 870, y: 964, w: 400, text: 'Hổ Cam', font: 'inter', weight: 700, size: 56, color: '#ffffff', on: [bg, '#083c25'], align: 'center', lines: 1 })

    p.rect({ name: 'Dải thông tin', x: 0, y: 1140, w: 2560, h: 300, fill: '#d8ff3e' })
    const info = (name: string, x: number, w: number, label: string, value: string): void => {
      p.text({ name: `Nhãn ${name}`, x, y: 1188, w, text: label, font: 'inter', weight: 700, size: 46, spacing: 100, color: '#2c4a12', on: '#d8ff3e', lines: 1 })
      p.text({ name, x, y: 1260, w, text: value, font: 'jakarta', weight: 800, size: 92, color: '#06331f', on: '#d8ff3e', lh: 1.1, lines: 1 })
    }
    info('Giờ phát', 150, 780, 'THỨ BẢY 12.12', 'Từ 20:00')
    info('Địa điểm', 920, 720, 'TẠI QUÁN', 'Sân Cỏ 7')
    info('Ưu đãi', 1690, 760, 'ƯU ĐÃI ĐẶT BÀN SỚM', 'Tặng đĩa mồi')
    p.rect({ name: 'Vạch chia 1', x: 840, y: 1195, w: 5, h: 190, fill: '#8fb524' })
    p.rect({ name: 'Vạch chia 2', x: 1610, y: 1195, w: 5, h: 190, fill: '#8fb524' })
    return doc
  },
}

/** A leaf pointing along `deg` from its stalk at (x, y). */
function leaf(x: number, y: number, deg: number, len: number, wide: number): string {
  const t = turned(x, y, deg)
  return `M ${t(0, 0)} C ${t(len * 0.3, -wide)} ${t(len * 0.72, -wide * 0.8)} ${t(len, 0)} C ${t(len * 0.72, wide * 0.8)} ${t(len * 0.3, wide)} ${t(0, 0)} Z`
}

const pottery: TemplateDesign = {
  slug: 'event-pottery-workshop-landscape',
  title: 'Workshop làm gốm',
  category: 'event',
  size: 'landscape',
  tags: ['sự kiện', 'workshop', 'gốm', 'thủ công', 'cuối tuần'],
  description: 'Ba bình gốm trong vòm đất nung, lịch học và học phí bên trái.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const bg = '#f5ebdd'
    const ink = '#3b261c'
    const p = doc.page('Workshop gốm', { type: 'solid', color: bg })
    p.path({ name: 'Vòm đất nung', d: 'M 1110 1080 L 1110 460 C 1110 244 1285 70 1480 70 C 1675 70 1850 244 1850 460 L 1850 1080 Z', fill: '#c4633f' })
    p.circle({ name: 'Mặt trời', cx: 1640, cy: 330, r: 100, fill: '#f2b56b' })
    p.rect({ name: 'Mặt bàn', x: 1020, y: 900, w: 900, h: 180, fill: '#7d4630' })
    p.rect({ name: 'Mép bàn', x: 1020, y: 900, w: 900, h: 16, fill: '#a2603f' })

    // Dried branches
    const stems = 'M 1340 530 C 1330 420 1290 330 1220 250 M 1345 520 C 1360 400 1400 300 1470 200 M 1342 470 C 1300 420 1250 400 1190 400'
    const leaves = [
      leaf(1222, 252, 225, 70, 24), leaf(1256, 292, 300, 62, 22), leaf(1292, 338, 190, 70, 24), leaf(1470, 200, 310, 76, 26), leaf(1436, 238, 205, 66, 22),
      leaf(1408, 285, 335, 72, 24), leaf(1384, 345, 215, 64, 22), leaf(1190, 400, 180, 66, 22), leaf(1238, 402, 250, 60, 20), leaf(1362, 408, 330, 66, 22),
    ].join(' ')
    p.group('Cành lá khô', [
      p.path({ name: 'Cành', d: stems, stroke: '#4b2a1d', strokeWidth: 8, round: true }),
      p.path({ name: 'Lá', d: leaves, fill: '#f5ebdd' }),
    ])

    // Tall vase
    p.group('Bình cao', [
      p.path({ name: 'Thân bình cao', d: 'M 1305 520 L 1385 520 C 1378 580 1385 600 1420 630 C 1480 682 1490 790 1450 900 L 1240 900 C 1200 790 1210 682 1270 630 C 1305 600 1312 580 1305 520 Z', fill: '#2f5d58' }),
      p.rect({ name: 'Miệng bình', x: 1292, y: 506, w: 106, h: 26, radius: 13, fill: '#23464a' }),
      p.path({ name: 'Hoa văn', d: 'M 1222 760 Q 1250 735 1278 760 T 1334 760 T 1390 760 T 1468 760', stroke: '#f2dfc4', strokeWidth: 10, round: true }),
      p.path({ name: 'Ánh men', d: 'M 1256 690 C 1236 740 1236 800 1254 850', stroke: '#6f9c93', strokeWidth: 14, round: true }),
    ])
    // Round pot
    p.group('Bình tròn', [
      p.path({ name: 'Thân bình tròn', d: 'M 1535 690 L 1625 690 C 1630 705 1650 712 1672 724 C 1748 766 1740 860 1690 900 L 1470 900 C 1420 860 1412 766 1488 724 C 1510 712 1530 705 1535 690 Z', fill: '#f0ddc0' }),
      p.rect({ name: 'Cổ bình', x: 1524, y: 674, w: 112, h: 24, radius: 12, fill: '#d9bd96' }),
      p.path({ name: 'Chấm men', d: [1478, 1528, 1580, 1632, 1682].map((x) => circlePath(x, 806, 13)).join(' '), fill: '#a3482b' }),
    ])
    // Cup
    p.group('Cốc gốm', [
      p.path({ name: 'Quai cốc', d: 'M 1820 800 C 1880 790 1880 864 1818 864', stroke: '#3b261c', strokeWidth: 16, round: true }),
      p.path({ name: 'Thân cốc', d: 'M 1725 775 L 1832 775 L 1826 870 C 1824 890 1810 900 1794 900 L 1763 900 C 1747 900 1733 890 1731 870 Z', fill: '#3b261c' }),
      p.rect({ name: 'Viền cốc', x: 1725, y: 775, w: 107, h: 22, fill: '#f2b56b' }),
    ])

    p.text({ name: 'Dòng đầu', x: 120, y: 112, w: 900, text: 'XƯỞNG GỐM ĐẤT LÀNH', font: 'inter', weight: 700, size: 34, spacing: 200, color: '#a3482b', on: bg, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 112, y: 186, w: 940, text: 'Tự tay làm\nmột chiếc cốc', font: 'fraunces', weight: 700, size: 124, color: ink, on: bg, lh: 1.05, lines: 2, emphasis: [{ text: 'một chiếc cốc', italic: true }] })
    p.text({ name: 'Mô tả', x: 120, y: 486, w: 900, text: 'Nặn, trang trí và mang tác phẩm về nhà', font: 'inter', size: 38, color: '#6b5042', on: bg, lines: 1 })
    p.rect({ name: 'Đường kẻ', x: 120, y: 578, w: 880, h: 3, fill: '#d7c2a8' })
    p.icon({ name: 'Biểu tượng lịch', icon: 'calendar', x: 120, y: 626, size: 54, color: '#a3482b', width: 4 })
    p.text({ name: 'Ngày học', x: 200, y: 628, w: 820, text: 'Chủ Nhật, ngày 13 tháng 12', font: 'inter', weight: 700, size: 42, color: ink, on: bg, lines: 1 })
    p.icon({ name: 'Biểu tượng đồng hồ', icon: 'clock', x: 120, y: 722, size: 54, color: '#a3482b', width: 4 })
    p.text({ name: 'Giờ học', x: 200, y: 724, w: 820, text: '09:00 – 11:30, lớp 10 người', font: 'inter', weight: 700, size: 42, color: ink, on: bg, lines: 1 })
    p.rect({ name: 'Khung học phí', x: 120, y: 836, w: 400, h: 132, radius: 20, fill: ink })
    p.text({ name: 'Học phí', x: 120, y: 862, w: 400, text: '350.000₫', font: 'jakarta', weight: 800, size: 64, color: '#ffffff', on: ink, align: 'center', lines: 1 })
    p.text({ name: 'Nhãn đăng ký', x: 560, y: 842, w: 480, text: 'Đăng ký giữ chỗ', font: 'inter', size: 34, color: '#6b5042', on: bg, lines: 1 })
    p.text({ name: 'Số điện thoại', x: 560, y: 896, w: 480, text: '0900 000 000', font: 'jakarta', weight: 800, size: 54, color: '#a3482b', on: bg, lines: 1 })
    return doc
  },
}

const seminar: TemplateDesign = {
  slug: 'event-seminar-digital-square',
  title: 'Hội thảo bán hàng thời số',
  category: 'event',
  size: 'square',
  tags: ['sự kiện', 'hội thảo', 'seminar', 'kinh doanh', 'chuyển đổi số'],
  description: 'Mảng hình học nhiều màu phía trên, chủ đề, thời gian và mã QR đăng ký.',
  async build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const bg = '#ffffff'
    const ink = '#0e1650'
    const blue = '#2442d8'
    const p = doc.page('Hội thảo', { type: 'solid', color: bg })
    const s = 270
    const tile = (i: number, j: number, color: string): void => {
      p.rect({ name: `Ô ${j * 4 + i + 1}`, x: i * s, y: j * s * 0.75, w: s, h: s * 0.75, fill: color })
    }
    const h = s * 0.75 // 202.5
    tile(0, 0, blue)
    tile(1, 0, '#ffd23f')
    tile(2, 0, ink)
    tile(3, 0, '#ff6b4a')
    // Quarter circle, rising bars, rings, half discs: one motif per tile.
    p.path({ name: 'Cung phần tư', d: `M 0 0 L ${h} 0 A ${h} ${h} 0 0 1 0 ${h} Z`, fill: '#7f97ff' })
    p.path({
      name: 'Cột tăng trưởng',
      d: [0, 1, 2, 3].map((k) => `M ${308 + k * 52} ${h} L ${308 + k * 52} ${h - 52 - k * 34} L ${346 + k * 52} ${h - 52 - k * 34} L ${346 + k * 52} ${h} Z`).join(' '),
      fill: ink,
    })
    p.path({ name: 'Vòng tròn', d: circlePath(675, h / 2, 72), stroke: '#35e0c1', strokeWidth: 20 })
    p.circle({ name: 'Tâm vòng', cx: 675, cy: h / 2, r: 26, fill: '#ffd23f' })
    p.path({ name: 'Nửa tròn', d: `M 836 0 A 109 90 0 0 0 1054 0 Z M 836 ${h} A 109 90 0 0 1 1054 ${h} Z`, fill: '#ffffff' })
    p.path({ name: 'Mũi tên đi lên', d: 'M 316 92 L 372 56 L 414 74 L 494 26 M 454 22 L 498 24 L 482 64', stroke: blue, strokeWidth: 12, round: true })

    p.text({ name: 'Loại sự kiện', x: 70, y: 262, w: 940, text: 'HỘI THẢO MIỄN PHÍ CHO CHỦ CỬA HÀNG', font: 'inter', weight: 800, size: 32, spacing: 60, color: blue, on: bg, lines: 1 })
    p.text({ name: 'Chủ đề', x: 66, y: 330, w: 950, text: 'Bán hàng\nthời công nghệ số', font: 'jakarta', weight: 800, size: 96, color: ink, on: bg, lh: 1.12, lines: 2 })
    p.text({ name: 'Mô tả', x: 70, y: 584, w: 940, text: 'Màn hình quảng cáo, thanh toán QR, chăm sóc khách', font: 'inter', size: 34, color: '#454b70', on: bg, lines: 1 })
    p.rect({ name: 'Đường kẻ', x: 70, y: 668, w: 940, h: 4, fill: ink })

    p.text({ name: 'Ngày', x: 70, y: 702, w: 620, text: 'Thứ Năm, 17.12', font: 'jakarta', weight: 800, size: 60, color: ink, on: bg, lines: 1 })
    p.text({ name: 'Giờ', x: 70, y: 792, w: 620, text: '14:00 – 17:00', font: 'inter', weight: 600, size: 44, color: ink, on: bg, lines: 1 })
    p.icon({ name: 'Biểu tượng địa điểm', icon: 'pin', x: 66, y: 878, size: 44, color: '#d6482a', width: 4 })
    p.text({ name: 'Địa điểm', x: 124, y: 878, w: 580, text: 'Hội trường Sen, tầng 3', font: 'inter', size: 36, color: ink, on: bg, lines: 1 })
    p.rect({ name: 'Nút đăng ký', x: 70, y: 950, w: 600, h: 80, radius: 14, fill: blue })
    p.text({ name: 'Chữ nút', x: 70, y: 969, w: 600, text: 'Quét mã để giữ chỗ', font: 'inter', weight: 800, size: 36, color: '#ffffff', on: blue, align: 'center', lines: 1 })

    p.rect({ name: 'Khung mã QR', x: 730, y: 724, w: 280, h: 306, radius: 20, fill: '#eef0fb' })
    await p.qr({ name: 'Mã QR đăng ký', x: 750, y: 757, size: 240, spec: { text: 'https://hoithao.example/dang-ky', fg: ink, bg: '#eef0fb' } })
    return doc
  },
}

/** A wrapped present with its ribbon and bow; (x, y) is the top-left of the box body. */
function gift(p: PageBuilder, name: string, x: number, y: number, w: number, h: number, body: string, lid: string, ribbon: string): void {
  const cx = x + w / 2
  const parts: FabricObject[] = [
    p.rect({ name: `Thân ${name}`, x, y, w, h, radius: 10, fill: body }),
    p.rect({ name: `Nắp ${name}`, x: x - 18, y: y - 54, w: w + 36, h: 62, radius: 12, fill: lid }),
    p.rect({ name: `Dây ${name}`, x: cx - 28, y: y - 54, w: 56, h: h + 54, fill: ribbon }),
    p.path({
      name: `Nơ ${name}`,
      d: `M ${cx} ${y - 52} C ${cx - 40} ${y - 150} ${cx - 140} ${y - 146} ${cx - 112} ${y - 90} C ${cx - 96} ${y - 58} ${cx - 40} ${y - 52} ${cx} ${y - 52} Z M ${cx} ${y - 52} C ${cx + 40} ${y - 150} ${cx + 140} ${y - 146} ${cx + 112} ${y - 90} C ${cx + 96} ${y - 58} ${cx + 40} ${y - 52} ${cx} ${y - 52} Z`,
      stroke: ribbon,
      strokeWidth: 22,
      round: true,
    }),
  ]
  p.group(name, parts)
}

function balloon(p: PageBuilder, name: string, cx: number, cy: number, rx: number, color: string, shine: string, endX: number, endY: number): void {
  const ry = rx * 1.2
  p.group(name, [
    p.path({ name: `Dây ${name}`, d: `M ${cx} ${cy + ry} C ${cx + 40} ${cy + ry + 90} ${endX - 60} ${endY - 90} ${endX} ${endY}`, stroke: '#ffffff', strokeWidth: 4, round: true }),
    p.ellipse({ name: `Thân ${name}`, x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2, fill: color }),
    p.polygon({ name: `Cuống ${name}`, points: [[cx, cy + ry - 6], [cx + 18, cy + ry + 20], [cx - 18, cy + ry + 20]], fill: color }),
    p.path({ name: `Ánh ${name}`, d: `M ${cx - rx * 0.66} ${cy - ry * 0.05} C ${cx - rx * 0.68} ${cy - ry * 0.42} ${cx - rx * 0.46} ${cy - ry * 0.64} ${cx - rx * 0.18} ${cy - ry * 0.72}`, stroke: shine, strokeWidth: 16, round: true }),
  ])
}

const members: TemplateDesign = {
  slug: 'event-member-day-landscape',
  title: 'Ngày hội thành viên',
  category: 'event',
  size: 'landscape',
  tags: ['sự kiện', 'thành viên', 'tri ân', 'khách hàng', 'quà tặng'],
  description: 'Bóng bay và hộp quà bên phải, ba quyền lợi thành viên bên trái.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const bg = '#5a1fc4'
    const p = doc.page('Ngày hội thành viên', { type: 'solid', color: bg })
    p.circle({ name: 'Đĩa nền', cx: 1500, cy: 560, r: 470, fill: '#6d31db' })
    p.circle({ name: 'Đĩa trong', cx: 1500, cy: 560, r: 350, fill: '#8044ea' })

    balloon(p, 'Bóng vàng', 1325, 280, 130, '#ffcb3d', '#fff0bd', 1480, 750)
    balloon(p, 'Bóng hồng', 1630, 250, 148, '#ff5d8f', '#ffc1d4', 1500, 750)
    balloon(p, 'Bóng ngọc', 1520, 450, 108, '#2ed9c3', '#bdf5ee', 1490, 750)

    gift(p, 'Hộp quà lớn', 1330, 770, 320, 230, '#ff5d8f', '#ff7fa6', '#ffe08a')
    gift(p, 'Hộp quà trái', 1130, 860, 160, 140, '#2ed9c3', '#56e6d3', '#ffffff')
    gift(p, 'Hộp quà phải', 1690, 840, 150, 160, '#ffcb3d', '#ffd966', '#c23a6c')

    const bits: [number, number, number, string][] = [
      [1100, 110, 25, '#ffcb3d'], [1220, 560, -35, '#2ed9c3'], [1150, 380, 60, '#ff5d8f'], [1850, 480, 20, '#ffcb3d'], [1810, 130, -50, '#2ed9c3'],
      [1040, 630, 40, '#ffffff'], [1870, 680, -20, '#ff5d8f'], [1470, 80, 70, '#ffffff'], [960, 70, -30, '#ff5d8f'], [880, 1010, 35, '#2ed9c3'],
    ]
    bits.forEach(([x, y, angle, color], i) => p.rect({ name: `Giấy màu ${i + 1}`, x, y, w: 42, h: 18, radius: 5, fill: color, angle }))

    p.text({ name: 'Dòng đầu', x: 120, y: 96, w: 900, text: 'TRI ÂN KHÁCH HÀNG THÂN THIẾT', font: 'inter', weight: 700, size: 34, spacing: 120, color: '#e3d3ff', on: bg, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 114, y: 162, w: 960, text: 'NGÀY HỘI\nTHÀNH VIÊN', font: 'nunito', weight: 900, size: 138, color: '#ffffff', on: bg, lh: 1.04, lines: 2 })
    p.rect({ name: 'Nhãn ngày', x: 120, y: 500, w: 560, h: 96, radius: 48, fill: '#ffcb3d' })
    p.text({ name: 'Ngày', x: 120, y: 522, w: 560, text: 'Chỉ ngày 20.12', font: 'nunito', weight: 900, size: 46, color: '#2c0b66', on: '#ffcb3d', align: 'center', lines: 1 })

    const perk = (n: number, y: number, title: string, detail: string, color: string): void => {
      p.circle({ name: `Số ${n} nền`, cx: 164, cy: y + 48, r: 44, fill: color })
      p.text({ name: `Số ${n}`, x: 120, y: y + 21, w: 88, text: String(n), font: 'nunito', weight: 900, size: 44, color: '#2c0b66', on: color, align: 'center', lines: 1 })
      p.text({ name: `Quyền lợi ${n}`, x: 236, y: y - 2, w: 800, text: title, font: 'nunito', weight: 800, size: 46, color: '#ffffff', on: bg, lines: 1 })
      p.text({ name: `Chi tiết ${n}`, x: 236, y: y + 58, w: 800, text: detail, font: 'inter', size: 32, color: '#e3d3ff', on: bg, lines: 1 })
    }
    perk(1, 656, 'Nhân đôi điểm thưởng', 'Cho mọi hóa đơn trong ngày', '#2ed9c3')
    perk(2, 784, 'Quà tặng tại quầy', 'Dành cho 200 thành viên đến sớm', '#ff8fb1')
    perk(3, 912, 'Bốc thăm may mắn', 'Công bố lúc 18:00', '#ffcb3d')
    return doc
  },
}

export default [music, football, pottery, seminar, members]
