export type Locale = 'en' | 'zh-CN' | 'zh-TW' | 'vi'
export const LOCALE_KEY = 'doory.locale'

export function detectLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const tag = language.toLowerCase().replace(/_/g, '-')
    if (tag === 'zh' || tag.startsWith('zh-hans') || tag.startsWith('zh-cn') || tag.startsWith('zh-sg')) return 'zh-CN'
    if (tag.startsWith('zh-hant') || tag.startsWith('zh-tw') || tag.startsWith('zh-hk') || tag.startsWith('zh-mo')) return 'zh-TW'
    if (tag === 'vi' || tag.startsWith('vi-')) return 'vi'
    if (tag === 'en' || tag.startsWith('en-')) return 'en'
  }
  return 'en'
}

function isLocale(value: string | null): value is Locale {
  return value === 'en' || value === 'zh-CN' || value === 'zh-TW' || value === 'vi'
}

export function resolveLocale(saved: string | null, languages: readonly string[]): Locale {
  if (isLocale(saved)) return saved
  return detectLocale(languages)
}

/** The language this person chose in this browser, or null when they never chose one. */
export function savedLocale(): Locale | null {
  if (typeof window === 'undefined') return null
  let saved: string | null = null
  try { saved = window.localStorage.getItem(LOCALE_KEY) } catch { /* Storage may be disabled. */ }
  return isLocale(saved) ? saved : null
}

function initialLocale(): Locale {
  if (typeof window === 'undefined') return 'en'
  return savedLocale() ?? detectLocale(navigator.languages ?? [navigator.language])
}

let activeLocale: Locale = initialLocale()
const listeners = new Set<() => void>()
if (typeof document !== 'undefined') document.documentElement.lang = activeLocale

export function getLocale(): Locale { return activeLocale }
export function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
/** Saves the choice in this browser unless persist is false (an embedding app's default language). */
export function setLocale(locale: Locale, options: { persist?: boolean } = {}): void {
  if (activeLocale === locale) return
  activeLocale = locale
  if (typeof document !== 'undefined') document.documentElement.lang = locale
  if (options.persist !== false && typeof window !== 'undefined') {
    try { window.localStorage.setItem(LOCALE_KEY, locale) } catch { /* Storage may be disabled. */ }
  }
  listeners.forEach(listener => listener())
}
