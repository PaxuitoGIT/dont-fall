// S2: one WebGL client and three server bots, production phase clocks.
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createGame } from '../server/http.js'
import { bank } from '../server/bank.js'

const args = process.argv.slice(2)
const software = args.includes('--software')
const headed = args.includes('--headed')
if (args.some((a) => !['--software', '--headed'].includes(a))) throw Error('Use --software or --headed')
const app = createGame(bank.filter((q) => q.id === 'Q001'))
app.http.listen(0, '127.0.0.1')
await once(app.http, 'listening')
let browser
try {
  browser = await chromium.launch({
    channel: process.platform === 'win32' ? 'chrome' : undefined,
    headless: !headed,
    args: software ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : [],
  })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('http://127.0.0.1:' + app.http.address().port)
  const click = (act) => page.click('[data-act="' + act + '"]')
  await click('create')
  await page.fill('#name', 'S2')
  await page.click('#enter button')
  await page.waitForSelector('canvas')
  const r = [...app.rooms.values()][0]
  for (let i = 1; i <= 3; i++) {
    await click('bot')
    await page.waitForFunction(
      (n) => document.querySelectorAll('.players [data-seat]').length === n,
      i + 1,
    )
  }
  assert.equal(r.players.filter((p) => p.bot).length, 3)
  const renderer = await page.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    if (!gl) throw Error('WebGL2 required')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'Unknown'
  })
  console.log(JSON.stringify({ renderer, headed, software, viewport: [1280, 720], bots: 3 }))
  await click('sandbox')
  const names = await page.locator('[data-act="sandbox-go"] strong').allTextContents()
  assert.equal(names.length, 14)
  assert.ok(names.includes('Hora punta'))
  assert.equal(new Set(names).size, names.length)
  for (const [id, district] of names.entries()) {
    if (id > 0) {
      // Switching directly inherits the previous round's overtime setting.
      await page.locator('#sandbox-bar [data-act="sandbox-exit"]').click()
      await page.waitForSelector('body.lobby')
      await click('sandbox')
    }
    await page.click('[data-act="sandbox-go"][data-game="' + id + '"]')
    await page.waitForSelector('body.ready')
    assert.equal(r.game, id)
    assert.equal(r.arena.overtime, false)
    assert.equal(r.players.filter((p) => p.active).length, 4)
    const sample = await page.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const slices = []
          const controller = new AbortController()
          let prev = null,
            started = false
          const timeout = setTimeout(() => reject(Error('Round did not finish')), 70000)
          function frame(now) {
            const phase = document.body.classList
            if (phase.contains('result')) {
              controller.abort()
              clearTimeout(timeout)
              if (!started || !slices.length) return reject(Error('No visible play frames'))
              return resolve(slices)
            }
            if (phase.contains('play')) {
              started = true
              if (prev !== null) slices.push(now - prev)
              prev = now
            } else prev = null
            requestAnimationFrame(frame)
          }
          document.addEventListener(
            'visibilitychange',
            () => {
              if (document.hidden) reject(Error('Keep the browser visible'))
            },
            { signal: controller.signal },
          )
          if (document.hidden) return reject(Error('Keep the browser visible'))
          requestAnimationFrame(frame)
        }),
    )
    assert.equal(r.game, id)
    assert.deepEqual(errors, [])
    const ms = sample.reduce((s, n) => s + n, 0)
    const fps = (sample.length * 1000) / ms
    sample.sort((a, b) => a - b)
    console.log(
      JSON.stringify({
        district,
        intervals: sample.length,
        playMs: Math.round(ms),
        fps: +fps.toFixed(2),
        p95Ms: +sample[Math.ceil(sample.length * 0.95) - 1].toFixed(2),
        atLeast30: fps >= 30,
      }),
    )
  }
} finally {
  await browser?.close()
  app.io.close()
}
