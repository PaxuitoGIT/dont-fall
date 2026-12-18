import test from 'node:test'
import assert from 'node:assert/strict'
import { bank } from '../server/bank.js'
import { Room } from '../server/room.js'

for (const format of new Set(bank.map((q) => q.format))) {
  test('U6 / ' + format + ' · all keys, variants, deadlines and one reveal', () => {
    for (const q of bank.filter((q) => q.format === format)) {
      const r = new Room('ROUND', [q])
      r.add('a', 'Jugador 1')
      r.add('b', 'Jugador 2')
      r.add('c', 'Jugador 3')
      r.handle('a', { type: 'start' }, 0)
      const m = { phase: 'question', type: 'answer', round: r.round, value: q.answer }
      assert.equal(r.end, 10000)
      assert.equal(r.view(1).question.answer, undefined)
      r.handle('b', { ...m, round: 0 }, 9990)
      assert.equal(r.answers.size, 0)
      r.handle('a', m, 9990)
      r.handle('b', { ...m, value: q.variants[0] || q.answer }, 9991)
      r.handle('c', m, 10010)
      r.tick(10050, 0.05)
      assert.equal(r.phase, 'reveal')
      assert.deepEqual(
        r.players.map((p) => p.active),
        [true, true, false],
        q.id,
      )
      assert.equal(r.view(10050).players[2].answer, 'Sin respuesta')
      assert.equal(r.view(10050).solution, q.answer)
    }
  })
}
test('I7 lobby motion, cosmetic reservations, statistics and practice reset', () => {
  const r = new Room('ROUND', bank)
  r.add('a', 'Jugador 1')
  r.add('b', 'Jugador 2')
  r.handle('a', { type: 'style', color: 1 }, 0)
  assert.equal(r.players[0].color, 0)
  r.handle('a', { type: 'style', color: 3, hair: 2 }, 0)
  r.handle('a', { type: 'move', round: 0, phase: 'lobby', x: 1, z: 0 }, 1)
  r.tick(51, 0.05)
  r.handle('a', { type: 'start' }, 66)
  assert.equal(r.players[0].x, 5)
  assert.equal(r.players[0].hair, 2)
  assert.equal(r.players[0].pushes, 0)
  assert.deepEqual(r.players[0].input, {})
})
test('I5 reaction rate limit and audience isolation during gameplay', () => {
  const r = new Room('ROUND', bank)
  for (const id of ['a', 'b', 'c']) r.add(id, id)
  r.handle('a', { type: 'start' }, 0)
  for (const id of ['a', 'b'])
    r.handle(id, { type: 'answer', value: r.q.answer, round: 1, phase: 'question' }, 2)
  for (const time of [10000, 14000, 18200, 20200, 22200]) r.tick(time, 0.05)
  const before = JSON.stringify(r.arena)
  const message = { type: 'reaction', value: '🍅', round: 1, phase: 'play' }
  r.handle('c', message, 22250)
  r.handle('c', message, 22255)
  r.handle('a', message, 22250)
  assert.deepEqual(
    r.players.map((p) => p.tomatoes),
    [0, 0, 1],
  )
  assert.equal(before, JSON.stringify(r.arena))
})
