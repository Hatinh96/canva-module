/**
 * Property, banking and service screens in the Golden palette only. Type first on a plain grid; the few figures
 * (a facade, a payment card, boxes) are straight shapes. All names, rates, prices, times and addresses are invented
 * samples, and nothing promises approval or a return.
 */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

const INK = '#161616'
const WHITE = '#ffffff'
const MIST = '#e0e3ec'
const PALE = '#f2f3f7' // tint of MIST
const GREY = '#606060'
const NAVY = '#032960'
const DEEP = '#021b40' // shade of NAVY
const LIFT = '#1b4079' // tint of NAVY
const AZURE = '#1780ff'
const SKY = '#b9d9ff' // tint of AZURE

function start(slug: string, size: SizeKey, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page('Quảng cáo', { type: 'solid', color: bg })]
}

/** A text box that must wrap exactly where its own line breaks say. */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.15, lines: text.split('\n').length, ...extra })
}

/** Text whose right edge sits on `right`. */
function tr(p: PageBuilder, name: string, right: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return t(p, name, right - w, y, w, text, font, size, color, on, { align: 'right', ...extra })
}

const box = (p: PageBuilder, name: string, x: number, y: number, w: number, h: number, fill: string, radius = 0) => p.rect({ name, x, y, w, h, fill, radius })

/** A white square with the code centred in it; the margin brings the quiet zone to four modules or more. */
async function code(p: PageBuilder, x: number, y: number, side: number, url: string): Promise<void> {
  const pad = Math.round(side * 0.11)
  box(p, 'Nền mã QR', x, y, side, side, WHITE)
  await p.qr({ name: 'Mã QR (thay bằng mã của bạn)', x: x + pad, y: y + pad, size: side - pad * 2, spec: { text: url, fg: INK, bg: WHITE } })
}

/* ---------------------------------------------------------------- 1. Cho thuê căn hộ */

const rental: TemplateDesign = {
  slug: 'industry-can-ho-cho-thue-landscape',
  title: 'Cho thuê căn hộ hai phòng ngủ',
  category: 'industry',
  size: 'landscape',
  tags: ['căn hộ', 'cho thuê', 'bất động sản', 'phòng ngủ', 'apartment', 'rent'],
  description: 'Giá thuê cỡ lớn bên trái, mặt đứng toà nhà với một ô cửa sáng đánh dấu căn đang cho thuê.',
  featured: true,
  build() {
    const [doc, p] = start(this.slug, 'landscape', WHITE)
    box(p, 'Mảng toà nhà', 1240, 0, 680, 1080, NAVY)
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 4; col++) {
        const lit = row === 2 && col === 2
        box(p, lit ? 'Cửa sổ căn cho thuê' : `Cửa sổ ${row + 1}.${col + 1}`, 1320 + col * 135, 90 + row * 140, 115, 110, lit ? AZURE : LIFT)
      }
    }
    t(p, 'Vị trí căn', 1320, 956, 520, 'Tầng 12, hướng Đông Nam', 'bevietnam', 38, WHITE, NAVY, { weight: 600, align: 'center' })

    t(p, 'Tên đơn vị', 110, 90, 1000, 'CHUNG CƯ HIÊN GIÓ', 'bevietnam', 36, NAVY, WHITE, { weight: 700, spacing: 180 })
    t(p, 'Tiêu đề', 104, 180, 1100, 'Cho thuê\ncăn hộ', 'bevietnam', 148, INK, WHITE, { weight: 800, lh: 1.12 })
    t(p, 'Thông số', 110, 555, 1060, '2 phòng ngủ  ·  68 m²  ·  đủ nội thất', 'bevietnam', 44, GREY, WHITE, { weight: 500 })
    box(p, 'Đường kẻ', 110, 660, 1040, 4, MIST)
    t(p, 'Giá thuê', 104, 704, 720, '9.900.000đ', 'bevietnam', 108, AZURE, WHITE, { weight: 800 })
    t(p, 'Đơn vị giá', 848, 764, 300, 'mỗi tháng', 'bevietnam', 44, GREY, WHITE)
    t(p, 'Ghi chú giá', 110, 860, 1000, 'Giá mẫu, chưa gồm phí quản lý', 'bevietnam', 34, GREY, WHITE)
    t(p, 'Số điện thoại', 110, 940, 1000, 'Xem nhà: 0900 000 000', 'bevietnam', 54, NAVY, WHITE, { weight: 800 })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Văn phòng cho thuê */

const office: TemplateDesign = {
  slug: 'industry-van-phong-cho-thue-wide',
  title: 'Cho thuê sàn văn phòng theo diện tích',
  category: 'industry',
  size: 'wide',
  tags: ['văn phòng', 'cho thuê', 'mặt bằng', 'toà nhà', 'diện tích', 'office leasing'],
  description: 'Dải rộng có tiêu đề bên trái, bảng ba sàn còn trống ở giữa và mã QR đặt lịch xem.',
  async build() {
    const [doc, p] = start(this.slug, 'wide', PALE)
    box(p, 'Mảng tiêu đề', 0, 0, 1280, 1080, NAVY)
    t(p, 'Tên toà nhà', 140, 110, 1040, 'TOÀ NHÀ NHỊP PHỐ', 'jakarta', 46, SKY, NAVY, { weight: 700, spacing: 180 })
    t(p, 'Tiêu đề', 130, 300, 1080, 'Văn phòng\ncho thuê', 'jakarta', 160, WHITE, NAVY, { weight: 800, lh: 1.12 })
    t(p, 'Lời dẫn', 140, 880, 1040, 'Bàn giao sàn trống, vào làm ngay', 'jakarta', 46, WHITE, NAVY)

    t(p, 'Đầu cột tầng', 1420, 130, 340, 'Sàn trống', 'jakarta', 44, GREY, PALE, { weight: 600 })
    tr(p, 'Đầu cột diện tích', 2300, 130, 460, 'Diện tích', 'jakarta', 44, GREY, PALE, { weight: 600 })
    tr(p, 'Đầu cột giá thuê', 2900, 130, 520, 'Mỗi tháng', 'jakarta', 44, GREY, PALE, { weight: 600 })
    box(p, 'Đường kẻ đầu bảng', 1420, 220, 1480, 6, INK)
    const rows = [
      ['Tầng 3', '80 m²', '18 triệu'],
      ['Tầng 7', '150 m²', '33 triệu'],
      ['Tầng 9', '320 m²', '66 triệu'],
    ]
    rows.forEach(([floor, area, price], i) => {
      const y = 226 + i * 220
      t(p, `Tầng ${i + 1}`, 1420, y + 68, 380, floor, 'jakarta', 72, INK, PALE, { weight: 700 })
      tr(p, `Diện tích ${i + 1}`, 2300, y + 68, 460, area, 'jakarta', 72, INK, PALE)
      tr(p, `Giá thuê ${i + 1}`, 2900, y + 68, 540, price, 'jakarta', 72, NAVY, PALE, { weight: 800 })
      box(p, `Kẻ dòng ${i + 1}`, 1420, y + 216, 1480, 3, MIST)
    })
    t(p, 'Ghi chú giá', 1420, 940, 1480, 'Giá mẫu, chưa gồm thuế và phí dịch vụ', 'jakarta', 40, GREY, PALE)

    box(p, 'Mảng liên hệ', 3040, 0, 800, 1080, WHITE)
    t(p, 'Lời mời quét', 3100, 90, 680, 'Đặt lịch xem sàn', 'jakarta', 60, INK, WHITE, { weight: 800, align: 'center' })
    await code(p, 3180, 210, 520, 'https://nhippho.example/xem-san')
    t(p, 'Số điện thoại', 3100, 790, 680, '0900 000 000', 'jakarta', 76, NAVY, WHITE, { weight: 800, align: 'center' })
    t(p, 'Địa chỉ web', 3100, 912, 680, 'nhippho.example', 'jakarta', 44, GREY, WHITE, { align: 'center' })
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Ngày mở cửa dự án */

const openDay: TemplateDesign = {
  slug: 'industry-ngay-mo-cua-du-an-portrait',
  title: 'Ngày mở cửa tham quan dự án',
  category: 'industry',
  size: 'portrait',
  tags: ['dự án', 'ngày mở cửa', 'nhà mẫu', 'tham quan', 'bất động sản', 'open day'],
  description: 'Ngày tổ chức cỡ rất lớn trên mảng xanh đậm, ba mốc giờ trong ngày và mã QR đăng ký.',
  async build() {
    const [doc, p] = start(this.slug, 'portrait', WHITE)
    box(p, 'Mảng đầu trang', 0, 0, 1080, 800, NAVY)
    t(p, 'Tên dự án', 90, 100, 900, 'DỰ ÁN VƯỜN SÔNG XANH', 'montserrat', 36, SKY, NAVY, { weight: 700, spacing: 160 })
    t(p, 'Tiêu đề', 86, 190, 920, 'Ngày mở cửa\ntham quan', 'montserrat', 94, WHITE, NAVY, { weight: 700, lh: 1.18 })
    t(p, 'Ngày tổ chức', 76, 450, 940, '20.12', 'anton', 240, WHITE, NAVY, { lh: 1.1 })
    t(p, 'Thứ', 90, 722, 900, 'Chủ nhật, vào cửa tự do', 'montserrat', 36, SKY, NAVY, { weight: 600 })

    const slots: [string, string, string][] = [
      ['9:00', 'Xem nhà mẫu', 'Căn một và hai phòng ngủ'],
      ['10:30', 'Hỏi đáp pháp lý', 'Hồ sơ dự án đặt tại bàn'],
      ['14:00', 'Thăm công trường', 'Có mũ bảo hộ cho khách'],
    ]
    slots.forEach(([time, what, note], i) => {
      const y = 860 + i * 200
      t(p, `Giờ ${i + 1}`, 90, y + 12, 270, time, 'montserrat', 64, AZURE, WHITE, { weight: 800 })
      t(p, `Hoạt động ${i + 1}`, 390, y + 8, 620, what, 'montserrat', 52, INK, WHITE, { weight: 700 })
      t(p, `Chi tiết ${i + 1}`, 390, y + 90, 620, note, 'montserrat', 34, GREY, WHITE)
      box(p, `Kẻ dòng ${i + 1}`, 90, y + 168, 900, 3, MIST)
    })

    box(p, 'Mảng đăng ký', 0, 1500, 1080, 420, MIST)
    await code(p, 90, 1550, 320, 'https://vuonsongxanh.example/dang-ky')
    t(p, 'Lời mời quét', 460, 1580, 560, 'Quét mã\nđể đăng ký', 'montserrat', 56, INK, MIST, { weight: 800 })
    t(p, 'Số điện thoại', 460, 1750, 560, '0900 000 000', 'montserrat', 56, NAVY, MIST, { weight: 700 })
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Vay mua nhà */

const homeLoan: TemplateDesign = {
  slug: 'finance-thong-tin-vay-mua-nha-2k',
  title: 'Thông tin vay mua nhà',
  category: 'finance',
  size: '2k',
  tags: ['vay mua nhà', 'khoản vay', 'lãi suất', 'hồ sơ', 'tư vấn vay', 'home loan'],
  description: 'Lãi suất ví dụ cỡ lớn bên trái và ba bước làm hồ sơ vay bên phải, số liệu chỉ là mẫu.',
  build() {
    const [doc, p] = start(this.slug, '2k', WHITE)
    box(p, 'Mảng lãi suất', 0, 0, 1180, 1440, NAVY)
    t(p, 'Tên đơn vị', 140, 120, 940, 'QUỸ TÍN DỤNG VÍ DỤ', 'bevietnam', 46, SKY, NAVY, { weight: 700, spacing: 160 })
    t(p, 'Tiêu đề', 134, 240, 960, 'Vay mua nhà', 'bevietnam', 126, WHITE, NAVY, { weight: 800 })
    t(p, 'Nhãn lãi suất', 140, 500, 940, 'Lãi suất ví dụ từ', 'bevietnam', 52, SKY, NAVY)
    t(p, 'Lãi suất', 120, 580, 1000, '9,9%', 'bevietnam', 340, WHITE, NAVY, { weight: 800, lh: 1.1 })
    t(p, 'Kỳ tính lãi', 140, 980, 940, 'một năm, cố định 12 tháng đầu', 'bevietnam', 52, WHITE, NAVY)
    box(p, 'Đường kẻ', 140, 1140, 900, 4, LIFT)
    t(p, 'Ghi chú số liệu', 140, 1190, 940, 'Số liệu mẫu, không phải cam kết.\nKhoản vay cần được thẩm định.', 'bevietnam', 44, SKY, NAVY, { lh: 1.4 })

    t(p, 'Đầu mục', 1320, 120, 1100, 'Ba bước làm hồ sơ', 'bevietnam', 72, INK, WHITE, { weight: 800 })
    const steps: [string, string, string][] = [
      ['1', 'Trao đổi nhu cầu', 'Số tiền cần vay, thời hạn trả'],
      ['2', 'Nộp giấy tờ', 'Tùy thân, thu nhập, nhà định mua'],
      ['3', 'Chờ thẩm định', 'Nhận kết quả và điều kiện vay'],
    ]
    steps.forEach(([n, what, note], i) => {
      const y = 300 + i * 270
      box(p, `Kẻ bước ${i + 1}`, 1320, y, 1100, 3, MIST)
      t(p, `Số bước ${i + 1}`, 1320, y + 50, 140, n, 'bevietnam', 120, AZURE, WHITE, { weight: 800 })
      t(p, `Bước ${i + 1}`, 1500, y + 64, 920, what, 'bevietnam', 66, INK, WHITE, { weight: 700 })
      t(p, `Chi tiết bước ${i + 1}`, 1500, y + 160, 920, note, 'bevietnam', 44, GREY, WHITE)
    })
    box(p, 'Mảng liên hệ', 1320, 1150, 1100, 170, MIST)
    t(p, 'Lời mời', 1370, 1206, 500, 'Hỏi tại quầy 2', 'bevietnam', 50, INK, MIST, { weight: 600 })
    tr(p, 'Số điện thoại', 2370, 1198, 500, '0900 000 000', 'bevietnam', 62, NAVY, MIST, { weight: 800 })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Chạm thẻ */

const tapCard: TemplateDesign = {
  slug: 'finance-cham-the-thanh-toan-square',
  title: 'Thông báo chạm thẻ thanh toán',
  category: 'finance',
  size: 'square',
  tags: ['chạm thẻ', 'thanh toán', 'quầy thu ngân', 'thẻ không tiếp xúc', 'contactless', 'card'],
  description: 'Tấm thẻ và ba vạch sóng vẽ bằng nét, ba bước thanh toán đánh số cho quầy thu ngân.',
  build() {
    const [doc, p] = start(this.slug, 'square', NAVY)
    t(p, 'Tiêu đề', 80, 80, 920, 'Chạm thẻ\nđể thanh toán', 'jakarta', 100, WHITE, NAVY, { weight: 800, lh: 1.12 })

    const card = [
      box(p, 'Thân thẻ', 80, 370, 440, 280, AZURE, 28),
      box(p, 'Chip thẻ', 124, 440, 84, 64, SKY, 10),
      box(p, 'Dãy số 1', 124, 570, 70, 18, WHITE, 9),
      box(p, 'Dãy số 2', 214, 570, 70, 18, WHITE, 9),
      box(p, 'Dãy số 3', 304, 570, 70, 18, WHITE, 9),
      box(p, 'Dãy số 4', 394, 570, 70, 18, WHITE, 9),
    ]
    p.group('Tấm thẻ', card)
    ;[70, 130, 190].forEach((r, i) => {
      const dx = Math.round(r * 0.707)
      p.path({ name: `Vạch sóng ${i + 1}`, d: `M ${560 + dx} ${510 - dx} A ${r} ${r} 0 0 1 ${560 + dx} ${510 + dx}`, stroke: SKY, strokeWidth: 22, round: true })
    })
    t(p, 'Loại thẻ', 790, 450, 220, 'Thẻ có\nbiểu tượng\nsóng', 'jakarta', 34, WHITE, NAVY, { weight: 600, lh: 1.25 })

    const steps = ['Xem số tiền trên máy', 'Chạm thẻ vào đầu đọc', 'Chờ báo thành công']
    steps.forEach((s, i) => {
      const y = 712 + i * 96
      box(p, `Kẻ bước ${i + 1}`, 80, y, 920, 2, LIFT)
      t(p, `Số bước ${i + 1}`, 80, y + 22, 70, String(i + 1), 'jakarta', 46, SKY, NAVY, { weight: 800 })
      t(p, `Bước ${i + 1}`, 170, y + 24, 830, s, 'jakarta', 44, WHITE, NAVY, { weight: 500 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Tư vấn bảo hiểm */

const insurance: TemplateDesign = {
  slug: 'finance-quay-tu-van-bao-hiem-portrait',
  title: 'Quầy tư vấn bảo hiểm',
  category: 'finance',
  size: 'portrait',
  tags: ['bảo hiểm', 'tư vấn', 'sức khỏe', 'xe', 'nhà ở', 'du lịch', 'insurance'],
  description: 'Lời nhắc đọc kỹ quyền lợi bằng chữ có chân, bốn nhóm bảo hiểm xếp dòng trên nền xám nhạt.',
  build() {
    const [doc, p] = start(this.slug, 'portrait', PALE)
    t(p, 'Tên quầy', 90, 100, 900, 'BẢO HIỂM VÍ DỤ', 'montserrat', 36, NAVY, PALE, { weight: 700, spacing: 220 })
    t(p, 'Tiêu đề 1', 84, 210, 920, 'Hỏi kỹ,', 'lora', 170, INK, PALE, { weight: 600 })
    t(p, 'Tiêu đề 2', 84, 420, 920, 'rồi hãy chọn.', 'lora', 128, NAVY, PALE, { italic: true })
    t(p, 'Lời dẫn', 90, 630, 900, 'Tư vấn miễn phí tại quầy', 'montserrat', 46, GREY, PALE)

    const kinds: [string, string][] = [
      ['Sức khỏe', 'Khám và nằm viện'],
      ['Xe cơ giới', 'Ô tô và xe máy'],
      ['Nhà ở', 'Cháy, nổ, ngập nước'],
      ['Du lịch', 'Trong và ngoài nước'],
    ]
    kinds.forEach(([name, note], i) => {
      const y = 760 + i * 200
      box(p, `Nền nhóm ${i + 1}`, 90, y, 900, 180, WHITE)
      box(p, `Vạch nhóm ${i + 1}`, 90, y, 14, 180, AZURE)
      t(p, `Nhóm bảo hiểm ${i + 1}`, 150, y + 28, 800, name, 'montserrat', 58, INK, WHITE, { weight: 700 })
      t(p, `Phạm vi ${i + 1}`, 150, y + 112, 800, note, 'montserrat', 36, GREY, WHITE)
    })
    t(p, 'Lưu ý', 90, 1585, 900, 'Quyền lợi và loại trừ theo hợp đồng', 'montserrat', 36, INK, PALE, { weight: 600 })
    box(p, 'Mảng liên hệ', 0, 1670, 1080, 250, NAVY)
    t(p, 'Nhãn liên hệ', 90, 1716, 900, 'Hẹn gặp tư vấn viên', 'montserrat', 38, SKY, NAVY)
    t(p, 'Số điện thoại', 90, 1780, 900, '0900 000 000', 'montserrat', 76, WHITE, NAVY, { weight: 800 })
    return doc
  },
}

/* ---------------------------------------------------------------- 7. Đặt lịch xưởng ô tô */

const carService: TemplateDesign = {
  slug: 'industry-dat-lich-sua-o-to-landscape',
  title: 'Xưởng ô tô: đặt lịch bảo dưỡng',
  category: 'industry',
  size: 'landscape',
  tags: ['ô tô', 'sửa xe', 'bảo dưỡng', 'đặt lịch', 'gara', 'car service'],
  description: 'Bốn khung giờ còn trống hay đã kín trong ngày mai, kèm mã QR giữ chỗ trên nền đen.',
  async build() {
    const [doc, p] = start(this.slug, 'landscape', INK)
    t(p, 'Tên xưởng', 100, 90, 1100, 'XƯỞNG Ô TÔ VÒNG ĐỀU', 'montserrat', 36, SKY, INK, { weight: 700, spacing: 180 })
    t(p, 'Tiêu đề', 92, 182, 1200, 'ĐẶT LỊCH XE', 'oswald', 180, WHITE, INK, { weight: 700, lh: 1.2 })
    t(p, 'Lời dẫn', 100, 425, 1100, 'Khung giờ ngày mai', 'montserrat', 46, WHITE, INK, { weight: 500 })

    const slots: [string, boolean][] = [['8:00', true], ['9:30', false], ['13:30', true], ['15:00', true]]
    slots.forEach(([time, free], i) => {
      const x = 100 + (i % 2) * 560
      const y = 530 + Math.floor(i / 2) * 200
      const fill = free ? WHITE : INK
      p.rect({ name: `Ô giờ ${i + 1}`, x, y, w: 530, h: 170, fill, stroke: free ? WHITE : GREY, strokeWidth: 4 })
      t(p, `Giờ ${i + 1}`, x + 36, y + 36, 260, time, 'oswald', 80, free ? INK : MIST, fill, { weight: 600, lh: 1.2 })
      tr(p, `Tình trạng ${i + 1}`, x + 500, y + 62, 200, free ? 'Còn chỗ' : 'Đã kín', 'montserrat', 36, free ? NAVY : MIST, fill, { weight: 700 })
    })
    t(p, 'Việc làm', 100, 955, 1100, 'Thay dầu  ·  phanh  ·  lốp  ·  điều hòa', 'montserrat', 38, MIST, INK)

    box(p, 'Mảng giữ chỗ', 1300, 0, 620, 1080, NAVY)
    t(p, 'Lời mời quét', 1350, 130, 520, 'Quét để\ngiữ giờ', 'montserrat', 68, WHITE, NAVY, { weight: 800, align: 'center' })
    await code(p, 1390, 340, 440, 'https://vongdeu.example/dat-lich')
    t(p, 'Hoặc gọi', 1350, 850, 520, 'Hoặc gọi', 'montserrat', 36, SKY, NAVY, { align: 'center' })
    t(p, 'Số điện thoại', 1350, 910, 520, '0900 000 000', 'oswald', 76, WHITE, NAVY, { weight: 600, align: 'center', lh: 1.2 })
    return doc
  },
}

/* ---------------------------------------------------------------- 8. Chuyển nhà */

const moving: TemplateDesign = {
  slug: 'industry-chuyen-nha-tron-goi-banner',
  title: 'Dịch vụ chuyển nhà trọn gói',
  category: 'industry',
  size: 'banner',
  tags: ['chuyển nhà', 'chuyển văn phòng', 'dọn nhà', 'đóng gói', 'vận chuyển', 'moving'],
  description: 'Chồng thùng đồ vẽ bằng khối vuông, tên dịch vụ cỡ lớn và giá khởi điểm trên dải ngang.',
  build() {
    const [doc, p] = start(this.slug, 'banner', MIST)
    box(p, 'Mảng thùng đồ', 0, 0, 500, 540, AZURE)
    const crates: [number, number, number, number][] = [
      [70, 310, 180, 160],
      [264, 330, 166, 140],
      [110, 172, 150, 132],
      [274, 204, 120, 120],
      [136, 76, 100, 90],
    ]
    crates.forEach(([x, y, w, h], i) => {
      p.group(`Thùng đồ ${i + 1}`, [box(p, `Thân thùng ${i + 1}`, x, y, w, h, NAVY), box(p, `Băng dán ${i + 1}`, x + w / 2 - 14, y, 28, Math.round(h * 0.36), SKY)])
    })
    box(p, 'Mặt sàn', 40, 470, 420, 10, WHITE)

    t(p, 'Tên đơn vị', 570, 54, 800, 'CHUYỂN NHÀ GỌN GHẼ', 'bevietnam', 34, NAVY, MIST, { weight: 800, spacing: 140 })
    t(p, 'Tiêu đề', 564, 112, 820, 'Chuyển nhà\ntrọn gói', 'bevietnam', 108, INK, MIST, { weight: 800, lh: 1.12 })
    t(p, 'Việc làm', 570, 420, 820, 'Đóng gói, bốc xếp, kê lại đồ', 'bevietnam', 40, INK, MIST, { weight: 500 })

    box(p, 'Mảng giá', 1420, 0, 500, 540, DEEP)
    t(p, 'Nhãn giá', 1470, 56, 400, 'Giá mẫu từ', 'bevietnam', 36, SKY, DEEP)
    t(p, 'Giá khởi điểm', 1466, 114, 420, '900.000đ', 'bevietnam', 74, WHITE, DEEP, { weight: 800 })
    t(p, 'Khảo sát', 1470, 234, 400, 'Xem đồ, báo giá\ntrước khi làm', 'bevietnam', 36, WHITE, DEEP, { lh: 1.3 })
    box(p, 'Đường kẻ', 1470, 366, 400, 3, LIFT)
    t(p, 'Số điện thoại', 1470, 408, 420, '0900 000 000', 'bevietnam', 52, WHITE, DEEP, { weight: 800 })
    return doc
  },
}

export default [rental, office, openDay, homeLoan, tapCard, insurance, carService, moving]
