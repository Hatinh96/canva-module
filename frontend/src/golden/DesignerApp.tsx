/**
 * Golden CMS Designer: the shell around the editor. Two screens, chosen by the address:
 *   /designer/                      the person's designs and the sizes to start from
 *   /designer/?id=<design id>       the editor on one design
 * `advertiser=<id>` (set by the CMS advertiser portal) keeps everything to that advertiser's own designs.
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { EditorAdapter, EditorHandle } from '@/types/adapter'
import type { DoryDocument } from '@/types/document'
import { createBlankDocument } from '@/lib/document'
import { setExportSink } from '@/editor/engine/export/exporter'
import type { ExportFile } from '@/editor/engine/export/registry'
import { createGoldenAdapter } from './adapter'
import { channelsToChoose, libraryTakes, sendToLibrary, type Channel } from './library'
import { CmsError, createCmsStore, createMemoryStore, type DesignStore, type DesignSummary } from './api'
import { isEmbedded, isFlushRequest, saveNews, tell } from './embed'
import { takeWallExport, type WallExport } from './wall'
import './designer.css'

// Bảng riêng của Golden (Bố cục vùng) đăng ký sau các bảng có sẵn, cùng lúc trình biên tập được nạp.
const EditorApp = lazy(() => import('@/editor').then(async (m) => (await import('./ZonesPanel'), { default: m.EditorApp })))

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

function address(id: string | null): string {
  const next = new URLSearchParams(location.search)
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
  return <span className="gd-thumb" style={{ aspectRatio: `${design.width} / ${design.height}` }}>{url && <img src={url} alt="" />}</span>
}

function Home({ open }: { open(id: string): void }) {
  const [designs, setDesigns] = useState<DesignSummary[] | null>(null)
  const [max, setMax] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Counts the reads: a delete asks for the list again.
  const [read, setRead] = useState(0)
  useEffect(() => {
    let gone = false
    store.list().then(
      (answer) => {
        if (gone) return
        setDesigns(answer.designs)
        setMax(answer.limits.maxDesigns)
        setError('')
      },
      (e) => !gone && setError(messageOf(e)),
    )
    return () => {
      gone = true
    }
  }, [read])

  async function start(width: number, height: number) {
    if (busy) return
    setBusy(true)
    try {
      const made = await store.create({ title: '', document: createBlankDocument(width, height) })
      open(made.design.id)
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }
  async function remove(design: DesignSummary) {
    if (busy || !window.confirm(`Xóa "${design.title}"? Không khôi phục được.`)) return
    setBusy(true)
    try {
      await store.remove(design.id)
      setRead((n) => n + 1)
    } catch (e) {
      setError(messageOf(e))
    } finally {
      setBusy(false)
    }
  }

  const full = designs !== null && max > 0 && designs.length >= max
  // "Thiết kế cho màn này" in the CMS opens the Designer with the screen's own resolution (`w`, `h`).
  const [custom, setCustom] = useState(() => {
    const asked = (name: string, otherwise: string) => (/^\d{3,5}$/.test(params.get(name) ?? '') ? (params.get(name) as string) : otherwise)
    return { width: asked('w', '1920'), height: asked('h', '1080') }
  })
  const forScreen = params.has('w') && params.has('h')
  const side = (text: string) => (/^\d{1,5}$/.test(text.trim()) ? Number(text.trim()) : NaN)
  const customWidth = side(custom.width)
  const customHeight = side(custom.height)
  const customOk = [customWidth, customHeight].every((n) => n >= MIN_SIDE && n <= MAX_SIDE)
  return (
    <main className="gd-home">
      <header className="gd-head">
        <Title />
        {designs !== null && max > 0 && <span className="gd-count" title={`Tối đa ${max} thiết kế`}>{designs.length}/{max}</span>}
      </header>
      {error && <p className="gd-alert" role="alert">{error}</p>}
      <section aria-label="Tạo thiết kế">
        <h2>Tạo mới</h2>
        <div className="gd-sizes">
          {SIZES.map((size) => (
            <button key={size.label} type="button" disabled={busy || full} title={full ? 'Đã đủ số thiết kế: xóa bớt để tạo thêm.' : `${size.width} × ${size.height} px`} onClick={() => void start(size.width, size.height)}>
              <span className="gd-shape" style={{ aspectRatio: `${size.width} / ${size.height}` }} aria-hidden="true" />
              <b>{size.label}</b>
              <small>{size.width} × {size.height}</small>
            </button>
          ))}
        </div>
        <form
          className="gd-custom"
          onSubmit={(event) => {
            event.preventDefault()
            if (customOk) void start(customWidth, customHeight)
          }}
        >
          <b>{forScreen ? 'Cỡ của màn' : 'Tự nhập'}</b>
          <input aria-label="Rộng (px)" title="Rộng (px)" inputMode="numeric" maxLength={5} value={custom.width} onChange={(e) => setCustom({ ...custom, width: e.target.value })} />
          <span aria-hidden="true">×</span>
          <input aria-label="Cao (px)" title="Cao (px)" inputMode="numeric" maxLength={5} value={custom.height} onChange={(e) => setCustom({ ...custom, height: e.target.value })} />
          <span>px</span>
          <button type="button" className="gd-swap" title="Đổi ngang ↔ dọc" aria-label="Đổi ngang và dọc" onClick={() => setCustom({ width: custom.height, height: custom.width })}>⇄</button>
          <button type="submit" disabled={busy || full || !customOk} title={customOk ? 'Tạo thiết kế cỡ này' : `Mỗi cạnh từ ${MIN_SIDE} đến ${MAX_SIDE} px`}>Tạo</button>
        </form>
      </section>
      <section aria-label="Thiết kế của tôi">
        <h2>Thiết kế của tôi</h2>
        {designs === null ? (
          !error && <p className="gd-muted" role="status">Đang đọc…</p>
        ) : designs.length === 0 ? (
          <p className="gd-muted">Chưa có thiết kế.</p>
        ) : (
          <ul className="gd-grid">
            {designs.map((design) => (
              <li key={design.id}>
                <button type="button" className="gd-card" title={`Mở ${design.title}`} onClick={() => open(design.id)}>
                  <Thumb design={design} />
                  <b>{design.title}</b>
                  <small>{design.width} × {design.height}{design.pageCount > 1 ? ` · ${design.pageCount} trang` : ''}</small>
                </button>
                <button type="button" className="gd-remove" aria-label={`Xóa ${design.title}`} title="Xóa" disabled={busy} onClick={() => void remove(design)}>×</button>
              </li>
            ))}
          </ul>
        )}
      </section>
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
          {state.step === 'done' && embedded && !advertiserId && !wall && (
            <>
              <button type="button" className="gd-primary" title="Chọn màn rồi phát tệp vừa lưu" onClick={() => tell({ open: 'play', assets: state.assets })}>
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
