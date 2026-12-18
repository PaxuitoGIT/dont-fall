import test from 'node:test'
import assert from 'node:assert/strict'
import { pushReach } from '../client/push-pose.js'
import { action, place } from '../server/arena.js'

test('S5 a push extends then retracts in the lobby and during Barrido recovery', () => {
  for (const game of [null, 1, 2, 3]) {
    const p = { active: true }
    place(p, 0)
    action({ players: [p], game, phase: game === null ? 'lobby' : 'play' }, p, 'use')
    assert.equal(pushReach(p, 0), 0)
    assert.equal(pushReach(p, 0.14), 1)
    assert.ok(pushReach(p, 0.3) > 0 && pushReach(p, 0.3) < 1)
    assert.equal(pushReach(p, 0.5), 0)
  }
  assert.ok(pushReach({ action: '', pushWait: 1.75 }) > 0)
  assert.equal(pushReach({ action: 'use', cool: 0.5 }), 0)
  assert.equal(pushReach({ action: 'dive', cool: 1.15 }), 0)
})
