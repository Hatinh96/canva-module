# Open element packs (`open-packs/`)

A curated set of third-party stickers and icons whose licence allows redistribution inside a commercial product.
The folder is committed, so building the catalogue needs no download. `tools/build-open-packs.py` writes it; the
selection and the Vietnamese search tags are in that script.

| Pack (slug) | Name | Elements | Source | Version | Licence | Bytes |
|---|---|---|---|---|---|---|
| `open-fluent-emoji` | Hình emoji Fluent | 413 | `@iconify-json/fluent-emoji-flat` (art: [microsoft/fluentui-emoji](https://github.com/microsoft/fluentui-emoji)) | 1.2.6 | [MIT](https://github.com/microsoft/fluentui-emoji/blob/main/LICENSE) | 505,032 |
| `open-tabler-outline` | Biểu tượng nét Tabler | 124 | [`@tabler/icons`](https://github.com/tabler/tabler-icons) | 3.48.0 | [MIT](https://github.com/tabler/tabler-icons/blob/main/LICENSE) | 82,463 |
| `open-phosphor-fill` | Biểu tượng đặc Phosphor | 93 | [`@phosphor-icons/core`](https://github.com/phosphor-icons/core) | 2.1.1 | [MIT](https://github.com/phosphor-icons/core/blob/main/LICENSE) | 50,981 |

630 elements, 635 files, **882,820 bytes** in the whole folder (`items.json` is 243,119 of them); about 2.8 MB of
disk with 4 KB blocks. The script refuses to write more than 1,500,000 bytes.

Each pack row carries licence, licence URL, attribution and source URL, and each pack folder has `LICENSE.txt`.
The MIT notice must stay with the artwork. The Fluent package has no licence file (only `info.json`, which says
MIT), so its `LICENSE.txt` is the text of the LICENSE in Microsoft's repository, read on 2026-12-02.

## Download and rebuild

Use a new, empty folder outside the repository. `npm pack` only: never `npm install`, never run package files.

```bash
mkdir tgz unpacked && cd tgz
npm pack --ignore-scripts @iconify-json/fluent-emoji-flat@1.2.6 @tabler/icons@3.48.0 @phosphor-icons/core@2.1.1
for f in *.tgz; do echo "$f sha512-$(openssl dgst -sha512 -binary "$f" | base64 -w0)"; done   # compare with below
python -I -c "
import pathlib, tarfile
for t in pathlib.Path('.').glob('*.tgz'):
    with tarfile.open(t) as a: a.extractall(pathlib.Path('../unpacked') / t.stem, filter='data')
"
cd .. && python -I <repo>/frontend/templates-golden/tools/build-open-packs.py unpacked
```

| Tarball | Size (bytes) | Integrity (same pins as Doory's `backend/data/element_packs.json`) |
|---|---|---|
| `iconify-json-fluent-emoji-flat-1.2.6.tgz` | 1,172,438 | `sha512-RY47RgPb47fYUiyrA64sIOL0+UU02s29sXpNBbIQRBUlPlfNFTKUmZDERGuxDs/7yNGWqQYvuaSYM1M4fRXlUw==` |
| `tabler-icons-3.48.0.tgz` | 1,257,051 | `sha512-lQk06gVHNVBnJp0UOgtth54mcZBJM7rdYKsAxKOProj1bbSAx+/xiuOWfHlyvgdL3M+Y+I0HINrjHa3ygp8eXQ==` |
| `phosphor-icons-core-2.1.1.tgz` | 1,443,064 | `sha512-v4ARvrip4qBCImOE5rmPUylOEK4iiED9ZyKjcvzuezqMaiRASCHKcRIuvvxL/twvLpkfnEODCOJp5dM4eZilxQ==` |

The script checks package names and versions, not the tarball hashes: compare those before unpacking.

## Rules applied to the SVGs

Rebuilt from an allow-list of elements and attributes; a file with script, event handlers, `foreignObject`, `use`,
filters, styles or any non-internal reference is left out (one so far: Fluent `butter`, it uses `use`). Files over
5,000 bytes are left out. Icons get explicit paint in the editor's recolour colour `#7a64e0`.

## Not included

- Noto Emoji (Apache-2.0): heavier art and the same subjects as Fluent.
- Material Symbols (Apache-2.0): overlaps the two icon packs.
- Open Doodles, Open Peeps: no official npm package was found under the names tried.
- Flags, skin-tone variants and brand logos.
