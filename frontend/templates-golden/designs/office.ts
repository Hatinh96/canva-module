/**
 * Office screens: type-led notices for staff, each on its own grid.
 * Every cell of a list or table is its own text box. People, teams and figures are invented.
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

/* ---------------------------------------------------------------- 1. Birthdays */

const birthdays: TemplateDesign = {
  slug: 'office-birthdays-portrait',
  title: 'Sinh nhật trong tháng',
  category: 'office',
  size: 'portrait',
  tags: ['sinh nhật', 'nhân viên', 'văn phòng', 'chúc mừng', 'birthday'],
  description: 'Số tháng khổ lớn và danh sách ngày, tên, phòng ban của đồng nghiệp có sinh nhật.',
  featured: true,
  build() {
    const paper = '#f6efe4'
    const ink = '#2b2024'
    const plum = '#7a2e4d'
    const soft = '#6b5a5f'
    const line = '#d6c7b4'
    const [doc, p] = start(this.slug, 'portrait', paper, 'Sinh nhật')

    p.rect({ name: 'Khối đầu trang', x: 0, y: 0, w: 1080, h: 640, fill: plum })
    t(p, 'Nhãn', 90, 90, 600, 'Chúc mừng', 'bevietnam', 44, '#f3d9c4', plum)
    t(p, 'Tiêu đề', 84, 170, 640, 'Sinh nhật\ntháng', 'fraunces', 128, '#ffffff', plum, { weight: 500, lh: 1.14, lines: 2 })
    t(p, 'Số tháng', 560, 270, 430, '12', 'fraunces', 330, '#f3d9c4', plum, { weight: 300, lh: 1, align: 'right' })
    t(p, 'Công ty', 90, 540, 900, 'Công ty Nhà Mây gửi lời chúc', 'bevietnam', 36, '#ffffff', plum)

    const people = [
      ['03', 'Trần Minh Khoa', 'Phòng Kỹ thuật'],
      ['08', 'Lê Thu Hà', 'Phòng Kế toán'],
      ['14', 'Phạm Gia Bảo', 'Phòng Kinh doanh'],
      ['21', 'Nguyễn Ngọc Anh', 'Phòng Nhân sự'],
      ['27', 'Đỗ Quang Huy', 'Bộ phận Kho vận'],
    ] as const
    people.forEach(([day, name, team], i) => {
      const y = 712 + i * 196
      t(p, `Ngày ${i + 1}`, 90, y, 190, day, 'fraunces', 100, plum, paper, { weight: 500, lh: 1.15 })
      t(p, `Tên ${i + 1}`, 310, y + 4, 690, name, 'bevietnam', 52, ink, paper, { weight: 600 })
      t(p, `Phòng ${i + 1}`, 310, y + 80, 690, team, 'bevietnam', 36, soft, paper)
      rule(p, `Kẻ dòng ${i + 1}`, 90, y + 160, 900, line)
    })
    t(p, 'Lời mời', 90, 1744, 900, 'Cắt bánh lúc 15:30 thứ Sáu cuối tháng', 'fraunces', 42, plum, paper, { italic: true, align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. New colleague */

const colleague: TemplateDesign = {
  slug: 'office-new-colleague-landscape',
  title: 'Chào đồng nghiệp mới',
  category: 'office',
  size: 'landscape',
  tags: ['nhân viên mới', 'chào mừng', 'văn phòng', 'đồng nghiệp', 'onboarding'],
  description: 'Họ tên khổ lớn, ba thông tin về vị trí, nhóm và chỗ ngồi chia cột phía dưới.',
  build() {
    const teal = '#0f3d3e'
    const mint = '#9fd8c4'
    const white = '#ffffff'
    const line = '#35666a'
    const [doc, p] = start(this.slug, 'landscape', teal, 'Đồng nghiệp mới')

    t(p, 'Lời chào', 120, 110, 1100, 'Chào mừng đồng nghiệp mới', 'jakarta', 52, mint, teal, { weight: 600 })
    t(p, 'Ngày vào làm', 1240, 116, 560, 'Từ ngày 7 tháng 12', 'jakarta', 40, white, teal, { align: 'right' })
    rule(p, 'Kẻ trên', 120, 214, 1680, line, 3)
    t(p, 'Họ tên', 112, 290, 1700, 'Vũ Hải Đăng', 'fraunces', 236, white, teal, { weight: 500, lh: 1.2 })
    t(p, 'Giới thiệu', 120, 616, 1500, 'Thích cà phê sáng và những bản vẽ gọn gàng.', 'fraunces', 52, mint, teal, { italic: true })
    rule(p, 'Kẻ giữa', 120, 750, 1680, line, 3)

    const facts = [
      ['Vị trí', 'Thiết kế sản phẩm'],
      ['Nhóm', 'Phát triển ứng dụng'],
      ['Chỗ ngồi', 'Tầng 5, bàn 12'],
    ] as const
    facts.forEach(([label, value], i) => {
      const x = 120 + i * 580
      t(p, `Nhãn ${i + 1}`, x, 800, 520, label, 'jakarta', 36, mint, teal)
      t(p, `Thông tin ${i + 1}`, x, 862, 540, value, 'jakarta', 50, white, teal, { weight: 700 })
    })
    t(p, 'Lời nhắn', 120, 974, 1680, 'Ghé chào một câu để bạn mới thấy như ở nhà.', 'jakarta', 34, '#cfe3e0', teal)
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Floor directory */

const directory: TemplateDesign = {
  slug: 'office-floor-directory-portrait',
  title: 'Sơ đồ tầng tòa nhà',
  category: 'office',
  size: 'portrait',
  tags: ['chỉ dẫn', 'danh bạ tầng', 'tòa nhà văn phòng', 'lễ tân', 'directory'],
  description: 'Danh bạ tầng cho sảnh: số tầng lớn bên trái, phòng ban bên phải, tầng hiện tại được tô nổi.',
  featured: true,
  build() {
    const dark = '#16181d'
    const white = '#ffffff'
    const grey = '#a9adb8'
    const lime = '#d7e86b'
    const line = '#393d47'
    const [doc, p] = start(this.slug, 'portrait', dark, 'Danh bạ tầng')

    t(p, 'Tên tòa nhà', 80, 90, 920, 'Tòa nhà Bến Trúc', 'jakarta', 40, lime, dark, { weight: 600 })
    t(p, 'Tiêu đề', 76, 156, 920, 'Chỉ dẫn tầng', 'jakarta', 118, white, dark, { weight: 700 })
    rule(p, 'Kẻ đầu', 80, 346, 920, white, 4)

    const floors = [
      ['7', 'Phòng họp lớn', 'Sân thượng nghỉ'],
      ['6', 'Ban giám đốc', 'Phòng Pháp chế'],
      ['5', 'Phát triển sản phẩm', 'Thiết kế'],
      ['4', 'Kinh doanh', 'Chăm sóc khách hàng'],
      ['3', 'Kế toán', 'Nhân sự'],
      ['2', 'Phòng đào tạo', 'Thư viện nhỏ'],
      ['G', 'Lễ tân', 'Phòng tiếp khách'],
    ] as const
    floors.forEach(([floor, first, second], i) => {
      const y = 350 + i * 196
      const here = floor === 'G'
      const bg = here ? lime : dark
      if (here) p.rect({ name: 'Nền tầng hiện tại', x: 0, y: y + 14, w: 1080, h: 182, fill: lime })
      t(p, `Số tầng ${i + 1}`, 80, y + 38, 170, floor, 'jakarta', 112, here ? dark : lime, bg, { weight: 800, lh: 1.1 })
      t(p, `Phòng chính ${i + 1}`, 300, y + 42, 700, first, 'jakarta', 52, here ? dark : white, bg, { weight: 700 })
      t(p, `Phòng phụ ${i + 1}`, 300, y + 118, 700, second, 'jakarta', 38, here ? dark : grey, bg)
      if (i < floors.length - 1 && floors[i + 1][0] !== 'G') rule(p, `Kẻ tầng ${i + 1}`, 80, y + 195, 920, line)
    })
    t(p, 'Vị trí', 80, 1770, 920, 'Bạn đang ở tầng G. Thang máy bên phải.', 'jakarta', 36, white, dark)
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Meeting rooms */

const rooms: TemplateDesign = {
  slug: 'office-meeting-rooms-2k',
  title: 'Lịch phòng họp',
  category: 'office',
  size: '2k',
  tags: ['phòng họp', 'lịch họp', 'đặt phòng', 'văn phòng', 'meeting room'],
  description: 'Lưới bốn khung giờ theo ba phòng họp, ô đã đặt tô màu, ô trống ghi rõ.',
  build() {
    const paper = '#f5f6f8'
    const ink = '#1b2233'
    const grey = '#5b6377'
    const booked = '#dce4fb'
    const blue = '#2442a8'
    const line = '#c9cdd8'
    const [doc, p] = start(this.slug, '2k', paper, 'Phòng họp')

    t(p, 'Tiêu đề', 120, 96, 1500, 'Lịch phòng họp hôm nay', 'inter', 104, ink, paper, { weight: 800 })
    t(p, 'Ngày', 1640, 134, 800, 'Thứ Năm, 10 tháng 12', 'inter', 52, grey, paper, { align: 'right' })

    const names = [
      ['Phòng Tre', '12 chỗ, tầng 5'],
      ['Phòng Sen', '8 chỗ, tầng 4'],
      ['Phòng Cau', '4 chỗ, tầng 3'],
    ] as const
    const colX = [480, 1140, 1800]
    names.forEach(([name, size], i) => {
      t(p, `Tên phòng ${i + 1}`, colX[i], 296, 640, name, 'inter', 62, blue, paper, { weight: 700 })
      t(p, `Sức chứa ${i + 1}`, colX[i], 384, 640, size, 'inter', 44, grey, paper)
    })
    rule(p, 'Kẻ đầu bảng', 120, 470, 2320, ink, 5)

    const slots: [string, ([string, string] | null)[]][] = [
      ['08:30', [['Họp đầu ngày', 'Nhóm Sản phẩm'], null, ['Phỏng vấn', 'Phòng Nhân sự']]],
      ['10:00', [['Duyệt thiết kế', 'Nhóm Thiết kế'], ['Gặp khách hàng', 'Phòng Kinh doanh'], null]],
      ['13:30', [null, ['Đào tạo nội bộ', 'Phòng Nhân sự'], ['Rà soát chi phí', 'Phòng Kế toán']]],
      ['15:30', [['Tổng kết tuần', 'Toàn công ty'], null, null]],
    ]
    let n = 0
    slots.forEach(([time, cells], r) => {
      const y = 496 + r * 214
      t(p, `Giờ ${r + 1}`, 120, y + 54, 330, time, 'inter', 76, ink, paper, { weight: 600 })
      cells.forEach((cell, c) => {
        n += 1
        const x = colX[c]
        if (cell) {
          p.rect({ name: `Ô đặt ${n}`, x, y, w: 640, h: 190, fill: booked })
          p.rect({ name: `Vạch ô ${n}`, x, y, w: 10, h: 190, fill: blue })
          t(p, `Cuộc họp ${n}`, x + 40, y + 28, 580, cell[0], 'inter', 54, ink, booked, { weight: 700 })
          t(p, `Đơn vị ${n}`, x + 40, y + 112, 580, cell[1], 'inter', 44, '#3d465e', booked)
        } else {
          p.rect({ name: `Ô trống ${n}`, x: x + 1, y: y + 1, w: 638, h: 188, fill: 'rgba(0,0,0,0)', stroke: line, strokeWidth: 2 })
          t(p, `Còn trống ${n}`, x + 40, y + 68, 580, 'Còn trống', 'inter', 46, grey, paper)
        }
      })
    })
    t(p, 'Hướng dẫn', 120, 1360, 2320, 'Đặt phòng tại quầy lễ tân hoặc gọi máy nội bộ 100', 'inter', 44, grey, paper)
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Monthly figures */

const figures: TemplateDesign = {
  slug: 'office-monthly-figures-landscape',
  title: 'Số liệu tháng',
  category: 'office',
  size: 'landscape',
  tags: ['số liệu', 'báo cáo tháng', 'doanh số', 'chỉ tiêu', 'dashboard'],
  description: 'Một con số chính rất lớn, ba chỉ số phụ và biểu đồ cột sáu tháng dễ sửa.',
  build() {
    const white = '#ffffff'
    const ink = '#14211c'
    const grey = '#56635d'
    const green = '#14613f'
    const pale = '#bcd3c7'
    const line = '#d5ddd9'
    const [doc, p] = start(this.slug, 'landscape', white, 'Số liệu')

    t(p, 'Tiêu đề', 110, 90, 1100, 'Kết quả tháng 11', 'jakarta', 80, ink, white, { weight: 700 })
    t(p, 'Ghi chú đầu', 1210, 122, 600, 'Số liệu minh họa', 'inter', 36, grey, white, { align: 'right' })
    rule(p, 'Kẻ đầu', 110, 226, 1700, ink, 4)

    t(p, 'Nhãn số chính', 110, 280, 800, 'Đơn hàng hoàn thành', 'inter', 44, grey, white)
    t(p, 'Số chính', 100, 344, 860, '1.284', 'jakarta', 270, green, white, { weight: 800, lh: 1.1 })
    t(p, 'So sánh', 110, 660, 800, 'Tăng 12% so với tháng 10', 'inter', 44, ink, white, { weight: 600 })

    const months = [['T6', 190], ['T7', 220], ['T8', 205], ['T9', 262], ['T10', 292], ['T11', 330]] as const
    const base = 660
    months.forEach(([label, h], i) => {
      const x = 1040 + i * 132
      p.rect({ name: `Cột ${i + 1}`, x, y: base - h, w: 96, h, fill: i === months.length - 1 ? green : pale })
      t(p, `Tháng ${i + 1}`, x - 10, base + 20, 116, label, 'inter', 34, grey, white, { align: 'center' })
    })
    rule(p, 'Trục biểu đồ', 1020, base, 790, ink, 3)

    rule(p, 'Kẻ giữa', 110, 768, 1700, line)
    const stats = [
      ['96%', 'Giao đúng hẹn'],
      ['4,7/5', 'Điểm khách đánh giá'],
      ['18', 'Khách hàng mới'],
    ] as const
    stats.forEach(([value, label], i) => {
      const x = 110 + i * 590
      if (i) p.rect({ name: `Kẻ cột ${i}`, x: x - 50, y: 816, w: 2, h: 190, fill: line })
      t(p, `Chỉ số ${i + 1}`, x, 806, 500, value, 'jakarta', 108, ink, white, { weight: 700 })
      t(p, `Tên chỉ số ${i + 1}`, x, 956, 500, label, 'inter', 40, grey, white)
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Employee of the month */

const star: TemplateDesign = {
  slug: 'office-employee-month-square',
  title: 'Nhân viên của tháng',
  category: 'office',
  size: 'square',
  tags: ['nhân viên xuất sắc', 'khen thưởng', 'vinh danh', 'văn phòng', 'employee of the month'],
  description: 'Bằng khen kiểu chữ có chân trên nền xanh đêm, khung kẻ đôi màu vàng đồng.',
  build() {
    const navy = '#111d36'
    const brass = '#d9b56a'
    const ivory = '#f7f1e3'
    const [doc, p] = start(this.slug, 'square', navy, 'Vinh danh')

    p.rect({ name: 'Khung ngoài', x: 56, y: 56, w: 968, h: 968, fill: 'rgba(0,0,0,0)', stroke: brass, strokeWidth: 4 })
    p.rect({ name: 'Khung trong', x: 74, y: 74, w: 932, h: 932, fill: 'rgba(0,0,0,0)', stroke: brass, strokeWidth: 1.5 })
    p.star({ name: 'Ngôi sao', cx: 540, cy: 178, size: 92, points: 5, innerRatio: 0.42, fill: brass })
    t(p, 'Tiêu đề', 100, 260, 880, 'NHÂN VIÊN CỦA THÁNG', 'montserrat', 48, brass, navy, { weight: 700, spacing: 120, align: 'center' })
    t(p, 'Thời gian', 100, 342, 880, 'Tháng 11 năm 2026', 'lora', 38, ivory, navy, { italic: true, align: 'center' })
    t(p, 'Họ tên', 100, 452, 880, 'Bùi Thanh Tâm', 'playfair', 108, ivory, navy, { weight: 600, align: 'center', lh: 1.3 })
    t(p, 'Bộ phận', 100, 616, 880, 'Chăm sóc khách hàng', 'montserrat', 38, brass, navy, { weight: 500, align: 'center' })
    rule(p, 'Kẻ ngắn', 480, 712, 120, brass, 3)
    t(p, 'Lý do', 140, 756, 800, 'Luôn trả lời khách tận tình\nvà giúp đồng đội không nề hà.', 'lora', 40, ivory, navy, { align: 'center', lh: 1.45, lines: 2 })
    t(p, 'Công ty', 100, 920, 880, 'Công ty Nhà Mây trân trọng ghi nhận', 'montserrat', 32, brass, navy, { align: 'center' })
    return doc
  },
}

export default [birthdays, colleague, directory, rooms, figures, star]
