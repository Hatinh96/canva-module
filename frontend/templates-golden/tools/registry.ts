/** What a Golden template is: its catalogue facts plus the function that composes its document. */
import type { DocBuilder } from './kit'

export const CATEGORIES = {
  sale: 'Khuyến mãi',
  menu: 'Thực đơn',
  opening: 'Khai trương',
  hiring: 'Tuyển dụng',
  notice: 'Thông báo',
  event: 'Sự kiện',
  holiday: 'Lễ Tết',
  'price-list': 'Bảng giá',
  welcome: 'Chào mừng',
  featured: 'Sản phẩm nổi bật',
  qr: 'Quét mã QR',
  industry: 'Ngành nghề',
  office: 'Văn phòng',
  residence: 'Chung cư, toà nhà',
  health: 'Y tế',
  school: 'Trường học',
  safety: 'An toàn',
  finance: 'Giá và lãi suất',
  wayfinding: 'Chỉ đường',
  leisure: 'Giải trí, du lịch',
  social: 'Mạng xã hội',
  community: 'Cộng đồng',
} as const

export type CategorySlug = keyof typeof CATEGORIES

export const SIZES = {
  landscape: { width: 1920, height: 1080 },
  portrait: { width: 1080, height: 1920 },
  '2k': { width: 2560, height: 1440 },
  square: { width: 1080, height: 1080 },
  banner: { width: 1920, height: 540 },
  wide: { width: 3840, height: 1080 },
  '2k-portrait': { width: 1440, height: 2560 },
  '4k': { width: 3840, height: 2160 },
  '4k-portrait': { width: 2160, height: 3840 },
} as const

export type SizeKey = keyof typeof SIZES

export interface TemplateDesign {
  /** Unique, lower-case ASCII and dashes, e.g. `sale-flash-weekend-landscape`. */
  slug: string
  /** Vietnamese title shown in the gallery. */
  title: string
  category: CategorySlug
  size: SizeKey
  /** Vietnamese (and a few English) search words. */
  tags: string[]
  /** One Vietnamese sentence. */
  description: string
  featured?: boolean
  build(): DocBuilder | Promise<DocBuilder>
}
