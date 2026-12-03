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
import { libraryTakes, sendToLibrary } from './library'
import { listLibraryPictures, mediaSrc, resolveLibrarySrc } from './media'
import { libraryVideos, resolveLibraryVideoSrc } from './videos'

// The parts of the editor that ask Doory's server directly are answered in the page (see `offline.ts`).
installOfflineApi()
// The CMS keeps a design of up to 1.5 MB. A picture lives in the CMS library and the design holds its address;
// only a picture the library cannot take (SVG, GIF) or a login without a channel keeps a small copy inside.
setMaxInlineDataBytes(420 * 1024)

/** The largest picture kept inside a design when it cannot go to the library: 300 KB. */
export const MAX_INLINE_IMAGE_BYTES = 300 * 1024
/** The largest picture sent to the library from the editor: 25 MB (what the CMS reads back for a design). */
const MAX_LIBRARY_IMAGE_BYTES = 25 * 1024 * 1024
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
      if (!file.type.startsWith('image/')) throw new Error('Designer nhận ảnh PNG, JPG, WebP, GIF hoặc SVG.')
      const local = URL.createObjectURL(file)
      try {
        const size = await imageSize(local)
        // A photo goes into the library like any upload of the CMS, and the design keeps its address.
        if (libraryTakes(file) && file.size <= MAX_LIBRARY_IMAGE_BYTES) {
          try {
            const id = await sendToLibrary(store.advertiserId, file, name)
            return { id, url: mediaSrc(id), thumbUrl: mediaSrc(id), width: size.width, height: size.height, name, kind: 'image' }
          } catch (error) {
            // No channel to put it in (the CMS shows "Tất cả kênh"): a small picture can still stay inside the design.
            if (!(error instanceof CmsError && error.status === 400) || file.size > MAX_INLINE_IMAGE_BYTES) throw error
          }
        }
        if (file.size > MAX_INLINE_IMAGE_BYTES) throw new Error('Ảnh SVG, GIF tối đa 300 KB. Ảnh chụp lớn hơn: dùng PNG, JPG hoặc WebP.')
        const url = await readAsDataUrl(file)
        return { id: crypto.randomUUID(), url, thumbUrl: url, width: size.width, height: size.height, name, kind: file.type === 'image/svg+xml' ? 'svg' : 'image' }
      } finally {
        URL.revokeObjectURL(local)
      }
    },
    // A picture of the library is read through the CMS; the starter photos of a template are files of the catalogue.
    resolveSrc: async (src) => (await resolveLibrarySrc(store.advertiserId, src)) ?? (await resolveLibraryVideoSrc(store.advertiserId, src)) ?? resolveCatalogSrc(src),
    services: {
      // The catalogues are static files shipped with the Designer (`catalog/`, see `catalog.ts`), not the CMS.
      fonts: catalogFonts,
      elements: catalogElements,
      templates: catalogTemplates,
      // "Your images" is the CMS library; a file leaves the library from the CMS only, never from a design.
      assets: {
        list: async (query) => (query.kind && query.kind !== 'image' ? emptyPage() : listLibraryPictures(store.advertiserId, query.page ?? 1, query.q)),
        remove: async () => {
          throw new Error('Xóa tệp trong Kho tệp của CMS.')
        },
        canRemove: false,
      },
      // Videos are the library's clips (Kho tệp; an advertiser's Tệp của tôi), streamed from this origin.
      video: libraryVideos(store.advertiserId),
      // The brand kits of the organization (or of the advertiser), kept by the CMS (`brand.ts`).
      brand: store.brand,
      stock: null,
      versions: null,
    },
  }
}
