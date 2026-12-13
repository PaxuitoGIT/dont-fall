import test from 'node:test'
import assert from 'node:assert/strict'
import { arena, simulate, action, place } from '../server/arena.js'
function match(game) {
  const r = { game, phase: 'play', players: [{ id: 1 }, { id: 2 }, { id: 3 }] }
  arena(r, [1, 2])
  return r
}
test('I9 contested coins do not depend on order', () => {
  const r = match(0)
  r.players[0].x = -0.5
  r.players[1].x = 0.5
  simulate(r, 0.03)
  assert.deepEqual(
    r.players.slice(0, 2).map((p) => p.coins),
    [0, 0],
  )
})
test('U4 simultaneous falls trigger a tied restart', () => {
  const r = match(1)
  for (const p of r.players.slice(0, 2)) {
    p.x = ((r.arena.tiles.findIndex((x) => x !== r.arena.target) % 5) - 2) * 3
    p.z = -3
  }
  r.arena.closing = 1
  let tied = simulate(r, 0.03)
  assert.equal(r.arena.closed, true)
  assert.ok(r.players.slice(0, 2).every((p) => !p.active))
  for (let i = 0; i < 30 && !tied; i++) tied = simulate(r, 0.03)
  assert.equal(tied.length, 2)
  arena(
    r,
    tied.map((p) => p.id),
    true,
  )
  assert.ok(r.arena.overtime)
  assert.equal(r.players[2].active, false)
})
test('I5 audience cannot jump or move', () => {
  const r = match(0)
  const p = r.players[2]
  action(r, p, 'jump')
  assert.equal(p.vy, undefined)
})
test('I7 lobby lecterns block movement without trapping players', () => {
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const r = { phase: 'lobby', players: [{ id: 1, active: true }] }
      const p = r.players[0]
      place(p, 0)
      p.x = sx * 5.2
      p.z = sz * 2.8
      p.input = { x: sx, z: 0 }
      for (let i = 0; i < 20; i++) simulate(r, 0.05)
      assert.ok(p.x * sx <= 5.731)

      place(p, 0)
      p.x = sx * 6.2
      p.z = sz * 2.8 - 1.2
      p.input = { x: 0, z: 1 }
      for (let i = 0; i < 20; i++) simulate(r, 0.05)
      assert.ok(Math.abs(p.z - sz * 2.8) >= 0.889)

      place(p, 0)
      p.x = sx * 7.1
      p.z = sz * 2.8
      p.input = { x: -sx, z: 0 }
      simulate(r, 0.05)
      assert.ok(Math.abs(p.x) <= 7.13 && Math.abs(p.z) <= 4.14)
      assert.ok(!(p.x * sx > 5.73 && Math.abs(p.z - sz * 2.8) < 0.89))
    }
  }
})
test('S5 dodgeball hit stuns rival and blocks movement, actions and pickups while stunned', () => {
  const r = match(0)
  const [a, b] = r.players
  a.x = -2
  a.z = 0
  a.dx = 1
  a.dz = 0
  a.ball = true
  b.x = 0
  b.z = 0
  b.ball = true
  r.arena.coins[0].x = -6.5
  r.arena.coins[0].z = -3.8
  action(r, a, 'use')
  assert.equal(a.ball, false)
  assert.equal(r.arena.shots.length, 1)
  for (let i = 0; i < 6 && b.stun <= 0; i++) simulate(r, 0.05)
  assert.ok(b.stun > 1.5)
  assert.ok(b.shield > 2)
  assert.equal(b.ball, false)
  r.arena.coins[0].x = b.x
  r.arena.coins[0].z = b.z
  const bx = b.x
  b.input = { x: 1, z: 0 }
  const prevVy = b.vy
  action(r, b, 'jump')
  assert.equal(b.vy, prevVy)
  simulate(r, 0.05)
  assert.equal(b.moving, false)
  assert.equal(b.coins, 0)
  for (let i = 0; i < 48; i++) simulate(r, 0.05)
  assert.equal(b.stun, 0)
  b.input = { x: 1, z: 0 }
  simulate(r, 0.05)
  assert.equal(b.moving, true)
  assert.ok(b.x >= bx)
})
test('S5 Mercado spawns non-grid random coins with bonus +3 coin and randomizes respawns', () => {
  const r = match(0)
  const coins = r.arena.coins
  assert.equal(coins.length, 12)
  assert.equal(coins.filter((c) => c.value === 3).length, 1)
  assert.ok(coins.slice(1).every((c) => Math.abs(c.x) <= 6.4 && Math.abs(c.z) <= 3.5))
  assert.ok(coins.slice(1).some((c) => !Number.isInteger(c.x) || !Number.isInteger(c.z)))
  const target = coins[2]
  const origX = target.x
  const origZ = target.z
  r.players[0].x = origX
  r.players[0].z = origZ
  r.players[1].x = -7
  r.players[1].z = -4
  simulate(r, 0.05)
  assert.equal(r.players[0].coins, target.value || 1)
  assert.ok(target.delay > 0 && target.pending)
  for (let i = 0; i < 55 && target.delay > 0; i++) simulate(r, 0.05)
  assert.equal(target.delay, 0)
  assert.equal(target.pending, false)
  assert.ok(target.x !== origX || target.z !== origZ)
})

test('S5 opening bonuses, tile positions and drop warnings avoid fixed seat advantages', () => {
  const r = match(0)
  assert.equal(r.arena.coins[0].value, 3)
  assert.equal(r.arena.coins[0].x, 0)
  assert.equal(r.arena.coins[0].z, 0)
  const patterns = new Set()
  for (const value of [0, 0.4, 0.9]) {
    r.random = () => value
    r.game = 1
    arena(r, [1, 2, 3])
    const safe = r.arena.tiles.map((n) => n === r.arena.target)
    patterns.add(safe.join())
    assert.deepEqual(safe, [...safe].reverse())
    for (const row of [0, 5, 10]) assert.ok(safe.slice(row, row + 5).some(Boolean))
    r.game = 2
    for (const ids of [
      [1, 2],
      [1, 2, 3],
    ]) {
      arena(r, ids)
      assert.equal(r.arena.drops.length, 3)
      for (const p of r.players.filter((p) => p.active))
        assert.ok(!r.arena.zones.includes(Math.floor((p.z + 4.5) / 3) * 5 + Math.floor((p.x + 7.5) / 3)))
    }
  }
  assert.equal(patterns.size, 3)
})
