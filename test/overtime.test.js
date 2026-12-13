import test from 'node:test'
import assert from 'node:assert/strict'
import { Room } from '../server/room.js'
import { arena } from '../server/arena.js'

function duel(game, seats) {
  const r = new Room('ABCDE', [{ id: 'x', topic: 'T', difficulty: 'Fácil', options: [], answer: 'A' }])
  for (let i = 0; i < seats; i++) r.add(String(i), 'Ada' + i)
  r.handle('0', { type: 'start' }, 0)
  r.game = game
  arena(
    r,
    r.players.map((p) => p.id),
  )
  r.set('play', 0, 24000)
  return r
}
for (const game of [0, 1])
  for (const n of [2, 4]) {
    test(
      'S7 idle district ' + game + ' with ' + n + ' players returns to quiz after two attempts',
      () => {
        const r = duel(game, n)
        let restarts = 0,
          t = 0
        while (t < 47000 && r.phase !== 'result') {
          t += 50
          const phase = r.phase
          r.tick(t, 0.05)
          if (phase === 'play' && r.phase === 'ready') restarts++
        }
        assert.equal(r.phase, 'result')
        assert.equal(restarts, 2)
        assert.equal(r.winner, null)
        assert.ok(r.players.every((p) => p.score === 0))
        r.tick(r.end, 0.05)
        assert.equal(r.phase, 'question')
        assert.equal(r.round, 2)
        assert.equal(r.arena, null)
      },
    )
  }
test('I9 only joint leaders restart and the last attempt can still award the fifth point', () => {
  const r = duel(0, 4)
  const [a, b] = r.players
  a.score = 4
  a.coins = b.coins = 4
  r.tick(r.end, 0.05)
  assert.deepEqual(
    r.players.map((p) => p.active),
    [true, true, false, false],
  )
  r.tick(r.end, 0.05)
  a.x = -0.5
  b.x = 0.5
  a.z = b.z = 0
  r.tick(r.start + 50, 0.05)
  assert.equal(r.phase, 'ready')
  r.tick(r.end, 0.05)
  a.x = a.z = 0
  r.tick(r.start + 50, 0.05)
  assert.equal(r.phase, 'final')
  assert.equal(a.score, 5)
  assert.equal(r.winner, a.id)
})
