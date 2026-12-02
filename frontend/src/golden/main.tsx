/** Entry point of the Golden CMS Designer (`designer.html`), served by the CMS web under /designer/. */
import '@fontsource-variable/inter'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/nunito'
import '@fontsource-variable/nunito/wght-italic.css'
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/fraunces/opsz-italic.css'
import '@fontsource-variable/caveat'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/tokens.css'
import '@/styles/global.css'
import { initContrast } from '@/lib/contrast'
import { activateLocale } from '@/i18n/catalog'
import { savedLocale, setLocale } from '@/i18n/locale'
import { DesignerApp } from './DesignerApp'
import { cmsAddress, isEmbedded } from './embed'

// The Designer lives inside the CMS page: opened on its own (an old link, a new tab) it goes there. The in-memory
// trial of development (`?mock=1`) still runs alone.
if (!isEmbedded() && !(import.meta.env.DEV && new URLSearchParams(location.search).has('mock'))) {
  location.replace(cmsAddress(location.search))
  await new Promise(() => {})
}

initContrast()
// The Designer opens in Vietnamese unless this person saved another language in this browser.
// The default is shown without being saved, so it never overwrites or creates a stored choice.
await activateLocale(savedLocale() ?? 'vi', { persist: false }).catch(() => setLocale('en', { persist: false }))

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <DesignerApp />
  </StrictMode>,
)
