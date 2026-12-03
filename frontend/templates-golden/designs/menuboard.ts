/**
 * Menu boards of three landscape screens hung side by side. Within a set every screen shares one grid, one palette and
 * the same row heights, so headings, rules and prices line up across the three. Names and prices are samples.
 */
import { DocBuilder, type PageBuilder, type TextOptions } from '../tools/kit'
import { SIZES, type TemplateDesign } from '../tools/registry'

function start(slug: string, bg: string): [DocBuilder, PageBuilder] {
  const doc = new DocBuilder(slug, { ...SIZES.landscape, unit: 'px' })
  return [doc, doc.page('Thực đơn', { type: 'solid', color: bg })]
}

/** One line of text. */
function t(p: PageBuilder, name: string, x: number, y: number, w: number, text: string, font: TextOptions['font'], size: number, color: string, on: string, extra: Partial<TextOptions> = {}) {
  return p.text({ name, x, y, w, text, font, size, color, on, lh: 1.1, lines: 1, ...extra })
}

const rule = (p: PageBuilder, name: string, x: number, y: number, w: number, fill: string, h = 2) => p.rect({ name, x, y, w, h, fill })

/* ---------------------------------------------------------------- Drinks: two cup sizes */

interface DrinkScreen {
  slug: string
  title: string
  heading: string
  note: string
  items: readonly (readonly [string, string, string])[]
}

function drinks(s: DrinkScreen, index: number): TemplateDesign {
  return {
    slug: s.slug,
    title: `${s.title} (màn ${index + 1}/3)`,
    category: 'menu',
    size: 'landscape',
    tags: ['thực đơn', 'bảng menu', 'ba màn hình', 'đồ uống', 'quán nước', 'menu board'],
    description: `Màn ${index + 1} trong bộ ba màn thực đơn đồ uống treo ngang, năm món với giá ly vừa và ly lớn.`,
    build() {
      const green = '#12342c'
      const cream = '#f4eddc'
      const apricot = '#f2a65a'
      const line = '#35584e'
      const [doc, p] = start(s.slug, green)
      t(p, 'Tên quán', 100, 70, 1000, 'QUẦY NƯỚC HIÊN NHÀ', 'bevietnam', 34, apricot, green, { weight: 700, spacing: 180 })
      t(p, 'Tiêu đề nhóm', 92, 136, 1300, s.heading, 'fraunces', 130, cream, green, { weight: 600 })
      t(p, 'Ghi chú', 100, 306, 1050, s.note, 'bevietnam', 34, cream, green)
      t(p, 'Cỡ vừa', 1280, 304, 240, 'Ly vừa', 'bevietnam', 38, apricot, green, { weight: 600, align: 'right' })
      t(p, 'Cỡ lớn', 1580, 304, 240, 'Ly lớn', 'bevietnam', 38, apricot, green, { weight: 600, align: 'right' })
      rule(p, 'Kẻ đầu bảng', 100, 372, 1720, apricot, 6)
      s.items.forEach(([item, medium, large], i) => {
        const y = 378 + i * 128
        t(p, `Món ${i + 1}`, 100, y + 30, 1100, item, 'bevietnam', 56, cream, green, { weight: 500 })
        t(p, `Giá vừa ${i + 1}`, 1260, y + 26, 260, medium, 'oswald', 64, cream, green, { align: 'right' })
        t(p, `Giá lớn ${i + 1}`, 1560, y + 26, 260, large, 'oswald', 64, cream, green, { align: 'right' })
        if (i < s.items.length - 1) rule(p, `Kẻ món ${i + 1}`, 100, y + 126, 1720, line)
      })
      return doc
    },
  }
}

const drinkSet: DrinkScreen[] = [
  {
    slug: 'menu-bo-do-uong-ca-phe-landscape',
    title: 'Bộ đồ uống: cà phê',
    heading: 'Cà phê',
    note: 'Pha phin hoặc pha máy',
    items: [['Đen đá', '22.000', '28.000'], ['Sữa đá', '27.000', '33.000'], ['Bạc xỉu', '30.000', '36.000'], ['Cà phê muối', '33.000', '39.000'], ['Cacao nóng', '35.000', '41.000']],
  },
  {
    slug: 'menu-bo-do-uong-tra-landscape',
    title: 'Bộ đồ uống: trà trái cây',
    heading: 'Trà trái cây',
    note: 'Chọn mức đường, mức đá',
    items: [['Trà đào cam sả', '35.000', '42.000'], ['Trà vải', '35.000', '42.000'], ['Trà tắc mật ong', '28.000', '34.000'], ['Trà dâu', '38.000', '45.000'], ['Trà ổi hồng', '36.000', '43.000']],
  },
  {
    slug: 'menu-bo-do-uong-da-xay-landscape',
    title: 'Bộ đồ uống: sữa và đá xay',
    heading: 'Sữa & đá xay',
    note: 'Thêm trân châu 7.000',
    items: [['Trà sữa nhà làm', '35.000', '42.000'], ['Matcha đá xay', '45.000', '52.000'], ['Sô-cô-la đá xay', '45.000', '52.000'], ['Sinh tố xoài', '39.000', '46.000'], ['Sữa chua việt quất', '39.000', '46.000']],
  },
]

/* ---------------------------------------------------------------- Rice and noodles */

interface FoodScreen {
  slug: string
  title: string
  heading: string
  note: string
  items: readonly (readonly [string, string, string])[]
}

function food(s: FoodScreen, index: number): TemplateDesign {
  return {
    slug: s.slug,
    title: `${s.title} (màn ${index + 1}/3)`,
    category: 'menu',
    size: 'landscape',
    tags: ['thực đơn', 'bảng menu', 'ba màn hình', 'cơm', 'bún phở', 'quán ăn', 'menu board'],
    description: `Màn ${index + 1} trong bộ ba màn thực đơn cơm và món nước treo ngang, dải đỏ nối liền ba màn.`,
    build() {
      const paper = '#f6f0e3'
      const red = '#9c2b1b'
      const ink = '#241a15'
      const grey = '#65574d'
      const gold = '#ffd58a'
      const line = '#d6c8ae'
      const [doc, p] = start(s.slug, paper)
      p.rect({ name: 'Dải đầu trang', x: 0, y: 0, w: 1920, h: 318, fill: red })
      t(p, 'Tên quán', 100, 56, 1000, 'BẾP CƠM NHÀ SEN', 'bevietnam', 34, gold, red, { weight: 700, spacing: 180 })
      t(p, 'Tiêu đề nhóm', 92, 124, 1200, s.heading, 'bevietnam', 108, paper, red, { weight: 800, lh: 1.15 })
      t(p, 'Ghi chú', 1120, 200, 700, s.note, 'bevietnam', 36, paper, red, { align: 'right' })
      s.items.forEach(([item, detail, price], i) => {
        const y = 336 + i * 176
        t(p, `Món ${i + 1}`, 100, y + 24, 1260, item, 'bevietnam', 60, ink, paper, { weight: 700 })
        t(p, `Mô tả ${i + 1}`, 100, y + 108, 1260, detail, 'bevietnam', 34, grey, paper)
        t(p, `Giá ${i + 1}`, 1440, y + 40, 380, price, 'oswald', 80, red, paper, { weight: 600, align: 'right' })
        if (i < s.items.length - 1) rule(p, `Kẻ món ${i + 1}`, 100, y + 172, 1720, line, 3)
      })
      return doc
    },
  }
}

const foodSet: FoodScreen[] = [
  {
    slug: 'menu-bo-com-bun-com-landscape',
    title: 'Bộ cơm và món nước: cơm',
    heading: 'Cơm phần',
    note: 'Kèm canh và rau',
    items: [['Cơm sườn nướng', 'Sườn ướp mật ong, đồ chua', '45.000'], ['Cơm gà xối mỡ', 'Đùi gà giòn da', '48.000'], ['Cơm cá kho tộ', 'Cá kho tiêu, dưa leo', '45.000'], ['Cơm chay thập cẩm', 'Đậu hũ, nấm, rau xào', '35.000']],
  },
  {
    slug: 'menu-bo-com-bun-bun-pho-landscape',
    title: 'Bộ cơm và món nước: bún, phở',
    heading: 'Bún & phở',
    note: 'Tô lớn thêm 10.000',
    items: [['Phở bò tái', 'Nước hầm xương, rau thơm', '50.000'], ['Bún bò Huế', 'Giò heo, chả, sa tế', '55.000'], ['Bún thịt nướng', 'Chả giò, nước mắm chua ngọt', '45.000'], ['Hủ tiếu Nam Vang', 'Tôm, thịt băm, trứng cút', '50.000']],
  },
  {
    slug: 'menu-bo-com-bun-mon-them-landscape',
    title: 'Bộ cơm và món nước: món thêm, nước',
    heading: 'Thêm & uống',
    note: 'Gọi món tại quầy',
    items: [['Trứng ốp la', 'Một trứng', '8.000'], ['Chả giò', 'Ba cuốn', '20.000'], ['Nước sâm', 'Ly lớn, nấu tại quán', '15.000'], ['Trà đá', 'Một ly', '5.000']],
  },
]

export default [...drinkSet.map(drinks), ...foodSet.map(food)]
