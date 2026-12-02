/** Health templates: clinic and care-room signage. Calm colours, large words, general advice only. */
import { DocBuilder } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

/* ---------------------------------------------------------------- Doctors' week */

const timetable: TemplateDesign = {
  slug: 'health-doctor-week-2k',
  title: 'Lịch khám của bác sĩ trong tuần',
  category: 'health',
  size: '2k',
  tags: ['lịch khám', 'bác sĩ', 'phòng khám', 'lịch trực', 'doctor schedule'],
  description: 'Bảng lịch khám từ thứ Hai đến thứ Bảy, chia buổi sáng và buổi chiều, mỗi ô một dòng dễ sửa.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const paper = '#f5f7f6'
    const ink = '#0f2f33'
    const teal = '#146a6e'
    const grey = '#52666a'
    const band = '#e3eeec'
    const p = doc.page('Lịch khám', { type: 'solid', color: paper })

    p.text({ name: 'Tên phòng khám', x: 140, y: 104, w: 1200, text: 'Phòng khám An Hòa', font: 'bevietnam', weight: 600, size: 44, color: teal, on: paper, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 134, y: 172, w: 1600, text: 'Lịch khám trong tuần', font: 'jakarta', weight: 700, size: 124, color: ink, on: paper, lines: 1 })
    p.text({ name: 'Tuần', x: 1700, y: 228, w: 720, text: 'Từ 07/12 đến 12/12', font: 'bevietnam', size: 52, color: grey, on: paper, align: 'right', lines: 1 })

    p.rect({ name: 'Dải tiêu đề bảng', x: 140, y: 388, w: 2280, h: 108, fill: ink })
    p.text({ name: 'Cột ngày', x: 190, y: 414, w: 420, text: 'Ngày', font: 'bevietnam', weight: 600, size: 44, color: '#ffffff', on: ink, lines: 1 })
    p.text({ name: 'Cột sáng', x: 700, y: 414, w: 800, text: 'Sáng  07:30 – 11:30', font: 'bevietnam', weight: 600, size: 44, color: '#ffffff', on: ink, lines: 1 })
    p.text({ name: 'Cột chiều', x: 1580, y: 414, w: 800, text: 'Chiều  13:30 – 17:00', font: 'bevietnam', weight: 600, size: 44, color: '#ffffff', on: ink, lines: 1 })

    const rows = [
      ['Thứ Hai', 'BS. Minh An', 'Nội tổng quát', 'BS. Thu Hà', 'Nhi khoa'],
      ['Thứ Ba', 'BS. Quốc Bảo', 'Tai mũi họng', 'BS. Minh An', 'Nội tổng quát'],
      ['Thứ Tư', 'BS. Thu Hà', 'Nhi khoa', 'BS. Hải Yến', 'Da liễu'],
      ['Thứ Năm', 'BS. Minh An', 'Nội tổng quát', 'BS. Quốc Bảo', 'Tai mũi họng'],
      ['Thứ Sáu', 'BS. Hải Yến', 'Da liễu', 'BS. Thu Hà', 'Nhi khoa'],
      ['Thứ Bảy', 'BS. Quốc Bảo', 'Tai mũi họng', 'Nghỉ', ''],
    ] as const
    rows.forEach(([day, am, amField, pm, pmField], i) => {
      const y = 496 + i * 128
      const under = i % 2 === 1 ? band : paper
      if (i % 2 === 1) p.rect({ name: `Nền dòng ${i + 1}`, x: 140, y, w: 2280, h: 128, fill: band })
      p.text({ name: `Ngày ${i + 1}`, x: 190, y: y + 32, w: 440, text: day, font: 'jakarta', weight: 700, size: 52, color: ink, on: under, lines: 1 })
      p.text({ name: `Bác sĩ sáng ${i + 1}`, x: 700, y: y + 18, w: 780, text: am, font: 'jakarta', weight: 600, size: 48, color: ink, on: under, lines: 1 })
      p.text({ name: `Chuyên khoa sáng ${i + 1}`, x: 700, y: y + 78, w: 780, text: amField, font: 'inter', size: 34, color: grey, on: under, lines: 1 })
      p.text({ name: `Bác sĩ chiều ${i + 1}`, x: 1580, y: y + (pmField ? 18 : 32), w: 780, text: pm, font: 'jakarta', weight: 600, size: 48, color: pmField ? ink : grey, on: under, lines: 1 })
      if (pmField) p.text({ name: `Chuyên khoa chiều ${i + 1}`, x: 1580, y: y + 78, w: 780, text: pmField, font: 'inter', size: 34, color: grey, on: under, lines: 1 })
    })
    p.rect({ name: 'Kẻ cuối bảng', x: 140, y: 1264, w: 2280, h: 4, fill: ink })

    p.text({ name: 'Ghi chú', x: 140, y: 1308, w: 1500, text: 'Lịch có thể thay đổi, xin hỏi quầy tiếp đón', font: 'inter', size: 40, color: grey, on: paper, lines: 1 })
    p.text({ name: 'Điện thoại', x: 1720, y: 1300, w: 700, text: 'Đặt lịch 0900 000 000', font: 'jakarta', weight: 700, size: 50, color: teal, on: paper, align: 'right', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Hand washing */

const handwash: TemplateDesign = {
  slug: 'health-handwash-steps-portrait',
  title: 'Sáu bước rửa tay',
  category: 'health',
  size: 'portrait',
  tags: ['rửa tay', 'vệ sinh', 'xà phòng', 'phòng bệnh', 'handwashing'],
  description: 'Sáu bước chà tay đánh số lớn, kèm lời nhắc dùng xà phòng và lau khô tay.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const white = '#ffffff'
    const blue = '#0d4f73'
    const pale = '#e6f1f6'
    const ink = '#13242e'
    const grey = '#4d626e'
    const p = doc.page('Rửa tay', { type: 'solid', color: white })

    p.rect({ name: 'Đầu trang', x: 0, y: 0, w: 1080, h: 430, fill: blue })
    p.text({ name: 'Tiêu đề', x: 80, y: 66, w: 760, text: 'Rửa tay\nđúng cách', font: 'jakarta', weight: 800, size: 112, color: white, on: blue, lh: 1.08, lines: 2 })
    p.text({ name: 'Phụ đề', x: 84, y: 354, w: 900, text: 'Dùng xà phòng, chà ít nhất 20 giây', font: 'bevietnam', size: 40, color: '#d3e8f2', on: blue, lines: 1 })
    p.path({ name: 'Giọt nước lớn', d: 'M 918 112 C 918 112 852 196 852 240 C 852 277 882 306 918 306 C 954 306 984 277 984 240 C 984 196 918 112 918 112 Z', fill: '#8fd0ea' })

    const steps = [
      ['Lòng bàn tay', 'Chà hai lòng bàn tay vào nhau'],
      ['Mu bàn tay', 'Chà mu tay và đổi bên'],
      ['Kẽ ngón tay', 'Đan các ngón, chà kỹ các kẽ'],
      ['Mu ngón tay', 'Móc hai tay, chà lưng các ngón'],
      ['Ngón cái', 'Xoay chà từng ngón cái'],
      ['Đầu ngón tay', 'Xoay đầu ngón trong lòng tay kia'],
    ] as const
    steps.forEach(([title, note], i) => {
      const y = 480 + i * 196
      p.circle({ name: `Vòng số ${i + 1}`, cx: 160, cy: y + 82, r: 70, fill: pale })
      p.text({ name: `Số bước ${i + 1}`, x: 90, y: y + 36, w: 140, text: String(i + 1), font: 'jakarta', weight: 700, size: 76, color: blue, on: pale, align: 'center', lines: 1 })
      p.text({ name: `Tên bước ${i + 1}`, x: 280, y: y + 24, w: 720, text: title, font: 'jakarta', weight: 700, size: 56, color: ink, on: white, lines: 1 })
      p.text({ name: `Mô tả bước ${i + 1}`, x: 280, y: y + 100, w: 720, text: note, font: 'inter', size: 36, color: grey, on: white, lines: 1 })
      if (i < steps.length - 1) p.rect({ name: `Kẻ bước ${i + 1}`, x: 280, y: y + 178, w: 720, h: 2, fill: '#d3dde2' })
    })

    p.rect({ name: 'Dải nhắc', x: 0, y: 1696, w: 1080, h: 224, fill: pale })
    p.text({ name: 'Lời nhắc', x: 80, y: 1740, w: 920, text: 'Rửa sạch dưới vòi nước\nrồi lau khô tay', font: 'bevietnam', weight: 600, size: 46, color: blue, on: pale, align: 'center', lh: 1.35, lines: 2 })
    return doc
  },
}

/* ---------------------------------------------------------------- Vaccination reminder */

const vaccine: TemplateDesign = {
  slug: 'health-vaccine-reminder-portrait',
  title: 'Nhắc lịch tiêm chủng',
  category: 'health',
  size: 'portrait',
  tags: ['tiêm chủng', 'tiêm phòng', 'vắc xin', 'nhắc lịch', 'trẻ em', 'vaccination'],
  description: 'Tờ lịch có ngày được khoanh, nhắc người xem kiểm tra sổ tiêm và hỏi bác sĩ.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const sand = '#f4efe6'
    const ink = '#1d2b3a'
    const coral = '#a8432c'
    const grey = '#555f6a'
    const white = '#ffffff'
    const p = doc.page('Tiêm chủng', { type: 'solid', color: sand })

    p.text({ name: 'Nơi thông báo', x: 90, y: 110, w: 900, text: 'Phòng tiêm chủng An Hòa', font: 'bevietnam', weight: 600, size: 38, color: coral, on: sand, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 84, y: 190, w: 920, text: 'Đến lịch\ntiêm chưa?', font: 'fraunces', weight: 600, size: 148, color: ink, on: sand, lh: 1.1, lines: 2 })

    const from = p.objects.length
    p.rect({ name: 'Tờ lịch', x: 90, y: 600, w: 900, h: 610, fill: white, radius: 24 })
    p.rect({ name: 'Gáy lịch', x: 90, y: 600, w: 900, h: 110, fill: ink, radius: 24 })
    p.rect({ name: 'Gáy lịch dưới', x: 90, y: 666, w: 900, h: 44, fill: ink })
    for (const x of [270, 810]) p.rect({ name: 'Khoen lịch', x: x - 14, y: 566, w: 28, h: 92, fill: coral, radius: 14 })
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) {
        const x = 150 + col * 134
        const y = 756 + row * 110
        const marked = row === 2 && col === 3
        p.rect({ name: marked ? 'Ngày hẹn' : 'Ô ngày', x, y, w: 106, h: 82, fill: marked ? coral : '#e6e1d7', radius: 12 })
      }
    }
    p.path({ name: 'Dấu đã hẹn', d: 'M 580 1017 L 598 1035 L 628 1000', stroke: white, strokeWidth: 12, round: true })
    p.group('Tờ lịch tiêm', p.objects.slice(from))

    const tips = ['Xem lại sổ tiêm chủng', 'Hỏi bác sĩ lịch phù hợp', 'Báo bác sĩ nếu đang ốm hay dị ứng']
    tips.forEach((tip, i) => {
      const y = 1290 + i * 120
      p.rect({ name: `Dấu mục ${i + 1}`, x: 92, y: y + 20, w: 22, h: 22, fill: coral })
      p.text({ name: `Lời dặn ${i + 1}`, x: 150, y, w: 880, text: tip, font: 'bevietnam', weight: 500, size: 46, color: ink, on: sand, lines: 1 })
      p.rect({ name: `Kẻ mục ${i + 1}`, x: 90, y: y + 90, w: 900, h: 2, fill: '#cfc6b4' })
    })

    p.text({ name: 'Nhãn liên hệ', x: 90, y: 1698, w: 900, text: 'Đăng ký lịch hẹn', font: 'inter', size: 36, color: grey, on: sand, lines: 1 })
    p.text({ name: 'Điện thoại', x: 90, y: 1750, w: 900, text: '0900 000 000', font: 'jakarta', weight: 700, size: 76, color: ink, on: sand, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Quiet please */

const quiet: TemplateDesign = {
  slug: 'health-quiet-please-landscape',
  title: 'Xin giữ yên lặng',
  category: 'health',
  size: 'landscape',
  tags: ['yên lặng', 'giữ trật tự', 'bệnh viện', 'phòng khám', 'tắt chuông', 'quiet'],
  description: 'Nền xanh đêm, ký hiệu loa tắt tiếng và lời nhắc giữ yên lặng cỡ rất lớn.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const night = '#14233c'
    const mist = '#b8c8e0'
    const sun = '#f3c565'
    const white = '#ffffff'
    const p = doc.page('Yên lặng', { type: 'solid', color: night })

    const from = p.objects.length
    p.circle({ name: 'Nền ký hiệu', cx: 420, cy: 540, r: 290, fill: '#213557' })
    p.path({ name: 'Loa', d: 'M 258 480 L 322 480 L 420 394 L 420 686 L 322 600 L 258 600 Z', fill: white, stroke: white, strokeWidth: 14, round: true })
    p.path({ name: 'Dấu tắt tiếng', d: 'M 480 484 L 592 596 M 592 484 L 480 596', stroke: sun, strokeWidth: 30, round: true })
    p.group('Ký hiệu tắt tiếng', p.objects.slice(from))

    p.text({ name: 'Tiêu đề', x: 820, y: 214, w: 1000, text: 'Xin giữ\nyên lặng', font: 'jakarta', weight: 800, size: 190, color: white, on: night, lh: 1.08, lines: 2 })
    p.rect({ name: 'Vạch', x: 830, y: 678, w: 140, h: 8, fill: sun })
    p.text({ name: 'Lý do', x: 826, y: 730, w: 1000, text: 'Người bệnh đang cần nghỉ ngơi', font: 'bevietnam', weight: 600, size: 54, color: white, on: night, lines: 1 })
    p.text({ name: 'Hướng dẫn', x: 826, y: 830, w: 1000, text: 'Để điện thoại ở chế độ im lặng', font: 'bevietnam', size: 42, color: mist, on: night, lines: 1 })
    p.text({ name: 'Cảm ơn', x: 826, y: 902, w: 1000, text: 'Nói khẽ khi trò chuyện. Xin cảm ơn.', font: 'bevietnam', size: 42, color: mist, on: night, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- One advice: water */

const water: TemplateDesign = {
  slug: 'health-drink-water-banner',
  title: 'Nhớ uống đủ nước',
  category: 'health',
  size: 'banner',
  tags: ['uống nước', 'sức khỏe', 'lời khuyên', 'văn phòng', 'health tip'],
  description: 'Băng ngang một lời khuyên: uống nước đều trong ngày, kèm hình ly nước đơn giản.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 540, unit: 'px' })
    const aqua = '#dcf0f0'
    const deep = '#0b3f4c'
    const water = '#2b8fa6'
    const soft = '#2f5660'
    const p = doc.page('Uống nước', { type: 'solid', color: aqua })

    const from = p.objects.length
    p.path({ name: 'Nước trong ly', d: 'M 177 232 L 359 232 L 338 432 L 198 432 Z', fill: water })
    p.path({ name: 'Thành ly', d: 'M 154 90 L 382 90 L 346 444 L 190 444 Z', stroke: deep, strokeWidth: 14, round: true })
    p.group('Ly nước', p.objects.slice(from))

    p.text({ name: 'Nhãn', x: 486, y: 74, w: 1000, text: 'Lời khuyên sức khỏe', font: 'bevietnam', weight: 600, size: 38, color: soft, on: aqua, lines: 1 })
    p.text({ name: 'Lời khuyên', x: 480, y: 140, w: 1380, text: 'Uống nước đều trong ngày', font: 'jakarta', weight: 800, size: 104, color: deep, on: aqua, lines: 1 })
    p.text({ name: 'Gợi ý', x: 486, y: 310, w: 1340, text: 'Đừng đợi thật khát. Để sẵn bình nước cạnh bàn.', font: 'bevietnam', weight: 500, size: 46, color: deep, on: aqua, lines: 1 })
    p.text({ name: 'Lưu ý', x: 486, y: 410, w: 1340, text: 'Có bệnh tim hoặc thận, hãy hỏi bác sĩ về lượng nước phù hợp.', font: 'bevietnam', size: 34, color: soft, on: aqua, lines: 1 })
    return doc
  },
}

export default [timetable, handwash, vaccine, quiet, water]
