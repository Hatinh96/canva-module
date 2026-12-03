/**
 * Sources a host names by id in its own library (`cms-video:<id>`). A document keeps the id, never an address that
 * expires; the editor reads such a source only through `EditorAdapter.resolveSrc` when it shows, plays or exports it.
 * Clips (`clips/model.ts`) and sound tracks (`audio/model.ts`) both accept them.
 */
const schemes = new Set<string>()
const BROWSER_SCHEMES = ['http:', 'https:', 'blob:', 'data:', 'file:', 'javascript:']

/** Accepts `scheme` (`cms-video:`) followed by an id of letters, digits, `.`, `_` and `-`. */
export function acceptLibraryScheme(scheme: string): void {
  if (/^[a-z][a-z0-9-]*:$/.test(scheme) && !BROWSER_SCHEMES.includes(scheme)) schemes.add(scheme)
}

/** True for a source of an accepted scheme with a plain id (no path, no query). */
export function isLibrarySrc(src: string): boolean {
  const colon = src.indexOf(':')
  return colon > 0 && schemes.has(src.slice(0, colon + 1)) && /^[A-Za-z0-9._-]{1,200}$/.test(src.slice(colon + 1))
}
