/// <reference types="vite/client" />
/**
 * Build of the Golden CMS Designer: `designer.html` and its chunks, to be served by the CMS web under /designer/
 * (`npx vite build -c vite.designer.config.ts`, output in dist-designer/). Relative asset addresses, so the folder
 * works wherever the CMS puts it.
 */
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    outDir: 'dist-designer',
    rollupOptions: {
      input: { designer: fileURLToPath(new URL('./designer.html', import.meta.url)) },
      output: { manualChunks: (id) => (id.includes('/node_modules/fabric/') ? 'fabric' : undefined) },
    },
  },
})
