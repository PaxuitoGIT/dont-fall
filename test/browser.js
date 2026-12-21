import { chromium } from 'playwright'
import { createGame } from '../server/http.js'
import { bank } from '../server/bank.js'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import assert from 'node:assert/strict'

const out = 'output/playwright/'
await mkdir(out, { recursive: true })
const softwareCI = process.env.CI === 'true'
const app = createGame(bank, softwareCI ? 60000 : 12000)
app.http.listen(0, '127.0.0.1')
await once(app.http, 'listening')
const origin = 'http://127.0.0.1:' + app.http.address().port
const errors = []
const timeout = softwareCI ? 45000 : 13000
let browser
try {
  browser = await chromium.launch({
    channel: process.env.PW_CHANNEL || (process.platform === 'win32' ? 'chrome' : undefined),
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
  const pages = await Promise.all(
    [0, 1].map(async () => {
      // Keep both WebGL clients and the desktop layout. Limit raster work on shared CPU runners.
      const p = await browser.newPage({
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: softwareCI ? 0.5 : 1,
      })
      if (softwareCI) {
        await p.addInitScript(() => {
          const frame = window.requestAnimationFrame.bind(window)
          window.requestAnimationFrame = (callback) => setTimeout(() => frame(callback), 150)
        })
      }
      p.setDefaultTimeout(timeout)
      p.on('pageerror', (err) => {
        errors.push(err.message)
        console.error(err)
      })
      p.on('response', (r) => {
        if (r.status() >= 400) console.error(r.status(), r.url())
      })
      p.on('console', (m) => {
        if (m.type() === 'error') console.error(m.text())
      })
      await p.goto(origin)
      await p.waitForSelector('.home')
      return p
    }),
  )
  const [a, b] = pages
  async function capture(name) {
    await a.evaluate(() => document.fonts.ready)
    await a.screenshot({ path: out + name + '.png', timeout })
    console.log('Captured', name)
  }
  const wait = async (phase) => Promise.all(pages.map((p) => p.waitForSelector('body.' + phase)))
  const click = (p, act) => p.locator('[data-act="' + act + '"]').click()
  async function enter(p, name, code) {
    await click(p, code ? 'join' : 'create')
    await p.fill('#name', name)
    if (code) await p.fill('#code', code)
    await p.click('#enter button')
    await p.waitForSelector('.roomcode')
    await p.waitForSelector('canvas')
    await p.waitForSelector('#names span')
    console.log('Lobby rendered for', name)
  }
  await capture('home')
  await enter(a, 'Binhao')
  const code = (await a.locator('.roomcode button').innerText()).trim()
  await enter(b, 'Daniel', code)
  const room = app.rooms.get(code)
  await a.waitForSelector('#names span:nth-child(2)')
  await capture('lobby')
  assert.equal(await a.locator("[data-act='bot']").isVisible(), true)
  const botBtnBox = await a.locator("[data-act='bot']").boundingBox()
  const botIconBox = await a.locator("[data-act='bot'] svg").boundingBox()
  assert.ok(botBtnBox && botIconBox && botIconBox.x < botBtnBox.x + botBtnBox.width * 0.45)
  assert.equal(await a.locator("[data-act='start']").isEnabled(), true)
  await click(a, 'style')
  await a.waitForSelector('#alias')
  assert.equal(await a.locator('.looks .look svg').count(), 16)
  assert.equal(await a.locator('[data-style="color"]:disabled').count(), 1)
  await click(b, 'style')
  await b.locator('[data-style="color"][value="2"]').click()
  await a.waitForSelector('[data-style="color"][value="2"]:disabled')
  assert.equal(await a.locator('[data-style="color"][value="1"]').isEnabled(), true)
  room.handle(room.host, { type: 'style', color: 2 }, room.start)
  assert.equal(room.players[0].color, 0)
  await b.getByRole('button', { name: 'Listo' }).click()
  await a.locator('[data-part="hair"] [data-step="1"]').click()
  await a.waitForFunction(
    () => document.querySelector('[data-style="hair"][aria-pressed=true]')?.value === '1',
  )
  await a.keyboard.press('ArrowLeft')
  await a.locator('[data-style="accessory"][value="3"]').click()
  await a.waitForFunction(
    () => document.querySelector('[data-style="accessory"][aria-pressed=true]')?.value === '3',
  )
  await capture('wardrobe')
  await a.getByRole('button', { name: 'Listo' }).click()
  assert.equal(room.players[0].hair, 0)
  assert.equal(room.players[0].accessory, 3)
  const originalId = room.host
  await click(a, 'project')
  await a.reload()
  await a.waitForSelector('body[data-project] .roomcode')
  await a.waitForSelector('canvas')
  assert.equal(room.host, originalId)
  assert.equal(room.players.length, 2)
  assert.equal(room.players[0].offline, false)
  await click(a, 'project')
  console.log('Recovered seat, projection and host after browser reload')
  await click(a, 'filters')
  await click(b, 'filters')
  assert.equal(await b.locator('#level').isDisabled(), true)
  assert.equal(await b.locator('[data-act="none"]').isDisabled(), true)
  await click(a, 'none')
  await b.waitForFunction(() => document.querySelector('#pool')?.innerText.startsWith('0 preguntas'))
  assert.equal(await b.locator('.topics input:checked').count(), 0)
  await click(a, 'all')
  await a.selectOption('#level', 'Fácil')
  await a.waitForFunction(() => document.querySelector('#pool')?.innerText.startsWith('150 preguntas'))
  await b.waitForFunction(
    () =>
      document.querySelector('#pool')?.innerText.startsWith('150 preguntas') &&
      document.querySelector('#level')?.value === 'Fácil' &&
      document.querySelectorAll('.topics input:checked').length === 12,
  )
  await a.check('#rehearsal')
  await a.waitForFunction(() => document.querySelector('aside p')?.textContent.includes('Ensayo'))
  await b.waitForFunction(() => document.querySelector('#rehearsal')?.checked === true)
  await b.getByRole('button', { name: 'Listo' }).click()
  await a.getByRole('button', { name: 'Listo' }).click()
  // This fixture advances short phases explicitly. Slow software renderers can otherwise
  // miss a complete draw between Playwright polls or time out before the second answer.
  if (softwareCI) {
    const set = room.set.bind(room)
    room.set = (phase, now, ms) => {
      // The elimination is triggered below after the movement screenshot. A slow capture
      // must not close the first wave and start sudden death before we place the players.
      if (phase === 'play' && room.game === 3) room.arena.elapsed = -60
      if (phase === 'play' && room.game === 1) room.arena.closing = 60000
      if (phase === 'play' && room.game === 2) {
        room.arena.spawnTimer = 60000
        for (const d of room.arena.drops) d.remaining = 60000
      }
      set(phase, now, ['question', 'play'].includes(phase) ? 60000 : ms)
    }
    const tick = room.tick.bind(room)
    room.tick = (now, dt) => {
      const manual = ['reveal', 'draw', 'travel', 'ready', 'result'].includes(room.phase)
      if (manual && room.end !== 1 && now >= room.end) return
      tick(now, dt)
    }
  }
  room.random = () => 0.11
  await click(a, 'start')
  await wait('intro')
  assert.equal(room.view(room.start).question, undefined)
  assert.equal(await a.locator('.choice').count(), 0)
  const answer = async (p, yes) => {
    const q = room.q
    if (q.options.length) {
      const idx = room.publicQ.options.findIndex((x) => (x === q.answer) === yes)
      await p.locator('.choice').nth(idx).click()
    } else {
      await p.fill('#typed', yes ? q.answer : 'error')
      await p.click('#lock')
    }
  }
  const expire = () => {
    room.end = 1
  }
  for (let i = 0; i < 5; i++) {
    await wait('question')
    // Round 0 (Q001 Australia rehearsal) scripts Vuelo rasante (11); rounds 1..3 exercise 0, 1, 2.
    const scriptedDistrict = [11, 0, 1, 2][i]
    room.random = () => {
      room.random = () => [0.11, 0.35, 0.59, 0.79][i] ?? 0.11
      return (scriptedDistrict + 0.5) / 14
    }
    if (i === 0) {
      assert.equal(room.q.id, 'Q001')
      assert.equal(await a.locator('#lock').count(), 0)
      const hostBox = await a.locator('#host-stage').boundingBox()
      assert.ok(hostBox && hostBox.width > 20 && hostBox.height > 20)
      await capture('question')
    }
    await Promise.all([answer(a, true), answer(b, i < 4)])
    await wait('reveal')
    assert.equal(room.players.filter((p) => p.active).length, i < 4 ? 2 : 1)
    if (i === 4) {
      room.end += 8000
      await capture('reveal')
      await a.waitForSelector('body.fall')
      await a.waitForTimeout(180)
      await capture('trapdoor')
    }
    if (room.phase === 'reveal') expire()
    if (i < 4) {
      await wait('draw')
      assert.equal(room.game, scriptedDistrict)
      if (i === 2) {
        room.end += 8000
        assert.equal(await a.locator('.roulette-window[data-slots="3"]').count(), 1)
        const gamesSeen = await a
          .locator('.wheel-card')
          .evaluateAll((els) => new Set(els.map((el) => el.dataset.game)).size)
        assert.equal(gamesSeen, 14)
        await a.waitForTimeout(450)
        await capture('draw')
      }
      if (room.phase === 'draw') expire()
      await wait('travel')
      if (room.phase === 'travel') expire()
      await wait('ready')
      if (room.phase === 'ready') expire()
      await wait('play')
      if (scriptedDistrict === 3) room.arena.elapsed = -60
      const before = room.players[0].x
      await a.keyboard.down('d')
      await a.waitForTimeout(360)
      await a.keyboard.up('d')
      assert.ok(room.players[0].x > before)
      await capture(['flight', 'market', 'tiles', 'packages'][i])
      // Deterministic terminal positions for a short smoke test.
      if (scriptedDistrict === 11) {
        room.players[1].active = false
      } else if (scriptedDistrict === 0) {
        room.players[0].coins = 20
        expire()
      } else if (scriptedDistrict === 1) {
        const ar = room.arena
        assert.equal(room.phase, 'play')
        assert.equal(ar.closed, false)
        assert.equal(ar.overtime, false)
        for (const [j, p] of room.players.entries()) {
          const at = ar.tiles.findIndex((x) => (x === ar.target) === (j === 0))
          p.x = (at % 5) * 3 - 6
          p.z = Math.floor(at / 5) * 3 - 3
        }
        ar.closing = 1
      } else if (scriptedDistrict === 3) {
        room.players[1].x = 5
      } else {
        const ar = room.arena
        assert.equal(room.phase, 'play')
        assert.equal(ar.overtime, false)
        const target = ar.drops.find((d) => d.remaining > 0)
        const safe = Array.from({ length: 15 }, (_, idx) => idx).find(
          (idx) => !ar.drops.some((d) => d.cell === idx),
        )
        for (const [j, p] of room.players.entries()) {
          const at = j === 0 ? safe : target.cell
          p.x = (at % 5) * 3 - 6
          p.z = Math.floor(at / 5) * 3 - 3
        }
        target.remaining = 1
      }
    }
    await wait(i === 4 ? 'final' : 'result')
    assert.equal(room.players[0].score, i + 1)
    if (i === 0) {
      room.end += 8000
      await a.waitForSelector('.result-banner.has-winner')
      await capture('result')
    }
    if (i < 4 && room.phase === 'result') expire()
  }
  await a.waitForSelector('body.final #names span:nth-child(2)')
  const stage = await a.locator('#scene').boundingBox()
  const results = await a.locator('.gala').boundingBox()
  assert.ok(stage.x + stage.width <= results.x + 1)
  for (const k of [0, 1]) {
    const box = await a.locator('#names span').nth(k).boundingBox()
    assert.ok(box)
    assert.ok(box.x >= stage.x - 4)
    assert.ok(box.x + box.width <= results.x + 1)
    assert.ok(box.y >= stage.y)
    assert.ok(box.y + box.height <= stage.y + stage.height)
  }
  await capture('victory')
  const download = a.waitForEvent('download')
  await click(a, 'report')
  const file = await download
  const report = JSON.parse(await (await import('node:fs/promises')).readFile(await file.path(), 'utf8'))
  assert.equal(report.rounds, 5)
  assert.equal(report.rehearsal, true)
  assert.equal(report.players[0].score, 5)
  assert.equal(report.fpsByDistrict.length, 14)
  assert.ok(report.fpsByDistrict.every((n) => n === null || n > 0))
  assert.doesNotMatch(JSON.stringify(report), /Binhao|Canberra|Daniel/)
  await click(a, 'rematch')
  await wait('lobby')
  assert.ok(room.players.every((p) => p.score === 0))
  assert.equal(room.round, 0)
  // Verify the 5th district (Hora punta) in real browser via sandbox with discrete grid hops
  let seed = 17
  room.random = () => {
    seed = (seed * 48271) % 2147483647
    return (seed % 10000) / 10000
  }
  await click(a, 'sandbox')
  await a.click('[data-act="sandbox-go"][data-game="4"]')
  await wait('ready')
  expire()
  await wait('play')
  await a.keyboard.press('KeyW')
  await a.waitForTimeout(220)
  await a.keyboard.press('KeyW')
  await a.waitForTimeout(220)
  assert.ok(room.players[0].progress >= 1)
  await capture('crossy')
  await a.locator('#sandbox-bar [data-act="sandbox-exit"]').click()
  await wait('lobby')
  assert.deepEqual(errors, [])
  console.log(
    'PASS · two browsers, filter, 14-district draw, five districts played, movement, 5 points, rematch (accelerated server fixture)',
  )
} finally {
  await browser?.close()
  app.io.close()
}
