import test from 'node:test'
import assert from 'node:assert/strict'
import { arena, simulate, action } from '../server/arena.js'
function match(n = 2) {
  const r = {
    game: 3,
    phase: 'play',
    players: Array.from({ length: n }, (_, id) => ({ id, pushes: 0 })),
  }
  arena(
    r,
    r.players.map((p) => p.id),
  )
  return r
}
test('S5 starts clear, accelerates and reverses with server time', () => {
  for (const n of [2, 3, 4]) {
    const r = match(n)
    assert.equal(simulate(r, 0.05), undefined)
    assert.ok(r.players.every((p) => p.active))
    r.arena.elapsed = 2
    simulate(r, 0.03)
    const first = r.arena.speed
    r.arena.elapsed = 8
    simulate(r, 0.03)
    assert.ok(first > 0 && r.arena.speed > first)
    r.arena.elapsed = 14
    simulate(r, 0.03)
    assert.ok(r.arena.speed < 0)
  }
})
test('S5 a jump clears the bar, simultaneous hits keep tied players', () => {
  const r = match()
  action(r, r.players[0], 'jump')
  for (let i = 0; i < 4; i++) simulate(r, 0.05)
  r.arena.angle = 0
  simulate(r, 0.03)
  assert.deepEqual(r.arena.outcome, [r.players[0]])
  const tie = match()
  tie.arena.angle = 0
  simulate(tie, 0.03)
  assert.deepEqual(tie.arena.outcome, tie.players)
})
test('S5 push can knock a rival off the circular platform', () => {
  const r = match()
  const [p, q] = r.players
  p.x = 2.7
  q.x = 3.65
  action(r, p, 'use')
  simulate(r, 0.06)
  assert.deepEqual(r.arena.outcome, [p])
  assert.equal(p.pushes, 1)
})

test('S5 a push leaves time to jump and the slowing arm is safe during reversal', () => {
  const r = match()
  const p = r.players[0]
  action(r, p, 'use')
  simulate(r, 0.08)
  simulate(r, 0.08)
  action(r, p, 'jump')
  assert.equal(p.vy, 6)
  assert.ok(p.pushWait > 1)
  r.arena.elapsed = 12
  r.arena.angle = 0
  simulate(r, 0.03)
  assert.ok(r.arena.turning && r.players.every((q) => q.active))
})
