/**
 * Food, drink and retail price boards in the Golden brand palette (black, white, cool gray, medium gray, navy, azure
 * and their tints). Type only, each with its own grid, so one palette does not make them look alike.
 */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type SizeKey, type TemplateDesign } from '../tools/registry'

const INK = '#161616'
const WHITE = '#ffffff'
const COOL = '#e0e3ec'
const GREY = '#606060'
const NAVY = '#032960'
const AZURE = '#1780ff'
/** Tints of navy and azure. */
const NIGHT = '#021b40'
const SKY = '#a2ccff'
const MIST = '#e8f2ff'
const MIDNAVY = '#35547f'

type Extra = Partial<TextOptions>

function start(slug: string, size: SizeKey, bg: string, page: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES[size], unit: 'px' })
  return [doc, doc.page(page, { type: 'solid', color: bg })]
}

/** One line of text. */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Extra = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.1, lines: 1, ...extra })
}

/** Text whose right edge sits on `right`. */
function tr(p: PageBuilder, name: string, right: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Extra = {}) {
  return t(p, name, right - w, y, w, text, font, size, color, on, { align: 'right', ...extra })
}

/** Text centred on `cx`. */
function tc(p: PageBuilder, name: string, cx: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Extra = {}) {
  return t(p, name, cx - w / 2, y, w, text, font, size, color, on, { align: 'center', ...extra })
}

const rect = (p: PageBuilder, name: string, x: number, y: number, w: number, h: number, fill: string) => p.rect({ name, x, y, w, h, fill })

/* ---------------------------------------------------------------- 1. Quầy bánh */

const bakery: TemplateDesign = {
  slug: 'price-list-quay-banh-moi-ngay-landscape',
  title: 'Bảng giá quầy bánh',
  category: 'price-list',
  size: 'landscape',
  tags: ['bảng giá', 'tiệm bánh', 'bánh ngọt', 'bánh mặn', 'quầy bánh', 'bakery'],
  description: 'Tiêu đề lớn trên dải xanh đậm, ba cột bánh mặn, bánh ngọt và bánh ổ, mỗi món một giá.',
  build() {
    const [doc, p] = start(this.slug, 'landscape', WHITE, 'Bảng giá')
    rect(p, 'Dải đầu trang', 0, 0, 1920, 350, NAVY)
    t(p, 'Tên quán', 100, 70, 900, 'TIỆM BÁNH GÓC BẾP', 'bevietnam', 34, SKY, NAVY, { weight: 700, spacing: 180 })
    t(p, 'Tiêu đề', 94, 144, 1240, 'Bánh mới mỗi ngày', 'fraunces', 128, WHITE, NAVY, { weight: 600, lh: 1.15 })
    tr(p, 'Giờ ra lò 1', 1820, 160, 420, 'Ra lò lúc', 'bevietnam', 38, SKY, NAVY)
    tr(p, 'Giờ ra lò 2', 1820, 212, 420, '6:00 và 15:00', 'bevietnam', 54, WHITE, NAVY, { weight: 700 })

    const columns: [string, [string, string][]][] = [
      ['Bánh mặn', [['Bánh bao', '18.000'], ['Pa-tê sô', '20.000'], ['Xúc xích phô mai', '25.000'], ['Bánh mì chà bông', '22.000']]],
      ['Bánh ngọt', [['Sừng bò bơ', '25.000'], ['Su kem', '12.000'], ['Bông lan trứng', '20.000'], ['Tiramisu ly', '39.000']]],
      ['Bánh ổ', [['Sandwich sữa', '35.000'], ['Ổ nguyên cám', '42.000'], ['Bánh hoa cúc', '75.000'], ['Bánh mì que (5)', '30.000']]],
    ]
    let n = 0
    columns.forEach(([heading, items], c) => {
      const x = 100 + c * 600
      t(p, `Nhóm ${c + 1}`, x, 410, 520, heading, 'bevietnam', 54, AZURE, WHITE, { weight: 800 })
      rect(p, `Kẻ nhóm ${c + 1}`, x, 494, 520, 6, INK)
      items.forEach(([item, price], i) => {
        n += 1
        const y = 526 + i * 128
        t(p, `Món ${n}`, x, y, 520, item, 'bevietnam', 40, INK, WHITE, { weight: 500 })
        t(p, `Giá ${n}`, x, y + 50, 520, price, 'oswald', 52, NAVY, WHITE, { weight: 600 })
        if (i < items.length - 1) rect(p, `Kẻ món ${n}`, x, y + 120, 520, 2, COOL)
      })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 2. Nước ép */

const juice: TemplateDesign = {
  slug: 'menu-quay-nuoc-ep-tuoi-portrait',
  title: 'Thực đơn quầy nước ép',
  category: 'menu',
  size: 'portrait',
  tags: ['thực đơn', 'nước ép', 'trái cây', 'quầy nước', 'juice bar', 'menu'],
  description: 'Chữ NƯỚC ÉP khổ lớn trên nền xanh sáng, sáu loại nước trong lưới ô với giá cỡ to.',
  build() {
    const [doc, p] = start(this.slug, 'portrait', AZURE, 'Thực đơn')
    tc(p, 'Tên quầy', 540, 72, 900, 'QUẦY ÉP BAN MAI', 'bevietnam', 34, WHITE, AZURE, { weight: 800, spacing: 220 })
    tc(p, 'Tiêu đề 1', 540, 196, 980, 'NƯỚC ÉP', 'anton', 228, WHITE, AZURE, { lh: 1.2 })
    tc(p, 'Tiêu đề 2', 540, 482, 900, 'tươi, ép tại chỗ', 'fraunces', 70, WHITE, AZURE, { italic: true, weight: 500, lh: 1.2 })

    const juices: [string, string, string][] = [
      ['Cam', 'vắt nguyên chất', '35K'],
      ['Dứa', 'ngọt thanh', '30K'],
      ['Dưa hấu', 'mát lạnh', '30K'],
      ['Ổi', 'ngọt dịu', '32K'],
      ['Cà rốt', 'pha chút táo', '35K'],
      ['Cần tây', 'táo và chanh', '39K'],
    ]
    juices.forEach(([item, note, price], i) => {
      const x = 60 + (i % 2) * 492
      const y = 590 + Math.floor(i / 2) * 372
      const dark = i === 0 || i === 3 || i === 4
      const fill = dark ? NAVY : WHITE
      rect(p, `Ô ${i + 1}`, x, y, 468, 348, fill)
      t(p, `Món ${i + 1}`, x + 40, y + 36, 400, item, 'bevietnam', 60, dark ? WHITE : INK, fill, { weight: 800 })
      t(p, `Mô tả ${i + 1}`, x + 40, y + 120, 400, note, 'bevietnam', 34, dark ? SKY : GREY, fill)
      t(p, `Giá ${i + 1}`, x + 40, y + 184, 400, price, 'anton', 108, dark ? WHITE : AZURE, fill, { lh: 1.2 })
    })
    tc(p, 'Ghi chú đường', 540, 1752, 960, 'Thêm đường hay không, tùy bạn', 'bevietnam', 40, WHITE, AZURE, { weight: 700 })
    tc(p, 'Ghi chú ly', 540, 1814, 960, 'Giá cho ly 500 ml', 'bevietnam', 34, WHITE, AZURE)
    return doc
  },
}

/* ---------------------------------------------------------------- 3. Trái cây theo ký */

const fruit: TemplateDesign = {
  slug: 'price-list-trai-cay-theo-ky-square',
  title: 'Bảng giá trái cây theo ký',
  category: 'price-list',
  size: 'square',
  tags: ['bảng giá', 'trái cây', 'hoa quả', 'giá hôm nay', 'cửa hàng', 'chợ'],
  description: 'Bảng kẻ sọc xen kẽ dễ đọc, sáu loại trái cây kèm nơi trồng và giá mỗi ký.',
  build() {
    const [doc, p] = start(this.slug, 'square', COOL, 'Bảng giá')
    t(p, 'Tên cửa hàng', 70, 62, 600, 'VỰA TRÁI CÂY NHÀ VƯỜN', 'bevietnam', 32, NAVY, COOL, { weight: 800, spacing: 60 })
    t(p, 'Tiêu đề', 66, 120, 950, 'Giá hôm nay', 'jakarta', 128, INK, COOL, { weight: 800, lh: 1.2 })
    tr(p, 'Đơn vị', 1010, 296, 300, 'đồng / kg', 'bevietnam', 34, NAVY, COOL, { weight: 700 })
    t(p, 'Cột trái cây', 70, 296, 400, 'Trái cây', 'bevietnam', 34, NAVY, COOL, { weight: 700 })
    rect(p, 'Kẻ đầu bảng', 70, 350, 940, 6, NAVY)
    const rows: [string, string, string][] = [
      ['Xoài cát', 'Miền Tây', '55.000'],
      ['Cam sành', 'Vĩnh Long', '25.000'],
      ['Bưởi da xanh', 'Bến Tre', '48.000'],
      ['Thanh long', 'Bình Thuận', '22.000'],
      ['Nho xanh', 'Ninh Thuận', '70.000'],
      ['Ổi lê', 'Tiền Giang', '18.000'],
    ]
    rows.forEach(([item, from, price], i) => {
      const y = 356 + i * 112
      const fill = i % 2 ? COOL : WHITE
      if (!(i % 2)) rect(p, `Nền dòng ${i + 1}`, 70, y, 940, 112, WHITE)
      t(p, `Trái ${i + 1}`, 100, y + 14, 520, item, 'bevietnam', 46, INK, fill, { weight: 700 })
      t(p, `Nơi trồng ${i + 1}`, 100, y + 70, 520, from, 'bevietnam', 32, GREY, fill)
      tr(p, `Giá ${i + 1}`, 980, y + 14, 330, price, 'oswald', 70, NAVY, fill, { weight: 600, lh: 1.15 })
    })
    rect(p, 'Kẻ cuối bảng', 70, 1028, 940, 6, NAVY)
    return doc
  },
}

/* ---------------------------------------------------------------- 4. Cửa hàng tiện lợi */

const convenience: TemplateDesign = {
  slug: 'sale-uu-dai-cua-hang-tien-loi-landscape',
  title: 'Ưu đãi cửa hàng tiện lợi',
  category: 'sale',
  size: 'landscape',
  tags: ['khuyến mãi', 'cửa hàng tiện lợi', 'giá sốc', 'đồ uống', 'ăn nhanh', 'ưu đãi'],
  description: 'Bốn ưu đãi trong lưới ô lệch: giá mới cỡ rất lớn, giá cũ gạch ngang.',
  build() {
    const [doc, p] = start(this.slug, 'landscape', INK, 'Ưu đãi')
    t(p, 'Tên cửa hàng', 60, 68, 700, 'TIỆN LỢI ĐẦU NGÕ', 'bevietnam', 32, SKY, INK, { weight: 800, spacing: 180 })
    t(p, 'Tiêu đề 1', 56, 190, 700, 'GIÁ TỐT', 'oswald', 180, WHITE, INK, { weight: 700, lh: 1.2 })
    t(p, 'Tiêu đề 2', 56, 404, 700, 'TUẦN NÀY', 'oswald', 150, AZURE, INK, { weight: 700, lh: 1.2 })
    rect(p, 'Kẻ tiêu đề', 60, 640, 600, 6, WHITE)
    t(p, 'Thời gian 1', 60, 690, 640, 'Từ 07/12 đến 13/12', 'bevietnam', 48, WHITE, INK, { weight: 700 })
    t(p, 'Thời gian 2', 60, 764, 640, 'Hoặc đến khi hết hàng', 'bevietnam', 36, COOL, INK)
    t(p, 'Giờ mở cửa', 60, 972, 640, 'Mở cửa 24 giờ', 'bevietnam', 40, SKY, INK, { weight: 700 })

    const deals: { item: string; price: string; old: string; fill: string; name: string; big: string; sub: string }[] = [
      { item: 'Cà phê lon', price: '9K', old: '14.000', fill: AZURE, name: WHITE, big: WHITE, sub: WHITE },
      { item: 'Mì ly', price: '12K', old: '17.000', fill: WHITE, name: INK, big: NAVY, sub: GREY },
      { item: 'Cơm nắm', price: '15K', old: '22.000', fill: COOL, name: INK, big: NAVY, sub: GREY },
      { item: 'Sữa chua uống', price: '10K', old: '15.000', fill: NAVY, name: WHITE, big: WHITE, sub: SKY },
    ]
    deals.forEach((d, i) => {
      const x = 760 + (i % 2) * 560
      const y = 60 + Math.floor(i / 2) * 492
      rect(p, `Ô ưu đãi ${i + 1}`, x, y, 540, 468, d.fill)
      t(p, `Sản phẩm ${i + 1}`, x + 44, y + 44, 460, d.item, 'bevietnam', 52, d.name, d.fill, { weight: 700 })
      t(p, `Giá mới ${i + 1}`, x + 40, y + 132, 480, d.price, 'anton', 196, d.big, d.fill, { lh: 1.2 })
      const old = t(p, `Giá cũ ${i + 1}`, x + 44, y + 388, 460, d.old, 'bevietnam', 44, d.sub, d.fill)
      rect(p, `Gạch giá cũ ${i + 1}`, x + 40, Math.round(old.y + old.h / 2), Math.round(old.widest) + 8, 4, d.sub)
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 5. Bữa sáng cuối tuần */

const breakfast: TemplateDesign = {
  slug: 'menu-bua-sang-cuoi-tuan-2k',
  title: 'Thực đơn bữa sáng cuối tuần',
  category: 'menu',
  size: '2k',
  tags: ['thực đơn', 'bữa sáng', 'ăn sáng', 'cuối tuần', 'brunch', 'quán ăn', 'menu'],
  description: 'Bố cục cân giữa kiểu tạp chí: tiêu đề chữ có chân, hai cột món ăn và thức uống có khung viền.',
  build() {
    const [doc, p] = start(this.slug, '2k', WHITE, 'Thực đơn')
    p.rect({ name: 'Khung viền', x: 60, y: 60, w: 2440, h: 1320, fill: WHITE, stroke: NAVY, strokeWidth: 4 })
    tc(p, 'Tên quán', 1280, 124, 1400, 'BẾP SÁNG HIÊN SAU', 'bevietnam', 44, AZURE, WHITE, { weight: 800, spacing: 220 })
    tc(p, 'Tiêu đề', 1280, 206, 2200, 'Bữa sáng cuối tuần', 'playfair', 176, NAVY, WHITE, { italic: true, weight: 600, lh: 1.2 })
    tc(p, 'Giờ phục vụ', 1280, 440, 1800, 'Thứ Bảy và Chủ nhật, 7:00 – 11:00', 'bevietnam', 48, GREY, WHITE)
    rect(p, 'Kẻ ngang', 170, 548, 2220, 3, NAVY)
    rect(p, 'Kẻ dọc', 1279, 610, 3, 640, COOL)

    const columns: [string, [string, string][]][] = [
      ['Món nóng', [['Trứng chảo bánh mì', '55.000'], ['Xôi gà xé', '45.000'], ['Cháo sườn quẩy', '40.000'], ['Bánh cuốn chả', '45.000'], ['Bò kho bánh mì', '65.000']]],
      ['Thức uống', [['Cà phê sữa', '29.000'], ['Sữa đậu nành', '18.000'], ['Trà gừng mật ong', '32.000'], ['Nước cam vắt', '39.000'], ['Sữa chua nếp cẩm', '28.000']]],
    ]
    let n = 0
    columns.forEach(([heading, items], c) => {
      const x = 170 + c * 1180
      t(p, `Nhóm ${c + 1}`, x, 600, 1040, heading, 'playfair', 76, AZURE, WHITE, { weight: 700, lh: 1.2 })
      items.forEach(([item, price], i) => {
        n += 1
        const y = 736 + i * 108
        t(p, `Món ${n}`, x, y, 750, item, 'bevietnam', 58, INK, WHITE)
        tr(p, `Giá ${n}`, x + 1040, y, 270, price, 'bevietnam', 58, NAVY, WHITE, { weight: 700 })
        if (i < items.length - 1) rect(p, `Kẻ món ${n}`, x, y + 86, 1040, 2, COOL)
      })
    })
    tc(p, 'Ưu đãi', 1280, 1292, 2000, 'Đi từ 4 người, tặng một bình trà nóng', 'bevietnam', 46, NAVY, WHITE, { weight: 700 })
    return doc
  },
}

/* ---------------------------------------------------------------- 6. Combo ăn xế */

const combo: TemplateDesign = {
  slug: 'sale-combo-an-xe-chieu-portrait',
  title: 'Combo ăn xế chiều',
  category: 'sale',
  size: 'portrait',
  tags: ['khuyến mãi', 'combo', 'ăn xế', 'ăn vặt', 'giờ chiều', 'quán', 'ưu đãi'],
  description: 'Một mức giá rất lớn ở giữa trang, ba món trong combo liệt kê bên dưới trên nền xanh đậm.',
  build() {
    const [doc, p] = start(this.slug, 'portrait', NAVY, 'Combo')
    t(p, 'Tên quán', 90, 100, 900, 'GÓC ĂN VẶT SỐ 5', 'bevietnam', 34, SKY, NAVY, { weight: 800, spacing: 200 })
    t(p, 'Tiêu đề 1', 82, 180, 940, 'Combo', 'jakarta', 190, WHITE, NAVY, { weight: 800, lh: 1.15 })
    t(p, 'Tiêu đề 2', 82, 396, 940, 'ăn xế', 'jakarta', 190, SKY, NAVY, { weight: 300, lh: 1.15 })

    rect(p, 'Mảng giá', 0, 660, 1080, 530, WHITE)
    tc(p, 'Chỉ từ', 540, 712, 900, 'TRỌN BỘ CHỈ', 'bevietnam', 44, NAVY, WHITE, { weight: 800, spacing: 180 })
    tc(p, 'Giá combo', 540, 776, 1000, '49K', 'anton', 310, AZURE, WHITE, { lh: 1.15 })
    t(p, 'Chữ mua lẻ', 279, 1122, 240, 'Mua lẻ', 'bevietnam', 40, GREY, WHITE, { align: 'right' })
    const old = t(p, 'Giá lẻ', 539, 1122, 260, '68.000', 'bevietnam', 40, GREY, WHITE)
    rect(p, 'Gạch giá lẻ', 535, Math.round(old.y + old.h / 2), Math.round(old.widest) + 8, 4, GREY)

    const parts: [string, string][] = [['Khoai tây lắc', '1 phần'], ['Cá viên chiên', '6 viên'], ['Trà tắc', '1 ly lớn']]
    parts.forEach(([item, amount], i) => {
      const y = 1252 + i * 136
      t(p, `Món ${i + 1}`, 90, y + 30, 640, item, 'bevietnam', 56, WHITE, NAVY, { weight: 700 })
      tr(p, `Số lượng ${i + 1}`, 990, y + 38, 250, amount, 'bevietnam', 42, SKY, NAVY)
      if (i < parts.length - 1) rect(p, `Kẻ món ${i + 1}`, 90, y + 134, 900, 2, MIDNAVY)
    })
    rect(p, 'Dải giờ bán', 0, 1730, 1080, 190, AZURE)
    tc(p, 'Giờ bán', 540, 1790, 960, 'Mỗi ngày 14:00 – 17:00', 'bevietnam', 54, WHITE, AZURE, { weight: 800 })
    return doc
  },
}

/* ---------------------------------------------------------------- 7. Siêu thị giá tuần */

const market: TemplateDesign = {
  slug: 'price-list-sieu-thi-gia-tuan-landscape',
  title: 'Giá siêu thị trong tuần',
  category: 'price-list',
  size: 'landscape',
  tags: ['bảng giá', 'siêu thị', 'giá tuần', 'tạp hóa', 'nhu yếu phẩm', 'bán lẻ'],
  description: 'Cột tiêu đề xanh đậm bên trái, tám mặt hàng thiết yếu kèm quy cách và giá trong lưới kẻ.',
  build() {
    const [doc, p] = start(this.slug, 'landscape', MIST, 'Bảng giá')
    rect(p, 'Cột tiêu đề', 0, 0, 600, 1080, NIGHT)
    t(p, 'Tên siêu thị', 70, 80, 480, 'CHỢ NHÀ MÌNH', 'bevietnam', 34, SKY, NIGHT, { weight: 800, spacing: 180 })
    t(p, 'Tiêu đề 1', 66, 300, 500, 'Giá', 'montserrat', 190, WHITE, NIGHT, { weight: 800 })
    t(p, 'Tiêu đề 2', 66, 506, 500, 'tuần', 'montserrat', 170, WHITE, NIGHT, { weight: 300 })
    t(p, 'Tiêu đề 3', 66, 694, 500, 'này', 'montserrat', 170, AZURE, NIGHT, { weight: 800 })
    t(p, 'Thời gian', 70, 956, 480, '07/12 – 13/12', 'bevietnam', 48, WHITE, NIGHT, { weight: 700 })

    const goods: [string, string, string][] = [
      ['Gạo thơm', 'Túi 5 kg', '119.000'],
      ['Dầu ăn', 'Chai 1 lít', '45.000'],
      ['Nước mắm', 'Chai 500 ml', '32.000'],
      ['Đường trắng', 'Gói 1 kg', '24.000'],
      ['Trứng gà', 'Vỉ 10 quả', '28.000'],
      ['Sữa tươi', 'Lốc 4 hộp', '31.000'],
      ['Nước giặt', 'Túi 3 lít', '135.000'],
      ['Giấy vệ sinh', 'Lốc 10 cuộn', '59.000'],
    ]
    goods.forEach(([item, pack, price], i) => {
      const x = 680 + (i % 2) * 600
      const y = 60 + Math.floor(i / 2) * 244
      rect(p, `Ô hàng ${i + 1}`, x, y, 580, 224, WHITE)
      t(p, `Hàng ${i + 1}`, x + 36, y + 22, 520, item, 'bevietnam', 46, INK, WHITE, { weight: 700 })
      t(p, `Quy cách ${i + 1}`, x + 36, y + 82, 520, pack, 'bevietnam', 32, GREY, WHITE)
      tr(p, `Giá ${i + 1}`, x + 544, y + 126, 508, price, 'oswald', 74, NAVY, WHITE, { weight: 600 })
    })
    return doc
  },
}

/* ---------------------------------------------------------------- 8. Chè */

const dessert: TemplateDesign = {
  slug: 'menu-quan-che-ngot-mat-square',
  title: 'Thực đơn quán chè',
  category: 'menu',
  size: 'square',
  tags: ['thực đơn', 'chè', 'tráng miệng', 'đồ ngọt', 'quán chè', 'menu'],
  description: 'Khung vòm trắng giữa nền xanh đen, năm món chè và giá xếp gọn, thanh nhã.',
  build() {
    const [doc, p] = start(this.slug, 'square', NIGHT, 'Thực đơn')
    p.path({ name: 'Khung vòm', d: 'M 170 1080 V 450 A 370 370 0 0 1 910 450 V 1080 Z', fill: WHITE })
    tc(p, 'Tên quán', 540, 176, 520, 'TIỆM CHÈ HẺM MÁT', 'bevietnam', 32, AZURE, WHITE, { weight: 800, spacing: 60 })
    tc(p, 'Tiêu đề', 540, 232, 640, 'Chè ngon', 'lora', 118, NAVY, WHITE, { italic: true, weight: 600, lh: 1.2 })
    tc(p, 'Phụ đề', 540, 394, 640, 'nấu mới mỗi chiều', 'bevietnam', 34, GREY, WHITE)
    rect(p, 'Kẻ tiêu đề', 480, 468, 120, 6, AZURE)
    const items: [string, string][] = [['Chè bưởi', '22.000'], ['Chè khúc bạch', '30.000'], ['Chè thái', '28.000'], ['Sương sa hạt lựu', '20.000'], ['Chè đậu đỏ', '18.000']]
    items.forEach(([item, price], i) => {
      const y = 516 + i * 104
      t(p, `Món ${i + 1}`, 230, y + 24, 430, item, 'bevietnam', 42, INK, WHITE, { weight: 500 })
      tr(p, `Giá ${i + 1}`, 850, y + 22, 180, price, 'lora', 46, NAVY, WHITE, { weight: 700 })
      if (i < items.length - 1) rect(p, `Kẻ món ${i + 1}`, 230, y + 100, 620, 2, COOL)
    })
    return doc
  },
}

export default [bakery, juice, fruit, convenience, breakfast, combo, market, dessert]
