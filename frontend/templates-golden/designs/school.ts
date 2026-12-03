/** School templates: noticeboard screens. Tables with one box per cell, few colours, large type. */
import { DocBuilder } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

/* ---------------------------------------------------------------- Canteen week */

const canteen: TemplateDesign = {
  slug: 'school-canteen-week-portrait',
  title: 'Thực đơn bán trú trong tuần',
  category: 'school',
  size: 'portrait',
  tags: ['thực đơn', 'bán trú', 'căng tin', 'trường học', 'bữa trưa', 'canteen'],
  description: 'Năm ngày học, mỗi ngày một khối gồm món chính, món canh và tráng miệng.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const cream = '#fbf6ea'
    const leaf = '#23513a'
    const orange = '#a84b12'
    const ink = '#1f2620'
    const grey = '#59645b'
    const p = doc.page('Thực đơn tuần', { type: 'solid', color: cream })

    p.text({ name: 'Tên trường', x: 80, y: 96, w: 920, text: 'Trường Tiểu học Hoa Nắng', font: 'bevietnam', weight: 600, size: 38, color: orange, on: cream, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 74, y: 170, w: 940, text: 'Bữa trưa\ntuần này', font: 'baloo', weight: 700, size: 140, color: leaf, on: cream, lh: 1.02, lines: 2 })
    p.text({ name: 'Tuần', x: 80, y: 496, w: 920, text: 'Từ 07/12 đến 11/12', font: 'bevietnam', size: 36, color: grey, on: cream, lines: 1 })

    const days = [
      ['Hai', 'Cơm, thịt kho trứng', 'Canh bí đỏ', 'Chuối'],
      ['Ba', 'Cơm, cá sốt cà chua', 'Canh cải xanh', 'Cam'],
      ['Tư', 'Bún gà', 'Rau giá, cải trụng', 'Sữa chua'],
      ['Năm', 'Cơm, đậu phụ nhồi thịt', 'Canh rau ngót', 'Dưa hấu'],
      ['Sáu', 'Cơm, gà xào nấm', 'Canh chua', 'Thanh long'],
    ] as const
    days.forEach(([day, main, soup, dessert], i) => {
      const y = 580 + i * 234
      p.rect({ name: `Kẻ ngày ${i + 1}`, x: 80, y, w: 920, h: 3, fill: leaf })
      p.text({ name: `Chữ Thứ ${i + 1}`, x: 80, y: y + 34, w: 200, text: 'Thứ', font: 'bevietnam', size: 32, color: grey, on: cream, lines: 1 })
      p.text({ name: `Ngày ${i + 1}`, x: 76, y: y + 78, w: 220, text: day, font: 'baloo', weight: 700, size: 78, color: orange, on: cream, lines: 1 })
      p.text({ name: `Món chính ${i + 1}`, x: 320, y: y + 32, w: 700, text: main, font: 'bevietnam', weight: 700, size: 48, color: ink, on: cream, lines: 1 })
      p.text({ name: `Món canh ${i + 1}`, x: 320, y: y + 108, w: 680, text: soup, font: 'bevietnam', size: 38, color: ink, on: cream, lines: 1 })
      p.text({ name: `Tráng miệng ${i + 1}`, x: 320, y: y + 164, w: 680, text: `Tráng miệng: ${dessert}`, font: 'bevietnam', size: 34, color: grey, on: cream, lines: 1 })
    })

    p.rect({ name: 'Dải ghi chú', x: 0, y: 1776, w: 1080, h: 144, fill: leaf })
    p.text({ name: 'Ghi chú', x: 60, y: 1822, w: 960, text: 'Phụ huynh báo trước nếu con dị ứng thức ăn', font: 'bevietnam', weight: 500, size: 36, color: '#ffffff', on: leaf, align: 'center', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Exam timetable */

const exams: TemplateDesign = {
  slug: 'school-exam-timetable-landscape',
  title: 'Lịch thi học kỳ',
  category: 'school',
  size: 'landscape',
  tags: ['lịch thi', 'kiểm tra', 'học kỳ', 'trường học', 'exam timetable'],
  description: 'Bảng lịch thi gồm ngày, môn, giờ bắt đầu và thời gian làm bài.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const white = '#ffffff'
    const navy = '#182a4d'
    const red = '#b23a2e'
    const grey = '#566074'
    const p = doc.page('Lịch thi', { type: 'solid', color: white })

    p.rect({ name: 'Cột tiêu đề', x: 0, y: 0, w: 600, h: 1080, fill: navy })
    p.text({ name: 'Tên trường', x: 70, y: 96, w: 480, text: 'THCS Sông Xanh', font: 'bevietnam', weight: 600, size: 36, color: '#bfcbe4', on: navy, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 66, y: 260, w: 500, text: 'Lịch thi\nhọc kỳ I', font: 'playfair', weight: 600, size: 108, color: white, on: navy, lh: 1.12, lines: 2 })
    p.rect({ name: 'Vạch', x: 70, y: 580, w: 110, h: 6, fill: '#e9b44c' })
    p.text({ name: 'Khối lớp', x: 70, y: 630, w: 480, text: 'Khối 8', font: 'jakarta', weight: 700, size: 60, color: '#f3c76a', on: navy, lines: 1 })
    p.text({ name: 'Dặn dò', x: 70, y: 880, w: 480, text: 'Có mặt trước giờ thi\n15 phút', font: 'bevietnam', size: 36, color: white, on: navy, lh: 1.4, lines: 2 })

    p.text({ name: 'Cột ngày', x: 690, y: 108, w: 300, text: 'Ngày thi', font: 'bevietnam', size: 32, color: grey, on: white, lines: 1 })
    p.text({ name: 'Cột môn', x: 1010, y: 108, w: 380, text: 'Môn thi', font: 'bevietnam', size: 32, color: grey, on: white, lines: 1 })
    p.text({ name: 'Cột giờ', x: 1400, y: 108, w: 180, text: 'Giờ', font: 'bevietnam', size: 32, color: grey, on: white, lines: 1 })
    p.text({ name: 'Cột thời gian', x: 1620, y: 108, w: 210, text: 'Làm bài', font: 'bevietnam', size: 32, color: grey, on: white, align: 'right', lines: 1 })
    p.rect({ name: 'Kẻ đầu bảng', x: 690, y: 174, w: 1140, h: 5, fill: navy })

    const rows = [
      ['21/12', 'Thứ Hai', 'Ngữ văn', '07:30', '90 phút'],
      ['22/12', 'Thứ Ba', 'Toán', '07:30', '90 phút'],
      ['23/12', 'Thứ Tư', 'Tiếng Anh', '07:30', '60 phút'],
      ['24/12', 'Thứ Năm', 'Khoa học', '07:30', '60 phút'],
      ['25/12', 'Thứ Sáu', 'Lịch sử – Địa lí', '07:30', '60 phút'],
    ] as const
    rows.forEach(([date, day, subject, time, length], i) => {
      const y = 180 + i * 160
      p.text({ name: `Ngày thi ${i + 1}`, x: 690, y: y + 26, w: 300, text: date, font: 'jakarta', weight: 700, size: 58, color: red, on: white, lines: 1 })
      p.text({ name: `Thứ ${i + 1}`, x: 690, y: y + 100, w: 300, text: day, font: 'bevietnam', size: 32, color: grey, on: white, lines: 1 })
      p.text({ name: `Môn ${i + 1}`, x: 1010, y: y + 48, w: 390, text: subject, font: 'bevietnam', weight: 700, size: 44, color: navy, on: white, lines: 1 })
      p.text({ name: `Giờ thi ${i + 1}`, x: 1400, y: y + 48, w: 200, text: time, font: 'jakarta', weight: 600, size: 46, color: navy, on: white, lines: 1 })
      p.text({ name: `Thời gian ${i + 1}`, x: 1620, y: y + 52, w: 210, text: length, font: 'bevietnam', size: 40, color: navy, on: white, align: 'right', lines: 1 })
      p.rect({ name: `Kẻ dòng ${i + 1}`, x: 690, y: y + 158, w: 1140, h: 2, fill: '#d5d9e2' })
    })
    p.text({ name: 'Ghi chú', x: 690, y: 1000, w: 1140, text: 'Mang theo thẻ học sinh và đồ dùng học tập', font: 'bevietnam', size: 32, color: grey, on: white, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Parents' meeting */

const meeting: TemplateDesign = {
  slug: 'school-parent-meeting-square',
  title: 'Mời họp phụ huynh',
  category: 'school',
  size: 'square',
  tags: ['họp phụ huynh', 'thư mời', 'trường học', 'giáo viên chủ nhiệm', 'parents meeting'],
  description: 'Thư mời họp phụ huynh với ngày rất lớn, giờ họp và phòng họp.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const green = '#1f4a43'
    const cream = '#f6f1e3'
    const gold = '#e8bd62'
    const mist = '#c3d6d0'
    const p = doc.page('Họp phụ huynh', { type: 'solid', color: green })

    p.text({ name: 'Tên trường', x: 80, y: 80, w: 920, text: 'Trường Tiểu học Hoa Nắng', font: 'bevietnam', weight: 600, size: 34, color: mist, on: green, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 74, y: 150, w: 940, text: 'Kính mời\nhọp phụ huynh', font: 'lora', weight: 600, size: 98, color: cream, on: green, lh: 1.15, lines: 2 })

    p.rect({ name: 'Ô ngày', x: 80, y: 462, w: 400, h: 400, fill: cream })
    p.text({ name: 'Thứ', x: 80, y: 496, w: 400, text: 'Chủ Nhật', font: 'bevietnam', weight: 600, size: 38, color: green, on: cream, align: 'center', lines: 1 })
    p.text({ name: 'Ngày', x: 80, y: 548, w: 400, text: '13', font: 'jakarta', weight: 800, size: 210, color: green, on: cream, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Tháng', x: 80, y: 786, w: 400, text: 'Tháng 12', font: 'bevietnam', weight: 600, size: 38, color: green, on: cream, align: 'center', lines: 1 })

    p.text({ name: 'Nhãn giờ', x: 540, y: 462, w: 460, text: 'Thời gian', font: 'bevietnam', size: 32, color: mist, on: green, lines: 1 })
    p.text({ name: 'Giờ họp', x: 536, y: 508, w: 470, text: '08:00', font: 'jakarta', weight: 700, size: 100, color: gold, on: green, lines: 1 })
    p.rect({ name: 'Kẻ giữa', x: 540, y: 656, w: 460, h: 2, fill: '#5d847b' })
    p.text({ name: 'Nhãn nơi họp', x: 540, y: 694, w: 460, text: 'Địa điểm', font: 'bevietnam', size: 32, color: mist, on: green, lines: 1 })
    p.text({ name: 'Nơi họp', x: 540, y: 744, w: 460, text: 'Phòng học\ncủa từng lớp', font: 'bevietnam', weight: 700, size: 46, color: cream, on: green, lh: 1.3, lines: 2 })

    p.text({ name: 'Nội dung', x: 80, y: 912, w: 920, text: 'Sơ kết học kỳ I và kế hoạch học kỳ II', font: 'bevietnam', weight: 500, size: 40, color: cream, on: green, lines: 1 })
    p.text({ name: 'Lời nhắn', x: 80, y: 976, w: 920, text: 'Rất mong quý phụ huynh đến đúng giờ', font: 'lora', italic: true, size: 34, color: mist, on: green, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- School rules */

const rules: TemplateDesign = {
  slug: 'school-rules-portrait',
  title: 'Nội quy trường học',
  category: 'school',
  size: 'portrait',
  tags: ['nội quy', 'quy định', 'học sinh', 'trường học', 'school rules'],
  description: 'Sáu điều nội quy ngắn gọn, đánh số lớn, dễ đọc ở hành lang.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const navy = '#1b2f57'
    const white = '#ffffff'
    const yellow = '#f2c14e'
    const mist = '#c2cce2'
    const p = doc.page('Nội quy', { type: 'solid', color: navy })

    p.text({ name: 'Tên trường', x: 90, y: 110, w: 900, text: 'Trường THCS Sông Xanh', font: 'bevietnam', weight: 600, size: 38, color: mist, on: navy, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 84, y: 188, w: 920, text: 'Nội quy\nhọc sinh', font: 'montserrat', weight: 800, size: 140, color: white, on: navy, lh: 1.14, lines: 2 })
    p.rect({ name: 'Vạch', x: 92, y: 560, w: 160, h: 10, fill: yellow })

    const list = [
      ['Đi học đúng giờ', 'Nghỉ học cần có phụ huynh xin phép'],
      ['Mặc đồng phục', 'Trang phục sạch sẽ, gọn gàng'],
      ['Lễ phép, tôn trọng', 'Với thầy cô, bạn bè và khách đến trường'],
      ['Giữ vệ sinh chung', 'Bỏ rác đúng nơi quy định'],
      ['Giữ gìn của công', 'Bàn ghế, sách vở và cây xanh'],
      ['An toàn, không bạo lực', 'Báo thầy cô khi thấy điều không ổn'],
    ] as const
    list.forEach(([title, note], i) => {
      const y = 640 + i * 200
      p.text({ name: `Số điều ${i + 1}`, x: 86, y: y + 6, w: 130, text: String(i + 1), font: 'montserrat', weight: 700, size: 96, color: yellow, on: navy, lh: 1, lines: 1 })
      p.text({ name: `Điều ${i + 1}`, x: 240, y: y + 8, w: 780, text: title, font: 'bevietnam', weight: 700, size: 52, color: white, on: navy, lines: 1 })
      p.text({ name: `Giải thích ${i + 1}`, x: 240, y: y + 90, w: 780, text: note, font: 'bevietnam', size: 34, color: mist, on: navy, lines: 1 })
      if (i < list.length - 1) p.rect({ name: `Kẻ điều ${i + 1}`, x: 240, y: y + 170, w: 750, h: 2, fill: '#43598a' })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- Praise board */

const praise: TemplateDesign = {
  slug: 'school-praise-board-2k',
  title: 'Bảng tuyên dương học sinh',
  category: 'school',
  size: '2k',
  tags: ['tuyên dương', 'khen thưởng', 'học sinh', 'bảng vàng', 'trường học', 'honor board'],
  description: 'Sáu học sinh được tuyên dương trong tháng, mỗi ô có tên, lớp và việc làm tốt.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const wine = '#5a1f2b'
    const ivory = '#fbf5e8'
    const gold = '#e6bd6a'
    const ink = '#33161c'
    const brown = '#7a5320'
    const p = doc.page('Tuyên dương', { type: 'solid', color: wine })

    p.text({ name: 'Tên trường', x: 130, y: 100, w: 2300, text: 'Trường Tiểu học Hoa Nắng', font: 'bevietnam', weight: 600, size: 46, color: gold, on: wine, align: 'center', lines: 1 })
    p.text({ name: 'Tiêu đề', x: 130, y: 180, w: 2300, text: 'Gương sáng tháng 11', font: 'playfair', weight: 600, size: 150, color: ivory, on: wine, align: 'center', lines: 1 })
    p.rect({ name: 'Vạch trái', x: 1090, y: 432, w: 150, h: 4, fill: gold })
    p.star({ name: 'Ngôi sao', cx: 1280, cy: 434, size: 64, points: 5, innerRatio: 0.45, fill: gold })
    p.rect({ name: 'Vạch phải', x: 1320, y: 432, w: 150, h: 4, fill: gold })

    const students = [
      ['Bảo Ngọc', 'Lớp 5A', 'Chữ viết đẹp'],
      ['Gia Huy', 'Lớp 4B', 'Tiến bộ môn Toán'],
      ['Khánh Vy', 'Lớp 3C', 'Chăm đọc sách'],
      ['Đức Anh', 'Lớp 2A', 'Giúp đỡ bạn bè'],
      ['Tường Vi', 'Lớp 5B', 'Trả lại của rơi'],
      ['Hoàng Long', 'Lớp 4A', 'Giữ lớp sạch đẹp'],
    ] as const
    students.forEach(([name, grade, deed], i) => {
      const x = 130 + (i % 3) * 780
      const y = 520 + Math.floor(i / 3) * 396
      p.rect({ name: `Ô học sinh ${i + 1}`, x, y, w: 740, h: 356, fill: ivory })
      p.text({ name: `Lớp ${i + 1}`, x: x + 40, y: y + 46, w: 660, text: grade, font: 'bevietnam', weight: 600, size: 40, color: brown, on: ivory, align: 'center', lines: 1 })
      p.text({ name: `Tên học sinh ${i + 1}`, x: x + 30, y: y + 120, w: 680, text: name, font: 'playfair', weight: 700, size: 88, color: ink, on: ivory, align: 'center', lines: 1 })
      p.text({ name: `Việc tốt ${i + 1}`, x: x + 40, y: y + 264, w: 660, text: deed, font: 'bevietnam', size: 42, color: ink, on: ivory, align: 'center', lines: 1 })
    })

    p.text({ name: 'Lời chúc', x: 130, y: 1320, w: 2300, text: 'Chúc mừng các em! Hãy tiếp tục cố gắng nhé', font: 'bevietnam', size: 44, color: ivory, on: wine, align: 'center', lines: 1 })
    return doc
  },
}

export default [canteen, exams, meeting, rules, praise]
