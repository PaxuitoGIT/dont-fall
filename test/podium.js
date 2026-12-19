import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createGame } from '../server/http.js'
import { bank } from '../server/bank.js'
import { once } from 'node:events'
const app = createGame(bank)
app.http.listen(0, '127.0.0.1')
await once(app.http, 'listening')
const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL || (process.platform === 'win32' ? 'chrome' : undefined),
})
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.stack))
  page.setDefaultTimeout(9000)
  await page.goto('http://127.0.0.1:' + app.http.address().port)
  const click = (act) => page.click('[data-act="' + act + '"]')
  await click('create')
  await page.fill('#name', 'Binhao')
  await page.click('#enter button')
  await page.waitForSelector('canvas')
  const r = [...app.rooms.values()][0]
  const capture = async (name) => {
    await page.waitForTimeout(380)
    await page.screenshot({ path: 'output/playwright/' + name + '.png' })
  }

  for (const size of [2, 3, 4]) {
    await click('bot')
    await page.waitForFunction(
      (n) => document.querySelectorAll('.players > [data-seat]').length === n,
      size,
    )
    // Accelerate the clocks and qualify the entire room for a survival round.
    await click('start')
    for (const phase of ['intro', 'question', 'reveal', 'draw', 'travel', 'ready']) {
      await page.waitForSelector('body.' + phase)
      if (phase === 'reveal') for (const p of r.players) p.active = true
      if (phase === 'question') r.random = () => 0.23
      r.end = 1
    }
    await page.waitForSelector('body.play')
    assert.equal(r.game, 3)
    const winner = r.players[size - 1]
    winner.score = 4
    for (const p of r.players) p.active = p === winner
    await page.waitForSelector('body.final')
    await capture('podium-' + size)
    assert.deepEqual(errors, [])
    const ids = await page
      .locator('#names span')
      .evaluateAll((nodes) => nodes.map((el) => el.dataset.id))
    assert.deepEqual(ids.sort(), r.players.map((p) => p.id).sort())
    assert.equal(r.winner, winner.id)
    console.log('PASS podium', size)
    await click('rematch')
    await page.waitForSelector('body.lobby')
  }
} finally {
  await browser.close()
  app.io.close()
}
