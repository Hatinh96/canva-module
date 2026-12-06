/**
 * The Designer lives inside a CMS page (docs/DESIGNER_INTEGRATION.md in the CMS repository): the CMS draws the frame,
 * logo and menus, and holds the Designer in a same-origin frame with `embed=1` in its address. The Designer tells the
 * page what it shows and whether a change is still unsaved; opened on its own it goes back to that CMS page.
 */

import type { WidgetsNews } from './widgets'

export const EMBED_TYPE = 'golden-designer'

/** What the Designer tells the CMS page that holds it. */
export type EmbedNews =
  | { view: 'home' }
  | { view: 'editor'; id: string }
  /** `dirty`: a change the CMS does not hold yet; `stuck`: it cannot be stored (a conflict, an error). */
  | { dirty: boolean; busy: boolean; stuck: boolean }
  | { library: number }
  | { open: 'library' }
  /** The files just saved into Kho tệp: `play` opens the CMS's send window with them, `program` a new playlist. */
  | { open: 'play' | 'program'; assets: string[]; /** `program` only: the playlist these files are a new version of. */ playlistId?: string }
  /** One file per screen of a video wall, in screen order (left to right, top to bottom): the CMS asks which screen takes which. */
  | { open: 'wall'; assets: string[]; columns: number; rows: number; name: string; durationMs: number }
  /** The live utility blocks of the open page (widgets.ts): the CMS asks which screens take them and makes its overlays. */
  | WidgetsNews

/** Inside the CMS page: asked for by the address and really inside a frame of the same origin. */
export function isEmbedded(search: string = location.search): boolean {
  if (new URLSearchParams(search).get('embed') !== '1') return false
  try {
    return window.parent !== window && window.parent.location.origin === location.origin
  } catch {
    return false
  }
}

/** Tells the CMS page; does nothing when the Designer is not inside one. */
export function tell(news: EmbedNews): void {
  if (!isEmbedded()) return
  window.parent.postMessage({ type: EMBED_TYPE, ...news }, location.origin)
}

/**
 * The CMS page that holds the Designer for this address: the staff's Thiết kế tab, or the advertiser portal's.
 * `id` opens one design, `w`/`h` start one for a screen's size. The channel is the one the CMS has selected.
 */
export function cmsAddress(search: string): string {
  const query = new URLSearchParams(search)
  const page = query.get('advertiser') ? 'portal-designs' : 'designer'
  const id = query.get('id')
  const width = query.get('w')
  const height = query.get('h')
  const size = width && height && /^\d{3,5}$/.test(width) && /^\d{3,5}$/.test(height) ? `?w=${width}&h=${height}` : ''
  return `/#${page}${id && /^[0-9a-f-]{36}$/i.test(id) ? `/${id}` : ''}${size}`
}

/** The CMS page asks for the open design to be stored now: it is about to show another page. */
export function isFlushRequest(event: MessageEvent): boolean {
  const data = event.data as { type?: unknown; flush?: unknown } | null
  return event.origin === location.origin && event.source === window.parent && data?.type === EMBED_TYPE && data.flush === true
}

/** The news for a design state. */
export const saveNews = (status: string) => ({ dirty: unsavedState(status), busy: status === 'saving', stuck: status === 'conflict' || status === 'error' })

/** Whether this design state means a change is not stored yet. */
export const unsavedState = (status: string): boolean => status === 'dirty' || status === 'saving' || status === 'conflict' || status === 'error'
