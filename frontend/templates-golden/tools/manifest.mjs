/** `manifest.json`: rows shaped like the Designer catalogue's `templates/index.json`, plus licence and source. */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { root } from './server.mjs'

const CATEGORIES = [
  ['sale', 'Khuyến mãi', 'badge-percent'],
  ['menu', 'Thực đơn', 'utensils'],
  ['opening', 'Khai trương', 'party-popper'],
  ['hiring', 'Tuyển dụng', 'user-plus'],
  ['notice', 'Thông báo', 'bell'],
  ['event', 'Sự kiện', 'calendar-days'],
  ['holiday', 'Lễ Tết', 'gift'],
  ['price-list', 'Bảng giá', 'receipt-text'],
  ['welcome', 'Chào mừng', 'hand'],
  ['featured', 'Sản phẩm nổi bật', 'star'],
  ['qr', 'Quét mã QR', 'qr-code'],
  ['industry', 'Ngành nghề', 'building-2'],
  ['office', 'Văn phòng', 'briefcase'],
  ['residence', 'Chung cư, toà nhà', 'building'],
  ['health', 'Y tế', 'heart-pulse'],
  ['school', 'Trường học', 'graduation-cap'],
  ['safety', 'An toàn', 'shield-alert'],
  ['finance', 'Giá và lãi suất', 'chart-line'],
  ['wayfinding', 'Chỉ đường', 'signpost'],
  ['leisure', 'Giải trí, du lịch', 'ticket'],
  ['social', 'Mạng xã hội', 'share-2'],
  ['community', 'Cộng đồng', 'users'],
]

export function writeManifest(templates) {
  const order = CATEGORIES.map(([slug]) => slug)
  const rows = [...templates]
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category) || a.slug.localeCompare(b.slug))
    .map((t) => {
      const [slug, name] = CATEGORIES.find(([s]) => s === t.category)
      const { width, height } = t.document
      const text = JSON.stringify(t.document)
      const photos = [...new Set([...text.matchAll(/\/media\/templates\/photos\/([a-z0-9-]+\.webp)/g)].map((m) => m[1]))]
      const fonts = [...new Set([...text.matchAll(/"fontFamily":"\\"([^\\"]+)\\"/g)].map((m) => m[1]))].sort()
      return {
        id: t.slug,
        slug: t.slug,
        title: t.title,
        category: { id: slug, slug, name },
        tags: t.tags,
        width,
        height,
        orientation: width === height ? 'square' : width > height ? 'landscape' : 'portrait',
        size: t.size,
        preset: '',
        page_count: t.document.pages.length,
        document: `documents/${t.slug}.json`,
        thumbnail_url: `thumbs/${t.slug}.webp`,
        is_featured: t.featured === true,
        use_count: 0,
        created_at: '2026-12-02T00:00:00Z',
        description: t.description,
        fonts,
        photos,
        source: 'Original work made for Golden CMS (designs/' + t.file + '.ts)',
        license: photos.length ? 'Layout and art: original (Golden); photos: CC0 / public domain, see LICENSES.md' : 'Original (Golden); no third-party artwork',
      }
    })
  const categories = CATEGORIES.map(([slug, name, icon], sort_order) => ({ id: slug, slug, name, icon, sort_order, template_count: rows.filter((r) => r.category.slug === slug).length })).filter((c) => c.template_count > 0)
  writeFileSync(join(root, 'manifest.json'), `${JSON.stringify({ version: 1, categories, templates: rows }, null, 2)}\n`)
  readFileSync(join(root, 'manifest.json'), 'utf8')
}
