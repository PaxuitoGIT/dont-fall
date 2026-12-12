import test from 'node:test'
import assert from 'node:assert/strict'
import { lock, correct, cycle } from '../server/quiz.js'

test('U6 deadline is exclusive even between two simulation ticks', () => {
  const room = {
    phase: 'question',
    players: [{ id: 1 }, { id: 2 }],
    answers: new Map(),
    end: 10000,
    q: { options: [] },
  }
  assert.equal(lock(room, 1, 'OK', 9990), true)
  assert.equal(lock(room, 1, 'NO', 9995), false)
  assert.equal(lock(room, 2, 'OK', 10010), false)
  assert.equal(lock(room, 2, 'OK', 10000), false)
})
test('U2 accents fold, Ñ stays distinct', () => {
  assert.equal(correct({ answer: 'AVIÓN' }, ' avion '), true)
  assert.equal(correct({ answer: 'AÑO' }, 'ano'), false)
})
test('U9 small pools terminate and avoid immediate repeats', () => {
  for (const n of [0, 1, 5, 16, 17]) {
    const pool = Array.from({ length: n }, (_, id) => ({ id, difficulty: 'Difícil' }))
    const deck = cycle(pool, 0, () => 0.99)
    assert.equal(new Set(deck.map((q) => q.id)).size, n)
    if (n > 1) assert.notEqual(deck[0].id, 0)
  }
})
