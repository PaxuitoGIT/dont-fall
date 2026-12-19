import { chromium } from 'playwright'
import { DISTRICTS } from '../client/broadcast.js'
import { createGame } from '../server/http.js'
import { bank } from '../server/bank.js'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

// Use a known question so the answer can be supplied through the UI.
// Keep all production phase timings and the simulated opponent unchanged.
const app = createGame([bank.find((q) => q.answer === 'Canberra')])
app.http.listen(0, '127.0.0.1')
await once(app.http, 'listening')
let browser
try {
  browser = await chromium.launch({
    channel: process.platform === 'win32' ? 'chrome' : undefined,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await mkdir('output/playwright', { recursive: true })
  await page.goto('http://127.0.0.1:' + app.http.address().port)
  await page.click('[data-act=create]')
  await page.fill('#name', 'Binhao')
  await page.click('#enter button')
  await page.click('[data-act=bot]')
  await page.waitForSelector('canvas')
  await page.waitForSelector('#bot-difficulty')
  assert.equal(await page.locator('#bot-diff-badge').textContent(), 'Normal')
  await page.locator('[data-act="bot-level"][data-level="easy"]').click()
  await page.waitForFunction(() => document.querySelector('#bot-diff-badge')?.textContent === 'Fácil')
  await page.locator('#bot-difficulty').fill('3')
  await page.waitForFunction(
    () => document.querySelector('#bot-diff-badge')?.textContent === 'Muy difícil',
  )
  await page.locator('[data-act="bot-level"][data-level="normal"]').click()
  await page.waitForFunction(() => document.querySelector('#bot-diff-badge')?.textContent === 'Normal')
  const room = [...app.rooms.values()][0]
  assert.equal(room.config.botDifficulty, 'normal')
  let seed = 17
  room.botRandom = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  await page.click('[data-act=start]')
  await page.waitForSelector('.choice')
  // Use the zone game for a reproducible movement test. A random survival
  // round could legitimately finish without the point this test requires.
  const random = room.random
  room.random = () => {
    room.random = random
    return 5.5 / DISTRICTS.length
  }
  const start = Date.now()
  await page.locator('.choice').filter({ hasText: 'Canberra' }).click()
  await page.waitForSelector('body.reveal')
  console.log('Both locked, reveal at', Date.now() - start, 'ms')
  await page.waitForSelector('body.play')
  assert.equal(room.game, 5)
  console.log('Real-time district start at', Date.now() - start, 'ms')
  await page.keyboard.down('d')
  await page.waitForTimeout(740)
  await page.keyboard.up('d')
  assert.ok(room.players[0].x > 3.2)
  await page.screenshot({ path: 'output/playwright/practice.png' })
  await page.waitForSelector('body.result', { timeout: 44000 })
  const r = [...app.rooms.values()][0]
  assert.ok(r.arena.points[r.players.find((p) => p.bot).id] > 0)
  assert.equal(
    r.players.reduce((n, p) => n + p.score, 0),
    1,
  )
  console.log('One point at', Date.now() - start, 'ms in', DISTRICTS[r.game].name)
  await page.waitForSelector('body.question')
  assert.deepEqual(errors, [])
  console.log('PASS · practice opponent with real phase timings and return to question')
} finally {
  await browser?.close()
  app.io.close()
}
