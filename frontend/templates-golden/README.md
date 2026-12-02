# Golden templates for the Designer

Ad templates for Golden CMS screens, with Vietnamese sample text. `documents/` and `thumbs/` are generated from
`designs/*.ts` with the editor's own engine; `manifest.json` lists them (rows shaped like the catalogue's
`templates/index.json`). Do not edit generated files by hand.

## Build

From `frontend/`, with an installed checkout (`node_modules` and `public/catalog`):

    DOORY_FRONTEND=<installed frontend> PW_CHROMIUM=<chrome> node templates-golden/tools/build.mjs [--only <design file>] [--shots <dir>] [--port 5470]

`DOORY_FRONTEND` and `PW_CHROMIUM` are optional when this `frontend/` is installed and Playwright has its browser.

## Writing a design

A `designs/<name>.ts` file default-exports `TemplateDesign[]` (see `tools/registry.ts`; `designs/sale.ts` shows the
shape). The builder is `tools/kit.ts`: `rect`, `ellipse`, `circle`, `polygon`, `star`, `path`, `line`, `icon`, `qr`,
`photo`, `text`, `measure`, `group`.

Rules:

- **Original work only.** Nothing copied, traced or closely imitated from Canva or any other product or site. All art
  is drawn here from shapes and paths. Photographs must be CC0 or public domain, checked on their source page and listed
  in `LICENSES.md`; they live in `photos/` (or Doory's `backend/data/templates/photos`) and are used through `p.photo`.
- Type first: a clear grid, few colours, space; no cartoon scenes or decorative blobs.
- Fonts: the keys of `tools/fonts.ts` only (static families have only the listed weights). No emoji and no symbol glyphs (stars,
  ticks, hearts): draw them as shapes.
- Vietnamese sample text with correct diacritics. Invented business names; phone numbers like `0900 000 000`; web
  addresses on `.example`; no real brands, people or places of business.
- Screen ads are read from a distance: few words, large type. On a 1920x1080 page nothing a viewer must read is under
  32 px (scale with the page). Keep a margin of at least 5 % of the short side.
- Give every object a Vietnamese `name` (it shows in the layer list). Give each line of a price list its own text
  boxes, so a shop can edit one price. Say `lines` on headings and one-line texts so a wrap fails the build.
- Pass `on` (the colour or colours under the text) truthfully: the build checks contrast with it.
- One page per template. Slugs: `<category>-<idea>-<size>`.
