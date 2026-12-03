/**
 * Leisure and travel screens: showtimes, room prices, tours, departures, hall events, live music.
 * Every cell of a table is its own text box. Titles, places, people and prices are invented.
 */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

type Extra = Partial<TextOptions>

function start(slug: string, size: SizeKey, bg: string, pageName: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page(pageName, { type: 'solid', color: bg })]
}

/** One line of text (pass `lines` and `lh` for more). */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Extra = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.2, lines: 1, ...extra })
}

const rule = (p: PageBuilder, name: string, x: number, y: number, w: number, fill: string, h = 2) => p.rect({ name, x, y, w, h, fill })

/* ---------------------------------------------------------------- 1. Cinema showtimes */

const cinema: TemplateDesign = {
  slug: 'leisure-cinema-showtimes-portrait',
  title: 'Suất chiếu phim hôm nay',
  category: 'leisure',
  size: 'portrait',
  tags: ['rạp phim', 'suất chiếu', 'lịch chiếu', 'điện ảnh', 'cinema', 'showtimes'],
  description: 'Bốn phim, mỗi phim có thể loại, thời lượng và ba giờ chiếu trong ô riêng.',
  featured: true,
  build() {
    const night = '#101014'
    const white = '#ffffff'
    const amber = '#f2b441'
    const grey = '#b6b4bd'
    const cell = '#25242d'
    const line = '#3a3943'
    const [doc, p] = start(this.slug, 'portrait', night, 'Suất chiếu')

    t(p, 'Tên rạp', 80, 56, 920, 'Rạp Đèn Lồng', 'bevietnam', 42, amber, night, { weight: 600 })
    t(p, 'Tiêu đề', 74, 148, 940, 'SUẤT CHIẾU', 'oswald', 160, white, night, { weight: 700 })
    t(p, 'Ngày', 80, 370, 920, 'Thứ Bảy, 12 tháng 12', 'bevietnam', 44, grey, night)
    rule(p, 'Kẻ đầu', 80, 454, 920, amber, 6)

    const films: [string, string, string[]][] = [
      ['Mùa Gió Chướng', 'Tâm lý · 108 phút', ['10:00', '14:15', '19:30']],
      ['Chuyến Phà Đêm', 'Trinh thám · 116 phút', ['11:30', '16:00', '21:00']],
      ['Vườn Trên Mây', 'Hoạt hình · 92 phút', ['09:15', '13:00', '17:45']],
      ['Hẹn Ở Ga Cuối', 'Hài, tình cảm · 101 phút', ['12:45', '18:15', '20:45']],
    ]
    films.forEach(([title, info, times], i) => {
      const y = 480 + i * 320
      t(p, `Tên phim ${i + 1}`, 80, y + 16, 920, title, 'bevietnam', 60, white, night, { weight: 700 })
      t(p, `Thể loại ${i + 1}`, 80, y + 100, 920, info, 'bevietnam', 36, grey, night)
      times.forEach((time, c) => {
        const x = 80 + c * 316
        p.rect({ name: `Ô giờ ${i + 1}.${c + 1}`, x, y: y + 170, w: 288, h: 112, fill: cell, radius: 10 })
        t(p, `Giờ chiếu ${i + 1}.${c + 1}`, x, y + 188, 288, time, 'oswald', 64, amber, cell, { weight: 500, align: 'center' })
      })
      if (i < films.length - 1) rule(p, `Kẻ phim ${i + 1}`, 80, y + 309, 920, line)
    })
    t(p, 'Vé', 80, 1790, 920, 'Vé từ 60.000đ, mua tại quầy', 'bevietnam', 40, white, night, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Karaoke prices */

const karaoke: TemplateDesign = {
  slug: 'leisure-karaoke-prices-square',
  title: 'Giá phòng karaoke',
  category: 'leisure',
  size: 'square',
  tags: ['karaoke', 'giá phòng', 'bảng giá', 'phòng hát', 'giải trí'],
  description: 'Ba loại phòng và hai khung giờ trong bảng giá theo giờ dễ sửa.',
  build() {
    const plum = '#2a1038'
    const white = '#ffffff'
    const pink = '#ff9ccb'
    const lilac = '#cdb8da'
    const line = '#59386c'
    const [doc, p] = start(this.slug, 'square', plum, 'Giá phòng')

    t(p, 'Tên quán', 70, 66, 940, 'Karaoke Nốt Lặng', 'montserrat', 38, pink, plum, { weight: 600 })
    t(p, 'Tiêu đề', 68, 128, 940, 'Giá phòng hát', 'montserrat', 94, white, plum, { weight: 800 })
    t(p, 'Đơn vị', 70, 262, 940, 'Giá cho 1 giờ', 'montserrat', 34, lilac, plum)

    t(p, 'Cột phòng', 70, 368, 400, 'Loại phòng', 'montserrat', 34, lilac, plum)
    t(p, 'Cột trước 18 giờ', 490, 368, 240, 'Trước 18h', 'montserrat', 34, pink, plum, { weight: 700, align: 'right' })
    t(p, 'Cột sau 18 giờ', 770, 368, 240, 'Sau 18h', 'montserrat', 34, pink, plum, { weight: 700, align: 'right' })
    rule(p, 'Kẻ đầu bảng', 70, 428, 940, pink, 4)

    const rooms = [
      ['Phòng nhỏ', 'Đến 6 người', '120.000', '180.000'],
      ['Phòng vừa', 'Đến 12 người', '180.000', '260.000'],
      ['Phòng lớn', 'Đến 20 người', '260.000', '380.000'],
    ] as const
    rooms.forEach(([name, size, day, evening], i) => {
      const y = 450 + i * 164
      t(p, `Phòng ${i + 1}`, 70, y + 18, 400, name, 'montserrat', 52, white, plum, { weight: 700 })
      t(p, `Sức chứa ${i + 1}`, 70, y + 96, 400, size, 'montserrat', 32, lilac, plum)
      t(p, `Giá ngày ${i + 1}`, 470, y + 44, 260, day, 'oswald', 60, white, plum, { weight: 500, align: 'right' })
      t(p, `Giá tối ${i + 1}`, 750, y + 44, 260, evening, 'oswald', 60, white, plum, { weight: 500, align: 'right' })
      rule(p, `Kẻ phòng ${i + 1}`, 70, y + 162, 940, line)
    })
    t(p, 'Đặt phòng', 70, 982, 940, 'Đặt phòng: 0900 000 000', 'montserrat', 38, pink, plum, { weight: 700, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Tour departures offer */

const tour: TemplateDesign = {
  slug: 'leisure-tour-departures-portrait',
  title: 'Tour khởi hành cuối năm',
  category: 'leisure',
  size: 'portrait',
  tags: ['tour', 'du lịch', 'khởi hành', 'ưu đãi', 'lữ hành', 'travel'],
  description: 'Điểm đến khổ lớn, giá từ và ba ngày khởi hành còn chỗ.',
  build() {
    const sand = '#f5ecdc'
    const sea = '#0d4f5c'
    const ink = '#12262b'
    const white = '#ffffff'
    const coral = '#a63d26'
    const pale = '#cfe5e6'
    const line = '#d3c4a8'
    const [doc, p] = start(this.slug, 'portrait', sand, 'Tour')

    p.rect({ name: 'Khối điểm đến', x: 0, y: 0, w: 1080, h: 900, fill: sea })
    t(p, 'Công ty', 80, 80, 920, 'Du lịch Cánh Buồm', 'bevietnam', 40, pale, sea, { weight: 600 })
    t(p, 'Điểm đến', 72, 190, 940, 'Đảo\nNgọc Xanh', 'playfair', 156, white, sea, { weight: 700, lh: 1.16, lines: 2 })
    t(p, 'Thời lượng', 80, 614, 920, '3 ngày 2 đêm, trọn gói', 'bevietnam', 48, white, sea)
    rule(p, 'Kẻ giá', 80, 710, 140, pale, 4)
    t(p, 'Chữ giá từ', 80, 764, 240, 'Giá từ', 'bevietnam', 48, pale, sea)
    t(p, 'Giá', 330, 728, 680, '3.490.000đ', 'bevietnam', 90, white, sea, { weight: 800 })

    t(p, 'Tiêu đề lịch', 80, 970, 920, 'Ngày khởi hành', 'bevietnam', 50, ink, sand, { weight: 700 })
    const dates = [
      ['18/12', 'Thứ Sáu', 'Còn 8 chỗ'],
      ['25/12', 'Thứ Sáu', 'Còn 12 chỗ'],
      ['31/12', 'Thứ Năm', 'Còn 5 chỗ'],
    ] as const
    dates.forEach(([date, weekday, seats], i) => {
      const y = 1060 + i * 186
      rule(p, `Kẻ ngày ${i + 1}`, 80, y, 920, line)
      t(p, `Ngày đi ${i + 1}`, 80, y + 40, 330, date, 'playfair', 84, sea, sand, { weight: 700 })
      t(p, `Thứ ${i + 1}`, 450, y + 70, 250, weekday, 'bevietnam', 42, ink, sand)
      t(p, `Chỗ ${i + 1}`, 690, y + 70, 310, seats, 'bevietnam', 42, coral, sand, { weight: 700, align: 'right' })
    })
    rule(p, 'Kẻ cuối lịch', 80, 1618, 920, line)

    p.rect({ name: 'Nền gọi đặt', x: 80, y: 1670, w: 920, h: 170, fill: coral, radius: 16 })
    t(p, 'Gọi đặt', 80, 1721, 920, 'Giữ chỗ: 0900 000 000', 'bevietnam', 56, white, coral, { weight: 700, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Bus departures */

const bus: TemplateDesign = {
  slug: 'leisure-bus-departures-2k',
  title: 'Bảng giờ xe khởi hành',
  category: 'leisure',
  size: '2k',
  tags: ['bến xe', 'xe khách', 'giờ chạy', 'khởi hành', 'nhà xe', 'departure board'],
  description: 'Bảng giờ đi, điểm đến, cửa lên xe và tình trạng của sáu chuyến.',
  featured: true,
  build() {
    const black = '#0c1117'
    const white = '#ffffff'
    const yellow = '#ffd23f'
    const grey = '#9fabb8'
    const stripe = '#161e28'
    const green = '#6fe0a0'
    const [doc, p] = start(this.slug, '2k', black, 'Giờ xe chạy')

    t(p, 'Tiêu đề', 120, 80, 1600, 'Xe khởi hành', 'inter', 112, white, black, { weight: 800 })
    t(p, 'Bến', 1640, 126, 800, 'Bến xe Đồi Thông', 'inter', 52, grey, black, { align: 'right' })

    const cols = [120, 520, 1500, 1850]
    const widths = [330, 930, 280, 590]
    const heads = ['Giờ đi', 'Điểm đến', 'Cửa', 'Tình trạng']
    heads.forEach((head, c) => t(p, `Cột ${c + 1}`, cols[c], 290, widths[c], head, 'inter', 44, grey, black, { weight: 600 }))
    rule(p, 'Kẻ đầu bảng', 120, 370, 2320, yellow, 6)

    const trips: [string, string, string, string, string][] = [
      ['07:00', 'Thị trấn Suối Mơ', '2', 'Đã rời bến', grey],
      ['07:45', 'Phố biển Cát Trắng', '4', 'Đang đón khách', green],
      ['08:30', 'Cao nguyên Sương Mai', '1', 'Đúng giờ', white],
      ['09:15', 'Làng cổ Bến Đá', '3', 'Trễ 15 phút', yellow],
      ['10:00', 'Hồ Gió Lặng', '2', 'Đúng giờ', white],
      ['10:45', 'Thung lũng Hoa Cải', '4', 'Đúng giờ', white],
    ]
    trips.forEach(([time, place, gate, state, tone], i) => {
      const y = 390 + i * 150
      const bg = i % 2 ? stripe : black
      if (i % 2) p.rect({ name: `Nền dòng ${i + 1}`, x: 90, y, w: 2380, h: 150, fill: stripe })
      t(p, `Giờ ${i + 1}`, cols[0], y + 26, widths[0], time, 'oswald', 80, yellow, bg, { weight: 600 })
      t(p, `Điểm đến ${i + 1}`, cols[1], y + 36, widths[1], place, 'inter', 64, white, bg, { weight: 700 })
      t(p, `Cửa ${i + 1}`, cols[2], y + 26, widths[2], gate, 'oswald', 80, white, bg, { weight: 500 })
      t(p, `Tình trạng ${i + 1}`, cols[3], y + 42, widths[3], state, 'inter', 54, tone, bg, { weight: 600 })
    })
    t(p, 'Nhắc khách', 120, 1332, 2320, 'Có mặt tại cửa trước giờ đi 15 phút', 'inter', 48, grey, black)
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Hotel hall events */

const hotel: TemplateDesign = {
  slug: 'leisure-hotel-events-landscape',
  title: 'Sự kiện hôm nay tại khách sạn',
  category: 'leisure',
  size: 'landscape',
  tags: ['khách sạn', 'hội nghị', 'sảnh tiệc', 'sự kiện hôm nay', 'lễ tân', 'hotel events'],
  description: 'Bảng ở sảnh khách sạn: giờ, tên sự kiện, phòng và tầng của từng buổi.',
  build() {
    const ivory = '#f7f3ea'
    const ink = '#22201c'
    const green = '#1f3d34'
    const bronze = '#7d5a24'
    const grey = '#645f55'
    const line = '#d8cfbd'
    const white = '#ffffff'
    const [doc, p] = start(this.slug, 'landscape', ivory, 'Sự kiện hôm nay')

    p.rect({ name: 'Cột bên', x: 0, y: 0, w: 620, h: 1080, fill: green })
    t(p, 'Khách sạn', 90, 100, 480, 'Khách sạn Lá Phong', 'lora', 42, '#e6d3ac', green, { italic: true })
    t(p, 'Tiêu đề', 84, 330, 500, 'Sự kiện\nhôm nay', 'playfair', 112, white, green, { weight: 600, lh: 1.2, lines: 2 })
    rule(p, 'Kẻ ngắn', 90, 660, 120, '#e6d3ac', 4)
    t(p, 'Ngày', 90, 710, 480, 'Thứ Sáu, 11/12', 'lora', 48, white, green)
    t(p, 'Lễ tân', 90, 920, 480, 'Cần chỉ đường? Hỏi lễ tân', 'lora', 34, '#d9e4df', green)

    const events = [
      ['08:00', 'Hội thảo Bán lẻ Xanh', 'Phòng Hoa Ban, tầng 2'],
      ['11:30', 'Tiệc cưới Minh và Lan', 'Sảnh Mộc Lan, tầng 1'],
      ['14:00', 'Tập huấn Công ty Nhà Mây', 'Phòng Hoa Sữa, tầng 3'],
      ['18:30', 'Đêm tri ân khách hàng', 'Sân vườn, tầng trệt'],
    ] as const
    events.forEach(([time, name, place], i) => {
      const y = 70 + i * 245
      t(p, `Giờ ${i + 1}`, 720, y + 46, 260, time, 'playfair', 70, bronze, ivory, { weight: 600 })
      t(p, `Sự kiện ${i + 1}`, 1030, y + 52, 810, name, 'bevietnam', 54, ink, ivory, { weight: 700 })
      t(p, `Phòng ${i + 1}`, 1030, y + 140, 810, place, 'bevietnam', 38, grey, ivory)
      if (i < events.length - 1) rule(p, `Kẻ sự kiện ${i + 1}`, 720, y + 230, 1100, line)
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Weekend live music */

const music: TemplateDesign = {
  slug: 'leisure-live-music-weekend-portrait',
  title: 'Nhạc sống cuối tuần',
  category: 'leisure',
  size: 'portrait',
  tags: ['nhạc sống', 'acoustic', 'cuối tuần', 'quán cà phê', 'đêm nhạc', 'live music'],
  description: 'Lịch ba đêm diễn cuối tuần với ngày, giờ, tên ban nhạc và dòng nhạc.',
  build() {
    const tomato = '#e4572e'
    const ink = '#1c1210'
    const cream = '#fff4e4'
    const [doc, p] = start(this.slug, 'portrait', tomato, 'Nhạc sống')

    // A row of level bars along the top, our own drawing.
    const bars = [110, 190, 150, 250, 200, 130, 220, 170, 240, 120, 180, 140]
    const from = p.objects.length
    bars.forEach((h, i) => p.rect({ name: `Thanh ${i + 1}`, x: 80 + i * 79, y: 330 - h, w: 51, h, fill: ink }))
    p.group('Cột âm thanh', p.objects.slice(from))

    t(p, 'Tiêu đề', 72, 390, 940, 'NHẠC SỐNG\nCUỐI TUẦN', 'anton', 164, ink, tomato, { lh: 1.28, lines: 2 })
    t(p, 'Địa điểm', 80, 840, 920, 'Sân sau Quán Mái Hiên', 'bevietnam', 46, ink, tomato, { weight: 600 })

    p.rect({ name: 'Nền lịch diễn', x: 0, y: 950, w: 1080, h: 970, fill: ink })
    const nights = [
      ['Thứ Sáu 11/12', '20:00', 'Ban Gió Sớm', 'Acoustic mộc'],
      ['Thứ Bảy 12/12', '20:30', 'Nhóm Phố Vắng', 'Jazz nhẹ'],
      ['Chủ Nhật 13/12', '19:30', 'Bộ đôi Nắng Chiều', 'Nhạc trẻ hát mộc'],
    ] as const
    nights.forEach(([day, time, band, style], i) => {
      const y = 1000 + i * 260
      t(p, `Ngày ${i + 1}`, 80, y, 600, day, 'bevietnam', 40, '#ff9b7a', ink, { weight: 700 })
      t(p, `Giờ ${i + 1}`, 730, y - 6, 270, time, 'anton', 52, cream, ink, { align: 'right' })
      t(p, `Ban nhạc ${i + 1}`, 80, y + 66, 920, band, 'bevietnam', 66, cream, ink, { weight: 800 })
      t(p, `Dòng nhạc ${i + 1}`, 80, y + 156, 920, style, 'bevietnam', 38, '#cdbfb2', ink)
      if (i < nights.length - 1) rule(p, `Kẻ đêm ${i + 1}`, 80, y + 232, 920, '#4a3a34')
    })
    t(p, 'Đặt bàn', 80, 1800, 920, 'Vào cửa tự do · Đặt bàn 0900 000 000', 'bevietnam', 38, cream, ink, { weight: 600, align: 'center' })
    return doc
  },
}

export default [cinema, karaoke, tour, bus, hotel, music]
