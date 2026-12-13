import test from 'node:test'
import assert from 'node:assert/strict'
import { wheelIndex, drawCards, line } from '../client/broadcast.js'
test('S3 selection lands on the server district even if the browser skipped frames', () => {
  for (const game of [0, 1, 2]) {
    const states = Array.from({ length: 2001 }, (_, i) => wheelIndex(2000 - i, game, 3))
    assert.equal(new Set(states).size, 3)
    assert.ok(states.slice(-460).every((x) => x === game))
    assert.equal(wheelIndex(-100, game, 3), game)
  }
  assert.equal(drawCards(['A', 'B', 'C']).match(/<svg/g).length, 3)
  for (let n = 0; n <= 4; n++) assert.equal(new Set([1, 2, 3].map((round) => line(round, n))).size, 3)
})
