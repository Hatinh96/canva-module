/**
 * Safety templates: workshop and building notices. The pictograms are our own simple drawings; they are not official
 * safety signs and do not replace them.
 */
import { DocBuilder } from '../tools/kit'
import type { TemplateDesign } from '../tools/registry'

/* ---------------------------------------------------------------- Protective equipment */

const ppe: TemplateDesign = {
  slug: 'safety-protective-gear-portrait',
  title: 'Bắt buộc dùng đồ bảo hộ',
  category: 'safety',
  size: 'portrait',
  tags: ['bảo hộ lao động', 'mũ bảo hộ', 'công trường', 'nhà xưởng', 'an toàn', 'ppe'],
  description: 'Bốn món bảo hộ vẽ đơn giản: mũ, kính, găng tay và giày, kèm tên cỡ lớn.',
  featured: true,
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const yellow = '#f4bd1f'
    const ink = '#18191b'
    const white = '#ffffff'
    const p = doc.page('Đồ bảo hộ', { type: 'solid', color: yellow })

    p.text({ name: 'Khu vực', x: 80, y: 80, w: 920, text: 'Khu vực sản xuất', font: 'bevietnam', weight: 700, size: 44, color: ink, on: yellow, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 74, y: 196, w: 940, text: 'MẶC ĐỒ\nBẢO HỘ', font: 'oswald', weight: 700, size: 168, color: ink, on: yellow, lh: 1.14, lines: 2 })
    p.text({ name: 'Yêu cầu', x: 80, y: 616, w: 920, text: 'Bắt buộc trước khi vào xưởng', font: 'bevietnam', weight: 500, size: 44, color: ink, on: yellow, lines: 1 })

    const tile = (i: number): { x: number; y: number; cx: number; cy: number } => {
      const x = 80 + (i % 2) * 470
      const y = 700 + Math.floor(i / 2) * 500
      return { x, y, cx: x + 225, cy: y + 180 }
    }
    const names = ['Mũ bảo hộ', 'Kính bảo hộ', 'Găng tay', 'Giày bảo hộ']
    names.forEach((label, i) => {
      const { x, y, cx, cy } = tile(i)
      p.rect({ name: `Ô ${label}`, x, y, w: 450, h: 480, fill: white, radius: 20 })
      const from = p.objects.length
      if (i === 0) {
        p.path({ name: 'Vỏ mũ', d: `M ${cx - 130} ${cy + 50} C ${cx - 130} ${cy - 130} ${cx + 130} ${cy - 130} ${cx + 130} ${cy + 50} Z`, fill: ink })
        p.rect({ name: 'Vành mũ', x: cx - 165, y: cy + 62, w: 330, h: 34, fill: ink, radius: 17 })
        p.rect({ name: 'Gân mũ', x: cx - 24, y: cy - 108, w: 48, h: 96, fill: ink, stroke: white, strokeWidth: 10, radius: 14 })
      } else if (i === 1) {
        for (const side of [-1, 1]) p.rect({ name: 'Tròng kính', x: cx + (side < 0 ? -142 : 14), y: cy - 50, w: 128, h: 100, fill: 'rgba(0,0,0,0)', stroke: ink, strokeWidth: 20, radius: 34 })
        p.path({ name: 'Cầu kính', d: `M ${cx - 16} ${cy - 16} Q ${cx} ${cy - 36} ${cx + 16} ${cy - 16}`, stroke: ink, strokeWidth: 18, round: true })
        p.path({ name: 'Gọng kính', d: `M ${cx - 146} ${cy - 20} L ${cx - 182} ${cy - 40} M ${cx + 146} ${cy - 20} L ${cx + 182} ${cy - 40}`, stroke: ink, strokeWidth: 18, round: true })
      } else if (i === 2) {
        p.path({ name: 'Các ngón', d: `M ${cx - 57} ${cy + 20} L ${cx - 57} ${cy - 80} M ${cx - 19} ${cy + 20} L ${cx - 19} ${cy - 108} M ${cx + 19} ${cy + 20} L ${cx + 19} ${cy - 108} M ${cx + 57} ${cy + 20} L ${cx + 57} ${cy - 72}`, stroke: ink, strokeWidth: 32, round: true })
        p.path({ name: 'Ngón cái', d: `M ${cx - 55} ${cy + 55} L ${cx - 108} ${cy - 6}`, stroke: ink, strokeWidth: 38, round: true })
        p.rect({ name: 'Lòng găng', x: cx - 73, y: cy - 4, w: 146, h: 100, fill: ink, radius: 26 })
        p.rect({ name: 'Cổ găng', x: cx - 66, y: cy + 108, w: 132, h: 36, fill: ink, radius: 8 })
      } else {
        p.path({ name: 'Thân giày', d: `M ${cx - 130} ${cy - 100} L ${cx - 20} ${cy - 100} L ${cx - 8} ${cy - 14} C ${cx + 30} ${cy + 2} ${cx + 150} ${cy + 4} ${cx + 152} ${cy + 72} L ${cx - 130} ${cy + 72} Z`, fill: ink })
        p.rect({ name: 'Đế giày', x: cx - 142, y: cy + 86, w: 310, h: 34, fill: ink, radius: 10 })
        p.path({ name: 'Dây giày', d: `M ${cx - 52} ${cy - 62} L ${cx - 16} ${cy - 68} M ${cx - 48} ${cy - 28} L ${cx - 10} ${cy - 34}`, stroke: white, strokeWidth: 12, round: true })
      }
      p.group(`Hình ${label}`, p.objects.slice(from))
      p.text({ name: label, x: x + 20, y: y + 368, w: 410, text: label, font: 'bevietnam', weight: 700, size: 48, color: ink, on: white, align: 'center', lines: 1 })
    })

    p.text({ name: 'Nhắc nhở', x: 80, y: 1740, w: 920, text: 'Thiếu đồ bảo hộ, hãy hỏi tổ trưởng', font: 'bevietnam', weight: 600, size: 42, color: ink, on: yellow, align: 'center', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Days without accident */

const days: TemplateDesign = {
  slug: 'safety-days-without-accident-landscape',
  title: 'Số ngày không tai nạn',
  category: 'safety',
  size: 'landscape',
  tags: ['không tai nạn', 'an toàn lao động', 'nhà máy', 'công trường', 'bảng đếm ngày', 'days without accident'],
  description: 'Con số ngày làm việc an toàn rất lớn, kèm kỷ lục trước đó và ngày bắt đầu tính.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1920, height: 1080, unit: 'px' })
    const ink = '#10241d'
    const mint = '#7ee0ad'
    const white = '#ffffff'
    const mist = '#b4c8bf'
    const p = doc.page('Ngày an toàn', { type: 'solid', color: ink })

    p.text({ name: 'Đơn vị', x: 110, y: 100, w: 900, text: 'Xưởng Bình Minh', font: 'bevietnam', weight: 600, size: 40, color: mist, on: ink, lines: 1 })
    p.text({ name: 'Tiêu đề', x: 106, y: 210, w: 800, text: 'Chúng ta đã\nlàm việc\nan toàn', font: 'jakarta', weight: 700, size: 106, color: white, on: ink, lh: 1.16, lines: 3 })
    p.text({ name: 'Chú thích', x: 110, y: 640, w: 800, text: 'liên tục, không tai nạn lao động', font: 'bevietnam', size: 42, color: mist, on: ink, lines: 1 })

    p.text({ name: 'Số ngày', x: 960, y: 90, w: 860, text: '128', font: 'oswald', weight: 700, size: 480, color: mint, on: ink, align: 'center', lh: 1, lines: 1 })
    p.text({ name: 'Đơn vị ngày', x: 960, y: 640, w: 860, text: 'NGÀY', font: 'oswald', weight: 500, size: 96, spacing: 300, color: mint, on: ink, align: 'center', lines: 1 })

    p.rect({ name: 'Kẻ ngang', x: 110, y: 820, w: 1700, h: 3, fill: '#3c5a4e' })
    p.text({ name: 'Nhãn bắt đầu', x: 110, y: 862, w: 520, text: 'Tính từ ngày', font: 'bevietnam', size: 34, color: mist, on: ink, lines: 1 })
    p.text({ name: 'Ngày bắt đầu', x: 110, y: 918, w: 520, text: '28/07/2026', font: 'jakarta', weight: 700, size: 60, color: white, on: ink, lines: 1 })
    p.text({ name: 'Nhãn kỷ lục', x: 700, y: 862, w: 460, text: 'Kỷ lục trước', font: 'bevietnam', size: 34, color: mist, on: ink, lines: 1 })
    p.text({ name: 'Kỷ lục', x: 700, y: 918, w: 460, text: '96 ngày', font: 'jakarta', weight: 700, size: 60, color: white, on: ink, lines: 1 })
    p.text({ name: 'Khẩu hiệu', x: 1210, y: 880, w: 600, text: 'An toàn là việc\ncủa mỗi người', font: 'bevietnam', weight: 600, size: 44, color: white, on: ink, align: 'right', lh: 1.35, lines: 2 })
    return doc
  },
}

/* ---------------------------------------------------------------- Exit and assembly point */

const exit: TemplateDesign = {
  slug: 'safety-exit-assembly-point-2k',
  title: 'Lối thoát hiểm và điểm tập kết',
  category: 'safety',
  size: '2k',
  tags: ['thoát hiểm', 'điểm tập kết', 'sơ tán', 'tòa nhà', 'phòng cháy', 'emergency exit'],
  description: 'Hai nửa rõ ràng: lối thoát hiểm gần nhất và điểm tập kết, kèm ba lời dặn khi sơ tán.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 2560, height: 1440, unit: 'px' })
    const green = '#0f5c46'
    const white = '#ffffff'
    const ink = '#12231d'
    const paper = '#f2f4f1'
    const mist = '#cfe6dc'
    const p = doc.page('Sơ tán', { type: 'solid', color: paper })

    p.text({ name: 'Tiêu đề', x: 140, y: 100, w: 2280, text: 'Khi có báo động, hãy rời tòa nhà', font: 'jakarta', weight: 700, size: 112, color: ink, on: paper, lines: 1 })

    p.rect({ name: 'Ô lối thoát', x: 140, y: 310, w: 1120, h: 740, fill: green })
    const door = p.objects.length
    p.path({ name: 'Khung cửa', d: 'M 220 640 L 220 390 L 400 390 L 400 640', stroke: white, strokeWidth: 22, round: true })
    p.path({ name: 'Mũi tên ra cửa', d: 'M 290 520 L 540 520 M 482 462 L 540 520 L 482 578', stroke: white, strokeWidth: 34, round: true })
    p.group('Hình cửa thoát', p.objects.slice(door))
    p.text({ name: 'Lối thoát', x: 220, y: 700, w: 980, text: 'Lối thoát hiểm', font: 'bevietnam', weight: 800, size: 100, color: white, on: green, lines: 1 })
    p.text({ name: 'Vị trí lối thoát', x: 220, y: 868, w: 980, text: 'Cầu thang bộ cuối hành lang, bên phải', font: 'bevietnam', size: 46, color: mist, on: green, lines: 1 })

    p.rect({ name: 'Ô tập kết', x: 1300, y: 310, w: 1120, h: 740, fill: ink })
    const meet = p.objects.length
    for (const [x, y] of [[1440, 425], [1540, 425], [1440, 605], [1540, 605]] as const) p.circle({ name: 'Người', cx: x + (x === 1440 ? -30 : 30), cy: y + (y === 425 ? -5 : 5), r: 34, fill: white })
    p.circle({ name: 'Điểm hẹn', cx: 1490, cy: 515, r: 30, fill: '#f2c14e' })
    p.group('Hình điểm tập kết', p.objects.slice(meet))
    p.text({ name: 'Điểm tập kết', x: 1380, y: 700, w: 980, text: 'Điểm tập kết', font: 'bevietnam', weight: 800, size: 100, color: white, on: ink, lines: 1 })
    p.text({ name: 'Vị trí tập kết', x: 1380, y: 868, w: 980, text: 'Sân trước, cạnh cổng chính', font: 'bevietnam', size: 46, color: mist, on: ink, lines: 1 })

    const tips = [
      ['Không dùng', 'thang máy'],
      ['Không quay lại', 'lấy đồ đạc'],
      ['Ở lại điểm tập kết', 'chờ điểm danh'],
    ] as const
    tips.forEach(([first, second], i) => {
      const x = 140 + i * 780
      p.rect({ name: `Kẻ lời dặn ${i + 1}`, x, y: 1124, w: 720, h: 8, fill: green })
      p.text({ name: `Lời dặn ${i + 1}`, x, y: 1170, w: 720, text: first, font: 'bevietnam', weight: 700, size: 62, color: ink, on: paper, lines: 1 })
      p.text({ name: `Lời dặn ${i + 1} dòng 2`, x, y: 1262, w: 720, text: second, font: 'bevietnam', size: 54, color: ink, on: paper, lines: 1 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- Fire, call 114 */

const fire: TemplateDesign = {
  slug: 'safety-fire-call-114-portrait',
  title: 'Khi có cháy, gọi 114',
  category: 'safety',
  size: 'portrait',
  tags: ['cháy', 'phòng cháy chữa cháy', '114', 'khẩn cấp', 'pccc', 'fire'],
  description: 'Số 114 rất lớn trên nền đỏ, bên dưới là bốn việc cần làm khi phát hiện cháy.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1920, unit: 'px' })
    const red = '#b3231c'
    const white = '#ffffff'
    const ink = '#1c1514'
    const p = doc.page('Báo cháy', { type: 'solid', color: white })

    p.rect({ name: 'Khối đỏ', x: 0, y: 0, w: 1080, h: 880, fill: red })
    const flame = p.objects.length
    p.path({ name: 'Ngọn lửa', d: 'M 546 80 C 562 150 650 182 650 276 C 650 340 602 382 540 382 C 478 382 430 340 430 278 C 430 236 452 204 476 184 C 478 218 492 238 510 244 C 496 180 510 120 546 80 Z', fill: white })
    p.path({ name: 'Lõi lửa', d: 'M 546 252 C 556 284 590 296 590 330 C 590 358 568 376 540 376 C 512 376 492 358 492 332 C 492 304 534 290 546 252 Z', fill: red })
    p.group('Hình ngọn lửa', p.objects.slice(flame))
    p.text({ name: 'Tiêu đề', x: 60, y: 428, w: 960, text: 'Phát hiện cháy, gọi', font: 'bevietnam', weight: 700, size: 70, color: white, on: red, align: 'center', lines: 1 })
    p.text({ name: 'Số cứu hỏa', x: 60, y: 524, w: 960, text: '114', font: 'oswald', weight: 700, size: 300, color: white, on: red, align: 'center', lh: 1, lines: 1 })

    const steps = [
      ['Hô to báo động', 'Nhấn chuông báo cháy nếu có'],
      ['Ngắt điện', 'Chỉ làm khi không gặp nguy hiểm'],
      ['Thoát bằng thang bộ', 'Cúi thấp tránh khói, không đi thang máy'],
      ['Dập lửa nếu còn nhỏ', 'Chỉ khi biết dùng bình và còn lối thoát'],
    ] as const
    steps.forEach(([title, note], i) => {
      const y = 940 + i * 222
      p.text({ name: `Số việc ${i + 1}`, x: 80, y: y + 4, w: 120, text: String(i + 1), font: 'oswald', weight: 700, size: 120, color: red, on: white, lh: 1, lines: 1 })
      p.text({ name: `Việc ${i + 1}`, x: 220, y: y + 12, w: 800, text: title, font: 'bevietnam', weight: 700, size: 56, color: ink, on: white, lines: 1 })
      p.text({ name: `Giải thích ${i + 1}`, x: 220, y: y + 100, w: 800, text: note, font: 'bevietnam', size: 35, color: '#55494a', on: white, lines: 1 })
      if (i < steps.length - 1) p.rect({ name: `Kẻ việc ${i + 1}`, x: 220, y: y + 186, w: 780, h: 2, fill: '#ddd3d2' })
    })
    p.text({ name: 'Cấp cứu', x: 60, y: 1830, w: 960, text: 'Có người bị thương, gọi cấp cứu 115', font: 'bevietnam', weight: 700, size: 40, color: red, on: white, align: 'center', lines: 1 })
    return doc
  },
}

/* ---------------------------------------------------------------- Wet floor */

const wet: TemplateDesign = {
  slug: 'safety-wet-floor-square',
  title: 'Cẩn thận sàn ướt',
  category: 'safety',
  size: 'square',
  tags: ['sàn ướt', 'trơn trượt', 'vệ sinh', 'cẩn thận', 'cảnh báo', 'wet floor'],
  description: 'Tam giác cảnh báo với giọt nước và mặt sàn gợn sóng, dòng chữ lớn dễ thấy.',
  build() {
    const doc = new DocBuilder(this.slug, { width: 1080, height: 1080, unit: 'px' })
    const yellow = '#f6c31c'
    const ink = '#191919'
    const p = doc.page('Sàn ướt', { type: 'solid', color: yellow })

    const from = p.objects.length
    p.path({ name: 'Tam giác', d: 'M 540 84 L 856 604 L 224 604 Z', stroke: ink, strokeWidth: 34, round: true })
    p.path({ name: 'Giọt nước', d: 'M 540 252 C 540 252 478 336 478 378 C 478 413 506 440 540 440 C 574 440 602 413 602 378 C 602 336 540 252 540 252 Z', fill: ink })
    p.path({ name: 'Sàn nước', d: 'M 368 510 Q 411 474 454 510 Q 497 546 540 510 Q 583 474 626 510 Q 669 546 712 510', stroke: ink, strokeWidth: 24, round: true })
    p.group('Hình cảnh báo', p.objects.slice(from))

    p.text({ name: 'Tiêu đề', x: 54, y: 696, w: 972, text: 'CẨN THẬN SÀN ƯỚT', font: 'oswald', weight: 700, size: 108, color: ink, on: yellow, align: 'center', lines: 1 })
    p.text({ name: 'Lời dặn', x: 54, y: 878, w: 972, text: 'Đi chậm, tránh khu vực đang lau', font: 'bevietnam', weight: 600, size: 48, color: ink, on: yellow, align: 'center', lines: 1 })
    p.text({ name: 'Tiếng Anh', x: 54, y: 966, w: 972, text: 'Caution: wet floor', font: 'bevietnam', size: 36, color: ink, on: yellow, align: 'center', lines: 1 })
    return doc
  },
}

export default [ppe, days, exit, fire, wet]
