// Four real browser contexts on one machine. Accelerated fixtures are for consistency, not FPS.
import { chromium } from 'playwright'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { createGame } from '../server/http.js'

const app = createGame()
app.http.listen(0, '127.0.0.1')
await once(app.http, 'listening')
const origin = 'http://127.0.0.1:' + app.http.address().port
const errors = []
let browser
try {
  browser = await chromium.launch({
    channel: process.platform === 'win32' ? 'chrome' : undefined,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
  const pages = []
  const all = (fn) => Promise.all(pages.map(fn))
  const phase = (name) => all((p) => p.waitForSelector('body.' + name))
  let room
  async function enter(name) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 0.5 })
    p.setDefaultTimeout(45000)
    pages.push(p)
    p.on('pageerror', (err) => errors.push(err.message))
    await p.goto(origin)
    await p.click(room ? '[data-act=join]' : '[data-act=create]')
    await p.fill('#name', name)
    if (room) await p.fill('#code', room.code)
    await p.click('#enter button')
    await p.waitForSelector('canvas')
    room = [...app.rooms.values()][0]
    await p.waitForSelector('#names span')
  }
  for (const name of ['Ana', 'Bruno', 'Clara']) await enter(name)
  const host = pages[0]
  for (const size of [3, 4]) {
    if (size === 4) await enter('Dani')
    await all((p) =>
      p.waitForFunction(
        (count) => document.querySelectorAll('.players > [data-seat]').length === count,
        size,
      ),
    )
    await host.click('[data-act=start]')
    for (let point = 1; point <= 5; point++) {
      await phase('question')
      const answer = room.q.answer
      await all((p, index) =>
        p.evaluate(
          ({ right, answer }) => {
            const buttons = [...document.querySelectorAll('.choice')]
            const typed = document.querySelector('#typed')
            if (typed) {
              typed.value = right ? answer : 'sin acierto'
              typed.dispatchEvent(new Event('input', { bubbles: true }))
            } else
              buttons.find((button) => (button.textContent.slice(1).trim() === answer) === right).click()
            if (typed) document.querySelector('#lock').click()
          },
          { right: index === 0, answer },
        ),
      )
      await phase('reveal')
      assert.equal(room.players.filter((p) => p.active).length, 1)
      room.end = 1
      await phase(point === 5 ? 'final' : 'result')
      assert.equal(room.players[0].score, point)
      if (point < 5) room.end = 1
    }
    const scores = await all((p) => p.locator('.gala h3').allTextContents())
    for (const score of scores) {
      assert.equal(score.length, size)
      assert.match(score[0], /Ana.*5\/5/)
      assert.deepEqual(score, scores[0])
    }
    await host.click('[data-act=rematch]')
    await phase('lobby')
    assert.ok(room.players.every((p) => p.score === 0))
    console.log('PASS', size, 'Chrome contexts · five direct points · identical standings · rematch')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  app.io.close()
}
