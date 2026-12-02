# Licences of the Golden templates

## Layouts, text and artwork

Every layout, illustration and sample text in `designs/` (and the documents and thumbnails generated from them) was
made for Golden CMS. Nothing was copied or traced from Canva or from any other product or site. Business names,
addresses, prices and phone numbers are invented sample data. The Vietnamese flag and similar national or holiday
motifs are drawn here.

## Tools

`tools/kit.ts` and `tools/icons.ts` are copied (the kit adapted) from Doory's `scripts/templates/`
(https://github.com/shaongitbd/doory), under the Attribution Assurance License: see `LICENSE` and `NOTICE` at the
root of the repository. The documents are written by Doory's engine.

## Photos

`photos/` holds photographs from Wikimedia Commons (resized to 1600 px wide, saved as WebP). Licence: as stated on each file page, read through the Commons API on 2026-12-02; check the page before publishing, and note
that CC0 / public domain does not cover trade marks or the rights of people shown.

| File | Source page | Licence |
|------|-------------|---------|
| `cc0-cappuccino.webp` | https://commons.wikimedia.org/wiki/File:Cappuccino,_cookies,_flowers_in_glass.jpg | CC0 |
| `pd-burger-black.webp` | https://commons.wikimedia.org/wiki/File:Hamburger_(black_bg).jpg | Public domain |
| `cc0-burger-plate.webp` | https://commons.wikimedia.org/wiki/File:Hamburger_with_blue_cheese,_guacamole,_and_other_toppings,_plus_French_fries_-_Massachusetts.jpg | CC0 |
| `cc0-burger-wide.webp` | https://commons.wikimedia.org/wiki/File:Hamburger_tasty.jpg | CC0 |
| `cc0-beach-aerial.webp` (Lance Asper; top cut off) | https://commons.wikimedia.org/wiki/File:Palm-fringed_beach_(Unsplash).jpg | CC0 (also read on the file page, 2026-12-03) |
| `cc0-dog-sitting.webp` (Gabriel Jimenez) | https://commons.wikimedia.org/wiki/File:Top_Dog_(Unsplash).jpg | CC0 (also read on the file page, 2026-12-03) |

One template also uses Doory's bundled starter photo `sale-bags.webp` ([People Girl](https://stocksnap.io/photo/people-girl-R33KBON2SV),
Porapak Apichodilok, StockSnap, CC0-1.0; StockSnap's licence page https://stocksnap.io/license states that all its
images are CC0, and the photo's own page says the same; both read in a browser 2026-12-02).

## Fonts

Four families ship with the Designer already (Inter, Plus Jakarta Sans, Nunito, Fraunces). `fonts/` adds sixteen,
unmodified woff2 files (latin, latin-ext, vietnamese) of the Fontsource npm packages, version 5.3.0, downloaded with
`npm pack` from registry.npmjs.org; each folder keeps the family's `LICENSE.txt`. All are SIL OFL 1.1: they may be
bundled with software and must not be sold on their own.

| Family | Package | Copyright |
|---|---|---|
| Anton | `@fontsource/anton@5.3.0` | Copyright 2020 The Anton Project Authors (https://github.com/googlefonts/AntonFont.git) |
| Bangers | `@fontsource/bangers@5.3.0` | Copyright 2010 The Bangers Project Authors (https://github.com/googlefonts/bangers) |
| Be Vietnam Pro | `@fontsource/be-vietnam-pro@5.3.0` | Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-ThinItalic.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-ExtraLight.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-ExtraLightItalic.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-Light.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-LightItalic.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-Regular.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-Italic.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-Medium.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-MediumItalic.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-SemiBold.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-SemiBoldItalic.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-Bold.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-BoldItalic.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-ExtraBold.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-ExtraBoldItalic.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-Black.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) BeVietnamPro-BlackItalic.ttf: Copyright 2021 The Be Vietnam Pro Project Authors (https://github.com/bettergui/BeVietnamPro) |
| Charm | `@fontsource/charm@5.3.0` | Copyright 2018 The Charm Project Authors (https://github.com/cadsondemak/charm) Charm-Bold.ttf: Copyright 2018 The Charm Project Authors (https://github.com/cadsondemak/charm) |
| Great Vibes | `@fontsource/great-vibes@5.3.0` | Copyright 2010 The Great Vibes Pro Project Authors (https://github.com/googlefonts/great-vibes) |
| Lobster | `@fontsource/lobster@5.3.0` | Copyright 2010 The Lobster Project Authors (https://github.com/impallari/The-Lobster-Font), with Reserved Font Name "Lobster". |
| Pacifico | `@fontsource/pacifico@5.3.0` | Copyright 2018 The Pacifico Project Authors (https://github.com/googlefonts/Pacifico) |
| Patrick Hand | `@fontsource/patrick-hand@5.3.0` | Copyright (c) 2010-2012 Patrick Wagesreiter (mail@patrickwagesreiter.at) |
| Paytone One | `@fontsource/paytone-one@5.3.0` | Copyright 2011 The Paytone Project Authors (https://github.com/googlefonts/paytoneFont) |
| Baloo 2 | `@fontsource-variable/baloo-2@5.3.0` | Copyright 2019 The Baloo 2 Project Authors (https://github.com/EkType/Baloo2) |
| Dancing Script | `@fontsource-variable/dancing-script@5.3.0` | Copyright 2016 The Dancing Script Project Authors (https://github.com/googlefonts/DancingScript), with Reserved Font Name 'Dancing Script'. |
| Lora | `@fontsource-variable/lora@5.3.0` | Copyright 2011 The Lora Project Authors (https://github.com/cyrealtype/Lora-Cyrillic), with Reserved Font Name "Lora". Lora-Italic[wght].ttf: Copyright 2011 The Lora Project Authors (https://github.com/cyrealtype/Lora-Cyrillic), with Reserved Font Name "Lora". |
| Montserrat | `@fontsource-variable/montserrat@5.3.0` | Copyright 2011 The Montserrat Project Authors (https://github.com/JulietaUla/Montserrat) Montserrat-Italic[wght].ttf: Copyright 2011 The Montserrat Project Authors (https://github.com/JulietaUla/Montserrat) |
| Oswald | `@fontsource-variable/oswald@5.3.0` | Copyright 2016 The Oswald Project Authors (https://github.com/googlefonts/OswaldFont) |
| Playfair Display | `@fontsource-variable/playfair-display@5.3.0` | Copyright 2017 The Playfair Display Project Authors (https://github.com/clauseggers/Playfair-Display), with Reserved Font Name "Playfair Display". PlayfairDisplay-Italic[wght].ttf: Copyright 2017 The Playfair Display Project Authors (https://github.com/clauseggers/Playfair-Display), with Reserved Font Name "Playfair Display". |
| Quicksand | `@fontsource-variable/quicksand@5.3.0` | Copyright 2019 The Quicksand Project Authors (https://github.com/andrew-paglinawan/QuicksandFamily.git), with Reserved Font Name "Quicksand" |

## Stickers

`stickers/` (220 SVGs, 8 packs) are drawn by `tools/build-stickers.py` for Golden CMS (`LicenseRef-Golden-CMS`). The
word stickers are glyph outlines of Be Vietnam Pro, Anton, Paytone One, Lobster and Pacifico (SIL OFL 1.1).
Warning and safety signs are decorative, not official signage.
