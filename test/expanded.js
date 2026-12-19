import assert from 'node:assert/strict'
import { DISTRICTS } from '../server/districts.js'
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
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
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
  const capture = async (name, clip) => {
    await page.waitForTimeout(380)
    await page.screenshot({ path: 'output/playwright/' + name + '.png', clip })
  }

  for (let i = 0; i < 3; i++) await click('bot')
  await click('sandbox')
  assert.equal(await page.locator('.sandbox-card svg').count(), DISTRICTS.length)
  await capture('catalog')
  for (const d of DISTRICTS) {
    if (!d.id) await page.click('[data-act="sandbox-go"][data-game="0"]')
    else await page.selectOption('#sandbox-switch', String(d.id))
    await page.waitForSelector('body.ready')
    await page.waitForSelector('body.play')
    assert.deepEqual(errors, [])
    assert.equal(r.game, d.id)
    await page.mouse.move(600, 380)
    await page.mouse.click(658, 366)
    await page.keyboard.press('Space')
    await capture('new' + d.id)
    assert.deepEqual(errors, [])
    assert.ok(await page.locator('#target').textContent(), d.name)
    console.log(d.id, d.name)
  }
  await click('sandbox-exit')
  await page.waitForSelector('body.lobby')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  app.io.close()
}
