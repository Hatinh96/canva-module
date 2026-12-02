import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

/* QR code templates. Every code holds a sample address on `.example`; the shop swaps in its own. */

function art(p: PageBuilder, name: string, draw: () => void): void {
  const from = p.objects.length
  draw()
  p.group(name, p.objects.slice(from))
}

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Quảng cáo', { type: 'solid', color: bg })]
}

type Extra = Partial<TextOptions>

/** One line of text, centred in its box unless told otherwise. */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string | string[], extra: Extra = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, align: 'center', lh: 1.1, lines: 1, ...extra })
}

/** The QR code on its own white card. */
async function code(p: PageBuilder, x: number, y: number, size: number, url: string, fg: string, pad = Math.round(size * 0.08), edge?: string): Promise<void> {
  p.rect({ name: 'Nền mã QR', x: x - pad, y: y - pad, w: size + pad * 2, h: size + pad * 2, radius: pad * 1.2, fill: '#ffffff', ...(edge ? { stroke: edge, strokeWidth: Math.max(6, pad * 0.25) } : {}) })
  await p.qr({ name: 'Mã QR (thay bằng mã của bạn)', x, y, size, spec: { text: url, fg, bg: '#ffffff' } })
}

/** Logo spot: a mark to replace with the word LOGO, and the business name beside it. */
function brand(p: PageBuilder, x: number, y: number, d: number, name: string, mark: string, markInk: string, color: string, on: string, w: number): void {
  p.rect({ name: 'Ô logo', x, y, w: d, h: d, radius: d * 0.28, fill: mark })
  t(p, 'Chữ LOGO', x, y + d * 0.37, d, 'LOGO', 'montserrat', d * 0.24, markInk, mark, { weight: 800, lh: 1, decorative: d < 90 })
  t(p, 'Tên cửa hàng', x + d * 1.28, y + d * 0.27, w, name, 'montserrat', d * 0.4, color, on, { weight: 700, align: 'left', lh: 1 })
}

/** A phone seen from the front; the screen is left for the caller to fill. */
function phone(p: PageBuilder, x: number, y: number, w: number, h: number, body: string, screen: string): void {
  p.rect({ name: 'Thân điện thoại', x, y, w, h, radius: w * 0.14, fill: body })
  p.rect({ name: 'Màn hình', x: x + w * 0.055, y: y + w * 0.055, w: w * 0.89, h: h - w * 0.11, radius: w * 0.095, fill: screen })
  p.rect({ name: 'Tai thỏ', x: x + w * 0.36, y: y + w * 0.085, w: w * 0.28, h: w * 0.055, radius: w * 0.028, fill: body })
}

function heart(p: PageBuilder, cx: number, cy: number, s: number, fill: string, angle = 0): void {
  p.path({ name: 'Trái tim', d: `M ${cx} ${cy + s * 0.5} C ${cx - s * 0.85} ${cy} ${cx - s * 0.5} ${cy - s * 0.72} ${cx} ${cy - s * 0.25} C ${cx + s * 0.5} ${cy - s * 0.72} ${cx + s * 0.85} ${cy} ${cx} ${cy + s * 0.5} Z`, fill, angle })
}

function bubble(p: PageBuilder, x: number, y: number, w: number, h: number, fill: string, tail: 'left' | 'right'): void {
  const tx = tail === 'left' ? x + w * 0.2 : x + w * 0.8
  const dir = tail === 'left' ? -1 : 1
  p.polygon({ name: 'Đuôi bóng thoại', points: [[tx - 24, y + h - 8], [tx + 24, y + h - 8], [tx + dir * 34, y + h + 38]], fill })
  p.rect({ name: 'Bóng thoại', x, y, w, h, radius: h * 0.4, fill })
}

/* ---------------------------------------------------------------- 1. Đánh giá */

const review: TemplateDesign = {
  slug: 'qr-danh-gia-sao-landscape',
  title: 'Quét mã đánh giá quán',
  category: 'qr',
  size: 'landscape',
  tags: ['qr', 'đánh giá', 'góp ý', 'review', 'sao', 'khách hàng'],
  description: 'Năm ngôi sao lớn và lời mời đánh giá bên trái, mã QR trên mảng nâu đỏ bên phải.',
  featured: true,
  async build() {
    const cream = '#fff3d9'
    const wine = '#7a1f2b'
    const gold = '#f2a516'
    const [doc, p] = start(this.slug, 'landscape', cream)
    p.path({ name: 'Mảng đỏ', d: 'M 1180 0 H 1920 V 1080 H 1180 C 1290 850 1090 640 1190 440 C 1280 260 1120 130 1180 0 Z', fill: wine })
    brand(p, 100, 80, 100, 'Quán Nhà Lá', wine, cream, wine, cream, 700)
    t(p, 'Tiêu đề 1', 100, 262, 1000, 'Bạn thấy', 'paytone', 150, wine, cream, { align: 'left' })
    t(p, 'Tiêu đề 2', 100, 436, 1000, 'hôm nay sao?', 'paytone', 118, wine, cream, { align: 'left' })
    art(p, 'Năm ngôi sao', () => {
      ;[0, 1, 2, 3, 4].forEach((i) => {
        const cy = 696 - (i === 2 ? 22 : i === 1 || i === 3 ? 10 : 0)
        p.star({ name: 'Bóng sao', cx: 182 + i * 186 + 8, cy: cy + 10, size: 170, points: 5, innerRatio: 0.5, fill: '#e9d3a4' })
        p.star({ name: 'Sao', cx: 182 + i * 186, cy, size: 170, points: 5, innerRatio: 0.5, fill: gold, stroke: wine, strokeWidth: 6 })
      })
    })
    t(p, 'Lời mời', 100, 840, 1000, 'Chấm sao giúp quán tốt hơn mỗi ngày', 'bevietnam', 44, '#4a2b20', cream, { align: 'left', weight: 600 })
    p.rect({ name: 'Gạch chân', x: 100, y: 932, w: 220, h: 14, radius: 7, fill: gold })
    await code(p, 1372, 270, 392, 'https://danhgia.quannhala.example', wine, 36, gold)
    t(p, 'Quét mã', 1300, 770, 536, 'QUÉT ĐỂ ĐÁNH GIÁ', 'bevietnam', 44, '#ffffff', wine, { weight: 800 })
    t(p, 'Cảm ơn', 1300, 846, 536, 'Chỉ mất khoảng 30 giây', 'bevietnam', 34, '#ffd98a', wine, { weight: 500 })
    art(p, 'Tim bay', () => {
      heart(p, 1430, 150, 60, gold, -18)
      heart(p, 1700, 120, 38, '#ff8a8a', 14)
      heart(p, 1790, 975, 52, gold, 20)
      heart(p, 1360, 990, 32, '#ff8a8a', -12)
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Zalo */

const zalo: TemplateDesign = {
  slug: 'qr-quan-tam-zalo-portrait',
  title: 'Quan tâm trang Zalo',
  category: 'qr',
  size: 'portrait',
  tags: ['qr', 'zalo', 'quan tâm', 'theo dõi', 'tin nhắn', 'follow'],
  description: 'Các bóng thoại vui trên nền xanh, mã QR lớn ở giữa để khách quan tâm trang.',
  async build() {
    const blue = '#0b5ed7'
    const ink = '#06306e'
    const sun = '#ffd34d'
    const [doc, p] = start(this.slug, 'portrait', blue)
    p.circle({ name: 'Vòng nền trên', cx: 980, cy: 120, r: 320, fill: '#1a6fe6' })
    p.circle({ name: 'Vòng nền dưới', cx: 60, cy: 1800, r: 420, fill: '#0a52bd' })
    brand(p, 80, 80, 100, 'Tiệm Mây Xanh', '#ffffff', ink, '#ffffff', blue, 700)
    art(p, 'Bóng thoại trang trí', () => {
      bubble(p, 80, 260, 390, 130, '#ffffff', 'left')
      for (const i of [0, 1, 2]) p.circle({ name: 'Chấm soạn tin', cx: 200 + i * 75, cy: 325, r: 20, fill: i === 1 ? blue : '#8fb8f5' })
      bubble(p, 610, 330, 390, 130, sun, 'right')
      heart(p, 726, 394, 70, '#e5484d')
      p.rect({ name: 'Dòng tin 1', x: 800, y: 368, w: 150, h: 18, radius: 9, fill: ink })
      p.rect({ name: 'Dòng tin 2', x: 800, y: 408, w: 100, h: 18, radius: 9, fill: ink })
    })
    t(p, 'Tiêu đề 1', 60, 530, 960, 'Quan tâm', 'baloo', 168, '#ffffff', blue, { weight: 800, lh: 1 })
    t(p, 'Tiêu đề 2', 60, 706, 960, 'Zalo của tiệm', 'baloo', 112, sun, blue, { weight: 800, lh: 1 })
    p.rect({ name: 'Bảng mã', x: 190, y: 900, w: 700, h: 700, radius: 70, fill: '#ffffff', shadow: { color: '#00000040', blur: 40, offsetX: 0, offsetY: 20 } })
    await p.qr({ name: 'Mã QR (thay bằng mã của bạn)', x: 270, y: 980, size: 540, spec: { text: 'https://zalo.tiemmayxanh.example', fg: ink, bg: '#ffffff' } })
    art(p, 'Góc ngắm', () => {
      for (const [x, y, sx, sy] of [[150, 860, 1, 1], [930, 860, -1, 1], [150, 1640, 1, -1], [930, 1640, -1, -1]] as const) {
        p.path({ name: 'Góc', d: `M ${x} ${y + sy * 110} V ${y} H ${x + sx * 110}`, stroke: sun, strokeWidth: 20, round: true })
      }
    })
    t(p, 'Hướng dẫn', 60, 1690, 960, 'Mở Zalo, quét mã, bấm Quan tâm', 'bevietnam', 44, '#ffffff', ['#0b5ed7', '#0a52bd'], { weight: 700 })
    t(p, 'Quyền lợi', 60, 1780, 960, 'Nhận tin món mới và ưu đãi sớm', 'bevietnam', 38, '#e4eeff', ['#0b5ed7', '#0a52bd'], { weight: 500 })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Mạng xã hội */

const social: TemplateDesign = {
  slug: 'qr-theo-doi-ba-kenh-wide',
  title: 'Theo dõi ba kênh',
  category: 'qr',
  size: 'wide',
  tags: ['qr', 'mạng xã hội', 'theo dõi', 'video ngắn', 'social', 'màn hình ghép'],
  description: 'Dải rộng nền tím đêm với ba thẻ mã QR cho trang tin, video ngắn và nhóm trò chuyện.',
  async build() {
    const night = '#1d1240'
    const [doc, p] = start(this.slug, 'wide', night)
    p.circle({ name: 'Quầng tím', cx: 300, cy: 1080, r: 620, fill: '#2d1b5e' })
    p.circle({ name: 'Quầng xa', cx: 3720, cy: -40, r: 400, fill: '#2d1b5e' })
    art(p, 'Chấm lấp lánh', () => {
      for (const [x, y, s, c] of [[90, 90, 54, '#ffcf5c'], [1180, 150, 40, '#ff7eb6'], [1100, 960, 56, '#5ce1e6'], [3780, 940, 48, '#ffcf5c'], [900, 80, 30, '#5ce1e6']] as const) p.star({ name: 'Lấp lánh', cx: x, cy: y, size: s, points: 4, innerRatio: 0.3, fill: c })
    })
    brand(p, 150, 150, 110, 'Nhà Sách Trăng Non', '#ffcf5c', night, '#ffffff', night, 800)
    t(p, 'Chữ viết tay', 150, 340, 900, 'Cùng nhau', 'dancing', 170, '#ff9fca', [night, '#2d1b5e'], { weight: 700, align: 'left' })
    t(p, 'Tiêu đề', 150, 550, 960, 'THEO DÕI', 'montserrat', 164, '#ffffff', [night, '#2d1b5e'], { weight: 900, align: 'left', lh: 1 })
    t(p, 'Tiêu đề phụ', 150, 750, 960, 'chọn kênh bạn thích, quét là xong', 'montserrat', 44, '#d9cffb', [night, '#2d1b5e'], { weight: 500, align: 'left' })
    const cards: [string, string, string, string, string][] = [
      ['TRANG TIN', 'Sách mới mỗi tuần', '#ff7eb6', 'https://trangtin.trangnon.example', 'news'],
      ['VIDEO NGẮN', 'Điểm sách 60 giây', '#5ce1e6', 'https://video.trangnon.example', 'play'],
      ['NHÓM CHAT', 'Hỏi đáp cùng bạn đọc', '#ffcf5c', 'https://nhom.trangnon.example', 'chat'],
    ]
    for (const [i, [title, sub, color, url, kind]] of cards.entries()) {
      const x = 1280 + i * 820
      p.rect({ name: `Thẻ ${title}`, x, y: 90, w: 740, h: 900, radius: 60, fill: '#ffffff' })
      p.rect({ name: `Đầu thẻ ${title}`, x: x + 30, y: 120, w: 680, h: 170, radius: 40, fill: color })
      const cx = x + 140
      art(p, `Biểu tượng ${title}`, () => {
        p.circle({ name: 'Nền biểu tượng', cx, cy: 205, r: 60, fill: night })
        if (kind === 'play') p.polygon({ name: 'Nút phát', points: [[cx - 18, 175], [cx - 18, 235], [cx + 32, 205]], fill: color })
        else if (kind === 'chat') {
          p.rect({ name: 'Khung chat', x: cx - 34, y: 178, w: 68, h: 46, radius: 18, fill: color })
          p.polygon({ name: 'Đuôi chat', points: [[cx - 20, 218], [cx, 218], [cx - 24, 240]], fill: color })
        } else {
          p.rect({ name: 'Tờ tin', x: cx - 30, y: 170, w: 60, h: 70, radius: 8, fill: color })
          for (const dy of [186, 204, 222]) p.rect({ name: 'Dòng chữ', x: cx - 18, y: dy, w: 36, h: 7, radius: 3, fill: night })
        }
      })
      t(p, `Tên kênh ${title}`, x + 215, 178, 480, title, 'montserrat', 56, night, color, { weight: 800 })
      await p.qr({ name: `Mã QR ${title}`, x: x + 130, y: 340, size: 480, spec: { text: url, fg: night, bg: '#ffffff' } })
      t(p, `Mô tả ${title}`, x + 30, 882, 680, sub, 'montserrat', 46, night, '#ffffff', { weight: 600 })
    }
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Xem thực đơn */

const menu: TemplateDesign = {
  slug: 'qr-xem-thuc-don-square',
  title: 'Quét mã xem thực đơn',
  category: 'qr',
  size: 'square',
  tags: ['qr', 'thực đơn', 'menu', 'nhà hàng', 'quán ăn', 'gọi món'],
  description: 'Bàn ăn nhìn từ trên với đĩa, dao nĩa và mã QR đặt giữa đĩa, nền xanh rêu.',
  async build() {
    const green = '#153d33'
    const ivory = '#f7f0e0'
    const brass = '#e3b866'
    const [doc, p] = start(this.slug, 'square', green)
    p.rect({ name: 'Khung viền', x: 30, y: 30, w: 1020, h: 1020, radius: 28, fill: green, stroke: brass, strokeWidth: 4 })
    t(p, 'Tên nhà hàng', 90, 68, 900, 'BẾP VƯỜN CAU · LOGO', 'quicksand', 34, brass, green, { weight: 700, spacing: 120 })
    t(p, 'Tiêu đề', 60, 134, 960, 'Thực đơn', 'playfair', 124, ivory, green, { weight: 700, italic: true })
    art(p, 'Đĩa ăn', () => {
      p.circle({ name: 'Bóng đĩa', cx: 552, cy: 620, r: 324, fill: '#0c2a23' })
      p.circle({ name: 'Đĩa', cx: 540, cy: 604, r: 324, fill: ivory })
      p.circle({ name: 'Lòng đĩa', cx: 540, cy: 604, r: 276, fill: '#ffffff', stroke: brass, strokeWidth: 5 })
    })
    await p.qr({ name: 'Mã QR (thay bằng mã của bạn)', x: 370, y: 434, size: 340, spec: { text: 'https://thucdon.bepvuoncau.example', fg: green, bg: '#ffffff' } })
    art(p, 'Nĩa', () => {
      for (const x of [88, 118, 148]) p.rect({ name: 'Răng nĩa', x, y: 380, w: 16, h: 140, radius: 8, fill: brass })
      p.path({ name: 'Cổ nĩa', d: 'M 88 500 H 164 C 164 560 140 560 140 600 H 112 C 112 560 88 560 88 500 Z', fill: brass })
      p.rect({ name: 'Cán nĩa', x: 111, y: 580, w: 30, h: 280, radius: 15, fill: brass })
    })
    art(p, 'Dao', () => {
      p.path({ name: 'Lưỡi dao', d: 'M 952 380 C 1004 420 1000 540 982 624 H 952 Z', fill: brass })
      p.rect({ name: 'Cán dao', x: 951, y: 600, w: 32, h: 260, radius: 16, fill: brass })
    })
    art(p, 'Lá thơm', () => {
      for (const [x, y, a] of [[272, 862, -35], [310, 895, 5], [808, 346, 145], [770, 313, 185]] as const) {
        p.path({ name: 'Lá', d: `M ${x - 55} ${y} C ${x - 20} ${y - 40} ${x + 25} ${y - 32} ${x + 55} ${y} C ${x + 25} ${y + 32} ${x - 20} ${y + 40} ${x - 55} ${y} Z`, fill: '#7cb342', angle: a })
        p.line({ name: 'Gân lá', x1: x - 38 * Math.cos((a * Math.PI) / 180), y1: y - 38 * Math.sin((a * Math.PI) / 180), x2: x + 38 * Math.cos((a * Math.PI) / 180), y2: y + 38 * Math.sin((a * Math.PI) / 180), color: '#dcedc8', width: 4, round: true })
      }
    })
    p.rect({ name: 'Nút hướng dẫn', x: 190, y: 946, w: 700, h: 80, radius: 40, fill: brass })
    t(p, 'Hướng dẫn', 190, 966, 700, 'Quét mã để xem và chọn món', 'quicksand', 36, green, brass, { weight: 700 })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Thành viên */

const member: TemplateDesign = {
  slug: 'qr-dang-ky-thanh-vien-2k',
  title: 'Đăng ký thành viên',
  category: 'qr',
  size: '2k',
  tags: ['qr', 'thành viên', 'tích điểm', 'đăng ký', 'ưu đãi', 'member'],
  description: 'Thẻ thành viên và hộp quà vẽ lớn, ba quyền lợi và mã đăng ký trên nền hồng phấn.',
  async build() {
    const blush = '#fbe4e0'
    const plum = '#4a1942'
    const coral = '#c2365a'
    const gold = '#f4b942'
    const [doc, p] = start(this.slug, '2k', blush)
    p.rect({ name: 'Mảng mận', x: 0, y: 0, w: 1100, h: 1440, fill: plum })
    p.circle({ name: 'Vầng sáng', cx: 550, cy: 720, r: 460, fill: '#5e2454' })
    brand(p, 110, 100, 120, 'Mỹ phẩm Hạ Vy', gold, plum, '#ffffff', plum, 700)
    art(p, 'Thẻ thành viên', () => {
      p.rect({ name: 'Thẻ sau', x: 200, y: 380, w: 700, h: 430, radius: 44, fill: coral, angle: -11 })
      p.rect({ name: 'Thẻ trước', x: 205, y: 420, w: 700, h: 430, radius: 44, fill: { angle: 25, stops: [[0, '#ffd97d'], [1, '#e9a22c']] }, angle: 4 })
      p.rect({ name: 'Chip thẻ', x: 272, y: 500, w: 110, h: 84, radius: 16, fill: '#fff1c4', angle: 4 })
      for (const i of [0, 1, 2]) p.star({ name: 'Sao hạng', cx: 700 + i * 62, cy: 575 + i * 4, size: 56, points: 5, innerRatio: 0.48, fill: plum })
      p.rect({ name: 'Dòng số thẻ', x: 260, y: 712, w: 460, h: 26, radius: 13, fill: plum, angle: 4 })
      p.rect({ name: 'Dòng tên', x: 252, y: 772, w: 260, h: 22, radius: 11, fill: '#8c5a1c', angle: 4 })
    })
    art(p, 'Hộp quà', () => {
      p.rect({ name: 'Thân hộp', x: 420, y: 1060, w: 300, h: 260, radius: 20, fill: coral })
      p.rect({ name: 'Nắp hộp', x: 395, y: 1010, w: 350, h: 84, radius: 18, fill: '#e0547a' })
      p.rect({ name: 'Ruy băng', x: 546, y: 1010, w: 48, h: 310, fill: gold })
      p.path({ name: 'Nơ trái', d: 'M 570 1010 C 470 1000 440 920 495 910 C 545 905 570 970 570 1010 Z', fill: gold })
      p.path({ name: 'Nơ phải', d: 'M 570 1010 C 670 1000 700 920 645 910 C 595 905 570 970 570 1010 Z', fill: gold })
    })
    art(p, 'Pháo giấy', () => {
      for (const [x, y, a, c] of [[150, 320, 30, gold], [960, 260, -20, '#ff9bb3'], [180, 1180, -40, '#ff9bb3'], [910, 1000, 25, gold], [840, 1260, -15, '#9be0d4'], [160, 940, 60, '#9be0d4']] as const) p.rect({ name: 'Giấy màu', x, y, w: 52, h: 20, radius: 6, fill: c, angle: a })
    })
    t(p, 'Tiêu đề 1', 1220, 120, 1220, 'Làm thành viên', 'playfair', 128, plum, blush, { weight: 800, align: 'left' })
    t(p, 'Tiêu đề 2', 1220, 286, 1220, 'nhận thêm niềm vui', 'playfair', 86, coral, blush, { italic: true, weight: 600, align: 'left' })
    const perks = ['Tích điểm mỗi lần mua', 'Quà nhỏ ngày sinh nhật', 'Biết trước chương trình mới']
    perks.forEach((perk, i) => {
      const y = 470 + i * 120
      art(p, `Dấu tích ${i + 1}`, () => {
        p.circle({ name: 'Nền tích', cx: 1260, cy: y + 34, r: 38, fill: coral })
        p.path({ name: 'Nét tích', d: `M 1241 ${y + 35} L 1254 ${y + 49} L 1281 ${y + 20}`, stroke: '#ffffff', strokeWidth: 10, round: true })
      })
      t(p, `Quyền lợi ${i + 1}`, 1330, y + 6, 1110, perk, 'montserrat', 56, plum, blush, { weight: 600, align: 'left' })
    })
    await code(p, 1260, 900, 400, 'https://thanhvien.havy.example', plum, 40, plum)
    t(p, 'Quét để đăng ký 1', 1760, 960, 680, 'QUÉT MÃ', 'montserrat', 100, plum, blush, { weight: 900, align: 'left' })
    t(p, 'Quét để đăng ký 2', 1760, 1095, 680, 'để đăng ký miễn phí', 'montserrat', 52, coral, blush, { weight: 700, align: 'left' })
    p.line({ name: 'Mũi tên', x1: 2060, y1: 1230, x2: 1770, y2: 1230, color: plum, width: 14, arrowEnd: 'triangle', round: true })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Thanh toán tại quầy */

const pay: TemplateDesign = {
  slug: 'qr-thanh-toan-tai-quay-portrait',
  title: 'Thanh toán tại quầy',
  category: 'qr',
  size: 'portrait',
  tags: ['qr', 'thanh toán', 'quầy thu ngân', 'chuyển khoản', 'pay'],
  description: 'Mã QR mẫu, ba bước thanh toán đánh số lớn và điện thoại đang quét trên nền vàng.',
  async build() {
    const yellow = '#ffcc1f'
    const black = '#17171c'
    const [doc, p] = start(this.slug, 'portrait', yellow)
    p.rect({ name: 'Đầu trang đen', x: 0, y: 0, w: 1080, h: 430, fill: black })
    art(p, 'Mái hiên', () => {
      for (let i = 0; i < 9; i++) {
        const c = i % 2 === 0 ? '#ff5a36' : '#ffffff'
        p.rect({ name: 'Sọc mái', x: i * 120, y: 430, w: 120, h: 50, fill: c })
        p.path({ name: 'Viền sóng', d: `M ${i * 120} 479 H ${i * 120 + 120} C ${i * 120 + 120} 556 ${i * 120} 556 ${i * 120} 479 Z`, fill: c })
      }
    })
    brand(p, 70, 60, 100, 'Tạp hóa Cô Ba', yellow, black, '#ffffff', black, 700)
    t(p, 'Tiêu đề', 40, 214, 1000, 'QUÉT & TRẢ', 'anton', 156, yellow, black, { lh: 1.05 })
    p.rect({ name: 'Bảng mã', x: 200, y: 610, w: 680, h: 780, radius: 48, fill: '#ffffff', stroke: black, strokeWidth: 10 })
    t(p, 'Nhãn mẫu', 200, 650, 680, 'MÃ MẪU – THAY MÃ CỦA BẠN', 'bevietnam', 32, black, '#ffffff', { weight: 700 })
    await p.qr({ name: 'Mã QR mẫu', x: 270, y: 722, size: 540, spec: { text: 'https://thanhtoan.coba.example/mau', fg: black, bg: '#ffffff' } })
    t(p, 'Tên chủ quầy', 200, 1294, 680, 'Quầy thu ngân số 1', 'bevietnam', 42, black, '#ffffff', { weight: 800 })
    const steps = ['Mở ứng dụng thanh toán', 'Quét mã, nhập số tiền', 'Đưa màn hình cho thu ngân']
    steps.forEach((step, i) => {
      const y = 1450 + i * 140
      p.rect({ name: `Nền bước ${i + 1}`, x: 70, y, w: 940, h: 118, radius: 59, fill: black })
      p.circle({ name: `Vòng số ${i + 1}`, cx: 130, cy: y + 59, r: 46, fill: yellow })
      t(p, `Số ${i + 1}`, 84, y + 28, 92, String(i + 1), 'anton', 54, black, yellow, { lh: 1 })
      t(p, `Bước ${i + 1}`, 200, y + 35, 790, step, 'bevietnam', 44, '#ffffff', black, { weight: 600, align: 'left' })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 7. Gọi món tại bàn */

const table: TemplateDesign = {
  slug: 'qr-goi-mon-tai-ban-banner',
  title: 'Gọi món tại bàn',
  category: 'qr',
  size: 'banner',
  tags: ['qr', 'gọi món', 'tại bàn', 'quán nước', 'băng ngang', 'order'],
  description: 'Băng ngang màu cam với ly nước, tô mì và mã QR gọi món ở bên phải.',
  async build() {
    const orange = '#c8420c'
    const cream = '#fff4e2'
    const brown = '#3d1c0e'
    const [doc, p] = start(this.slug, 'banner', orange)
    p.circle({ name: 'Vòng nền', cx: 250, cy: 300, r: 250, fill: '#e05a1c' })
    art(p, 'Tô mì', () => {
      for (const x of [170, 230, 290]) p.path({ name: 'Hơi nóng', d: `M ${x} 200 C ${x - 28} 168 ${x + 28} 138 ${x} 104`, stroke: cream, strokeWidth: 10, round: true })
      p.line({ name: 'Đũa 1', x1: 210, y1: 276, x2: 430, y2: 120, color: '#ffd27a', width: 14, round: true })
      p.line({ name: 'Đũa 2', x1: 252, y1: 282, x2: 462, y2: 156, color: '#ffd27a', width: 14, round: true })
      p.ellipse({ name: 'Miệng tô', x: 80, y: 240, w: 340, h: 100, fill: cream })
      p.ellipse({ name: 'Nước dùng', x: 105, y: 252, w: 290, h: 70, fill: '#f0a830' })
      for (const i of [0, 1, 2, 3]) p.path({ name: 'Sợi mì', d: `M ${130 + i * 55} 286 q 24 -30 48 0 t 48 0`, stroke: '#ffe9a8', strokeWidth: 10, round: true })
      p.circle({ name: 'Trứng', cx: 195, cy: 275, r: 28, fill: '#ffffff' })
      p.circle({ name: 'Lòng đỏ', cx: 195, cy: 275, r: 14, fill: '#f59e0b' })
      p.path({ name: 'Thân tô', d: 'M 80 292 C 90 420 160 470 250 470 C 340 470 410 420 420 292 C 380 352 120 352 80 292 Z', fill: brown })
      p.rect({ name: 'Đế tô', x: 200, y: 462, w: 100, h: 28, radius: 8, fill: brown })
      p.path({ name: 'Hoa văn', d: 'M 120 372 Q 150 402 180 380 Q 215 420 250 388 Q 285 420 320 380 Q 350 402 380 372', stroke: '#ffd27a', strokeWidth: 8, round: true })
    })
    t(p, 'Tên quán', 540, 62, 880, 'LOGO · MÌ NHÀ BẾP', 'quicksand', 36, cream, orange, { weight: 700, align: 'left', spacing: 80 })
    t(p, 'Tiêu đề', 540, 138, 880, 'Gọi món tại bàn', 'paytone', 98, '#ffffff', orange, { align: 'left' })
    t(p, 'Mô tả', 540, 312, 880, 'Không cần chờ, quét mã trên màn hình', 'quicksand', 42, cream, orange, { weight: 700, align: 'left' })
    p.rect({ name: 'Nhãn số bàn', x: 540, y: 400, w: 440, h: 82, radius: 41, fill: cream })
    t(p, 'Số bàn', 540, 421, 440, 'Nhớ chọn số bàn', 'quicksand', 36, brown, cream, { weight: 700 })
    p.line({ name: 'Mũi tên', x1: 1100, y1: 441, x2: 1390, y2: 441, color: cream, width: 12, arrowEnd: 'triangle', round: true })
    p.rect({ name: 'Thẻ mã', x: 1450, y: 40, w: 400, h: 460, radius: 44, fill: '#ffffff' })
    await p.qr({ name: 'Mã QR (thay bằng mã của bạn)', x: 1490, y: 72, size: 320, spec: { text: 'https://goimon.minhabep.example', fg: brown, bg: '#ffffff' } })
    t(p, 'Nhãn quét', 1450, 424, 400, 'QUÉT GỌI MÓN', 'paytone', 36, brown, '#ffffff')
    return doc
  },
}

/* ---------------------------------------------------------------- 8. Góp ý */

function face(p: PageBuilder, cx: number, cy: number, r: number, fill: string, mood: -1 | 0 | 1, ink: string): void {
  art(p, mood > 0 ? 'Mặt vui' : mood < 0 ? 'Mặt buồn' : 'Mặt bình thường', () => {
    p.circle({ name: 'Mặt', cx, cy, r, fill, stroke: ink, strokeWidth: r * 0.07 })
    for (const dx of [-0.34, 0.34]) p.circle({ name: 'Mắt', cx: cx + dx * r, cy: cy - r * 0.2, r: r * 0.1, fill: ink })
    const y = cy + r * (mood < 0 ? 0.5 : 0.3)
    p.path({ name: 'Miệng', d: `M ${cx - r * 0.42} ${y} Q ${cx} ${y + mood * r * 0.38} ${cx + r * 0.42} ${y}`, stroke: ink, strokeWidth: r * 0.1, round: true })
  })
}

const survey: TemplateDesign = {
  slug: 'qr-gop-y-dich-vu-landscape',
  title: 'Góp ý dịch vụ',
  category: 'qr',
  size: 'landscape',
  tags: ['qr', 'góp ý', 'khảo sát', 'hài lòng', 'dịch vụ', 'survey'],
  description: 'Trang giấy kẻ viết tay với ba khuôn mặt cảm xúc và mã QR dán băng keo.',
  async build() {
    const paper = '#fdfcf5'
    const ink = '#1f2f4d'
    const teal = '#0f766e'
    const [doc, p] = start(this.slug, 'landscape', paper)
    art(p, 'Giấy kẻ', () => {
      for (let y = 150; y < 1080; y += 90) p.line({ name: 'Dòng kẻ', x1: 0, y1: y, x2: 1920, y2: y, color: '#cfe0ee', width: 3 })
      p.line({ name: 'Lề đỏ', x1: 108, y1: 0, x2: 108, y2: 1080, color: '#f0a3a3', width: 4 })
      for (const y of [180, 540, 900]) p.circle({ name: 'Lỗ giấy', cx: 56, cy: y, r: 24, fill: '#c9ced8' })
    })
    brand(p, 170, 64, 96, 'Tiệm Giặt Nắng Sớm', teal, '#ffffff', ink, paper, 700)
    t(p, 'Tiêu đề 1', 164, 230, 1060, 'Mình làm đã ổn chưa?', 'patrick', 118, ink, paper, { align: 'left' })
    t(p, 'Tiêu đề 2', 170, 402, 1050, 'Góp ý giúp tiệm một chút nhé', 'montserrat', 46, teal, paper, { weight: 700, align: 'left' })
    const moods: [string, string, -1 | 0 | 1][] = [['Rất thích', '#8ee0a1', 1], ['Tạm được', '#ffe08a', 0], ['Chưa vui', '#ffb4a2', -1]]
    moods.forEach(([label, fill, mood], i) => {
      const cx = 300 + i * 330
      face(p, cx, 664, 130, fill, mood, ink)
      p.rect({ name: `Nền nhãn ${label}`, x: cx - 130, y: 830, w: 260, h: 80, radius: 40, fill: ink })
      t(p, `Nhãn ${label}`, cx - 130, 842, 260, label, 'patrick', 48, '#ffffff', ink)
    })
    t(p, 'Cảm ơn', 170, 962, 1000, 'Cảm ơn bạn đã ghé tiệm!', 'patrick', 54, ink, paper, { align: 'left' })
    p.rect({ name: 'Tờ ghi chú', x: 1300, y: 190, w: 520, h: 700, fill: '#fff2a8', angle: 2.5, shadow: { color: '#00000033', blur: 30, offsetX: 6, offsetY: 16 } })
    p.rect({ name: 'Băng keo', x: 1460, y: 160, w: 200, h: 66, fill: '#7fc8c0', opacity: 0.8, angle: -4 })
    await code(p, 1380, 300, 360, 'https://gopy.nangsom.example', ink, 24)
    t(p, 'Quét mã', 1310, 714, 500, 'Quét để góp ý', 'patrick', 68, ink, '#fff2a8')
    t(p, 'Thời gian', 1310, 804, 500, 'khoảng 1 phút', 'montserrat', 34, ink, '#fff2a8', { weight: 600 })
    return doc
  },
}

const designs: TemplateDesign[] = [review, zalo, social, menu, member, pay, table, survey]
export default designs
