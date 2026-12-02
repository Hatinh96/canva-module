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
import { loadLocale } from '@/i18n/catalog'
import { getLocale, setLocale } from '@/i18n/locale'
import { DesignerApp } from './DesignerApp'

initContrast()
await loadLocale(getLocale()).catch(() => setLocale('en'))

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <DesignerApp />
  </StrictMode>,
)
