/**
 * Browser side of the Golden template build (driven by `build.mjs`): loads the Designer's fonts through the editor's own
 * `FontManager`, composes the designs of one or all `designs/*.ts` files with the engine, checks that the editor's loader
 * accepts each document unchanged, and renders pages with the engine's exporter.
 */
import type { FontFamily, Page } from '@/types/api'
import type { DoryDocument } from '@/types/document'
import { FontManager } from '@/editor/engine/fonts'
import { pageSize } from '@/editor/engine/docOps'
import { migrateDocument } from '@/editor/engine/migrations'
import { canvasToBlob, renderPageToCanvas } from '@/editor/engine/render'
import type { LoadContext } from '@/editor/engine/serialization'
import { FONTS } from './fonts'
import { SIZES, type TemplateDesign } from './registry'

const modules = import.meta.glob<{ default: TemplateDesign[] }>('../designs/*.ts')

/** Every Vietnamese letter plus the punctuation the templates use, so the right subsets load before measuring. */
const VIETNAMESE =
  'AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXYaăâbcdđeêghiklmnoôơpqrstuưvxy0123456789ÀÁẢÃẠẰẮẲẴẶẦẤẨẪẬÈÉẺẼẸỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌỒỐỔỖỘỜỚỞỠỢÙÚỦŨỤỪỨỬỮỰỲÝỶỸỴàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ₫–—“”‘’•…·×→'

async function main(): Promise<void> {
  const catalog = (await (await fetch('/__fonts/catalog.json')).json()) as FontFamily[]
  const fonts = new FontManager(async (q): Promise<Page<FontFamily>> => {
    const needle = q.q?.toLowerCase() ?? ''
    const results = catalog.filter((f) => f.family.toLowerCase().includes(needle))
    return { count: results.length, next: null, previous: null, results }
  })
  fonts.remember(catalog)
  for (const font of Object.values(FONTS)) {
    const listed: readonly number[] = font.weights ?? [300, 400, 500, 600, 700, 800, 900].filter((w) => w >= font.min && w <= font.max)
    for (const weight of listed) {
      for (const style of font.italic ? ['normal', 'italic'] : ['normal']) {
        if (!(await fonts.load(font.family, weight, style, VIETNAMESE))) throw new Error(`Font ${font.family} ${weight} ${style} did not load`)
      }
    }
  }
  const context: LoadContext = { resolveSrc: async (src) => src, ensureFonts: (uses) => fonts.ensure(uses) }

  Object.assign(window, {
    __golden: {
      async generate(only: string | null) {
        const out = []
        const failures: string[] = []
        for (const [path, load] of Object.entries(modules)) {
          const file = path.slice(path.lastIndexOf('/') + 1, -3)
          if (only && file !== only) continue
          for (const design of (await load()).default) {
            try {
              const document = (await design.build()).build()
              const size = SIZES[design.size]
              if (document.width !== size.width || document.height !== size.height) throw new Error(`${design.slug}: size ${document.width}x${document.height} is not ${design.size}`)
              const round = JSON.parse(JSON.stringify(document)) as DoryDocument
              if (JSON.stringify(migrateDocument(structuredClone(round))) !== JSON.stringify(round)) throw new Error(`${design.slug}: the editor's loader changes the document`)
              const { build: _build, ...facts } = design
              out.push({ ...facts, file, document: round })
            } catch (error) {
              failures.push(`${design.slug}: ${error instanceof Error ? error.message : String(error)}`)
            }
          }
        }
        return { templates: out, failures }
      },
      async render(doc: DoryDocument, longSide: number, type: 'image/png' | 'image/webp', quality?: number) {
        const page = doc.pages[0]
        const size = pageSize(doc, page)
        const canvas = await renderPageToCanvas(page, size, context, { multiplier: longSide / Math.max(size.width, size.height) })
        const blob = await canvasToBlob(canvas, type, quality)
        return new Promise<string>((resolve) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result))
          reader.readAsDataURL(blob)
        })
      },
    },
  })
  document.title = 'ready'
}

void main().catch((error: unknown) => {
  document.title = `failed: ${error instanceof Error ? error.message : String(error)}`
})
