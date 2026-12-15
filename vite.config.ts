import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'
import type { Plugin } from 'vite'
import { body, head, type Lang } from './scripts/seo.ts'

// Fiber 9.8 creates a deprecated Clock per root. Keep its public clock contract
// while measuring frames with Timer. Remove when Fiber adopts Timer upstream.
const fiberTimer = {
  name: 'fiber-timer',
  transform(code: string, id: string) {
    if (!id.includes('/@react-three/fiber/dist/events-') || !code.includes('new THREE.Clock()')) return
    return code.replace(
      'new THREE.Clock()',
      `new class {
timer=new THREE.Timer()
elapsedTime=0
running=false
start(){this.timer.reset();this.elapsedTime=0;this.running=true}
stop(){this.running=false}
getDelta(){if(!this.running)this.start();this.timer.update();const dt=this.timer.getDelta();this.elapsedTime+=dt;return dt}
getElapsedTime(){this.getDelta();return this.elapsedTime}
}()`,
    )
  },
}
// index.html serves English at / and a copy at /es/ serves Spanish, each with its
// own metadata and static section text for crawlers that do not run JavaScript.
const fill = (html: string, lang: Lang) =>
  html
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace('<!--seo-head-->', head(lang))
    .replace('<!--seo-body-->', body(lang))
const seoPages: Plugin = {
  name: 'seo-pages',
  enforce: 'post',
  // The dev server has no bundle step, so it fills the English page directly.
  transformIndexHtml: (html, ctx) => (ctx.server ? fill(html, 'en') : html),
  generateBundle(_, bundle) {
    const page = bundle['index.html']
    if (page?.type !== 'asset') return
    const html = String(page.source)
    if (!html.includes('<!--seo-head-->')) this.error('index.html is missing the SEO markers')
    page.source = fill(html, 'en')
    this.emitFile({ type: 'asset', fileName: 'es/index.html', source: fill(html, 'es') })
  },
}
export default defineConfig({
  define: { __CV__: existsSync('public/Gerson_Ramirez_CV.pdf'), __PHOTO__: existsSync('public/me.jpg') },
  worker: { format: 'es', plugins: () => [fiberTimer] },
  plugins: [tailwind(), fiberTimer, seoPages],
  optimizeDeps: { rolldownOptions: { plugins: [fiberTimer] } },
  build: { chunkSizeWarningLimit: 1100 },
})
