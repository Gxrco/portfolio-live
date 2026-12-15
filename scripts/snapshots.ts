import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { preview } from 'vite'
import lighthouse from 'lighthouse'
import desktop from 'lighthouse/core/config/desktop-config.js'
const dir = 'snapshots'
await mkdir(dir, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4173 } })
const base = server.resolvedUrls!.local[0]
const issues = new Set<string>()
try {
  const browser = await chromium.launch({
    channel: 'chromium',
    args: ['--enable-gpu', '--remote-debugging-port=9337', '--remote-debugging-address=127.0.0.1'],
  })
  try {
    if (!process.argv.includes('--audit'))
      for (const [width, height] of [
        [1440, 900],
        [390, 844],
      ]) {
        const page = await browser.newPage({
          viewport: { width, height },
          locale: 'en-US',
          hasTouch: width === 390,
          isMobile: width === 390,
        })
        page.on('pageerror', (e) => issues.add(e.message))
        page.on('console', (m) => {
          if (['warning', 'error'].includes(m.type())) issues.add(m.text())
        })
        async function render(url: string) {
          await page.goto(base + url)
          await page.waitForSelector('#hero canvas[data-pose]')
          await page.evaluate(() => document.fonts.ready)
          await page.waitForTimeout(900)
        }
        const snap = async (name: string) => {
          await page.screenshot({ path: dir + '/' + width + '-' + name + '.png' })
          assert(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
            'Horizontal overflow ' + name,
          )
          console.log(width, name)
        }
        if (width === 1440) {
          await page.setViewportSize({ width: 1200, height: 630 })
          await render('?p=0.6')
          await page.evaluate(() => {
            const bar = document.querySelector('.controls')!
            bar.textContent = 'GERCO — Gerson Ramírez, Software Engineer'
            bar.setAttribute(
              'style',
              'justify-content:center;font-size:26px;font-weight:500;letter-spacing:-.03em;bottom:50px;text-shadow:0 2px 8px black',
            )
          })
          // OffscreenCanvas may still be compiling when the first pose is published.
          // Keep the existing cover until the screenshot actually contains the blue row.
          let saved = false
          for (let attempt = 0; attempt < 8; attempt++) {
            const png = await page.screenshot()
            const ready = await page.evaluate(async (encoded) => {
              const image = new Image()
              image.src = 'data:image/png;base64,' + encoded
              await image.decode()
              const canvas = document.createElement('canvas')
              canvas.width = 120
              canvas.height = 63
              const context = canvas.getContext('2d')!
              context.drawImage(image, 0, 0, 120, 63)
              const pixels = context.getImageData(0, 20, 120, 23).data
              let blue = 0
              for (let i = 0; i < pixels.length; i += 4)
                if (pixels[i + 2] > 95 && pixels[i + 2] > pixels[i] * 1.45) blue++
              return blue > 100
            }, png.toString('base64'))
            if (ready) {
              await writeFile('public/og.png', png)
              saved = true
              break
            }
            await page.waitForTimeout(450)
          }
          assert(saved, 'GERCO was missing from the social cover')
          await page.setViewportSize({ width, height })
        }
        for (const p of [0, 0.2, 0.45, 0.6, 0.75, 0.8, 0.92, 0.93, 0.97]) {
          await render('?p=' + p)
          await snap('p' + p)
        }
        await render('')
        await page.keyboard.press('Escape')
        await page.waitForFunction(
          () => Math.abs(document.querySelector('#about')!.getBoundingClientRect().top) < 2,
        )
        for (const id of ['about', 'experience', 'projects', 'skills', 'contact']) {
          await page.evaluate((id) => document.getElementById(id)?.scrollIntoView(), id)
          await page.waitForTimeout(1100)
          await snap(id)
          if (width === 390) {
            const title = page.locator('#' + id + ' h2')
            await title.locator('canvas.keyScene[data-drawn]').waitFor()
            assert.equal(await page.locator('.views').count(), 0)
            const drift = await title.evaluate(async (heading) => {
              const key = heading.querySelector('canvas')!
              const start = window.scrollY
              const offset = () => key.getBoundingClientRect().top - heading.getBoundingClientRect().top
              const initial = offset()
              let delta = 0
              for (const y of [-40, -100, -25, 0]) {
                window.scrollTo(0, start + y)
                await new Promise(requestAnimationFrame)
                delta = Math.max(delta, Math.abs(offset() - initial))
              }
              return delta
            })
            assert(drift < 1, 'Mobile key shifted relative to ' + id)
          }
        }
        // Resume the inline renderer after its clock has reset. A mounted View alone
        // cannot prove that the letter is lit and inside the camera's field of view.
        await page.evaluate(() => window.scrollTo(0, 0))
        await page.waitForTimeout(350)
        await page.evaluate(() => document.getElementById('skills')!.scrollIntoView())
        const key = page.locator('#skills .model.title')
        await key.locator('.keyScene[data-drawn]').waitFor({ timeout: 1500 })
        const image = await key.screenshot()
        const lit = await page.evaluate(async (encoded) => {
          const img = new Image()
          img.src = 'data:image/png;base64,' + encoded
          await img.decode()
          const ctx = document.createElement('canvas').getContext('2d')!
          ctx.drawImage(img, 0, 0, 64, 64)
          const pixels = ctx.getImageData(16, 12, 32, 34).data
          for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i] > 145 && pixels[i] > 1.4 * pixels[i + 2]) return true
          }
          return false
        }, image.toString('base64'))
        assert(lit, 'Missing 3D initial after returning from the hero')
        await page.goto(base + '#skills')
        await page.locator('.toggle button').last().click()
        await page.waitForSelector('.aws')
        if (width === 390) await page.click('.menu')
        await page.locator('.lang button:visible').last().click()
        await page.reload()
        await page.waitForSelector('html[lang=es]')
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await render('')
        assert.equal(await page.locator('#hero canvas').getAttribute('data-pose'), '0.600')
        await snap('reduced')
        await page.addInitScript(() => {
          const original = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return type === 'webgl2' ? null : original.call(this, type, ...args)
          }
        })
        await page.goto(base)
        await page.waitForSelector('.fallback')
        await snap('fallback')
        await page.close()
      }
    if (!process.argv.includes('--audit'))
      await writeFile(dir + '/console.json', JSON.stringify([...issues], null, 2))
    console.log('Console', [...issues])
    const probe = await browser.newPage()
    const renderer = await probe.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2')
      const ext = gl?.getExtension('WEBGL_debug_renderer_info')
      return gl && ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown'
    })
    await probe.close()
    console.log('Renderer', renderer)
    await writeFile(dir + '/renderer.txt', renderer)
    const result = await lighthouse(
      base,
      {
        port: 9337,
        onlyCategories: ['performance', 'accessibility'],
        output: 'json',
        logLevel: 'error',
      },
      desktop,
    )
    if (result) {
      const { categories, audits } = result.lhr
      await writeFile(dir + '/lighthouse.json', JSON.stringify(result.lhr))
      console.log(
        'Performance',
        categories.performance.score,
        'Accessibility',
        categories.accessibility.score,
        'LCP',
        audits['largest-contentful-paint'].displayValue,
      )
    }
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
