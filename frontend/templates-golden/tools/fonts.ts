/**
 * The fonts a Golden template may use, all with Vietnamese glyphs and SIL OFL 1.1: the four the Designer bundle
 * already ships, and the extra families kept in `fonts/` (see LICENSES.md). Static families have only the listed weights.
 */
export const FONTS = {
  inter: { family: 'Inter', generic: 'sans-serif', min: 100, max: 900, italic: true, weights: null },
  jakarta: { family: 'Plus Jakarta Sans', generic: 'sans-serif', min: 200, max: 800, italic: true, weights: null },
  nunito: { family: 'Nunito', generic: 'sans-serif', min: 200, max: 900, italic: true, weights: null },
  fraunces: { family: 'Fraunces', generic: 'serif', min: 100, max: 900, italic: true, weights: null },
  anton: { family: 'Anton', generic: 'sans-serif', min: 400, max: 400, italic: false, weights: [400] },
  bangers: { family: 'Bangers', generic: 'sans-serif', min: 400, max: 400, italic: false, weights: [400] },
  bevietnam: { family: 'Be Vietnam Pro', generic: 'sans-serif', min: 400, max: 900, italic: false, weights: [400, 500, 600, 700, 800, 900] },
  charm: { family: 'Charm', generic: 'cursive', min: 400, max: 700, italic: false, weights: [400, 700] },
  greatvibes: { family: 'Great Vibes', generic: 'cursive', min: 400, max: 400, italic: false, weights: [400] },
  lobster: { family: 'Lobster', generic: 'sans-serif', min: 400, max: 400, italic: false, weights: [400] },
  pacifico: { family: 'Pacifico', generic: 'cursive', min: 400, max: 400, italic: false, weights: [400] },
  patrick: { family: 'Patrick Hand', generic: 'cursive', min: 400, max: 400, italic: false, weights: [400] },
  paytone: { family: 'Paytone One', generic: 'sans-serif', min: 400, max: 400, italic: false, weights: [400] },
  baloo: { family: 'Baloo 2', generic: 'sans-serif', min: 400, max: 800, italic: false, weights: null },
  dancing: { family: 'Dancing Script', generic: 'cursive', min: 400, max: 700, italic: false, weights: null },
  lora: { family: 'Lora', generic: 'serif', min: 400, max: 700, italic: true, weights: null },
  montserrat: { family: 'Montserrat', generic: 'sans-serif', min: 100, max: 900, italic: true, weights: null },
  oswald: { family: 'Oswald', generic: 'sans-serif', min: 200, max: 700, italic: false, weights: null },
  playfair: { family: 'Playfair Display', generic: 'serif', min: 400, max: 900, italic: true, weights: null },
  quicksand: { family: 'Quicksand', generic: 'sans-serif', min: 300, max: 700, italic: false, weights: null },
} as const satisfies Record<string, { family: string; generic: string; min: number; max: number; italic: boolean; weights: readonly number[] | null }>

export type FontKey = keyof typeof FONTS

/** CSS font stack the way the editor writes it (`"Name", generic`). */
export function stackOf(key: FontKey): string {
  return `"${FONTS[key].family}", ${FONTS[key].generic}`
}
