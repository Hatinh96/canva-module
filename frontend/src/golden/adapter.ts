/**
 * The Designer's `EditorAdapter`: the editor's only way out, pointed at the Golden CMS store (`api.ts`).
 * There is no guest mode and no sign-up: whoever opens the Designer is signed in to the CMS.
 */
import type { AssetRef, EditorAdapter } from '@/types/adapter'
import type { Page } from '@/types/api'
import { RevisionConflictError } from '@/features/editor/adapters/errors'
import { CmsError, type DesignStore } from './api'
import { catalogElements, catalogFonts, catalogTemplates, resolveCatalogSrc } from './catalog'
import { installOfflineApi } from './offline'
import { setMaxInlineDataBytes } from '@/editor/engine/assets'

// The parts of the editor that ask Doory's server directly are answered in the page (see `offline.ts`).
installOfflineApi()
// The CMS keeps a design of up to 1.5 MB, pictures included, until pictures go to the CMS library.
setMaxInlineDataBytes(420 * 1024)

/** The largest picture kept inside a design until pictures go to the CMS library: 300 KB. */
export const MAX_INLINE_IMAGE_BYTES = 300 * 1024
/** A thumbnail is sent at most this often; the CMS keeps the last one. */
const THUMBNAIL_INTERVAL_MS = 15_000

const emptyPage = <T>(): Page<T> => ({ count: 0, next: null, previous: null, results: [] })

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('Không đọc được tệp.'))
    reader.readAsDataURL(file)
  })
}

function imageSize(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight })
    image.onerror = () => reject(new Error('Tệp không phải là ảnh đọc được.'))
    image.src = url
  })
}

async function base64Of(blob: Blob): Promise<string> {
  const url = await readAsDataUrl(blob)
  return url.slice(url.indexOf(',') + 1)
}

export interface GoldenAdapterOptions {
  store: DesignStore
  designId: string
  getRevision(): number
  /** Called with the revision the CMS assigned after each save. */
  onRevision(revision: number): void
}

export function createGoldenAdapter({ store, designId, getRevision, onRevision }: GoldenAdapterOptions): EditorAdapter {
  let lastThumbnailAt = 0
  return {
    async save({ document, title, thumbnail }) {
      const now = Date.now()
      // The CMS takes PNG, JPEG or WebP and keeps the stored picture when a save carries none.
      const send = thumbnail && now - lastThumbnailAt >= THUMBNAIL_INTERVAL_MS && thumbnail.size <= 300 * 1024
      try {
        const design = await store.save(designId, getRevision(), { title, document, ...(send ? { thumbnail: await base64Of(thumbnail) } : {}) })
        if (send) lastThumbnailAt = now
        onRevision(design.revision)
        return { savedAt: now, revision: design.revision }
      } catch (error) {
        if (error instanceof CmsError && error.status === 409) throw new RevisionConflictError(null)
        throw error
      }
    },
    // Never a guest: the Designer opens for a CMS login only.
    requireAccount: async () => true,
    async uploadAsset(file, opts): Promise<AssetRef> {
      const name = opts?.name ?? (file instanceof File ? file.name : 'Ảnh')
      if (!file.type.startsWith('image/')) throw new Error('Bản thử Designer mới nhận ảnh (PNG, JPG, WebP, SVG).')
      if (file.size > MAX_INLINE_IMAGE_BYTES) throw new Error('Ảnh tối đa 300 KB trong bản thử. Thu nhỏ ảnh rồi thêm lại.')
      const url = await readAsDataUrl(file)
      const size = await imageSize(url)
      return { id: crypto.randomUUID(), url, thumbUrl: url, width: size.width, height: size.height, name, kind: file.type === 'image/svg+xml' ? 'svg' : 'image' }
    },
    // Pictures are inside the design, except the starter photos of a template, which are files of the catalogue.
    resolveSrc: async (src) => resolveCatalogSrc(src),
    services: {
      // The catalogues are static files shipped with the Designer (`catalog/`, see `catalog.ts`), not the CMS.
      fonts: catalogFonts,
      elements: catalogElements,
      templates: catalogTemplates,
      assets: { list: async () => emptyPage(), remove: async () => undefined },
      brand: null,
      stock: null,
      versions: null,
    },
  }
}
