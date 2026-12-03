/**
 * Templates for high-resolution screens (2K and 4K, landscape and portrait), in the Golden brand colours. Each is
 * composed on a 1080p-equivalent grid (1920x1080 or 1080x1920) and scaled to the real page, so a size of 32 here is
 * the smallest readable text on every one of them.
 */
import { circlePath, DocBuilder, ringPath, type Fill, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

const INK = '#161616'
const WHITE = '#ffffff'
const MIST = '#e0e3ec'
const GREY = '#606060'
const NAVY = '#032960'
const AZURE = '#1780ff'
// Tints of the six above.
const PAPER = '#f4f5f9'
const SKY = '#a8cfff'
const DEEP = '#0b57b8'
const NAVY_2 = '#1c4077'
const NAVY_SOFT = '#bcc7dc'
const INK_2 = '#2a2a2a'
const SOFT = '#b4b6bd'

type Extra = Partial<Omit<TextOptions, 'x' | 'y' | 'w' | 'size'>>

/** Drawing on the 1080p grid; every length is multiplied up to the page. */
function start(slug: string, size: SizeKey, bg: string, pageName: string) {
  const { width, height } = SIZES[size]
  const k = Math.min(width, height) / 1080
  const doc = new DocBuilder(slug, { width, height, unit: 'px' })
  const p: PageBuilder = doc.page(pageName, { type: 'solid', color: bg })
  const s = (n: number): number => Math.round(n * k * 100) / 100
  return {
    doc,
    p,
    s,
    box(name: string, x: number, y: number, w: number, h: number, fill: Fill, radius = 0) {
      return p.rect({ name, x: s(x), y: s(y), w: s(w), h: s(h), fill, radius: s(radius) })
    },
    t(name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], px: number, color: string, on: string | readonly string[], extra: Extra = {}) {
      if (px < 32) throw new Error(`${slug} "${name}": ${px} is too small to read`)
      return p.text({ name, x: s(x), y: s(y), w: s(w), text, font, size: Math.ceil(px * k), color, on, lh: 1.15, lines: 1, ...extra })
    },
  }
}

/* ---------------------------------------------------------------- 1. Lobby welcome, 2K */

const lobby: TemplateDesign = {
  slug: 'welcome-lobby-front-desk-2k',
  title: 'Sảnh công ty – Chào mừng quý khách',
  category: 'welcome',
  size: '2k',
  tags: ['chào mừng', 'sảnh', 'lễ tân', 'công ty', 'văn phòng', 'wifi', '2k'],
  description: 'Lời chào lớn trên nền xanh đậm, dải dưới ghi lễ tân, phòng họp và Wi-Fi.',
  featured: true,
  build() {
    const { doc, box, t } = start(this.slug, '2k', NAVY, 'Chào mừng')

    box('Dấu công ty', 120, 100, 52, 52, AZURE)
    t('Tên công ty', 196, 101, 900, 'Công ty Đồi Mây', 'bevietnam', 42, WHITE, NAVY, { weight: 600 })
    t('Vị trí', 1100, 105, 700, 'Sảnh tầng trệt', 'bevietnam', 36, NAVY_SOFT, NAVY, { align: 'right' })

    t('Lời chào dòng 1', 112, 238, 1700, 'Chào mừng', 'bevietnam', 224, WHITE, NAVY, { weight: 800, lh: 1 })
    t('Lời chào dòng 2', 112, 484, 1700, 'quý khách', 'bevietnam', 224, AZURE, NAVY, { weight: 800, lh: 1 })

    box('Dải thông tin', 0, 770, 1920, 310, WHITE)
    const columns = [
      ['Lễ tân', 'Quầy bên phải'],
      ['Phòng họp', 'Tầng 2 và 3'],
      ['Wi-Fi khách', 'DoiMay Khach'],
    ] as const
    columns.forEach(([label, value], i) => {
      const x = 120 + i * 580
      if (i > 0) box(`Vạch cột ${i + 1}`, x - 56, 848, 3, 156, MIST)
      t(`Nhãn ${i + 1}`, x, 846, 500, label, 'bevietnam', 38, GREY, WHITE, { weight: 500 })
      t(`Nội dung ${i + 1}`, x, 918, 520, value, 'bevietnam', 60, NAVY, WHITE, { weight: 700 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Company announcement, 2K */

const townHall: TemplateDesign = {
  slug: 'office-all-hands-date-2k',
  title: 'Thông báo họp toàn công ty',
  category: 'office',
  size: '2k',
  tags: ['thông báo', 'họp công ty', 'nội bộ', 'lịch họp', 'văn phòng', '2k'],
  description: 'Ngày họp cỡ rất lớn bên trái, nội dung, giờ và phòng họp bên phải.',
  build() {
    const { doc, box, t } = start(this.slug, '2k', PAPER, 'Họp toàn công ty')

    box('Khối ngày', 0, 0, 700, 1080, AZURE)
    t('Thứ', 90, 150, 520, 'Thứ Sáu', 'bevietnam', 60, INK, AZURE, { weight: 600, align: 'center' })
    t('Ngày', 20, 292, 660, '18', 'anton', 400, INK, AZURE, { align: 'center', lh: 1 })
    box('Vạch dưới ngày', 270, 790, 160, 10, INK)
    t('Tháng', 90, 844, 520, 'Tháng 12', 'bevietnam', 60, INK, AZURE, { weight: 600, align: 'center' })

    t('Loại tin', 820, 150, 980, 'Thông báo nội bộ', 'bevietnam', 38, DEEP, PAPER, { weight: 700 })
    t('Tiêu đề dòng 1', 814, 242, 1000, 'Họp toàn', 'bevietnam', 164, INK, PAPER, { weight: 800 })
    t('Tiêu đề dòng 2', 814, 428, 1000, 'công ty', 'bevietnam', 164, INK, PAPER, { weight: 800 })
    t('Nội dung', 820, 654, 1000, 'Tổng kết năm và kế hoạch mới', 'bevietnam', 48, GREY, PAPER, { weight: 500 })

    box('Vạch ngang', 820, 766, 980, 3, SOFT)
    t('Nhãn giờ', 820, 816, 340, 'Bắt đầu', 'bevietnam', 34, GREY, PAPER)
    t('Giờ', 820, 874, 340, '14:00', 'bevietnam', 76, NAVY, PAPER, { weight: 800 })
    t('Nhãn phòng', 1240, 816, 560, 'Địa điểm', 'bevietnam', 34, GREY, PAPER)
    t('Phòng', 1240, 874, 580, 'Hội trường tầng 5', 'bevietnam', 60, NAVY, PAPER, { weight: 800 })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Showroom launch, 4K */

const launch: TemplateDesign = {
  slug: 'featured-showroom-halo-lamp-4k',
  title: 'Showroom – Ra mắt đèn bàn',
  category: 'featured',
  size: '4k',
  tags: ['ra mắt', 'sản phẩm mới', 'showroom', 'đèn bàn', 'nội thất', '4k'],
  description: 'Đèn vòng vẽ bằng hình khối trên nền đen, kèm tên sản phẩm và giá giới thiệu.',
  featured: true,
  build() {
    const { doc, p, s, box, t } = start(this.slug, '4k', INK, 'Ra mắt')

    box('Mặt bàn', 0, 880, 1920, 200, INK_2)

    // The lamp: base, stem and a ring of light.
    const from = p.objects.length
    const cx = 1370
    const cy = 390
    p.path({ name: 'Quầng sáng ngoài', d: ringPath(s(cx), s(cy), s(318), s(250)), fill: AZURE, opacity: 0.16 })
    box('Thân đèn', cx - 11, cy + 262, 22, 870 - (cy + 262), NAVY_SOFT)
    box('Đế đèn', cx - 190, 858, 380, 34, MIST, 17)
    p.path({ name: 'Vòng đèn', d: ringPath(s(cx), s(cy), s(284), s(246)), fill: MIST })
    p.path({ name: 'Vòng sáng', d: ringPath(s(cx), s(cy), s(246), s(224)), fill: AZURE })
    p.path({ name: 'Nút chỉnh sáng', d: circlePath(s(cx), s(875), s(8)), fill: AZURE })
    p.group('Đèn vòng', p.objects.slice(from))
    p.ellipse({ name: 'Vệt sáng trên bàn', x: s(cx - 330), y: s(920), w: s(660), h: s(46), fill: AZURE, opacity: 0.22 })

    t('Nhãn mới', 130, 128, 800, 'Mới tại showroom', 'jakarta', 40, AZURE, INK, { weight: 700 })
    t('Tên dòng 1', 122, 236, 940, 'Đèn bàn', 'jakarta', 172, WHITE, INK, { weight: 800, lh: 1 })
    t('Tên dòng 2', 122, 426, 940, 'Vầng Sáng', 'jakarta', 172, WHITE, INK, { weight: 300, lh: 1 })
    t('Đặc điểm', 132, 664, 900, 'Ba mức sáng, chạm để chỉnh', 'jakarta', 46, SOFT, INK, { weight: 500 })

    t('Nhãn giá', 132, 922, 420, 'Giá giới thiệu', 'jakarta', 34, SOFT, INK_2)
    t('Giá', 132, 968, 620, '1.290.000đ', 'jakarta', 64, WHITE, INK_2, { weight: 800, lh: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Event programme, 4K */

const programme: TemplateDesign = {
  slug: 'event-forum-timeline-4k',
  title: 'Chương trình hội thảo theo dòng giờ',
  category: 'event',
  size: '4k',
  tags: ['chương trình', 'hội thảo', 'sự kiện', 'lịch trình', 'agenda', '4k'],
  description: 'Bốn phần của chương trình xếp trên một trục giờ ngang, phần đầu được tô nổi.',
  build() {
    const { doc, p, s, box, t } = start(this.slug, '4k', WHITE, 'Chương trình')

    t('Đơn vị', 120, 100, 900, 'Hội thảo thường niên', 'montserrat', 38, DEEP, WHITE, { weight: 700 })
    t('Tiêu đề', 114, 168, 1300, 'Chương trình', 'montserrat', 160, NAVY, WHITE, { weight: 800 })
    t('Ngày', 1300, 112, 500, '09.01', 'montserrat', 120, INK, WHITE, { weight: 300, align: 'right' })
    t('Nơi tổ chức', 1200, 276, 600, 'Phòng Hoa Sen, tầng 2', 'montserrat', 36, GREY, WHITE, { align: 'right' })

    box('Trục giờ', 120, 528, 1680, 6, MIST)
    const parts = [
      ['08:30', 'Đón khách', 'và cà phê', 'Sảnh chính'],
      ['09:15', 'Phiên', 'khai mạc', 'Ban tổ chức'],
      ['10:30', 'Toạ đàm', 'chuyên đề', 'Ba diễn giả'],
      ['11:45', 'Giao lưu', 'và ăn trưa', 'Sân vườn'],
    ] as const
    parts.forEach(([time, first, second, note], i) => {
      const x = 120 + i * 430
      const on = i === 0 ? NAVY : PAPER
      p.circle({ name: `Mốc ${i + 1}`, cx: s(x + 28), cy: s(531), r: s(28), fill: i === 0 ? NAVY : AZURE })
      t(`Giờ ${i + 1}`, x, 396, 390, time, 'montserrat', 84, i === 0 ? NAVY : INK, WHITE, { weight: 700, lh: 1 })
      box(`Thẻ ${i + 1}`, x, 610, 390, 350, on, 18)
      t(`Phần ${i + 1} dòng 1`, x + 36, 660, 340, first, 'montserrat', 50, i === 0 ? WHITE : INK, on, { weight: 700 })
      t(`Phần ${i + 1} dòng 2`, x + 36, 724, 340, second, 'montserrat', 50, i === 0 ? WHITE : INK, on, { weight: 700 })
      box(`Gạch ${i + 1}`, x + 36, 830, 60, 6, AZURE)
      t(`Ghi chú ${i + 1}`, x + 36, 866, 330, note, 'montserrat', 34, i === 0 ? NAVY_SOFT : GREY, on, { weight: 500 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Building directory, 2K portrait */

const directory: TemplateDesign = {
  slug: 'wayfinding-tower-directory-2k-portrait',
  title: 'Bảng chỉ dẫn toà nhà theo tầng',
  category: 'wayfinding',
  size: '2k-portrait',
  tags: ['chỉ dẫn', 'danh bạ toà nhà', 'tầng', 'sảnh', 'directory', '2k dọc'],
  description: 'Cột số tầng đậm dần như một toà nhà, mỗi tầng một đơn vị, tầng đang đứng được tô xanh.',
  featured: true,
  build() {
    const { doc, box, t } = start(this.slug, '2k-portrait', WHITE, 'Chỉ dẫn')

    t('Tên toà nhà', 80, 96, 920, 'Toà nhà Mây Trắng', 'bevietnam', 42, DEEP, WHITE, { weight: 700 })
    t('Tiêu đề', 74, 168, 940, 'Chỉ dẫn tầng', 'bevietnam', 124, INK, WHITE, { weight: 800 })

    const floors = [
      ['6', 'Sân thượng', 'Cà phê ngoài trời'],
      ['5', 'Hội trường', 'Phòng đào tạo'],
      ['4', 'Công ty Sao Biển', 'Phòng 401 – 406'],
      ['3', 'Công ty Đồi Mây', 'Phòng 301 – 308'],
      ['2', 'Phòng họp chung', 'Phòng 201 – 204'],
      ['1', 'Phòng khám nội bộ', 'Kho bưu phẩm'],
      ['G', 'Lễ tân', 'Bạn đang ở đây'],
    ] as const
    const top = 410
    const row = 194
    floors.forEach(([floor, name, detail], i) => {
      const y = top + i * row
      const here = i === floors.length - 1
      const tower = here ? AZURE : i % 2 === 0 ? NAVY : NAVY_2
      const ground = here ? AZURE : WHITE
      if (here) box('Nền tầng đang đứng', 0, y, 1080, row, AZURE)
      else box(`Ô tầng ${floor}`, 80, y, 190, row, tower)
      t(`Số tầng ${floor}`, 80, y + 40, 190, floor, 'bevietnam', 92, here ? INK : WHITE, tower, { weight: 800, align: 'center' })
      t(`Đơn vị tầng ${floor}`, 320, y + 37, 700, name, 'bevietnam', 58, INK, ground, { weight: 700 })
      t(`Chi tiết tầng ${floor}`, 320, y + 118, 700, detail, 'bevietnam', 38, here ? INK : GREY, ground, { weight: here ? 600 : 400 })
      if (!here && i < floors.length - 2) box(`Vạch tầng ${floor}`, 320, y + row - 2, 680, 3, MIST)
    })

    t('Hướng thang máy', 80, 1806, 920, 'Thang máy ở bên trái quầy lễ tân', 'bevietnam', 38, GREY, WHITE, { weight: 500 })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Opening hours, 2K portrait */

const hours: TemplateDesign = {
  slug: 'notice-week-hours-bars-2k-portrait',
  title: 'Giờ mở cửa cả tuần dạng thanh',
  category: 'notice',
  size: '2k-portrait',
  tags: ['giờ mở cửa', 'giờ làm việc', 'lịch tuần', 'cửa hàng', 'opening hours', '2k dọc'],
  description: 'Mỗi ngày một thanh trên thang giờ chung, nhìn là biết ngày nào mở muộn.',
  build() {
    const { doc, box, t } = start(this.slug, '2k-portrait', MIST, 'Giờ mở cửa')

    t('Tên cửa hàng', 80, 100, 920, 'Tiệm sách Lá Me', 'bevietnam', 42, DEEP, MIST, { weight: 700 })
    t('Tiêu đề dòng 1', 72, 222, 940, 'Giờ', 'oswald', 200, NAVY, MIST, { weight: 700, upper: true, lh: 1.1 })
    t('Tiêu đề dòng 2', 72, 456, 940, 'mở cửa', 'oswald', 200, NAVY, MIST, { weight: 700, upper: true, lh: 1.1 })

    // Scale: 07:00 at the left end of a track, 23:00 at the right.
    const left = 80
    const width = 920
    const at = (hour: number): number => left + ((hour - 7) / 16) * width
    const days = [
      ['Thứ Hai', 8, 21],
      ['Thứ Ba', 8, 21],
      ['Thứ Tư', 8, 21],
      ['Thứ Năm', 8, 21],
      ['Thứ Sáu', 8, 22],
      ['Thứ Bảy', 8, 23],
      ['Chủ Nhật', 9, 22],
    ] as const
    const pad = (n: number): string => `${String(n).padStart(2, '0')}:00`
    days.forEach(([day, open, close], i) => {
      const y = 734 + i * 148
      const weekend = i >= 5
      t(`Ngày ${i + 1}`, left, y, 420, day, 'bevietnam', 46, INK, MIST, { weight: 700 })
      t(`Giờ ${i + 1}`, 500, y, 500, `${pad(open)} – ${pad(close)}`, 'bevietnam', 46, weekend ? DEEP : INK, MIST, { weight: weekend ? 800 : 500, align: 'right' })
      box(`Nền thanh ${i + 1}`, left, y + 76, width, 30, WHITE, 15)
      box(`Thanh giờ ${i + 1}`, at(open), y + 76, at(close) - at(open), 30, weekend ? AZURE : NAVY, 15)
    })

    box('Khối liên hệ', 0, 1780, 1080, 140, NAVY)
    t('Điện thoại', 80, 1820, 920, 'Đặt sách: 0900 000 000', 'bevietnam', 46, WHITE, NAVY, { weight: 600, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 7. New collection, 4K portrait */

const collection: TemplateDesign = {
  slug: 'featured-collection-colour-blocks-4k-portrait',
  title: 'Bộ sưu tập mới – Bốn gam màu',
  category: 'featured',
  size: '4k-portrait',
  tags: ['bộ sưu tập', 'thời trang', 'hàng mới', 'bảng màu', 'cửa hàng', '4k dọc'],
  description: 'Bốn mảng màu lớn gọi tên bảng màu của bộ sưu tập, tiêu đề chữ chân thanh mảnh.',
  build() {
    const { doc, box, t } = start(this.slug, '4k-portrait', WHITE, 'Bộ sưu tập')

    t('Tên cửa hàng', 80, 96, 920, 'Nhà may Sợi Mộc', 'montserrat', 38, GREY, WHITE, { weight: 600, align: 'center' })
    t('Tiêu đề dòng 1', 60, 188, 960, 'Bộ sưu tập', 'playfair', 140, INK, WHITE, { align: 'center' })
    t('Tiêu đề dòng 2', 60, 354, 960, 'mùa đông', 'playfair', 140, NAVY, WHITE, { align: 'center', italic: true })

    // Four blocks of unequal size, edge to edge.
    box('Mảng than đen', 0, 600, 650, 620, INK)
    t('Tên than đen', 70, 1112, 520, 'Than đen', 'playfair', 56, WHITE, INK)
    box('Mảng xám sương', 650, 600, 430, 620, MIST)
    t('Tên xám sương', 700, 1112, 340, 'Xám sương', 'playfair', 56, INK, MIST)
    box('Mảng xanh trời', 0, 1220, 430, 460, SKY)
    t('Tên xanh trời', 70, 1572, 340, 'Xanh trời', 'playfair', 56, INK, SKY)
    box('Mảng xanh đêm', 430, 1220, 650, 460, NAVY)
    t('Tên xanh đêm', 500, 1572, 520, 'Xanh đêm', 'playfair', 56, WHITE, NAVY)

    t('Ngày bán', 80, 1722, 920, 'Mở bán từ ngày 15.12', 'montserrat', 48, INK, WHITE, { weight: 700, align: 'center' })
    t('Nơi bán', 80, 1800, 920, 'Thử đồ tại tầng 1', 'montserrat', 36, GREY, WHITE, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 8. Service list, 4K portrait */

const services: TemplateDesign = {
  slug: 'price-list-print-counter-4k-portrait',
  title: 'Bảng dịch vụ tiệm in',
  category: 'price-list',
  size: '4k-portrait',
  tags: ['bảng giá', 'dịch vụ', 'tiệm in', 'photocopy', 'in ấn', '4k dọc'],
  description: 'Năm dịch vụ đánh số trên các hàng rộng, tên, đơn vị tính và giá tách riêng để sửa.',
  build() {
    const { doc, box, t } = start(this.slug, '4k-portrait', PAPER, 'Bảng dịch vụ')

    box('Đầu trang', 0, 0, 1080, 520, NAVY)
    t('Tên tiệm', 80, 110, 920, 'Tiệm in Góc Phố', 'jakarta', 40, SKY, NAVY, { weight: 700 })
    t('Tiêu đề dòng 1', 74, 200, 940, 'Dịch vụ', 'jakarta', 128, WHITE, NAVY, { weight: 800, lh: 1 })
    t('Tiêu đề dòng 2', 74, 340, 940, 'và giá', 'jakarta', 128, WHITE, NAVY, { weight: 300, lh: 1 })

    const rows = [
      ['01', 'Photocopy', 'mỗi trang A4', '500đ'],
      ['02', 'In màu', 'mỗi trang A4', '3.000đ'],
      ['03', 'Đóng gáy', 'mỗi cuốn', '15.000đ'],
      ['04', 'Ép plastic', 'mỗi tờ A4', '8.000đ'],
      ['05', 'Danh thiếp', 'hộp 100 tấm', '90.000đ'],
    ] as const
    rows.forEach(([number, name, unit, price], i) => {
      const y = 568 + i * 224
      box(`Hàng ${number}`, 56, y, 968, 200, WHITE, 20)
      t(`Số ${number}`, 92, y + 46, 100, number, 'jakarta', 46, DEEP, WHITE, { weight: 800 })
      t(`Dịch vụ ${number}`, 214, y + 40, 480, name, 'jakarta', 54, INK, WHITE, { weight: 700 })
      t(`Đơn vị ${number}`, 214, y + 118, 440, unit, 'jakarta', 36, GREY, WHITE)
      t(`Giá ${number}`, 660, y + 68, 328, price, 'jakarta', 56, NAVY, WHITE, { weight: 800, align: 'right' })
    })

    t('Nhắc gửi tệp', 80, 1730, 920, 'Gọi trước, đến lấy sau', 'jakarta', 40, GREY, PAPER, { align: 'center' })
    t('Điện thoại', 80, 1790, 920, '0900 000 000', 'jakarta', 68, NAVY, PAPER, { weight: 800, align: 'center' })
    return doc
  },
}

export default [lobby, townHall, launch, programme, directory, hours, collection, services] satisfies TemplateDesign[]
