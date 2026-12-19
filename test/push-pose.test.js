import test from 'node:test'
import assert from 'node:assert/strict'
import { pushReach } from '../client/push-pose.js'
import { action, place, simulate } from '../server/arena.js'

test('S5 a push extends then retracts in the lobby and during Puerto Grúa recovery', () => {
  for (const game of [null, 1, 2, 3]) {
    const p = { active: true }
    place(p, 0)
    action({ players: [p], game, phase: game === null ? 'lobby' : 'play' }, p, 'use')
    assert.equal(p.pushWait, 2)
    assert.equal(pushReach(p, 0), 0)
    assert.equal(pushReach(p, 0.14), 1)
    assert.ok(pushReach(p, 0.3) > 0 && pushReach(p, 0.3) < 1)
    assert.equal(pushReach(p, 0.5), 0)
  }
  assert.ok(pushReach({ action: '', pushWait: 1.75 }) > 0)
  assert.equal(pushReach({ action: 'use', cool: 0.5 }), 0)
  assert.equal(pushReach({ action: 'dive', cool: 1.15 }), 0)
})

test('S5 pushWait counts down cleanly to zero in lobby and survival districts', () => {
  for (const game of [null, 1, 2, 3]) {
    const p = { active: true }
    place(p, 0)
    p.x = 2.5
    p.z = 0
    const room = {
      players: [p],
      game,
      phase: game === null ? 'lobby' : 'play',
      sandbox: game === null ? null : { solo: true },
      arena: {
        coins: [],
        shots: [],
        drops: [],
        lanes: [],
        tiles: [],
        closing: 1e6,
        interval: 1e6,
        speed: 0,
        angle: Math.PI / 2,
        elapsed: 0,
      },
    }
    action(room, p, 'use')
    assert.equal(p.pushWait, 2)
    for (let i = 0; i < 40; i++) simulate(room, 0.05)
    assert.equal(p.pushWait, 0)
  }
})

test('S5 rejected inputs cannot trigger or restart a push', () => {
  const p = { active: true }
  place(p, 0)
  const room = { players: [p], game: 3, phase: 'play' }
  p.stun = 1
  action(room, p, 'use')
  assert.equal(pushReach(p, 0.14), 0)
  p.stun = 0
  p.active = false
  action(room, p, 'use')
  assert.equal(pushReach(p, 0.14), 0)
  p.active = true
  p.pushWait = 1.1
  action(room, p, 'use')
  assert.equal(p.pushWait, 1.1)
  assert.equal(pushReach(p, 0.14), 0)
})

test('S5 active player push imparts strong knockback velocity to nearby rival', () => {
  const p = { active: true, pushes: 0 }
  const q = { active: true, pushes: 0 }
  place(p, 0)
  place(q, 1)
  p.x = 0
  p.z = 0
  q.x = 1.1
  q.z = 0
  action({ players: [p, q], game: 3, phase: 'play' }, p, 'use')
  assert.ok(Math.hypot(q.vx, q.vz) >= 14)
  assert.equal(p.pushes, 1)
})
