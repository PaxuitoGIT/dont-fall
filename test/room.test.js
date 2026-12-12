import test from 'node:test'
import assert from 'node:assert/strict'
import { Room } from '../server/room.js'
const q = { id: 'a', topic: 'Test', difficulty: 'Media', options: [], prompt: 'Test', answer: 'Secreto' }
const room = (n = 3) => {
  const r = new Room('ABCDE', [q])
  for (let i = 1; i <= n; i++) r.add(String(i), 'Ada' + i)
  r.handle('1', { type: 'start' }, 0)
  return r
}
test('U3/I2/I6 branching and privacy for 0 to 4 correct answers', () => {
  for (let n = 0; n < 5; n++) {
    const r = room(4)
    for (const [i, p] of r.players.entries())
      r.handle(
        p.id,
        { phase: r.phase, round: r.round, type: 'answer', value: i < n ? 'Secreto' : 'Otro' },
        500,
      )
    assert.doesNotMatch(JSON.stringify(r.view(500)), /Secreto|Otro/)
    r.tick(510, 0.02)
    assert.equal(r.view(510).solution, 'Secreto')
    r.tick(4510, 0.02)
    assert.equal(r.phase, n >= 2 ? 'draw' : 'result')
    assert.equal(r.players[0].score, Number(n === 1))
  }
})
test('U1/U7 fifth point is final and rematch resets counters', () => {
  const r = room()
  const p = r.players[0]
  p.score = 4
  p.hits = 3
  r.score(p, 1)
  r.score(p, 2)
  assert.equal(p.score, 5)
  assert.equal(r.phase, 'final')
  r.handle(p.id, { type: 'rematch' }, 3)
  assert.equal(p.score + p.hits, 0)
})
test('I4 host handover and last player returns to lobby', () => {
  const r = room()
  r.leave('1', 500)
  assert.equal(r.host, '2')
  r.leave('2', 600)
  assert.equal(r.phase, 'lobby')
})
test('I8/I10 only host can filter before the match', () => {
  const r = room()
  const m = { type: 'config', topics: [], level: 'Media' }
  r.handle('1', m, 1)
  assert.equal(r.count, 1)
  r.lobby(10)
  r.handle('2', m, 11)
  assert.equal(r.count, 1)
  r.handle('1', m, 12)
  assert.equal(r.count, 0)
  r.handle('1', { type: 'start' }, 13)
  assert.equal(r.phase, 'lobby')
})
