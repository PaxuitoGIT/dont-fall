import { chromium } from 'playwright'
import { io } from 'socket.io-client'
import { createGame } from '../server/http.js'
import { once } from 'node:events'

import assert from 'node:assert/strict'
const app = createGame()
app.http.listen(0, '127.0.0.1')
await once(app.http, 'listening')
const origin = 'http://127.0.0.1:' + app.http.address().port
const clients = []
let browser
try {
  browser = await chromium.launch({
    channel: process.platform === 'win32' ? 'chrome' : undefined,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto(origin)
  const click = (act) => page.click('[data-act="' + act + '"]')
  await click('create')
  await page.fill('#name', 'Binhao')
  await page.click('#enter button')
  await page.waitForSelector('canvas')
  const r = [...app.rooms.values()][0]
  for (const name of ['MarcosAlonso05', 'DanielYuste333', 'WWWWWWWWWWWWWW']) {
    const c = io(origin, { forceNew: true })
    clients.push(c)
    c.emit('enter', { name, code: r.code })
    await once(c, 'state')
  }
  await page.waitForSelector('.players div:nth-of-type(4)')
  // Fixed workload for comparisons. This is a software-rendered lobby, not S2 evidence.
  await page.waitForFunction(() => document.querySelectorAll('#names span').length === 4)
  const frames = await page.evaluate(async () => {
    const next = () => new Promise((resolve) => requestAnimationFrame(resolve))
    for (let i = 0; i < 5; i++) await next()
    const samples = []
    let previous = await next()
    for (let i = 0; i < 24; i++) {
      const now = await next()
      samples.push(now - previous)
      previous = now
    }
    return samples.sort((a, b) => a - b)
  })
  assert.deepEqual(errors, [])
  console.log(
    JSON.stringify({
      scene: 'four-seat lobby',
      renderer: 'SwiftShader requested',
      viewport: [1280, 720],
      frames: frames.length,
      medianMs: (frames[11] + frames[12]) / 2,
      p95Ms: frames[22],
    }),
  )
} finally {
  clients.forEach((c) => c.close())
  await browser?.close()
  app.io.close()
}
