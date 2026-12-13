import test from 'node:test'
import assert from 'node:assert/strict'
import { podiumLayout } from '../client/podium.js'
test('RF-21 the champion is central and tied contestants share a height', () => {
  for (const size of [2, 3, 4]) {
    const players = Array.from({ length: size }, (_, id) => ({ id, score: id === 1 ? 5 : 3 }))
    const result = podiumLayout(players)
    assert.equal(result[0].id, 1)
    assert.ok(Math.abs(result[0].x) <= 1.06)
    assert.equal(new Set(result.map((p) => p.x)).size, size)
    assert.equal(new Set(result.map((p) => p.height)).size, 2)
    assert.equal(players[0].id, 0)
  }
})
