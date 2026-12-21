import { chromium } from 'playwright'
import { io } from 'socket.io-client'
import { createGame } from '../server/http.js'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const app = createGame()
app.http.listen(0, '127.0.0.1')
await once(app.http, 'listening')
const origin = 'http://127.0.0.1:' + app.http.address().port
const clients = []
let browser
try {
  await mkdir('output/playwright', { recursive: true })
  browser = await chromium.launch({
    channel: process.platform === 'win32' ? 'chrome' : undefined,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto(origin)
  const click = (act) => page.click('[data-act="' + act + '"]')
  const capture = (name) => page.screenshot({ path: 'output/playwright/' + name + '.png' })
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
  await page.locator('.players > [data-seat]').nth(3).waitFor()
  await click('filters')
  await page.check('#rehearsal')
  await page.waitForFunction(() => document.querySelector('aside p')?.textContent.includes('Ensayo'))
  await page.getByRole('button', { name: 'Listo' }).click()
  await click('project')
  await click('start')
  await page.waitForSelector('.choice')
  assert.equal(r.q.id, 'Q001')
  // Disable rehearsal before reveal so the forced Mercado draw tests ghost movement and side follow.
  r.config.rehearsal = false
  // Keep the three idle finalists on screen while the spectator tries both controls.
  const originalRandom = r.random
  r.random = () => {
    r.random = originalRandom
    return 0.5 / 14
  }
  const choices = r.publicQ.options
  await page.keyboard.press(String(1 + choices.indexOf('Sídney')))
  const style = await page
    .locator('.choice')
    .evaluateAll((nodes) => nodes.map((el) => getComputedStyle(el).background))
  assert.equal(new Set(style).size, 1)
  await page.waitForTimeout(500)
  assert.ok(
    await page
      .locator('.face .tag')
      .evaluateAll(
        (tags) =>
          tags.length === 4 &&
          tags.every(
            (tag) =>
              tag.scrollWidth <= tag.clientWidth + 1 &&
              tag.querySelector('b').getBoundingClientRect().right <= tag.getBoundingClientRect().right,
          ),
      ),
  )
  await capture('four')
  for (const c of clients)
    c.emit('input', { type: 'answer', value: 'Canberra', phase: 'question', round: r.round })
  await page.waitForSelector('body.reveal')
  await page.waitForFunction(() => {
    const badges = [...document.querySelectorAll('.face .given')]
    return badges.length === 4 && badges.every((el) => Number(getComputedStyle(el).opacity) > 0.98)
  })
  assert.equal(await page.locator('.face .given.win').count(), 3)
  assert.equal(await page.locator('.face .given.lose').count(), 1)
  assert.ok(
    await page
      .locator('.face .given')
      .evaluateAll((nodes) =>
        nodes.every(
          (el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1,
        ),
      ),
  )
  await capture('four-reveal')
  assert.equal(r.players.filter((p) => p.active).length, 3)
  await page.waitForSelector('body.draw .wheel .chosen')
  await capture('draw')
  await page.waitForSelector('body.play')
  assert.equal(r.game, 0)
  await page.waitForSelector('#audience:not([hidden])')
  await page.waitForSelector('#ghost-hud:not([hidden])')
  await page.mouse.move(780, 380)
  await page.waitForTimeout(160)
  assert.ok(r.players[0].ghost.tx > 0.2)
  await page.mouse.click(780, 380)
  await page.waitForTimeout(160)
  assert.ok(r.players[0].ghost.cool > 0)
  assert.ok(r.players[0].ghost.reveal > 0)
  assert.equal(await page.locator('#audience .track').count(), 0)
  assert.equal(await page.getByText('🍅', { exact: true }).count(), 0)
  await click('camera')
  await page.waitForSelector('#names .watch')
  await page.waitForTimeout(100)
  assert.ok(r.players[0].ghost.follow)
  const followed = r.players.find((p) => p.id === r.players[0].ghost.follow)
  assert.ok(Math.hypot(r.players[0].ghost.x - followed.x, r.players[0].ghost.z - followed.z) >= 1.0)
  await page.getByText('👏', { exact: true }).click()
  await page.waitForSelector('#names .ghost-react')
  assert.equal(await page.locator('#names .ghost-react').textContent(), '👏')
  assert.ok(r.players[0].ghost.reveal >= 1.5)
  await capture('spectator')
  assert.deepEqual(errors, [])
  console.log(
    'PASS · one projected Chrome window and three socket clients, four portraits, hidden selection, reveal, ghost, side follow and floating reaction',
  )
} finally {
  clients.forEach((c) => c.close())
  await browser?.close()
  app.io.close()
}
