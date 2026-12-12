import test from 'node:test'
import assert from 'node:assert/strict'
import { arena, simulate, action } from '../server/arena.js'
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
  const tied = simulate(r, 0.03)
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
