/**
 * The fonts a Golden template may use: families the Designer bundle ships (`@fontsource-variable/*`, OFL-1.1) that
 * have Vietnamese glyphs. All are variable fonts. Caveat is bundled too but has no Vietnamese, so it is left out.
 */
export const FONTS = {
  inter: { family: 'Inter', generic: 'sans-serif', min: 100, max: 900, italic: true },
  jakarta: { family: 'Plus Jakarta Sans', generic: 'sans-serif', min: 200, max: 800, italic: true },
  nunito: { family: 'Nunito', generic: 'sans-serif', min: 200, max: 900, italic: true },
  fraunces: { family: 'Fraunces', generic: 'serif', min: 100, max: 900, italic: true },
} as const

export type FontKey = keyof typeof FONTS

/** CSS font stack the way the editor writes it (`"Name", generic`). */
export function stackOf(key: FontKey): string {
  return `"${FONTS[key].family}", ${FONTS[key].generic}`
}
