/**
 * Golden CMS Designer: the shell around the editor. Two screens, chosen by the address:
 *   /designer/                      the person's designs and the sizes to start from
 *   /designer/?id=<design id>       the editor on one design
 * `advertiser=<id>` (set by the CMS advertiser portal) keeps everything to that advertiser's own designs.
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { EditorAdapter, EditorHandle } from '@/types/adapter'
import type { DoryDocument } from '@/types/document'
import type { TemplateCategory, TemplateSummary } from '@/types/api'
import { migrateDocument } from '@/editor/engine/migrations'
import { createBlankDocument, newId } from '@/lib/document'
import { setExportSink } from '@/editor/engine/export/exporter'
import type { ExportFile } from '@/editor/engine/export/registry'
import { createGoldenAdapter } from './adapter'
import { channelsToChoose, libraryTakes, sendToLibrary, type Channel } from './library'
import { CmsError, createCmsStore, createMemoryStore, type DesignStore, type DesignSummary } from './api'
import { isEmbedded, isFlushRequest, saveNews, tell } from './embed'
import { takeWallExport, type WallExport } from './wall'
import { linkPlaylist, linkedDesign, measureProgramAssets, playlistOfDesign, programToDocument, takeImportRequest } from './importProgram'
import { resolveLibrarySrc } from './media'
import { resolveLibraryVideoSrc } from './videos'
import { catalogTemplates } from './catalog'
import { ago, copyTitle, findDesigns, newestFirst } from './home'
import { blend } from './blend'
import { openDesign } from './openDesign'
import { WIDGET_PAGE_COLOUR, isWidgetKind, widgetDoc, widgetLabel, type WidgetKind } from './widgets'
import './designer.css'

// Bảng riêng của Golden (Bố cục vùng, Tiện ích) đăng ký sau các bảng có sẵn, cùng lúc trình biên tập được nạp.
const EditorApp = lazy(() => import('@/editor').then(async (m) => (await import('./ZonesPanel'), await import('./WidgetsPanel'), { default: m.EditorApp })))

/** Sizes of the screens Golden CMS plays on, then the common social formats. */
const SIZES: { label: string; hint: string; width: number; height: number }[] = [
  { label: 'Màn ngang', hint: 'Full HD', width: 1920, height: 1080 },
  { label: 'Màn dọc', hint: 'Full HD', width: 1080, height: 1920 },
  { label: 'Màn ngang 2K', hint: 'QHD', width: 2560, height: 1440 },
  { label: 'Màn dọc 2K', hint: 'QHD', width: 1440, height: 2560 },
  { label: 'Màn ngang 4K', hint: 'UHD', width: 3840, height: 2160 },
  { label: 'Màn dọc 4K', hint: 'UHD', width: 2160, height: 3840 },
  { label: 'Vuông', hint: 'Mạng xã hội', width: 1080, height: 1080 },
  { label: 'Dọc 4:5', hint: 'Mạng xã hội', width: 1080, height: 1350 },
]

/** A design is at least a thumbnail and at most an 8K screen on its long side. */
const MIN_SIDE = 100
const MAX_SIDE = 7680

const params = new URLSearchParams(location.search)
const advertiserId = params.get('advertiser')
const store: DesignStore = import.meta.env.DEV && params.has('mock') ? createMemoryStore(advertiserId) : createCmsStore(advertiserId)

/** Trang Tiện ích của CMS mở Thiết kế với `widget=<loại>`: một thiết kế mới có sẵn khối đó, chỉ tạo một lần. */
let widgetAsked: WidgetKind | null = isWidgetKind(params.get('widget')) ? (params.get('widget') as WidgetKind) : null

function address(id: string | null): string {
  const next = new URLSearchParams(location.search)
  next.delete('widget')
  if (id) next.set('id', id)
  else next.delete('id')
  const query = next.toString()
  return location.pathname + (query ? `?${query}` : '')
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : 'Có lỗi xảy ra.')

/** Inside the CMS page, which draws the logo, the title and the menus: the Designer draws no mark of its own. */
const embedded = isEmbedded()

/** The page title, only when the Designer runs alone (the in-memory trial of development). */
function Title() {
  return embedded ? null : <h1 className="gd-title">Thiết kế</h1>
}

function Thumb({ design }: { design: DesignSummary }) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!design.hasThumbnail) return
    let made: string | null = null
    let gone = false
    void store.thumbnail(design.id).then((picture) => {
      if (gone) {
        if (picture) URL.revokeObjectURL(picture)
        return
      }
      made = picture
      setUrl(picture)
    })
    return () => {
      gone = true
      if (made) URL.revokeObjectURL(made)
    }
  }, [design.id, design.hasThumbnail, design.revision])
  return <span className="gd-thumb">{url && <img src={url} alt="" />}</span>
}

/** The largest picture the CMS keeps for a design (the column's check). */
const MAX_THUMBNAIL = 300_000

/** A picture as base64 (what `create` takes), or nothing when it is empty or too large for the CMS. */
async function base64Of(picture: Blob | null): Promise<string | undefined> {
  if (!picture || picture.size === 0 || picture.size > MAX_THUMBNAIL) return undefined
  const bytes = new Uint8Array(await picture.arrayBuffer())
  let text = ''
  for (let at = 0; at < bytes.length; at += 0x8000) text += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
  return btoa(text)
}

/** The picture at an address of this site (a template's), or nothing when it cannot be read. */
async function fetched(url: string): Promise<Blob | null> {
  try {
    const response = await fetch(url)
    return response.ok ? await response.blob() : null
  } catch {
    return null
  }
}

const ORIENTATIONS: { value: '' | 'landscape' | 'portrait' | 'square'; label: string }[] = [
  { value: '', label: 'Tất cả' },
  { value: 'landscape', label: 'Ngang' },
  { value: 'portrait', label: 'Dọc' },
  { value: 'square', label: 'Vuông' },
]
const TEMPLATE_PAGE = 24
/** The kinds of template shown before "+N loại", and how many tints their tiles cycle through. */
const KINDS_SHOWN = 10
const HUES = 6

/** The catalogue's templates on the home page: pick one and a design starts from it. */
function Templates({ q, disabled, use }: { q: string; disabled: boolean; use(template: TemplateSummary): void }) {
  const [categories, setCategories] = useState<TemplateCategory[]>([])
  const [category, setCategory] = useState('')
  const [orientation, setOrientation] = useState<(typeof ORIENTATIONS)[number]['value']>('')
  const [pages, setPages] = useState(1)
  const [found, setFound] = useState<{ rows: TemplateSummary[]; count: number } | null>(null)
  const [failed, setFailed] = useState(false)
  // One picture per kind, peeking out of its tile: the kind's first template.
  const [samples, setSamples] = useState<Record<string, string>>({})
  const [allKinds, setAllKinds] = useState(false)
  useEffect(() => {
    let gone = false
    void catalogTemplates.categories().then(async (rows) => {
      const kinds = rows.filter((row) => row.template_count > 0)
      if (gone) return
      setCategories(kinds)
      const pictures: Record<string, string> = {}
      for (const kind of kinds) {
        const first = (await catalogTemplates.list({ category: kind.slug, page_size: 1 })).results[0]
        if (first?.thumbnail_url) pictures[kind.slug] = first.thumbnail_url
      }
      if (!gone) setSamples(pictures)
    }, () => {})
    return () => {
      gone = true
    }
  }, [])
  useEffect(() => setPages(1), [q, category, orientation])
  useEffect(() => {
    let gone = false
    catalogTemplates.list({ q: q || undefined, category: category || undefined, orientation: orientation || undefined, page_size: 100 }).then(
      async (first) => {
        // The catalogue answers at most 100 a page: read on until this many are in hand.
        const rows = [...first.results]
        for (let page = 2; rows.length < Math.min(first.count, pages * TEMPLATE_PAGE); page++) rows.push(...(await catalogTemplates.list({ q: q || undefined, category: category || undefined, orientation: orientation || undefined, page_size: 100, page })).results)
        if (gone) return
        setFound({ rows: rows.slice(0, pages * TEMPLATE_PAGE), count: first.count })
        setFailed(false)
      },
      () => !gone && setFailed(true),
    )
    return () => {
      gone = true
    }
  }, [q, category, orientation, pages])
  if (failed) return null
  return (
    <section aria-label="Mẫu">
      <div className="gd-row">
        <h2>Mẫu{found ? <small> {found.count}</small> : null}</h2>
        <div className="gd-seg" role="group" aria-label="Chiều của mẫu">
          {ORIENTATIONS.map((item) => (
            <button key={item.value} type="button" aria-pressed={orientation === item.value} onClick={() => setOrientation(item.value)}>{item.label}</button>
          ))}
        </div>
      </div>
      <div className="gd-kinds" role="group" aria-label="Loại mẫu">
        <button type="button" data-hue="0" aria-pressed={category === ''} onClick={() => setCategory('')}><b>Tất cả</b></button>
        {(allKinds ? categories : categories.slice(0, KINDS_SHOWN)).map((row, index) => (
          <button key={row.slug} type="button" data-hue={(index + 1) % HUES} aria-pressed={category === row.slug} title={`${row.template_count} mẫu`} onClick={() => setCategory(row.slug)}>
            <b>{row.name}</b>
            {samples[row.slug] && <img src={samples[row.slug]} alt="" loading="lazy" />}
          </button>
        ))}
        {categories.length > KINDS_SHOWN && (
          <button type="button" className="gd-kinds-more" aria-expanded={allKinds} onClick={() => setAllKinds((shown) => !shown)}><b>{allKinds ? 'Thu gọn' : `+${categories.length - KINDS_SHOWN} loại`}</b></button>
        )}
      </div>
      {found && found.rows.length === 0 ? (
        <p className="gd-muted">Không có mẫu hợp.</p>
      ) : (
        <ul className="gd-grid">
          {found?.rows.map((template) => (
            <li key={template.id}>
              <button type="button" className="gd-card" disabled={disabled} title={`Dùng mẫu ${template.title}`} onClick={() => use(template)}>
                <span className="gd-thumb">{template.thumbnail_url && <img src={template.thumbnail_url} alt="" loading="lazy" />}</span>
                <b>{template.title}</b>
                <small>{template.category?.name ?? 'Mẫu'} · {template.width} × {template.height}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
      {found && found.rows.length < found.count && (
        <p className="gd-more"><button type="button" onClick={() => setPages((n) => n + 1)}>Xem thêm {Math.min(TEMPLATE_PAGE, found.count - found.rows.length)} mẫu</button></p>
      )}
    </section>
  )
}

function Home({ open }: { open(id: string): void }) {
  const [designs, setDesigns] = useState<DesignSummary[] | null>(null)
  const [max, setMax] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')
  const [all, setAll] = useState(false)
  const [menu, setMenu] = useState<string | null>(null)
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null)
  const [now] = useState(() => Date.now())

  // Counts the reads: a delete, a rename or a copy asks for the list again.
  const [read, setRead] = useState(0)
  useEffect(() => {
    let gone = false
    store.list().then(
      (answer) => {
        if (gone) return
        setDesigns(newestFirst(answer.designs))
        setMax(answer.limits.maxDesigns)
        setError('')
      },
      (e) => !gone && setError(messageOf(e)),
    )
    return () => {
      gone = true
    }
  }, [read])
  // A click anywhere else closes the card's menu.
  useEffect(() => {
    if (!menu) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !(event.target as Element | null)?.closest?.('.gd-menu, .gd-dots')) setMenu(null)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [menu])

  /** One change at a time; a refusal is shown and the page stays usable. */
  async function run(work: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    try {
      await work()
    } catch (e) {
      setError(messageOf(e))
    } finally {
      setBusy(false)
    }
  }
  // "Sửa bố cục" của một danh sách phát trong CMS: mở thiết kế đã làm cho nó, hoặc chuyển bố cục cũ thành thiết kế mới.
  const imported = useRef(false)
  useEffect(() => {
    if (imported.current) return
    imported.current = true
    const request = takeImportRequest()
    const kind = widgetAsked
    widgetAsked = null
    if (!request && kind) {
      void run(async () => {
        const size = { width: Number(params.get('w')) || 1920, height: Number(params.get('h')) || 1080 }
        const document = createBlankDocument(size.width, size.height)
        // Nền tối thay cho nội dung đang phát: khối chữ trắng đọc được như trên màn.
        document.pages[0] = { ...document.pages[0], background: { type: 'solid', color: WIDGET_PAGE_COLOUR }, objects: [widgetDoc(kind, { width: document.width, height: document.height }, newId())] }
        open((await store.create({ title: `Tiện ích · ${widgetLabel[kind]}`, document })).design.id)
      })
      return
    }
    if (!request) return
    void run(async () => {
      const linked = request.playlistId ? linkedDesign(request.playlistId) : null
      if (linked) {
        const found = await store.get(linked).then(
          () => true,
          () => false,
        )
        if (found) return open(linked)
      }
      const sizes = await measureProgramAssets(request.program, request.assets, (src) => resolveLibrarySrc(store.advertiserId, src) ?? resolveLibraryVideoSrc(store.advertiserId, src))
      const made = programToDocument(request.program, sizes)
      const design = (await store.create({ title: request.playlistName || made.title, document: made.document })).design
      if (request.playlistId) linkPlaylist(request.playlistId, design.id, request.playlistName || made.title)
      open(design.id)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const start = (title: string, width: number, height: number) =>
    run(async () => open((await store.create({ title, document: createBlankDocument(width, height) })).design.id))
  const useTemplate = (template: TemplateSummary) =>
    run(async () => {
      // The template's own picture stands for the new design until its first save draws one.
      const [detail, thumbnail] = await Promise.all([catalogTemplates.get(template.slug), template.thumbnail_url ? fetched(template.thumbnail_url).then(base64Of) : undefined])
      open((await store.create({ title: template.title, document: migrateDocument(detail.document), thumbnail })).design.id)
    })
  const remove = (design: DesignSummary) => {
    setMenu(null)
    if (!window.confirm(`Xóa "${design.title}"? Không khôi phục được.`)) return
    void run(async () => {
      await store.remove(design.id)
      setRead((n) => n + 1)
    })
  }
  const copy = (design: DesignSummary) => {
    setMenu(null)
    void run(async () => {
      const [current, thumbnail] = await Promise.all([store.get(design.id), store.picture(design.id).then(base64Of)])
      await store.create({ title: copyTitle(current.design.title), document: current.document, thumbnail })
      setRead((n) => n + 1)
    })
  }
  const rename = () => {
    const asked = renaming
    setRenaming(null)
    const title = asked?.title.trim()
    if (!asked || !title || title === designs?.find((design) => design.id === asked.id)?.title) return
    void run(async () => {
      const current = await store.get(asked.id)
      await store.save(asked.id, current.design.revision, { title, document: current.document })
      setRead((n) => n + 1)
    })
  }

  const full = designs !== null && max > 0 && designs.length >= max
  const fullNote = 'Đã đủ số thiết kế: xóa bớt để tạo thêm.'
  // "Thiết kế cho màn này" in the CMS opens the Designer with the screen's own resolution (`w`, `h`).
  const [custom, setCustom] = useState(() => {
    const asked = (name: string, otherwise: string) => (/^\d{3,5}$/.test(params.get(name) ?? '') ? (params.get(name) as string) : otherwise)
    return { width: asked('w', '1920'), height: asked('h', '1080') }
  })
  const forScreen = params.has('w') && params.has('h')
  const [customOpen, setCustomOpen] = useState(forScreen)
  const side = (text: string) => (/^\d{1,5}$/.test(text.trim()) ? Number(text.trim()) : NaN)
  const customWidth = side(custom.width)
  const customHeight = side(custom.height)
  const customOk = [customWidth, customHeight].every((n) => n >= MIN_SIDE && n <= MAX_SIDE)

  const searching = q.trim() !== ''
  const mine = designs ? findDesigns(designs, q) : []
  // Without a search the page shows the newest row of designs; "Tất cả" unfolds the rest.
  const folded = !searching && !all
  return (
    <main className="gd-home">
      <header className="gd-head">
        <Title />
        <label className="gd-search">
          <span aria-hidden="true">⌕</span>
          <input type="search" aria-label="Tìm thiết kế và mẫu" placeholder="Tìm thiết kế, mẫu…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        {designs !== null && max > 0 && <span className="gd-count" title={`Tối đa ${max} thiết kế`}>{designs.length}/{max}</span>}
      </header>
      {error && <p className="gd-alert" role="alert">{error}</p>}
      {!searching && (
        <section aria-label="Tạo thiết kế">
          <h2>Tạo mới</h2>
          <div className="gd-sizes">
            {SIZES.map((size, index) => (
              <button key={size.label} type="button" data-hue={index % HUES} disabled={busy || full} title={full ? fullNote : `${size.label} · ${size.hint} · ${size.width} × ${size.height} px`} onClick={() => void start(size.label, size.width, size.height)}>
                <span className="gd-shape" style={{ aspectRatio: `${size.width} / ${size.height}` }} data-tall={size.height > size.width ? '' : undefined} aria-hidden="true" />
                <b>{size.label}</b>
                <small>{size.width} × {size.height}</small>
              </button>
            ))}
            <button type="button" aria-expanded={customOpen} title="Tự nhập chiều rộng và chiều cao" onClick={() => setCustomOpen((shown) => !shown)}>
              <span className="gd-shape gd-shape-any" aria-hidden="true">+</span>
              <b>{forScreen ? 'Cỡ của màn' : 'Cỡ khác'}</b>
              <small>{customOk ? `${customWidth} × ${customHeight}` : 'Tự nhập'}</small>
            </button>
          </div>
          {customOpen && (
            <form
              className="gd-custom"
              onSubmit={(event) => {
                event.preventDefault()
                if (customOk) void start('', customWidth, customHeight)
              }}
            >
              <input aria-label="Rộng (px)" title="Rộng (px)" inputMode="numeric" maxLength={5} value={custom.width} onChange={(e) => setCustom({ ...custom, width: e.target.value })} />
              <span aria-hidden="true">×</span>
              <input aria-label="Cao (px)" title="Cao (px)" inputMode="numeric" maxLength={5} value={custom.height} onChange={(e) => setCustom({ ...custom, height: e.target.value })} />
              <span>px</span>
              <button type="button" className="gd-swap" title="Đổi ngang ↔ dọc" aria-label="Đổi ngang và dọc" onClick={() => setCustom({ width: custom.height, height: custom.width })}>⇄</button>
              <button type="submit" disabled={busy || full || !customOk} title={full ? fullNote : customOk ? 'Tạo thiết kế cỡ này' : `Mỗi cạnh từ ${MIN_SIDE} đến ${MAX_SIDE} px`}>Tạo</button>
            </form>
          )}
        </section>
      )}
      <section aria-label="Thiết kế của tôi">
        <div className="gd-row">
          <h2>{searching ? 'Thiết kế của tôi' : 'Gần đây'}{searching && designs ? <small> {mine.length}</small> : null}</h2>
          {!searching && designs !== null && designs.length > 1 && (
            <button type="button" className="gd-link" aria-expanded={all} onClick={() => setAll((shown) => !shown)}>{all ? 'Thu gọn' : `Tất cả ${designs.length}`}</button>
          )}
        </div>
        {designs === null ? (
          !error && <p className="gd-muted" role="status">Đang đọc…</p>
        ) : mine.length === 0 ? (
          <p className="gd-muted">{searching ? 'Không có thiết kế hợp.' : 'Chưa có thiết kế. Chọn một cỡ hoặc một mẫu để bắt đầu.'}</p>
        ) : (
          <ul className="gd-grid" data-folded={folded ? '' : undefined}>
            {mine.map((design) => (
              <li key={design.id}>
                {renaming?.id === design.id ? (
                  <form className="gd-card" onSubmit={(event) => { event.preventDefault(); rename() }}>
                    <Thumb design={design} />
                    <input autoFocus aria-label="Tên thiết kế" maxLength={120} value={renaming.title} onChange={(e) => setRenaming({ id: design.id, title: e.target.value })} onBlur={rename} onKeyDown={(e) => e.key === 'Escape' && setRenaming(null)} />
                    <small>Enter để lưu · Esc để bỏ</small>
                  </form>
                ) : (
                  <button type="button" className="gd-card" title={`Mở ${design.title}`} onClick={() => open(design.id)}>
                    <Thumb design={design} />
                    <b>{design.title}</b>
                    <small>{ago(design.updatedAt, now)} · {design.width} × {design.height}{design.pageCount > 1 ? ` · ${design.pageCount} trang` : ''}</small>
                  </button>
                )}
                <button type="button" className="gd-dots" aria-label={`Thao tác với ${design.title}`} aria-expanded={menu === design.id} title="Đổi tên, nhân bản, xóa" disabled={busy} onClick={() => setMenu(menu === design.id ? null : design.id)}>⋯</button>
                {menu === design.id && (
                  <div className="gd-menu" role="menu">
                    <button type="button" role="menuitem" onClick={() => { setMenu(null); setRenaming({ id: design.id, title: design.title }) }}>Đổi tên</button>
                    <button type="button" role="menuitem" disabled={full} title={full ? fullNote : undefined} onClick={() => copy(design)}>Nhân bản</button>
                    <button type="button" role="menuitem" className="gd-danger" onClick={() => remove(design)}>Xóa</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <Templates q={q.trim()} disabled={busy || full} use={(template) => void useTemplate(template)} />
      <footer className="gd-credit">
        Trình thiết kế dựa trên Doory by Siam, creator and maintainer of Doory, <a href="https://github.com/shaongitbd/doory" target="_blank" rel="noreferrer">https://github.com/shaongitbd/doory</a>
      </footer>
    </main>
  )
}

function Editor({ id, back }: { id: string; back(): void }) {
  // A reload after a conflict opens the stored design afresh: a new session, a new editor.
  const [attempt, setAttempt] = useState(0)
  return <Session key={`${id}:${attempt}`} id={id} back={back} reload={() => setAttempt((n) => n + 1)} />
}

function Session({ id, back, reload }: { id: string; back(): void; reload(): void }) {
  const [loaded, setLoaded] = useState<{ document: DoryDocument; revision: number; adapter: EditorAdapter } | null>(null)
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const editor = useRef<EditorHandle>(null)

  useEffect(() => {
    let gone = false
    // The revision the CMS holds, moved on by every save of this session.
    let revision = 0
    store.get(id).then(
      (answer) => {
        if (gone) return
        revision = answer.design.revision
        setTitle(answer.design.title)
        openTitle = answer.design.title
        openDesign.id = id
        openDesign.title = answer.design.title
        setLoaded({
          document: answer.document,
          revision,
          adapter: createGoldenAdapter({ store, designId: id, getRevision: () => revision, onRevision: (next) => void (revision = next) }),
        })
      },
      (e) => !gone && setError(e instanceof CmsError && e.status === 404 ? 'Không tìm thấy thiết kế này.' : messageOf(e)),
    )
    return () => {
      gone = true
      if (openDesign.id === id) openDesign.id = ''
    }
  }, [id])

  // The CMS page is about to show another page: store the last change first, then say it is stored.
  useEffect(() => {
    if (!embedded) return
    const flush = (event: MessageEvent) => {
      if (!isFlushRequest(event)) return
      const handle = editor.current
      if (!handle?.isDirty()) return tell({ dirty: false, busy: false, stuck: false })
      handle.saveNow().catch(() => tell({ dirty: true, busy: false, stuck: true }))
    }
    window.addEventListener('message', flush)
    return () => window.removeEventListener('message', flush)
  }, [])

  async function leave() {
    // Nothing is lost on the way out: a change still waiting for the autosave is stored first.
    try {
      if (editor.current?.isDirty()) await editor.current.saveNow()
    } catch {
      if (!window.confirm('Chưa lưu được thay đổi cuối. Vẫn thoát?')) return
    }
    back()
  }

  if (error) {
    return (
      <main className="gd-home">
        <header className="gd-head"><Title /></header>
        <p className="gd-alert" role="alert">{error}</p>
        <p><button type="button" className="gd-link" onClick={back}>← Thiết kế của tôi</button></p>
      </main>
    )
  }
  if (!loaded) return <p className="gd-loading" role="status">Đang mở thiết kế…</p>
  return (
    <Suspense fallback={<p className="gd-loading" role="status">Đang mở trình thiết kế…</p>}>
      <EditorApp
        ref={editor}
        document={loaded.document}
        meta={{ id, title, mode: 'account', revision: loaded.revision }}
        adapter={loaded.adapter}
        onTitleChange={(next) => {
          setTitle(next)
          openTitle = next
          openDesign.title = next
        }}
        // The CMS page asks before leaving (another page, another channel, closing the tab) while a change is unsaved.
        onSaveStateChange={(state) => tell(saveNews(state.status))}
        onConflictResolve={(choice) => {
          if (choice === 'reload') reload()
          else {
            const current = editor.current?.getDocument()
            if (current) void store.create({ title: `${title} (bản sao)`, document: current }).then((made) => location.assign(address(made.design.id)), (e) => setError(messageOf(e)))
          }
        }}
        topBarStart={
          <button type="button" className="gd-back" title="Về danh sách thiết kế" onClick={() => void leave()}>
            ← Thiết kế
          </button>
        }
      />
    </Suspense>
  )
}

/** The title of the design open in this tab: the name its exports get in the CMS library. */
let openTitle = ''

/** The library name of an exported file: the design's title, Vietnamese kept, numbered when a page export gives several. */
export function libraryName(filename: string, title: string, index: number, count: number): string {
  const extension = /\.[a-z0-9]{1,5}$/i.exec(filename)?.[0] ?? ''
  const base = title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100) || 'Thiết kế'
  return `${count > 1 ? `${base} (${index + 1})` : base}${extension.toLowerCase()}`
}

/** Where the CMS keeps what this login makes: the staff's library, or an advertiser's own files. */
const LIBRARY = advertiserId ? 'Tệp của tôi' : 'Kho tệp'

/**
 * After an export: the files go into the CMS library (ready to put on screens) or to the computer.
 * The library takes PNG, JPG, WebP, MP4 and WebM; a PDF, SVG, GIF or ZIP can only be downloaded.
 */
function Exported({ files, download, close, wall }: { files: readonly ExportFile[]; download(): void; close(): void; wall: WallExport | null }) {
  const [state, setState] = useState<{ step: 'ask' } | { step: 'sending'; done: number; fraction: number } | { step: 'done'; assets: string[] } | { step: 'failed'; message: string }>({ step: 'ask' })
  const fit = files.filter((file) => libraryTakes(file.blob))
  const [playlist] = useState(() => playlistOfDesign(new URLSearchParams(location.search).get('id')))
  // With "Tất cả kênh" selected in the CMS the file still goes into one channel: the person picks it here.
  const [channels, setChannels] = useState<Channel[]>([])
  const [channel, setChannel] = useState('')
  useEffect(() => {
    if (advertiserId) return
    let gone = false
    void channelsToChoose().then((found) => {
      if (gone) return
      setChannels(found)
      if (found.length === 1) setChannel(found[0].id)
    })
    return () => {
      gone = true
    }
  }, [])
  const needChannel = channels.length > 0 && !channel
  async function send() {
    try {
      const assets: string[] = []
      for (const [index, file] of fit.entries()) {
        setState({ step: 'sending', done: index, fraction: 0 })
        assets.push(await sendToLibrary(advertiserId, file.blob, wall ? libraryName(file.filename, `${openTitle} · ô ${index + 1}`, 0, 1) : libraryName(file.filename, openTitle, index, fit.length), (fraction) => setState({ step: 'sending', done: index, fraction }), channel || null))
      }
      setState({ step: 'done', assets })
      tell({ library: fit.length })
    } catch (e) {
      setState({ step: 'failed', message: messageOf(e) })
    }
  }
  const busy = state.step === 'sending'
  return (
    <div className="gd-veil" role="presentation">
      <div className="gd-dialog" role="dialog" aria-modal="true" aria-label="Tệp đã xuất">
        <h2>{wall ? `Màn ghép ${wall.columns} × ${wall.rows}: ${files.length} ô` : files.length === 1 ? files[0].filename : `${files.length} tệp đã xuất`}</h2>
        {state.step === 'sending' && <p role="status">Đang lưu vào {LIBRARY}… {fit.length > 1 ? `${state.done + 1}/${fit.length} · ` : ''}{Math.round(state.fraction * 100)}%</p>}
        {state.step === 'done' && <p role="status">Đã lưu vào {LIBRARY}{embedded ? '.' : '. Mở CMS để phát lên màn.'}</p>}
        {state.step === 'failed' && <p className="gd-alert" role="alert">{state.message}</p>}
        {channels.length > 1 && state.step !== 'done' && (
          <label className="gd-field">
            Kênh
            <select value={channel} disabled={busy} onChange={(e) => setChannel(e.target.value)}>
              <option value="">Chọn kênh…</option>
              {channels.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
        )}
        <div className="gd-actions">
          {state.step !== 'done' && (
            <button type="button" className="gd-primary" disabled={busy || fit.length === 0 || needChannel} title={needChannel ? 'Chọn kênh để lưu tệp' : fit.length === 0 ? `${LIBRARY} nhận PNG, JPG, WebP, MP4, WebM.` : fit.length < files.length ? `${fit.length}/${files.length} tệp hợp với ${LIBRARY}` : undefined} onClick={() => void send()}>
              Lưu vào {LIBRARY}
            </button>
          )}
          {/* Staff: the saved files go straight on to screens through the CMS's own send window, or into a new playlist. */}
          {state.step === 'done' && embedded && !advertiserId && wall && state.assets.length === wall.columns * wall.rows && (
            <button type="button" className="gd-primary" title="Chọn màn nhận từng ô rồi gửi" onClick={() => tell({ open: 'wall', assets: state.assets, columns: wall.columns, rows: wall.rows, name: wall.name, durationMs: wall.durationMs })}>
              Chọn màn cho từng ô
            </button>
          )}
          {state.step === 'done' && embedded && !advertiserId && !wall && playlist && (
            <button type="button" className="gd-primary" title="Mở danh sách phát này với tệp vừa lưu làm bản mới" onClick={() => tell({ open: 'program', assets: state.assets, playlistId: playlist.playlistId })}>
              Cập nhật “{playlist.name || 'danh sách phát'}”
            </button>
          )}
          {state.step === 'done' && embedded && !advertiserId && !wall && (
            <>
              <button type="button" className={playlist ? undefined : 'gd-primary'} title="Chọn màn rồi phát tệp vừa lưu" onClick={() => tell({ open: 'play', assets: state.assets })}>
                Phát lên màn
              </button>
              <button type="button" title="Tạo danh sách phát có tệp vừa lưu" onClick={() => tell({ open: 'program', assets: state.assets })}>
                Tạo danh sách phát
              </button>
            </>
          )}
          {state.step === 'done' && embedded && (
            <button type="button" className={advertiserId ? 'gd-primary' : undefined} onClick={() => tell({ open: 'library' })}>
              Mở {LIBRARY}
            </button>
          )}
          {state.step !== 'done' && <button type="button" disabled={busy} onClick={download}>Tải về máy</button>}
          <button type="button" disabled={busy} onClick={close}>Đóng</button>
        </div>
      </div>
    </div>
  )
}

export function DesignerApp() {
  const [id, setId] = useState(() => new URLSearchParams(location.search).get('id'))
  const [exported, setExported] = useState<{ files: readonly ExportFile[]; download(): void; wall: WallExport | null } | null>(null)
  useEffect(() => {
    setExportSink((files, download) => setExported({ files, download, wall: takeWallExport(files) }))
    return () => setExportSink(null)
  }, [])
  useEffect(() => {
    const onPop = () => setId(new URLSearchParams(location.search).get('id'))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  // The CMS page keeps its own address (#designer/<id>) and hides its title while a design is open.
  useEffect(() => {
    // The list takes the CMS page's look (its ground, its light or dark colours); the editor keeps its own.
    blend(embedded && !id)
    tell(id ? { view: 'editor', id } : { view: 'home' })
    if (!id) tell({ dirty: false, busy: false, stuck: false })
  }, [id])
  const go = (next: string | null) => {
    history.pushState(null, '', address(next))
    setId(next)
  }
  return (
    <>
      {id ? <Editor id={id} back={() => go(null)} /> : <Home open={go} />}
      {exported && <Exported files={exported.files} download={exported.download} wall={exported.wall} close={() => setExported(null)} />}
    </>
  )
}
