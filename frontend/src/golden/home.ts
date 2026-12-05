/** Rules of the Designer's home page that need no screen: wording of "when", the search over a person's designs. */
import { fold } from './catalog'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** When a design was last changed, the short way a list says it: "5 phút trước", "Hôm qua", "12/11/2026". */
export function ago(iso: string, now: number): string {
  const then = Date.parse(iso)
  if (!Number.isFinite(then)) return ''
  const passed = Math.max(0, now - then)
  if (passed < MINUTE) return 'Vừa xong'
  if (passed < HOUR) return `${Math.floor(passed / MINUTE)} phút trước`
  if (passed < DAY) return `${Math.floor(passed / HOUR)} giờ trước`
  if (passed < 2 * DAY) return 'Hôm qua'
  if (passed < 7 * DAY) return `${Math.floor(passed / DAY)} ngày trước`
  const date = new Date(then)
  const two = (n: number) => String(n).padStart(2, '0')
  return `${two(date.getDate())}/${two(date.getMonth() + 1)}/${date.getFullYear()}`
}

/** The designs a search finds: every word in the title or the size ("1080", "1920x1080"), accents and case ignored. */
export function findDesigns<T extends { title: string; width: number; height: number }>(designs: readonly T[], q: string): T[] {
  const words = fold(q).replace(/×/g, 'x').split(' ').filter(Boolean)
  if (words.length === 0) return [...designs]
  return designs.filter((design) => {
    const text = `${fold(design.title)} ${design.width}x${design.height}`
    return words.every((word) => text.includes(word))
  })
}

/** The newest change first; equal times keep the order given. */
export function newestFirst<T extends { updatedAt: string }>(designs: readonly T[]): T[] {
  return [...designs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

/** The name a copy gets: "Tên (bản sao)", within the 120 characters a title may have. */
export function copyTitle(title: string): string {
  const mark = ' (bản sao)'
  return title.trim().slice(0, 120 - mark.length) + mark
}
