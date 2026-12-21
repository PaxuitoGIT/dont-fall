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
test('U1/U7 fifth point is final and rematch resets counters and round number', () => {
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
  assert.equal(r.round, 0)
  r.handle(p.id, { type: 'start' }, 4)
  assert.equal(r.round, 1)
  r.score(p, 5)
  assert.equal(p.score, 1)
})
test('RF-02/RF-08 lobby refuses start until at least two players are connected', () => {
  const r = new Room('ABCDE', [q])
  r.add('1', 'Ana')
  r.add('2', 'Beto')
  r.players[1].offline = true
  r.handle('1', { type: 'start' }, 10)
  assert.equal(r.phase, 'lobby')
  r.players[1].offline = false
  r.handle('1', { type: 'start' }, 20)
  assert.equal(r.phase, 'question')
})
test('I4 host handover, qualifier abandonment win reason and last player returns to lobby', () => {
  const r = room()
  for (const [i, p] of r.players.entries())
    r.handle(
      p.id,
      { phase: r.phase, round: r.round, type: 'answer', value: i < 2 ? 'Secreto' : 'Otro' },
      100,
    )
  r.tick(120, 0.05)
  r.random = () => 0.5 / 14
  r.tick(4200, 0.05)
  assert.equal(r.phase, 'draw')
  assert.equal(r.game, 0)
  r.leave('1', 4300)
  assert.equal(r.host, '2')
  assert.equal(r.phase, 'result')
  assert.equal(r.winner, '2')
  assert.equal(r.players[0].score, 1)
  assert.match(r.winReason, /retirad/i)
  r.leave('2', 4400)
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
test('rehearsal scripts Q001 Australia draw to Vuelo rasante (11) then resumes random draws', () => {
  const bank = [
    {
      id: 'Q001',
      topic: 'Cultura general',
      difficulty: 'Fácil',
      options: ['Canberra', 'Sídney'],
      prompt: 'Capital de Australia',
      answer: 'Canberra',
    },
    {
      id: 'Q002',
      topic: 'Cultura general',
      difficulty: 'Fácil',
      options: ['Madrid', 'Sevilla'],
      prompt: 'Capital de España',
      answer: 'Madrid',
    },
  ]
  for (const rVal of [0, 0.99]) {
    const r = new Room('REHRS', bank, () => rVal)
    r.add('1', 'Ana')
    r.add('2', 'Beto')
    r.handle('1', { type: 'config', topics: ['Cultura general'], level: 'Mixta', rehearsal: true }, 1)
    assert.equal(r.config.rehearsal, true)
    r.handle('1', { type: 'start' }, 2)
    assert.equal(r.q.id, 'Q001')
    r.handle('1', { phase: 'question', round: 1, type: 'answer', value: 'Canberra' }, 10)
    r.handle('2', { phase: 'question', round: 1, type: 'answer', value: 'Canberra' }, 11)
    r.tick(12, 0.02)
    assert.equal(r.phase, 'reveal')
    r.tick(4020, 0.02)
    assert.equal(r.phase, 'draw')
    assert.equal(r.game, 11)
    assert.ok(r.drawGames.includes(11))
    r.score(r.players[0], 4100)
    r.tick(7250, 0.02)
    assert.equal(r.phase, 'question')
    assert.equal(r.q.id, 'Q002')
    r.handle('1', { phase: 'question', round: 2, type: 'answer', value: 'Madrid' }, 7260)
    r.handle('2', { phase: 'question', round: 2, type: 'answer', value: 'Madrid' }, 7261)
    r.tick(7270, 0.02)
    r.tick(11280, 0.02)
    assert.equal(r.phase, 'draw')
    assert.equal(r.game, rVal === 0 ? 0 : 13)
  }
})
