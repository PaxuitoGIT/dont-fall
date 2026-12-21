import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CONTROL_PROFILES,
  controlProfile,
  stickVector,
  detectTouchCapabilities,
  needsLandscapeLock,
} from '../client/touch.js'
import { DISTRICTS } from '../server/districts.js'
import { Room } from '../server/room.js'
import { bank } from '../server/bank.js'

test('CONTROL_PROFILES covers lobby and all 14 districts (0..13)', () => {
  assert.ok(CONTROL_PROFILES.lobby)
  assert.equal(controlProfile('lobby', null), CONTROL_PROFILES.lobby)
  assert.equal(controlProfile('question', 0), null)
  for (const d of DISTRICTS) {
    const profile = controlProfile('play', d.id)
    assert.ok(profile, 'missing profile for district ' + d.id)
    assert.ok(['stick', 'dpad', 'none'].includes(profile.left))
    assert.ok(Array.isArray(profile.actions))
  }
})

test('stickVector respects deadzone, clamps magnitude, and emits exact {-1,0,1} sectors', () => {
  assert.deepEqual(stickVector(0, 0, 50), { x: 0, z: 0, nx: 0, ny: 0 })
  assert.deepEqual(stickVector(5, -5, 50), { x: 0, z: 0, nx: 0, ny: 0 })
  assert.deepEqual(stickVector(0, 0, 0), { x: 0, z: 0, nx: 0, ny: 0 })

  const directions = [
    [50, 0, 1, 0],
    [40, 40, 1, 1],
    [0, 50, 0, 1],
    [-40, 40, -1, 1],
    [-50, 0, -1, 0],
    [-40, -40, -1, -1],
    [0, -50, 0, -1],
    [40, -40, 1, -1],
  ]
  for (const [dx, dy, ex, ez] of directions) {
    const out = stickVector(dx, dy, 50)
    assert.equal(out.x, ex)
    assert.equal(out.z, ez)
    assert.ok([-1, 0, 1].includes(out.x))
    assert.ok([-1, 0, 1].includes(out.z))
    assert.ok(Math.hypot(out.nx, out.ny) <= 1.001)
  }

  const clamped = stickVector(400, 0, 50)
  assert.equal(clamped.x, 1)
  assert.equal(clamped.z, 0)
  assert.equal(clamped.nx, 1)
  assert.equal(clamped.ny, 0)
})

test('needsLandscapeLock enforces horizontal only on mobile/touch viewports', () => {
  assert.equal(needsLandscapeLock({ coarse: true, hasTouch: true, width: 390, height: 844 }), true)
  assert.equal(needsLandscapeLock({ coarse: true, hasTouch: true, width: 844, height: 390 }), false)
  assert.equal(needsLandscapeLock({ coarse: false, hasTouch: true, width: 390, height: 844 }), true)
  assert.equal(needsLandscapeLock({ coarse: false, hasTouch: false, width: 390, height: 844 }), false)
  assert.equal(needsLandscapeLock({ coarse: false, hasTouch: false, width: 1280, height: 720 }), false)

  const mobileCaps = detectTouchCapabilities({
    matchMedia: () => ({ matches: true }),
    navigator: { maxTouchPoints: 5 },
    innerWidth: 390,
    innerHeight: 844,
  })
  assert.equal(mobileCaps.isTouchLayout, true)
  assert.equal(needsLandscapeLock(mobileCaps), true)
})

test('every touch control profile drives real Room actions across lobby and districts 0..13', () => {
  const r = new Room('TOUCH', bank)
  r.add('p1', 'Ana')
  r.add('p2', 'Beto')

  // Lobby profile
  const lobbyProfile = controlProfile('lobby', null)
  assert.equal(lobbyProfile.left, 'stick')
  r.handle('p1', { type: 'move', round: 0, phase: 'lobby', x: 1, z: -1 }, 10)
  assert.deepEqual(r.players[0].input, { x: 1, z: -1 })
  r.handle('p1', { type: 'action', round: 0, phase: 'lobby', value: 'jump' }, 11)
  assert.ok(r.players[0].vy > 0)
  r.players[0].y = 0
  r.players[0].vy = 0
  r.players[0].cool = 0
  r.handle('p1', { type: 'action', round: 0, phase: 'lobby', value: 'use' }, 12)
  assert.ok(r.players[0].pushWait > 0)

  // All 14 districts (0..13)
  let t = 100
  for (const d of DISTRICTS) {
    const profile = controlProfile('play', d.id)
    r.startSandbox(d.id, false, t)
    t += 1300
    r.tick(t, 0.03)
    assert.equal(r.phase, 'play')
    const p1 = r.players[0]
    p1.cool = 0
    p1.pushWait = 0

    if (profile.left === 'stick') {
      r.handle('p1', { type: 'move', round: r.round, phase: 'play', x: 1, z: 0 }, ++t)
      assert.deepEqual(p1.input, { x: 1, z: 0 }, 'stick move failed on district ' + d.id)
    } else if (profile.left === 'dpad') {
      const beforeRow = p1.row || 0
      r.handle('p1', { type: 'hop', round: r.round, phase: 'play', x: 0, z: -1 }, ++t)
      assert.equal(p1.row, beforeRow + 1, 'dpad hop failed on district ' + d.id)
    }

    for (const act of profile.actions) {
      p1.cool = 0
      p1.pushWait = 0
      p1.y = 0
      p1.vy = 0
      if (d.id === 0 && act.id === 'use') {
        p1.ball = true
        r.handle('p1', { type: 'action', round: r.round, phase: 'play', value: 'use' }, ++t)
        assert.ok(r.arena.shots.length > 0, 'Mercado ball throw failed')
      } else {
        r.handle('p1', { type: 'action', round: r.round, phase: 'play', value: act.id }, ++t)
        if (act.id === 'jump') assert.ok(p1.vy > 0, 'jump failed on district ' + d.id)
        else if (act.id === 'dive') assert.equal(p1.action, 'dive', 'dive failed on district ' + d.id)
        else if (d.id === 7)
          assert.ok(r.arena.shoves[p1.id] > r.arena.elapsed, 'turbo failed on district 7')
        else if (d.id === 8)
          assert.ok(
            r.arena.presents.some((g) => g.id === p1.id),
            'bomb failed on district 8',
          )
        else assert.ok(p1.pushWait > 0, 'push failed on district ' + d.id)
      }
    }

    if (profile.directAim) {
      if (d.id === 11) {
        r.handle(
          'p1',
          { type: 'aim', round: r.round, phase: 'play', kind: 'move', x: 2.5, z: -1.5 },
          ++t,
        )
        assert.deepEqual(r.arena.aim[p1.color], { x: 2.5, z: -1.5 })
      }
      if (d.id === 13) {
        const lit = r.arena.windows.find((w) => w.until > 0)
        assert.ok(lit)
        r.handle(
          'p1',
          { type: 'aim', round: r.round, phase: 'play', kind: 'click', x: lit.x, z: lit.z },
          ++t,
        )
        assert.ok(r.arena.aim[p1.color].points >= 1)
      }
    }
  }
})
