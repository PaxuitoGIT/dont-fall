import test from 'node:test'
import assert from 'node:assert/strict'
import { wheelIndex, wheelStep, drawCards, line } from '../client/broadcast.js'
test('S3 selection lands on the server district and wheelStep locks in sync with audio cues', () => {
  for (const game of [0, 1, 2, 3]) {
    const states = Array.from({ length: 2001 }, (_, i) => wheelIndex(2000 - i, game, 4))
    assert.equal(new Set(states).size, 4)
    assert.ok(states.slice(-460).every((x) => x === game))
    assert.equal(wheelIndex(-100, game, 4), game)
  }
  assert.equal(wheelStep(460), -1)
  assert.equal(wheelStep(0), -1)
  const steps = Array.from({ length: 1540 }, (_, i) => wheelStep(2000 - i))
  assert.ok(steps.every((s) => s >= 0))
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i] <= steps[i - 1])
  assert.equal(drawCards(['A', 'B', 'C', 'D']).match(/<svg/g).length, 4)
  assert.equal(drawCards(['A', 'B', 'C', 'D', 'E'], [4, 0, 2, 1]).match(/<svg/g).length, 4)
  assert.match(drawCards(['A', 'B', 'C', 'D', 'E'], [4, 0, 2, 1]), /id="wheel0"[^>]*>.*E/)
  for (let n = 0; n <= 4; n++) assert.equal(new Set([1, 2, 3].map((round) => line(round, n))).size, 3)
})
