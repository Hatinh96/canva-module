/** The real editor with one built template open (`?slug=`), the Designer's fonts and an in-memory adapter (for `open.mjs`). */
import { useMemo } from 'react'
import { createRoot } from 'react-dom/client'
import type { FontFamily, Page } from '@/types/api'
import type { DoryDocument } from '@/types/document'
import '@/styles/tokens.css'
import { EditorApp } from '@/editor/EditorApp'
import { useEditor } from '@/editor/context'
import { createMemoryAdapter } from '@/editor/dev/memoryAdapter'

const slug = new URLSearchParams(location.search).get('slug') ?? ''

const style = document.createElement('style')
style.textContent = 'html, body, #root { height: 100%; margin: 0; } body { background: var(--color-bg); color: var(--color-text); font-family: var(--font-sans); }'
document.head.appendChild(style)

function Probe() {
  const engine = useEditor()
  Object.assign(window, { __engine: engine })
  return null
}

function Editor({ catalog, doc }: { catalog: FontFamily[]; doc: DoryDocument }) {
  const adapter = useMemo(() => {
    const handle = createMemoryAdapter()
    const fonts = {
      async list(q: { q?: string }): Promise<Page<FontFamily>> {
        const needle = q.q?.toLowerCase() ?? ''
        const results = catalog.filter((f) => f.family.toLowerCase().includes(needle))
        return { count: results.length, next: null, previous: null, results }
      },
    }
    return { ...handle.adapter, services: { ...handle.adapter.services, fonts } }
  }, [catalog])
  return <EditorApp document={doc} meta={{ id: slug, title: slug, mode: 'guest' }} adapter={adapter} topBarEnd={<Probe />} />
}

void Promise.all([fetch('/__fonts/catalog.json'), fetch(`/__documents/${slug}.json`)]).then(async ([fonts, doc]) => {
  createRoot(document.getElementById('root') as HTMLElement).render(<Editor catalog={(await fonts.json()) as FontFamily[]} doc={(await doc.json()) as DoryDocument} />)
})
