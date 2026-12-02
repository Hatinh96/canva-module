/** Notice templates: plain signage. Large words, rules for structure, a symbol only where the notice needs one. */
import { DocBuilder, ringPath } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

/* ---------------------------------------------------------------- Opening hours */

const hours: TemplateDesign = {
  slug: 'notice-opening-hours-portrait',
  title: 'Giờ mở cửa',
  category: 'notice',
  size: 'portrait',
  tags: ['giờ mở cửa', 'thông báo', 'cửa hàng', 'lịch làm việc', 'opening hours'],
  description: 'Bảng giờ mở cửa kiểu thực đơn trên nền kem, mỗi ngày một dòng dễ sửa.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const cream = '#f2ecdf'
    const green = '#1e3a30'
    const brick = '#96462a'
    const p = doc.page('Giờ mở cửa', { type: 'solid', color: cream })

    p.rect({ name: 'Viền', x: 54, y: 54, w: 972, h: 1812, fill: 'rgba(0,0,0,0)', stroke: green, strokeWidth: 3 })
    p.text({ name: 'Tên cửa hàng', x: 110, y: 160, w: 860, text: 'TIỆM BÁNH HẠT DẺ', font: 'montserrat', weight: 600, size: 36, spacing: 320, color: brick, on: cream, align: 'center', lines: 1 })
    p.text({ name: 'Tiêu đề', x: 110, y: 300, w: 860, text: 'Giờ\nmở cửa', font: 'playfair', weight: 500, size: 210, color: green, on: cream, align: 'center', lh: 1.04, lines: 2 })
    p.rect({ name: 'Vạch', x: 480, y: 830, w: 120, h: 4, fill: brick })

    const rows = [
      ['Thứ Hai – Thứ Sáu', '07:00 – 21:30'],
      ['Thứ Bảy', '07:00 – 22:30'],
      ['Chủ Nhật', '08:00 – 22:00'],
      ['Ngày lễ', '09:00 – 20:00'],
    ] as const
    rows.forEach(([day, time], i) => {
      const y = 940 + i * 160
      p.text({ name: `Ngày ${i + 1}`, x: 130, y: y + 16, w: 420, text: day, font: 'bevietnam', size: 40, color: green, on: cream, lines: 1 })
      p.text({ name: `Giờ ${i + 1}`, x: 540, y, w: 410, text: time, font: 'playfair', weight: 600, size: 60, color: green, on: cream, align: 'right', lines: 1 })
      p.rect({ name: `Kẻ dòng ${i + 1}`, x: 130, y: y + 112, w: 820, h: 2, fill: '#bdb39d' })
    })

    p.text({ name: 'Lời nhắn', x: 110, y: 1660, w: 860, text: 'Bánh ra lò lúc 7 giờ và 15 giờ', font: 'playfair', italic: true, size: 46, color: brick, on: cream, align: 'center', lines: 1 })
    p.text({ name: 'Điện thoại', x: 110, y: 1752, w: 860, text: 'Đặt bánh 0900 000 000', font: 'bevietnam', size: 34, color: green, on: cream, align: 'center', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Wi-Fi */

const wifi: TemplateDesign = {
  slug: 'notice-wifi-password-square',
  title: 'Mật khẩu Wi-Fi',
  category: 'notice',
  size: 'square',
  tags: ['wifi', 'mật khẩu', 'quán cà phê', 'thông báo', 'internet'],
  description: 'Ảnh cà phê phía trên, tên mạng và mật khẩu cỡ lớn, mã QR kết nối nhanh.',
  async build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const paper = '#f7f5f0'
    const ink = '#1b1c1a'
    const grey = '#65665f'
    const p = doc.page('Wi-Fi', { type: 'solid', color: paper })
    await p.photo({ name: 'Ảnh quán', file: 'cc0-cappuccino.webp', x: 0, y: 0, w: 1080, h: 450, focusY: 0.72 })

    p.text({ name: 'Tiêu đề', x: 70, y: 500, w: 640, text: 'Wi-Fi miễn phí', font: 'jakarta', weight: 700, size: 82, color: ink, on: paper, lines: 1 })
    p.rect({ name: 'Kẻ', x: 72, y: 638, w: 936, h: 3, fill: ink })

    p.text({ name: 'Nhãn tên mạng', x: 72, y: 674, w: 560, text: 'Tên mạng', font: 'inter', size: 32, color: grey, on: paper, lines: 1 })
    p.text({ name: 'Tên mạng', x: 72, y: 720, w: 600, text: 'GocXanh_Khach', font: 'jakarta', weight: 600, size: 58, color: ink, on: paper, lines: 1 })
    p.text({ name: 'Nhãn mật khẩu', x: 72, y: 828, w: 560, text: 'Mật khẩu', font: 'inter', size: 32, color: grey, on: paper, lines: 1 })
    p.text({ name: 'Mật khẩu', x: 72, y: 874, w: 600, text: 'xinchao2026', font: 'jakarta', weight: 700, size: 84, color: '#2f6a45', on: paper, lines: 1 })

    await p.qr({ name: 'Mã QR Wi-Fi', x: 728, y: 680, size: 280, spec: { text: 'WIFI:T:WPA;S:GocXanh_Khach;P:xinchao2026;;', fg: ink, bg: paper } })
    p.text({ name: 'Chú thích QR', x: 728, y: 976, w: 280, text: 'Quét để vào', font: 'inter', weight: 600, size: 32, color: ink, on: paper, align: 'center', lines: 1 })
    p.text({ name: 'Tên quán', x: 72, y: 1006, w: 600, text: 'Cà phê Góc Xanh', font: 'fraunces', italic: true, size: 34, color: grey, on: paper, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Lift maintenance */

const maintenance: TemplateDesign = {
  slug: 'notice-lift-maintenance-landscape',
  title: 'Thang máy đang bảo trì',
  category: 'notice',
  size: 'landscape',
  tags: ['bảo trì', 'thang máy', 'tòa nhà', 'chung cư', 'thông báo', 'sửa chữa'],
  description: 'Biển chỉ dẫn: ký hiệu thang B rất lớn, thời gian bảo trì và lối đi thay thế.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const amber = '#f2b01e'
    const ink = '#17181a'
    const p = doc.page('Bảo trì', { type: 'solid', color: ink })
    p.rect({ name: 'Ô tên thang', x: 0, y: 0, w: 680, h: 1080, fill: amber })
    p.text({ name: 'Nhãn thang', x: 90, y: 110, w: 500, text: 'THANG MÁY', font: 'montserrat', weight: 700, size: 50, spacing: 200, color: ink, on: amber, align: 'center', lines: 1 })
    p.text({ name: 'Tên thang', x: 40, y: 220, w: 600, text: 'B', font: 'jakarta', weight: 800, size: 660, color: ink, on: amber, align: 'center', lh: 1, lines: 1 })

    p.text({ name: 'Nhãn', x: 800, y: 110, w: 1000, text: 'Ban quản lý tòa nhà thông báo', font: 'bevietnam', size: 36, color: '#b9bbc0', on: ink, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 794, y: 190, w: 1040, text: 'Tạm ngưng\nđể bảo trì', font: 'jakarta', weight: 700, size: 148, color: '#ffffff', on: ink, lh: 1.08, lines: 2 })
    p.rect({ name: 'Kẻ trên', x: 800, y: 590, w: 1010, h: 3, fill: '#4a4c52' })
    p.text({ name: 'Giờ bảo trì', x: 794, y: 630, w: 640, text: '08:00 – 11:30', font: 'jakarta', weight: 700, size: 86, color: amber, on: ink, lines: 1 })
    p.text({ name: 'Ngày bảo trì', x: 1430, y: 638, w: 380, text: 'Thứ Tư\n16 tháng 12', font: 'bevietnam', size: 36, color: '#d6d8dc', on: ink, align: 'right', lh: 1.25, lines: 2 })
    p.rect({ name: 'Kẻ dưới', x: 800, y: 770, w: 1010, h: 3, fill: '#4a4c52' })
    p.text({ name: 'Hướng dẫn', x: 800, y: 820, w: 840, text: 'Vui lòng đi thang A hoặc thang bộ', font: 'bevietnam', weight: 600, size: 44, color: '#ffffff', on: ink, lines: 1 })
    p.icon({ name: 'Mũi tên', icon: 'arrowRight', x: 1710, y: 800, size: 100, color: amber, width: 9 })
    p.text({ name: 'Liên hệ', x: 800, y: 960, w: 1000, text: 'Cần hỗ trợ, gọi 0900 000 000', font: 'bevietnam', size: 34, color: '#b9bbc0', on: ink, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Queue: three numbered columns */

const queue: TemplateDesign = {
  slug: 'notice-queue-three-steps-2k',
  title: 'Hướng dẫn xếp hàng 3 bước',
  category: 'notice',
  size: '2k',
  tags: ['xếp hàng', 'số thứ tự', 'quầy giao dịch', 'hướng dẫn', 'phòng khám', 'queue'],
  description: 'Ba cột đánh số lớn cho lấy số, chờ gọi và đến quầy, cuối trang là dòng ưu tiên.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const paper = '#f4f4f0'
    const navy = '#132a4e'
    const accent = '#c4452c'
    const p = doc.page('Xếp hàng', { type: 'solid', color: paper })

    p.text({ name: 'Tiêu đề', x: 140, y: 140, w: 1700, text: 'Mời quý khách lấy số', font: 'jakarta', weight: 700, size: 148, color: navy, on: paper, lines: 1 })
    p.text({ name: 'Phụ đề', x: 148, y: 350, w: 1700, text: 'Ba bước để được phục vụ theo đúng thứ tự', font: 'inter', size: 54, color: '#505a6c', on: paper, lines: 1 })

    const steps = [
      ['Lấy số', 'Bấm nút tại máy\ncạnh cửa ra vào'],
      ['Chờ gọi', 'Theo dõi số trên\nmàn hình phía trước'],
      ['Đến quầy', 'Đưa phiếu số cho\nnhân viên giao dịch'],
    ] as const
    steps.forEach(([title, note], i) => {
      const x = 140 + i * 780
      p.rect({ name: `Kẻ bước ${i + 1}`, x, y: 520, w: 720, h: 8, fill: navy })
      p.text({ name: `Số bước ${i + 1}`, x: x - 8, y: 566, w: 400, text: String(i + 1), font: 'fraunces', weight: 300, size: 330, color: accent, on: paper, lh: 1, lines: 1 })
      p.text({ name: `Tên bước ${i + 1}`, x, y: 946, w: 720, text: title, font: 'jakarta', weight: 700, size: 88, color: navy, on: paper, lines: 1 })
      p.text({ name: `Mô tả bước ${i + 1}`, x, y: 1072, w: 720, text: note, font: 'inter', size: 46, color: '#505a6c', on: paper, lh: 1.3, lines: 2 })
    })

    p.rect({ name: 'Dải ưu tiên', x: 0, y: 1266, w: 2560, h: 174, fill: navy })
    p.text({ name: 'Ưu tiên', x: 140, y: 1320, w: 2280, text: 'Ưu tiên người cao tuổi, phụ nữ mang thai và người khuyết tật', font: 'inter', weight: 500, size: 56, color: '#ffffff', on: navy, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- No smoking */

const smoking: TemplateDesign = {
  slug: 'notice-no-smoking-square',
  title: 'Không hút thuốc',
  category: 'notice',
  size: 'square',
  tags: ['cấm hút thuốc', 'không hút thuốc', 'trong nhà', 'tòa nhà', 'no smoking'],
  description: 'Ký hiệu cấm hút thuốc gọn, đúng kiểu biển chỉ dẫn, cùng dòng chữ lớn.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const white = '#ffffff'
    const red = '#c2232b'
    const ink = '#161616'
    const p = doc.page('Không hút thuốc', { type: 'solid', color: white })

    const cx = 540
    const cy = 350
    const from = p.objects.length
    p.rect({ name: 'Thân điếu thuốc', x: 404, y: 376, w: 218, h: 42, fill: ink })
    p.rect({ name: 'Đầu điếu thuốc', x: 636, y: 376, w: 16, h: 42, fill: ink })
    p.rect({ name: 'Tàn thuốc', x: 664, y: 376, w: 16, h: 42, fill: ink })
    p.path({ name: 'Khói', d: 'M 636 356 C 636 322 590 326 590 298 C 590 276 616 274 616 252 M 672 356 C 672 310 628 318 628 292', stroke: ink, strokeWidth: 14, round: true })
    p.path({ name: 'Vòng cấm', d: ringPath(cx, cy, 260, 214), fill: red })
    const k = 237 * Math.SQRT1_2
    p.path({ name: 'Gạch chéo', d: `M ${cx - k} ${cy - k} L ${cx + k} ${cy + k}`, stroke: red, strokeWidth: 46 })
    p.group('Biển cấm hút thuốc', p.objects.slice(from))

    p.text({ name: 'Tiêu đề', x: 54, y: 668, w: 972, text: 'KHÔNG HÚT THUỐC', font: 'oswald', weight: 700, size: 112, color: ink, on: white, align: 'center', lines: 1 })
    p.rect({ name: 'Vạch', x: 490, y: 840, w: 100, h: 6, fill: red })
    p.text({ name: 'Phạm vi', x: 54, y: 884, w: 972, text: 'Áp dụng cho toàn bộ khu vực trong nhà', font: 'bevietnam', weight: 500, size: 40, color: ink, on: white, align: 'center', lines: 1 })
    p.text({ name: 'Cảm ơn', x: 54, y: 960, w: 972, text: 'No smoking  /  Xin cảm ơn quý khách', font: 'bevietnam', size: 32, color: '#5d5d5d', on: white, align: 'center', lines: 1 })
    return doc
  },
}

export default [hours, wifi, maintenance, queue, smoking]
