/** Hiring templates: set like job posters, type and grid first. One uses a CC0 photograph (see LICENSES.md). */
import { DocBuilder } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

/* ---------------------------------------------------------------- Barista: photo and spec table */

const barista: TemplateDesign = {
  slug: 'hiring-barista-landscape',
  title: 'Tuyển pha chế và phục vụ',
  category: 'hiring',
  size: 'landscape',
  tags: ['tuyển dụng', 'pha chế', 'phục vụ', 'quán cà phê', 'hiring'],
  description: 'Ảnh ly cà phê bên trái, tên vị trí cỡ lớn và bảng quyền lợi kẻ dòng bên phải.',
  featured: true,
  async build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const paper = '#f3eee5'
    const ink = '#22201c'
    const grey = '#6a6358'
    const rule = '#c9c0b0'
    const green = '#2e4a39'
    const p = doc.page('Tuyển dụng', { type: 'solid', color: paper })
    await p.photo({ name: 'Ảnh ly cà phê', file: 'cc0-cappuccino.webp', x: 0, y: 0, w: 800, h: 1080, focusX: 0.62 })

    p.text({ name: 'Tên quán', x: 910, y: 100, w: 600, text: 'Quán Mầm Nắng', font: 'playfair', italic: true, size: 48, color: green, on: paper, lines: 1 })
    p.text({ name: 'Nhãn', x: 1440, y: 112, w: 380, text: 'ĐANG TUYỂN', font: 'montserrat', weight: 600, size: 32, spacing: 260, color: green, on: paper, align: 'right', lines: 1 })
    p.rect({ name: 'Kẻ đầu', x: 910, y: 190, w: 910, h: 3, fill: ink })
    p.text({ name: 'Tiêu đề', x: 902, y: 262, w: 940, text: 'Pha chế\n& phục vụ', font: 'playfair', weight: 500, size: 164, color: ink, on: paper, lh: 1.04, lines: 2 })

    const rows = [
      ['Ca làm', '6 giờ, tự chọn lịch'],
      ['Thu nhập', '25 – 32 nghìn mỗi giờ'],
      ['Kinh nghiệm', 'Chưa có sẽ được đào tạo'],
    ] as const
    rows.forEach(([label, value], i) => {
      const y = 668 + i * 88
      p.rect({ name: `Kẻ dòng ${i + 1}`, x: 910, y, w: 910, h: 2, fill: rule })
      p.text({ name: `Mục ${i + 1}`, x: 910, y: y + 28, w: 290, text: label, font: 'bevietnam', size: 34, color: grey, on: paper, lines: 1 })
      p.text({ name: `Quyền lợi ${i + 1}`, x: 1220, y: y + 24, w: 600, text: value, font: 'bevietnam', weight: 600, size: 38, color: ink, on: paper, lines: 1 })
    })
    p.rect({ name: 'Kẻ cuối', x: 910, y: 932, w: 910, h: 3, fill: ink })
    p.text({ name: 'Liên hệ', x: 910, y: 964, w: 480, text: 'Nộp hồ sơ tại quầy hoặc gọi', font: 'bevietnam', size: 32, color: grey, on: paper, lines: 1 })
    p.text({ name: 'Số điện thoại', x: 1390, y: 954, w: 430, text: '0900 000 000', font: 'montserrat', weight: 700, size: 52, color: green, on: paper, align: 'right', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Retail: stacked condensed type */

const retail: TemplateDesign = {
  slug: 'hiring-retail-portrait',
  title: 'Tuyển nhân viên bán hàng',
  category: 'hiring',
  size: 'portrait',
  tags: ['tuyển dụng', 'bán hàng', 'cửa hàng', 'thu ngân', 'hiring'],
  description: 'Chữ hẹp xếp chồng rất lớn trên nền giấy, quyền lợi kẻ dòng và số điện thoại trên khối đỏ.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const paper = '#efece4'
    const ink = '#141414'
    const red = '#c9321d'
    const p = doc.page('Tuyển dụng', { type: 'solid', color: paper })

    p.text({ name: 'Tên cửa hàng', x: 80, y: 84, w: 520, text: 'CỬA HÀNG NHÀ MÂY', font: 'montserrat', weight: 700, size: 34, spacing: 80, color: ink, on: paper, lines: 1 })
    p.text({ name: 'Nhãn', x: 640, y: 84, w: 360, text: 'ĐANG TUYỂN', font: 'montserrat', weight: 700, size: 34, spacing: 80, color: red, on: paper, align: 'right', lines: 1 })
    p.rect({ name: 'Kẻ đầu', x: 80, y: 148, w: 920, h: 6, fill: ink })

    p.text({ name: 'Tiêu đề trên', x: 74, y: 264, w: 960, text: 'NHÂN\nVIÊN', font: 'anton', size: 296, color: ink, on: paper, lh: 1.06, lines: 2 })
    p.text({ name: 'Tiêu đề dưới', x: 74, y: 962, w: 960, text: 'BÁN HÀNG', font: 'anton', size: 214, color: red, on: paper, lines: 1 })

    const rows = [
      ['Lương cứng', '6 – 8 triệu + thưởng'],
      ['Ca làm', 'Xoay ca sáng, chiều'],
      ['Bảo hiểm', 'Đóng sau thử việc'],
    ] as const
    rows.forEach(([label, value], i) => {
      const y = 1230 + i * 112
      p.rect({ name: `Kẻ dòng ${i + 1}`, x: 80, y, w: 920, h: 2, fill: ink })
      p.text({ name: `Mục ${i + 1}`, x: 80, y: y + 36, w: 300, text: label, font: 'bevietnam', size: 36, color: '#55524b', on: paper, lines: 1 })
      p.text({ name: `Quyền lợi ${i + 1}`, x: 390, y: y + 30, w: 610, text: value, font: 'bevietnam', weight: 700, size: 46, color: ink, on: paper, align: 'right', lines: 1 })
    })

    p.rect({ name: 'Khối liên hệ', x: 0, y: 1606, w: 1080, h: 314, fill: red })
    p.text({ name: 'Ghi chú', x: 80, y: 1660, w: 920, text: 'Phỏng vấn ngay tại cửa hàng', font: 'bevietnam', weight: 500, size: 40, color: '#ffffff', on: red, lines: 1 })
    p.text({ name: 'Số điện thoại', x: 76, y: 1730, w: 920, text: '0900 000 000', font: 'anton', size: 124, spacing: 20, color: '#ffffff', on: red, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Team: job board */

const team: TemplateDesign = {
  slug: 'hiring-team-roles-2k',
  title: 'Tuyển ba vị trí cho đội ngũ',
  category: 'hiring',
  size: '2k',
  tags: ['tuyển dụng', 'công nghệ', 'lập trình', 'thiết kế', 'kỹ thuật', 'văn phòng'],
  description: 'Bảng ba vị trí kẻ dòng gọn gàng, mức lương canh phải và mã QR ứng tuyển.',
  async build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const white = '#f6f6f3'
    const ink = '#101418'
    const blue = '#1d3fd1'
    const grey = '#5a616b'
    const p = doc.page('Tuyển dụng', { type: 'solid', color: white })

    p.rect({ name: 'Cột màu', x: 0, y: 0, w: 960, h: 1440, fill: blue })
    p.text({ name: 'Tên công ty', x: 140, y: 130, w: 720, text: 'Xưởng Số Ánh Sao', font: 'jakarta', weight: 700, size: 46, color: '#ffffff', on: blue, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 134, y: 300, w: 780, text: 'Về đội\nmình,\ncùng làm\nđiều hay.', font: 'jakarta', weight: 700, size: 136, color: '#ffffff', on: blue, lh: 1.04, lines: 4 })
    p.rect({ name: 'Nền mã QR', x: 140, y: 1070, w: 240, h: 240, fill: '#ffffff' })
    await p.qr({ name: 'Mã QR ứng tuyển', x: 155, y: 1085, size: 210, spec: { text: 'https://anhsao.example/tuyendung', fg: ink, bg: '#ffffff' } })
    p.text({ name: 'Chú thích QR', x: 420, y: 1196, w: 480, text: 'Quét mã\nđể ứng tuyển', font: 'inter', weight: 600, size: 46, color: '#ffffff', on: blue, lh: 1.2, lines: 2 })

    p.text({ name: 'Nhãn vị trí', x: 1100, y: 140, w: 700, text: 'VỊ TRÍ ĐANG MỞ', font: 'inter', weight: 700, size: 44, spacing: 160, color: ink, on: white, lines: 1 })
    p.text({ name: 'Nhãn lương', x: 1820, y: 140, w: 600, text: 'LƯƠNG / THÁNG', font: 'inter', weight: 700, size: 44, spacing: 160, color: ink, on: white, align: 'right', lines: 1 })
    p.rect({ name: 'Kẻ đầu', x: 1100, y: 218, w: 1320, h: 6, fill: ink })

    const roles = [
      ['Lập trình viên', 'Web và ứng dụng', '18 – 30 triệu'],
      ['Thiết kế đồ họa', 'Ảnh và video quảng cáo', '12 – 20 triệu'],
      ['Kỹ thuật lắp đặt', 'Màn hình tại cửa hàng', '10 – 15 triệu'],
    ] as const
    roles.forEach(([title, note, pay], i) => {
      const y = 224 + i * 316
      p.text({ name: `Vị trí ${i + 1}`, x: 1096, y: y + 74, w: 900, text: title, font: 'jakarta', weight: 600, size: 94, color: ink, on: white, lines: 1 })
      p.text({ name: `Mô tả ${i + 1}`, x: 1100, y: y + 198, w: 800, text: note, font: 'inter', size: 46, color: grey, on: white, lines: 1 })
      p.text({ name: `Mức lương ${i + 1}`, x: 1920, y: y + 192, w: 500, text: pay, font: 'jakarta', weight: 700, size: 56, color: blue, on: white, align: 'right', lines: 1 })
      p.rect({ name: `Kẻ dòng ${i + 1}`, x: 1100, y: y + 316, w: 1320, h: 2, fill: '#b9bcc2' })
    })

    p.text({ name: 'Thư nhận hồ sơ', x: 1100, y: 1256, w: 780, text: 'tuyendung@anhsao.example', font: 'inter', weight: 600, size: 46, color: ink, on: white, lines: 1 })
    p.text({ name: 'Hạn nộp', x: 1820, y: 1256, w: 600, text: 'Hạn nộp 31/12', font: 'inter', size: 46, color: grey, on: white, align: 'right', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Kitchen: one big word */

const kitchen: TemplateDesign = {
  slug: 'hiring-kitchen-square',
  title: 'Tuyển phụ bếp',
  category: 'hiring',
  size: 'square',
  tags: ['tuyển dụng', 'phụ bếp', 'nhà hàng', 'quán ăn', 'đầu bếp'],
  description: 'Chữ PHỤ BẾP thật lớn trên nền đỏ cà chua, thu nhập và ca làm chia hai cột.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const red = '#b53320'
    const cream = '#fbf0dd'
    const p = doc.page('Tuyển dụng', { type: 'solid', color: red })

    p.text({ name: 'Tên bếp', x: 72, y: 66, w: 620, text: 'Bếp Cơm Nhà Lá', font: 'fraunces', italic: true, size: 44, color: cream, on: red, lines: 1 })
    p.text({ name: 'Số lượng', x: 700, y: 72, w: 308, text: 'Cần 3 người', font: 'bevietnam', weight: 600, size: 36, color: cream, on: red, align: 'right', lines: 1 })
    p.rect({ name: 'Kẻ đầu', x: 72, y: 142, w: 936, h: 3, fill: cream })

    p.text({ name: 'Tiêu đề phụ', x: 72, y: 188, w: 936, text: 'TUYỂN', font: 'oswald', weight: 300, size: 110, spacing: 300, color: cream, on: red, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 66, y: 348, w: 960, text: 'PHỤ BẾP', font: 'anton', size: 262, color: '#ffffff', on: red, lines: 1 })

    p.rect({ name: 'Kẻ giữa', x: 72, y: 722, w: 936, h: 3, fill: cream })
    p.text({ name: 'Nhãn thu nhập', x: 72, y: 758, w: 440, text: 'Thu nhập', font: 'bevietnam', size: 34, color: cream, on: red, lines: 1 })
    p.text({ name: 'Mức thu nhập', x: 72, y: 806, w: 460, text: '7 – 9 triệu', font: 'oswald', weight: 600, size: 78, color: '#ffffff', on: red, lines: 1 })
    p.rect({ name: 'Vạch chia', x: 560, y: 754, w: 3, h: 148, fill: cream })
    p.text({ name: 'Nhãn ca làm', x: 600, y: 758, w: 408, text: 'Ca làm, bao cơm', font: 'bevietnam', size: 34, color: cream, on: red, lines: 1 })
    p.text({ name: 'Giờ ca làm', x: 600, y: 806, w: 408, text: '8 giờ/ngày', font: 'oswald', weight: 600, size: 78, color: '#ffffff', on: red, lines: 1 })

    p.rect({ name: 'Nền liên hệ', x: 0, y: 944, w: 1080, h: 136, fill: cream })
    p.text({ name: 'Liên hệ', x: 72, y: 990, w: 420, text: 'Gọi hoặc nhắn tin', font: 'bevietnam', weight: 500, size: 36, color: '#4a1d12', on: cream, lines: 1 })
    p.text({ name: 'Số điện thoại', x: 530, y: 972, w: 478, text: '0900 000 000', font: 'oswald', weight: 600, size: 64, color: red, on: cream, align: 'right', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Delivery: the pay is the picture */

const delivery: TemplateDesign = {
  slug: 'hiring-delivery-driver-landscape',
  title: 'Tuyển tài xế giao hàng',
  category: 'hiring',
  size: 'landscape',
  tags: ['tuyển dụng', 'giao hàng', 'tài xế', 'shipper', 'xe máy'],
  description: 'Mức thu nhập cỡ rất lớn trên nền vàng, điều kiện và số điện thoại ở cột đen.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const yellow = '#f5c518'
    const ink = '#161616'
    const p = doc.page('Tuyển dụng', { type: 'solid', color: yellow })
    p.rect({ name: 'Cột đen', x: 1240, y: 0, w: 680, h: 1080, fill: ink })

    p.text({ name: 'Tiêu đề', x: 100, y: 88, w: 1100, text: 'TUYỂN TÀI XẾ\nGIAO HÀNG', font: 'montserrat', weight: 800, size: 100, color: ink, on: yellow, lh: 1.1, lines: 2 })
    p.rect({ name: 'Kẻ', x: 106, y: 380, w: 1030, h: 5, fill: ink })
    p.text({ name: 'Nhãn thu nhập', x: 106, y: 420, w: 700, text: 'Thu nhập đến', font: 'bevietnam', weight: 500, size: 46, color: ink, on: yellow, lines: 1 })
    p.text({ name: 'Con số', x: 90, y: 500, w: 640, text: '12', font: 'anton', size: 500, color: ink, on: yellow, lh: 1, lines: 1 })
    p.text({ name: 'Đơn vị', x: 610, y: 748, w: 540, text: 'triệu\nmỗi tháng', font: 'bevietnam', weight: 700, size: 76, color: ink, on: yellow, lh: 1.15, lines: 2 })

    p.text({ name: 'Nhãn điều kiện', x: 1340, y: 110, w: 480, text: 'ĐIỀU KIỆN', font: 'montserrat', weight: 700, size: 36, spacing: 240, color: yellow, on: ink, lines: 1 })
    const rows = ['Có xe máy riêng', 'Bằng lái hạng A1', 'Giao trong bán kính 5 km', 'Nhận việc ngay']
    rows.forEach((row, i) => {
      const y = 190 + i * 112
      p.rect({ name: `Kẻ dòng ${i + 1}`, x: 1340, y, w: 480, h: 2, fill: '#55524a' })
      p.text({ name: `Điều kiện ${i + 1}`, x: 1340, y: y + 34, w: 500, text: row, font: 'bevietnam', size: 38, color: '#ffffff', on: ink, lines: 1 })
    })
    p.text({ name: 'Kêu gọi', x: 1340, y: 830, w: 480, text: 'Gọi để đăng ký', font: 'bevietnam', size: 36, color: '#d7d3c6', on: ink, lines: 1 })
    p.text({ name: 'Số điện thoại', x: 1336, y: 892, w: 500, text: '0900 000 000', font: 'montserrat', weight: 800, size: 60, color: yellow, on: ink, lines: 1 })
    return doc
  },
}

export default [barista, retail, team, kitchen, delivery]
