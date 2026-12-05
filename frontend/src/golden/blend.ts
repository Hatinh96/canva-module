/**
 * The list of designs inside the CMS page takes the page's own look: no ground of its own (the CMS background shows
 * through the frame) and the CMS's text, line and surface colours, in its light and its dark theme alike.
 * The editor keeps the Designer's own light theme: `blend(false)` puts everything back.
 */

/** Designer token ← the CMS token it follows (`dev/cloud3/ds/tokens.css` of the CMS web). */
const FOLLOW: Record<string, string> = {
  '--color-text': '--ds-text',
  '--color-text-muted': '--ds-text-muted',
  '--color-border': '--ds-border',
  '--color-bg': '--ds-surface',
  '--color-bg-muted': '--ds-surface-sunken',
}

/** The values to put on the Designer's root for the CMS root's computed style; a token the CMS lacks is left out. */
export function followed(read: (name: string) => string): Record<string, string> {
  const values: Record<string, string> = {}
  for (const [mine, theirs] of Object.entries(FOLLOW)) {
    const value = read(theirs).trim()
    if (value) values[mine] = value
  }
  return values
}

let watching: MutationObserver | null = null

function parentRoot(): HTMLElement | null {
  try {
    return window.parent !== window ? window.parent.document.documentElement : null
  } catch {
    return null
  }
}

function apply(): void {
  const theirs = parentRoot()
  if (!theirs) return
  const style = window.parent.getComputedStyle(theirs)
  const root = document.documentElement
  for (const [name, value] of Object.entries(followed((token) => style.getPropertyValue(token)))) root.style.setProperty(name, value)
  // A frame is see-through only when it has the colour scheme of the page around it.
  root.style.setProperty('color-scheme', style.colorScheme === 'dark' ? 'dark' : 'light')
  root.dataset.gdScheme = style.colorScheme === 'dark' ? 'dark' : 'light'
}

/** Turns the blending on (the list of designs) or off (the editor). Safe to call again with the same answer. */
export function blend(on: boolean): void {
  const root = document.documentElement
  const theirs = on ? parentRoot() : null
  if (!theirs) {
    watching?.disconnect()
    watching = null
    root.classList.remove('gd-blend')
    for (const name of [...Object.keys(FOLLOW), 'color-scheme']) root.style.removeProperty(name)
    delete root.dataset.gdScheme
    return
  }
  root.classList.add('gd-blend')
  apply()
  if (!watching) {
    // The CMS changes theme, skin or palette by attributes on its root.
    watching = new MutationObserver(apply)
    watching.observe(theirs, { attributes: true })
  }
}
