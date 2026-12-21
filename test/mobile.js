import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { createGame } from '../server/http.js'
import { bank } from '../server/bank.js'
import { DISTRICTS } from '../server/districts.js'

const out = 'output/playwright/'
await mkdir(out, { recursive: true })
const softwareCI = process.env.CI === 'true'
const app = createGame(bank, softwareCI ? 60000 : 12000)
app.http.listen(0, '127.0.0.1')
await once(app.http, 'listening')
const origin = 'http://127.0.0.1:' + app.http.address().port
const timeout = softwareCI ? 45000 : 13000
const errors = []
let browser

try {
  browser = await chromium.launch({
    channel: process.env.PW_CHANNEL || (process.platform === 'win32' ? 'chrome' : undefined),
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: softwareCI ? 1 : 2,
  })
  const page = await context.newPage()
  if (softwareCI) {
    await page.addInitScript(() => {
      const frame = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (callback) => setTimeout(() => frame(callback), 120)
    })
  }
  page.setDefaultTimeout(timeout)
  page.on('pageerror', (err) => {
    errors.push(err.message)
    console.error(err)
  })
  page.on('response', (r) => {
    if (r.status() >= 400) console.error(r.status(), r.url())
  })
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })

  const cdp = await context.newCDPSession(page)
  const touchDrag = async (x0, y0, x1, y1, steps = 5, holdMs = 240) => {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: x0, y: y0, id: 1 }],
    })
    for (let s = 1; s <= steps; s++) {
      const x = x0 + ((x1 - x0) * s) / steps
      const y = y0 + ((y1 - y0) * s) / steps
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y, id: 1 }],
      })
      await page.waitForTimeout(25)
    }
    await page.waitForTimeout(holdMs)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
  }
  const tapBox = async (selector) => {
    const loc = page.locator(selector)
    await loc.waitFor({ state: 'visible' })
    await loc.tap()
  }
  const dragStickRight = async (holdMs = 260) => {
    const box = await page.locator('#touch-stick').boundingBox()
    assert.ok(box, 'Missing #touch-stick')
    const cx = box.x + box.width / 2
    const cy = box.y + box.height / 2
    await touchDrag(cx, cy, cx + box.width * 0.42, cy, 4, holdMs)
  }
  const capture = async (name) => {
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: out + name + '.png', timeout })
    console.log('Captured', name)
  }

  await page.goto(origin)
  await page.waitForSelector('.home')

  // 1. Portrait mode must lock with #rotate-lock
  await page.waitForSelector('#rotate-lock:not([hidden])')
  assert.equal(await page.locator('body').getAttribute('data-touch'), 'yes')
  await capture('mobile-portrait-lock')

  // 2. Landscape mode unlocks and enables horizontal touch HUD
  await page.setViewportSize({ width: 844, height: 390 })
  await page.locator('#rotate-lock').waitFor({ state: 'hidden' })
  await page.touchscreen.tap(10, 10).catch(() => {})
  await tapBox('[data-act="create"]')
  await page.fill('#name', 'Móvil')
  await tapBox('#enter button')
  await page.waitForSelector('.roomcode')
  await page.waitForSelector('canvas')
  await tapBox('[data-act="bot"]')

  const room = [...app.rooms.values()][0]
  assert.ok(room)
  await page.waitForSelector('#touch-controls:not([hidden])')
  assert.equal(await page.locator('.keys').isVisible(), false)

  // Verify lobby touch buttons do not overlap the right-hand lobby aside
  const asideBox = await page.locator('aside').boundingBox()
  const rightBox = await page.locator('#touch-controls .touch-right').boundingBox()
  assert.ok(asideBox && rightBox && rightBox.x + rightBox.width <= asideBox.x + 2)

  const lobbyX0 = room.players[0].x
  await dragStickRight(260)
  assert.ok(room.players[0].x > lobbyX0 + 0.15, 'Lobby touch stick did not move player right')
  await tapBox('[data-touch-act="jump"]')
  await page.waitForTimeout(80)
  assert.ok(room.players[0].y > 0 || room.players[0].vy > 0 || room.players[0].action === 'jump')
  room.players[0].y = 0
  room.players[0].vy = 0
  room.players[0].cool = 0
  await tapBox('[data-touch-act="use"]')
  await page.waitForTimeout(80)
  assert.ok(room.players[0].pushWait > 0)
  await capture('mobile-lobby')

  // 3. Verify all 14 districts (0..13) in sandbox with real touch controls
  if (softwareCI) {
    const set = room.set.bind(room)
    room.set = (phase, now, ms) => set(phase, now, phase === 'play' ? 60000 : ms)
  }

  await tapBox('[data-act="sandbox"]')
  for (const d of DISTRICTS) {
    if (d.id === 0) await tapBox('[data-act="sandbox-go"][data-game="0"]')
    else await page.selectOption('#sandbox-switch', String(d.id))
    await page.waitForSelector('body.ready')
    room.end = 1
    await page.waitForSelector('body.play')
    await page.waitForTimeout(160)
    await page.waitForSelector('#touch-controls:not([hidden])')
    assert.equal(await page.locator('.keys').isVisible(), false)
    assert.equal(room.game, d.id)
    const p = room.players[0]
    p.cool = 0
    p.pushWait = 0
    p.stun = 0

    if (d.id === 4) {
      await page.waitForSelector('#touch-dpad')
      const beforeRow = p.row || 0
      await tapBox('[data-hop="0,-1"]')
      await page.waitForTimeout(220)
      assert.ok(p.row > beforeRow, 'Hora punta D-pad up did not advance row')
      p.hopCool = 0
      const beforeX = p.x
      await tapBox('[data-hop="1,0"]')
      await page.waitForTimeout(220)
      assert.ok(p.x > beforeX, 'Hora punta D-pad right did not move laterally')
      await capture('mobile-play-dpad')
    } else if (d.id === 13) {
      assert.equal(await page.locator('#touch-stick').count(), 0)
      await page.waitForSelector('.touch-hint')
      await page.waitForTimeout(320)
      // Project a burning window onto the 844x390 facade view and tap it directly.
      const lit = room.arena.windows.find((w) => w.until > room.arena.elapsed)
      assert.ok(lit, 'Expected at least one burning window in district 13')
      const dz = 18.6 - 0.25
      const halfH = dz * Math.tan((36 * Math.PI) / 180 / 2)
      const halfW = halfH * (844 / 390)
      const wy = 4.2 - lit.z * (2.15 / 2.55)
      const sx = Math.max(20, Math.min(824, (0.5 + lit.x / (2 * halfW)) * 844))
      const sy = Math.max(20, Math.min(370, (0.5 - (wy - 4.37) / (2 * halfH)) * 390))
      await page.touchscreen.tap(sx, sy)
      await page.waitForTimeout(120)
      assert.ok(
        room.arena.aim[p.color].points >= 1,
        'Alarma de incendios direct touch did not extinguish window',
      )
      await capture('mobile-play-fire')
    } else {
      await page.waitForSelector('#touch-stick')
      if (d.id === 3) room.arena.elapsed = -60
      if (d.id === 10) p.y = 0
      const beforeX = p.x
      await dragStickRight(260)
      if (d.id !== 10) assert.ok(p.x > beforeX + 0.05 || p.dx > 0.5, 'Stick failed on district ' + d.id)

      if (d.id === 0) {
        await tapBox('[data-touch-act="jump"]')
        await page.waitForTimeout(80)
        assert.ok(p.y > 0 || p.vy > 0 || p.action === 'jump', 'Mercado jump failed')
        p.ball = true
        p.cool = 0
        await page.waitForFunction(() =>
          document.querySelector('[data-touch-act="use"]')?.classList.contains('ball-ready'),
        )
        await tapBox('[data-touch-act="use"]')
        await page.waitForTimeout(80)
        assert.ok(room.arena.shots.length > 0, 'Mercado throw failed')
      } else if ([1, 2].includes(d.id)) {
        await tapBox('[data-touch-act="dive"]')
        await page.waitForTimeout(80)
        assert.equal(p.action, 'dive', 'Dive failed on district ' + d.id)
        p.cool = 0
        await tapBox('[data-touch-act="use"]')
        await page.waitForTimeout(80)
        assert.ok(p.pushWait > 0, 'Push failed on district ' + d.id)
      } else if ([3, 10].includes(d.id)) {
        if (d.id === 3) await capture('mobile-play-stick')
        await tapBox('[data-touch-act="jump"]')
        await page.waitForTimeout(80)
        assert.ok(p.y > 0 || p.vy > 0 || p.action === 'jump', 'Jump failed on district ' + d.id)
        p.y = 0
        p.vy = 0
        p.cool = 0
        await tapBox('[data-touch-act="use"]')
        await page.waitForTimeout(80)
        assert.ok(p.pushWait > 0, 'Push failed on district ' + d.id)
      } else if ([5, 12].includes(d.id)) {
        await tapBox('[data-touch-act="use"]')
        await page.waitForTimeout(80)
        assert.ok(p.pushWait > 0, 'Push failed on district ' + d.id)
      } else if (d.id === 7) {
        await tapBox('[data-touch-act="use"]')
        await page.waitForTimeout(80)
        assert.ok(room.arena.shoves[p.id] > room.arena.elapsed, 'Obra expres turbo failed')
      } else if (d.id === 8) {
        await tapBox('[data-touch-act="use"]')
        await page.waitForTimeout(80)
        assert.ok(
          room.arena.presents.some((g) => g.id === p.id),
          'Estallido bomb placement failed',
        )
      } else if (d.id === 9) {
        await tapBox('[data-touch-act="jump"]')
        await page.waitForTimeout(80)
        assert.ok(p.y > 0 || p.vy > 0 || p.action === 'jump', 'Salto de altura jump failed')
        p.y = 0
        p.vy = 0
        p.cool = 0
        await tapBox('[data-touch-act="dive"]')
        await page.waitForTimeout(80)
        assert.equal(p.action, 'dive', 'Salto de altura dive failed')
      } else if (d.id === 11) {
        await page.touchscreen.tap(520, 170)
        await page.waitForTimeout(80)
        assert.ok(room.arena.aim[p.color], 'Vuelo rasante direct touch aim failed')
      }
    }
    console.log('Mobile touch PASS district', d.id, d.name)
  }

  // 4. Verify ghost mode touch controls when eliminated in a non-pointer district
  await page.selectOption('#sandbox-switch', '0')
  await page.waitForSelector('body.ready')
  room.end = 1
  await page.waitForSelector('body.play')
  room.players[0].active = false
  await page.waitForSelector('#ghost-hud:not([hidden])')
  await page.locator('#touch-controls').waitFor({ state: 'hidden' })
  await page.touchscreen.tap(500, 190)
  await page.waitForTimeout(120)
  assert.ok(room.players[0].ghost.cool > 0, 'Ghost touch tap did not trigger ghost action')

  // 5. Return to lobby, enable Australia rehearsal, verify mobile question layout & scripted Vuelo rasante draw
  await tapBox('#sandbox-bar [data-act="sandbox-exit"]')
  await page.waitForSelector('body.lobby')
  await tapBox('[data-act="filters"]')
  await page.check('#rehearsal')
  await page.waitForFunction(() => document.querySelector('aside p')?.textContent.includes('Ensayo'))
  await page.getByRole('button', { name: 'Listo' }).click()
  await tapBox('[data-act="start"]')
  await page.waitForSelector('body.intro')
  await tapBox('#skip-intro')
  await page.waitForSelector('body.question')
  assert.equal(room.q.id, 'Q001')

  const optionBoxes = await page.locator('.choice').evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect()
      return { bottom: r.bottom, right: r.right }
    }),
  )
  assert.equal(optionBoxes.length, 4)
  assert.ok(optionBoxes.every((b) => b.bottom <= 392 && b.right <= 846))
  await capture('mobile-question')

  const canberraIdx = room.publicQ.options.indexOf('Canberra')
  assert.ok(canberraIdx >= 0)
  await tapBox('.choice[data-idx="' + canberraIdx + '"]')
  room.handle(
    room.players[1].id,
    { type: 'answer', round: room.round, phase: 'question', value: 'Canberra' },
    room.start + 500,
  )
  await page.waitForSelector('body.reveal')
  room.end = 1
  await page.waitForSelector('body.draw')
  assert.equal(room.game, 11, 'Australia rehearsal should script Vuelo rasante (11)')

  assert.deepEqual(errors, [])
  console.log(
    'PASS · portrait lock, landscape HUD, lobby, all 14 districts (0..13), ghost touch, and rehearsal -> Vuelo rasante',
  )
} finally {
  await browser?.close()
  app.io.close()
}
