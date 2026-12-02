import { circlePath, DocBuilder, ringPath, type PageBuilder } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

/** Groups everything `draw` adds, so an illustration is one layer. */
function art(p: PageBuilder, name: string, draw: () => void): void {
  const from = p.objects.length
  draw()
  p.group(name, p.objects.slice(from))
}

/* ---------------------------------------------------------------- Opening hours, portrait */

const hours: TemplateDesign = {
  slug: 'notice-opening-hours-portrait',
  title: 'Giờ mở cửa',
  category: 'notice',
  size: 'portrait',
  tags: ['giờ mở cửa', 'thông báo', 'cửa hàng', 'lịch làm việc', 'opening hours'],
  description: 'Mái hiên sọc phía trên và bảng giờ mở cửa từng ngày, dễ sửa từng dòng.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const teal = '#14463f'
    const cream = '#fbf1dd'
    const coral = '#e8694a'
    const p = doc.page('Giờ mở cửa', { type: 'solid', color: teal })

    art(p, 'Mái hiên', () => {
      for (let i = 0; i < 8; i++) {
        const x = i * 135
        const fill = i % 2 === 0 ? coral : cream
        p.path({ name: `Sọc ${i + 1}`, d: `M ${x} 0 H ${x + 135} V 250 A 67.5 67.5 0 0 1 ${x} 250 Z`, fill })
      }
      p.rect({ name: 'Thanh treo', x: 0, y: 0, w: 1080, h: 34, fill: '#b8472c' })
    })

    p.text({ name: 'Tên cửa hàng', x: 80, y: 400, w: 920, text: 'Tiệm Bánh Hạt Dẻ', font: 'fraunces', italic: true, weight: 600, size: 54, color: '#ffcf8f', on: teal, align: 'center', lines: 1 })
    p.text({ name: 'Tiêu đề', x: 60, y: 485, w: 960, text: 'Giờ mở cửa', font: 'fraunces', weight: 800, size: 148, color: cream, on: teal, align: 'center', lines: 1 })

    p.rect({ name: 'Bảng giờ', x: 70, y: 720, w: 940, h: 780, radius: 40, fill: cream })
    const rows = [
      ['Thứ Hai – Thứ Sáu', '07:00 – 21:30'],
      ['Thứ Bảy', '07:00 – 22:30'],
      ['Chủ Nhật', '08:00 – 22:00'],
      ['Ngày lễ', '09:00 – 20:00'],
    ] as const
    rows.forEach(([day, time], i) => {
      const y = 760 + i * 185
      p.text({ name: `Ngày ${i + 1}`, x: 120, y, w: 840, text: day, font: 'inter', weight: 600, size: 40, color: '#8a4a30', on: cream, align: 'center', lines: 1 })
      p.text({ name: `Giờ ${i + 1}`, x: 120, y: y + 56, w: 840, text: time, font: 'jakarta', weight: 800, size: 76, color: teal, on: cream, align: 'center', lines: 1 })
      if (i < rows.length - 1) p.line({ name: `Đường kẻ ${i + 1}`, x1: 160, y1: y + 165, x2: 920, y2: y + 165, color: '#d9b98c', width: 4, dash: [4, 14] })
    })

    art(p, 'Chậu cây và bánh', () => {
      for (const [cx, dir] of [[180, 1], [900, -1]] as const) {
        p.path({ name: 'Lá giữa', d: `M ${cx} 1720 C ${cx - 55} 1660 ${cx - 35} 1580 ${cx} 1545 C ${cx + 35} 1580 ${cx + 55} 1660 ${cx} 1720 Z`, fill: '#7fbf8a' })
        p.path({ name: 'Lá ngoài', d: `M ${cx} 1720 C ${cx + dir * 20} 1630 ${cx + dir * 75} 1610 ${cx + dir * 105} 1615 C ${cx + dir * 95} 1685 ${cx + dir * 50} 1715 ${cx} 1720 Z`, fill: '#5fa571' })
        p.path({ name: 'Lá trong', d: `M ${cx} 1720 C ${cx - dir * 20} 1645 ${cx - dir * 65} 1630 ${cx - dir * 90} 1635 C ${cx - dir * 80} 1690 ${cx - dir * 45} 1715 ${cx} 1720 Z`, fill: '#5fa571' })
        p.path({ name: 'Chậu', d: `M ${cx - 70} 1720 H ${cx + 70} L ${cx + 52} 1830 H ${cx - 52} Z`, fill: coral })
      }
      p.path({ name: 'Bánh nướng', d: 'M 420 1700 C 420 1595 660 1595 660 1700 C 660 1725 640 1735 620 1735 H 460 C 440 1735 420 1725 420 1700 Z', fill: '#e3a05a' })
      p.path({ name: 'Vết rạch bánh', d: 'M 478 1650 L 500 1692 M 532 1636 L 548 1688 M 588 1646 L 598 1692', stroke: '#fbdcae', strokeWidth: 16, round: true })
      p.rect({ name: 'Kệ bánh', x: 380, y: 1740, w: 320, h: 24, radius: 12, fill: cream })
      p.rect({ name: 'Chân kệ', x: 520, y: 1764, w: 40, h: 66, fill: cream })
    })
    p.rect({ name: 'Mặt sàn', x: 70, y: 1830, w: 940, h: 6, radius: 3, fill: '#2d6a60' })
    return doc
  },
}

/* ---------------------------------------------------------------- Free Wi-Fi, square */

const wifi: TemplateDesign = {
  slug: 'notice-wifi-password-square',
  title: 'Mật khẩu Wi-Fi',
  category: 'notice',
  size: 'square',
  tags: ['wifi', 'mật khẩu', 'quán cà phê', 'thông báo', 'internet'],
  description: 'Tên mạng, mật khẩu cỡ lớn và mã QR kết nối nhanh trên nền xanh bạc hà.',
  async build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const mint = '#cdeedd'
    const dark = '#0c3b34'
    const orange = '#f08a3c'
    const p = doc.page('Wi-Fi', { type: 'solid', color: mint })

    art(p, 'Sóng Wi-Fi', () => {
      const cx = 540
      const cy = 290
      for (const [i, r] of [210, 145, 80].entries()) {
        const dx = r * Math.SQRT1_2
        p.path({ name: `Vòng sóng ${i + 1}`, d: `M ${cx - dx} ${cy - dx} A ${r} ${r} 0 0 1 ${cx + dx} ${cy - dx}`, stroke: i === 0 ? orange : dark, strokeWidth: 38, round: true })
      }
      p.path({ name: 'Chấm sóng', d: circlePath(cx, cy - 8, 32), fill: dark })
    })

    p.text({ name: 'Tiêu đề', x: 54, y: 335, w: 972, text: 'Wi-Fi miễn phí', font: 'jakarta', weight: 800, size: 102, color: dark, on: mint, align: 'center', lines: 1 })

    p.rect({ name: 'Thẻ thông tin', x: 60, y: 510, w: 960, h: 420, radius: 44, fill: '#ffffff', shadow: { color: '#0c3b3424', blur: 30, offsetX: 0, offsetY: 12 } })
    p.text({ name: 'Nhãn tên mạng', x: 110, y: 560, w: 540, text: 'TÊN MẠNG', font: 'inter', weight: 800, size: 32, color: '#4b6f68', on: '#ffffff', spacing: 100, lines: 1 })
    p.text({ name: 'Tên mạng', x: 110, y: 608, w: 540, text: 'GocXanh_Khach', font: 'jakarta', weight: 700, size: 58, color: dark, on: '#ffffff', lines: 1 })
    p.rect({ name: 'Đường kẻ', x: 110, y: 715, w: 500, h: 3, fill: '#d6e9e1' })
    p.text({ name: 'Nhãn mật khẩu', x: 110, y: 752, w: 540, text: 'MẬT KHẨU', font: 'inter', weight: 800, size: 32, color: '#4b6f68', on: '#ffffff', spacing: 100, lines: 1 })
    p.text({ name: 'Mật khẩu', x: 110, y: 802, w: 540, text: 'xinchao2026', font: 'jakarta', weight: 800, size: 76, color: '#a9480a', on: '#ffffff', lines: 1 })
    await p.qr({ name: 'Mã QR Wi-Fi', x: 690, y: 565, size: 280, spec: { text: 'WIFI:T:WPA;S:GocXanh_Khach;P:xinchao2026;;', fg: dark, bg: '#ffffff' } })
    p.text({ name: 'Chú thích QR', x: 680, y: 858, w: 300, text: 'Quét để vào', font: 'inter', weight: 700, size: 34, color: dark, on: '#ffffff', align: 'center', lines: 1 })

    p.text({ name: 'Tên quán', x: 54, y: 965, w: 972, text: 'Cà phê Góc Xanh chúc bạn vui', font: 'inter', weight: 600, size: 36, color: dark, on: mint, align: 'center', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Lift maintenance, landscape */

const maintenance: TemplateDesign = {
  slug: 'notice-lift-maintenance-landscape',
  title: 'Thang máy đang bảo trì',
  category: 'notice',
  size: 'landscape',
  tags: ['bảo trì', 'thang máy', 'tòa nhà', 'chung cư', 'thông báo', 'sửa chữa'],
  description: 'Hình cửa thang máy có rào chắn, thời gian bảo trì và hướng đi thang bộ.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const charcoal = '#20242c'
    const amber = '#ffb81f'
    const p = doc.page('Bảo trì', { type: 'solid', color: charcoal })

    art(p, 'Dải cảnh báo', () => {
      p.rect({ name: 'Nền dải', x: 0, y: 0, w: 1920, h: 54, fill: amber })
      for (let x = 20; x < 1860; x += 120) p.polygon({ name: 'Vạch chéo', points: [[x + 34, 0], [x + 94, 0], [x + 60, 54], [x, 54]], fill: charcoal })
    })

    art(p, 'Cửa thang máy', () => {
      p.rect({ name: 'Khung cửa', x: 110, y: 150, w: 650, h: 850, radius: 24, fill: '#59606e' })
      p.rect({ name: 'Bảng tầng', x: 335, y: 180, w: 200, h: 80, radius: 14, fill: charcoal })
      p.polygon({ name: 'Mũi lên', points: [[390, 240], [415, 198], [440, 240]], fill: amber })
      p.polygon({ name: 'Mũi xuống', points: [[455, 200], [505, 200], [480, 242]], fill: '#59606e' })
      p.rect({ name: 'Cánh trái', x: 165, y: 295, w: 267, h: 705, fill: '#c4cad4' })
      p.rect({ name: 'Cánh phải', x: 438, y: 295, w: 267, h: 705, fill: '#b2b9c5' })
      p.rect({ name: 'Ánh trái', x: 200, y: 335, w: 26, h: 625, radius: 13, fill: '#dde1e8' })
      p.rect({ name: 'Ánh phải', x: 645, y: 335, w: 26, h: 625, radius: 13, fill: '#c9cfd8' })
      // barrier
      p.path({ name: 'Chân rào', d: 'M 240 720 L 190 990 M 240 720 L 290 990 M 630 720 L 580 990 M 630 720 L 680 990', stroke: charcoal, strokeWidth: 22, round: true })
      p.rect({ name: 'Thanh rào', x: 130, y: 670, w: 610, h: 110, radius: 16, fill: amber })
      for (let x = 160; x < 660; x += 130) p.polygon({ name: 'Sọc rào', points: [[x + 50, 670], [x + 112, 670], [x + 62, 780], [x, 780]], fill: charcoal })
      // wrench badge
      p.circle({ name: 'Nền cờ lê', cx: 435, cy: 480, r: 112, fill: amber, stroke: charcoal, strokeWidth: 12 })
      p.path({ name: 'Cán cờ lê', d: 'M 390 525 L 455 460', stroke: charcoal, strokeWidth: 38, round: true })
      p.path({ name: 'Đầu cờ lê', d: 'M 512 436 A 48 48 0 1 1 479 403 L 466 437 L 482 453 Z', fill: charcoal })
    })

    p.text({ name: 'Nhãn', x: 880, y: 150, w: 940, text: 'THÔNG BÁO TÒA NHÀ', font: 'inter', weight: 800, size: 38, color: amber, on: charcoal, spacing: 120, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 874, y: 220, w: 980, text: 'Thang máy B\nđang bảo trì', font: 'jakarta', weight: 800, size: 124, color: '#ffffff', on: charcoal, lh: 1.08, lines: 2 })

    p.icon({ name: 'Biểu tượng đồng hồ', icon: 'clock', x: 882, y: 550, size: 70, color: amber })
    p.text({ name: 'Giờ bảo trì', x: 980, y: 545, w: 840, text: '08:00 – 11:30', font: 'jakarta', weight: 800, size: 76, color: amber, on: charcoal, lines: 1 })
    p.text({ name: 'Ngày bảo trì', x: 982, y: 645, w: 840, text: 'Thứ Tư, ngày 16 tháng 12', font: 'inter', size: 40, color: '#d4d8e0', on: charcoal, lines: 1 })

    p.rect({ name: 'Khung hướng dẫn', x: 880, y: 755, w: 930, h: 170, radius: 24, fill: '#ffffff' })
    art(p, 'Hình thang bộ', () => {
      p.path({ name: 'Bậc thang', d: 'M 925 895 H 965 V 865 H 1005 V 835 H 1045 V 805 H 1085', stroke: charcoal, strokeWidth: 16, round: true })
    })
    p.text({ name: 'Hướng dẫn', x: 1125, y: 785, w: 540, text: 'Vui lòng đi thang\nbộ hoặc thang A', font: 'inter', weight: 800, size: 44, color: charcoal, on: '#ffffff', lh: 1.25, lines: 2 })
    p.icon({ name: 'Mũi tên', icon: 'arrowRight', x: 1685, y: 790, size: 100, color: '#b25d00', width: 14 })

    p.text({ name: 'Liên hệ', x: 880, y: 962, w: 940, text: 'Ban quản lý: 0900 000 000', font: 'inter', weight: 600, size: 38, color: '#d4d8e0', on: charcoal, lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Queue guidance, 2k */

const queue: TemplateDesign = {
  slug: 'notice-queue-three-steps-2k',
  title: 'Hướng dẫn xếp hàng 3 bước',
  category: 'notice',
  size: '2k',
  tags: ['xếp hàng', 'số thứ tự', 'quầy giao dịch', 'hướng dẫn', 'phòng khám', 'queue'],
  description: 'Ba bước lấy số, chờ gọi và đến quầy kèm hình minh họa, cuối trang là dòng ưu tiên.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const paper = '#eef2ff'
    const navy = '#16205c'
    const blue = '#2f55e0'
    const sun = '#ffcc4d'
    const pale = '#dfe6ff'
    const p = doc.page('Xếp hàng', { type: 'solid', color: paper })

    p.text({ name: 'Tiêu đề', x: 120, y: 90, w: 2320, text: 'Vui lòng làm theo 3 bước', font: 'jakarta', weight: 800, size: 140, color: navy, on: paper, align: 'center', lines: 1 })
    p.text({ name: 'Phụ đề', x: 120, y: 285, w: 2320, text: 'Giữ trật tự giúp mọi người được phục vụ nhanh hơn', font: 'inter', size: 52, color: '#454f85', on: paper, align: 'center', lines: 1 })

    const steps = [
      ['Lấy số', 'Bấm nút tại máy cạnh cửa'],
      ['Chờ gọi số', 'Theo dõi màn hình phía trước'],
      ['Đến quầy', 'Đưa phiếu cho nhân viên'],
    ] as const
    steps.forEach(([title, note], i) => {
      const x = 120 + i * 800
      const cx = x + 360
      p.rect({ name: `Thẻ bước ${i + 1}`, x, y: 440, w: 720, h: 740, radius: 48, fill: '#ffffff' })
      p.circle({ name: `Nền hình ${i + 1}`, cx, cy: 700, r: 200, fill: pale })
      art(p, `Hình bước ${i + 1}`, () => {
        if (i === 0) {
          p.rect({ name: 'Máy lấy số', x: cx - 110, y: 570, w: 220, h: 310, radius: 30, fill: blue })
          p.circle({ name: 'Nút bấm', cx, cy: 645, r: 40, fill: sun })
          p.rect({ name: 'Khe phiếu', x: cx - 70, y: 725, w: 140, h: 20, radius: 10, fill: navy })
          p.path({ name: 'Phiếu số', d: `M ${cx - 55} 737 H ${cx + 55} V 850 L ${cx + 37} 836 L ${cx + 18} 850 L ${cx} 836 L ${cx - 18} 850 L ${cx - 37} 836 L ${cx - 55} 850 Z`, fill: '#ffffff' })
          p.path({ name: 'Chữ trên phiếu', d: `M ${cx - 28} 775 H ${cx + 28} M ${cx - 28} 805 H ${cx + 12}`, stroke: navy, strokeWidth: 12, round: true })
        } else if (i === 1) {
          p.rect({ name: 'Bảng số', x: cx - 170, y: 590, w: 340, h: 200, radius: 24, fill: navy })
          p.rect({ name: 'Mặt bảng', x: cx - 148, y: 612, w: 296, h: 156, radius: 12, fill: blue })
          // "105" drawn as shapes, part of the picture rather than editable copy
          p.path({ name: 'Số trên bảng', d: `M ${cx - 92} 662 L ${cx - 70} 645 V 735 M ${cx - 28} 645 H ${cx + 28} V 735 H ${cx - 28} Z M ${cx + 112} 645 H ${cx + 62} V 687 H ${cx + 112} V 735 H ${cx + 60}`, stroke: sun, strokeWidth: 18, round: true })
          p.rect({ name: 'Chân bảng', x: cx - 14, y: 790, w: 28, h: 50, fill: navy })
          p.rect({ name: 'Đế bảng', x: cx - 80, y: 835, w: 160, h: 24, radius: 12, fill: navy })
        } else {
          p.circle({ name: 'Đầu nhân viên', cx, cy: 600, r: 56, fill: '#f0b48c' })
          p.path({ name: 'Tóc nhân viên', d: `M ${cx - 58} 602 C ${cx - 66} 520 ${cx + 66} 520 ${cx + 58} 602 C ${cx + 30} 592 ${cx + 8} 575 ${cx - 6} 560 C ${cx - 18} 585 ${cx - 36} 598 ${cx - 58} 602 Z`, fill: navy })
          p.path({ name: 'Thân nhân viên', d: `M ${cx - 105} 790 C ${cx - 105} 640 ${cx + 105} 640 ${cx + 105} 790 Z`, fill: blue })
          p.rect({ name: 'Mặt quầy', x: cx - 180, y: 780, w: 360, h: 36, radius: 14, fill: sun })
          p.rect({ name: 'Thân quầy', x: cx - 155, y: 816, w: 310, h: 62, fill: navy })
        }
      })
      p.circle({ name: `Nền số ${i + 1}`, cx: x + 100, cy: 540, r: 58, fill: navy })
      p.text({ name: `Số bước ${i + 1}`, x: x + 40, y: 500, w: 120, text: String(i + 1), font: 'jakarta', weight: 800, size: 66, color: '#ffffff', on: navy, align: 'center', lines: 1 })
      p.text({ name: `Tên bước ${i + 1}`, x: x + 30, y: 950, w: 660, text: title, font: 'jakarta', weight: 800, size: 80, color: navy, on: '#ffffff', align: 'center', lines: 1 })
      p.text({ name: `Mô tả bước ${i + 1}`, x: x + 30, y: 1070, w: 660, text: note, font: 'inter', size: 44, color: '#454f85', on: '#ffffff', align: 'center', lines: 1 })
    })
    // after all cards, so the arrows lie on top of both neighbours
    for (let i = 0; i < 2; i++) {
      const x = 880 + i * 800
      p.circle({ name: `Nền mũi tên ${i + 1}`, cx: x, cy: 700, r: 52, fill: sun })
      p.icon({ name: `Mũi tên ${i + 1}`, icon: 'arrowRight', x: x - 32, y: 668, size: 64, color: navy, width: 10 })
    }

    p.rect({ name: 'Dải ưu tiên', x: 120, y: 1230, w: 2320, h: 130, radius: 65, fill: blue })
    p.text({ name: 'Ưu tiên', x: 160, y: 1262, w: 2240, text: 'Ưu tiên người cao tuổi, phụ nữ mang thai và người khuyết tật', font: 'inter', weight: 700, size: 52, color: '#ffffff', on: blue, align: 'center', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- No smoking, square */

const smoking: TemplateDesign = {
  slug: 'notice-no-smoking-square',
  title: 'Không hút thuốc',
  category: 'notice',
  size: 'square',
  tags: ['cấm hút thuốc', 'không hút thuốc', 'trong nhà', 'tòa nhà', 'no smoking'],
  description: 'Biển cấm hút thuốc lớn, rõ ràng với dải đỏ chứa lời nhắc.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const white = '#fffaf5'
    const red = '#c6222c'
    const ink = '#26201f'
    const p = doc.page('Không hút thuốc', { type: 'solid', color: white })

    art(p, 'Biển cấm hút thuốc', () => {
      const cx = 540
      const cy = 360
      p.circle({ name: 'Nền biển', cx, cy, r: 300, fill: '#ffffff' })
      p.rect({ name: 'Thân điếu thuốc', x: 350, y: 395, w: 300, h: 62, fill: '#ece6df', stroke: ink, strokeWidth: 6 })
      p.rect({ name: 'Đầu lọc', x: 350, y: 395, w: 90, h: 62, fill: '#e59a45', stroke: ink, strokeWidth: 6 })
      p.rect({ name: 'Tàn thuốc', x: 650, y: 395, w: 36, h: 62, fill: '#8d8582' })
      p.rect({ name: 'Đốm lửa', x: 686, y: 395, w: 24, h: 62, fill: '#e0542c' })
      p.path({ name: 'Khói', d: 'M 630 370 C 630 325 565 330 565 295 C 565 260 620 262 615 220 M 698 370 C 698 320 640 322 640 288 C 642 258 692 256 678 218', stroke: '#8d8582', strokeWidth: 20, round: true })
      p.path({ name: 'Vòng cấm', d: ringPath(cx, cy, 300, 242), fill: red })
      p.path({ name: 'Gạch chéo', d: 'M 359 179 L 721 541', stroke: red, strokeWidth: 56 })
    })

    p.rect({ name: 'Dải đỏ', x: 0, y: 715, w: 1080, h: 365, fill: red })
    p.text({ name: 'Tiêu đề', x: 54, y: 755, w: 972, text: 'KHÔNG HÚT THUỐC', font: 'jakarta', weight: 800, size: 86, color: '#ffffff', on: red, align: 'center', lines: 1 })
    p.text({ name: 'Phạm vi', x: 54, y: 895, w: 972, text: 'Áp dụng cho toàn bộ khu vực trong nhà', font: 'inter', weight: 600, size: 40, color: '#ffffff', on: red, align: 'center', lines: 1 })
    p.text({ name: 'Cảm ơn', x: 54, y: 968, w: 972, text: 'Cảm ơn quý khách đã giữ không khí trong lành', font: 'inter', size: 34, color: '#ffe1e1', on: red, align: 'center', lines: 1 })
    return doc
  },
}

export default [hours, wifi, maintenance, queue, smoking]
