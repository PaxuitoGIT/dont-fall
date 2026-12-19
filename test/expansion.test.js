import test from 'node:test'
import assert from 'node:assert/strict'
import { Room } from '../server/room.js'
import { bank } from '../server/bank.js'

function practice(game, bots = 0, overtime = false) {
  let state = 441 + game
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647
  const r = new Room('EXP', bank, random, random)
  r.add('host', 'Ana')
  for (let i = 0; i < bots; i++) r.handle('host', { type: 'bot' }, 0)
  r.handle('host', { type: 'sandboxStart', game, overtime }, 0)
  r.tick(1200, 0.033)
  assert.equal(r.phase, 'play')
  assert.equal(r.game, game)
  return r
}

for (let game = 5; game <= 14; game++) {
  test(
    'district ' + game + ' completes solo and with three bots without awarding practice points',
    () => {
      for (const bots of [0, 3]) {
        const r = practice(game, bots)
        for (let t = 1233; t <= 49000 && r.phase !== 'result'; t += 33) {
          r.tick(t, 0.033)
          assert.ok(r.players.every((p) => Number.isFinite(p.x) && Number.isFinite(p.z)))
        }
        assert.equal(r.phase, 'result')
        assert.ok(r.arena.attempt <= 2)
        assert.ok(r.players.every((p) => p.score === 0))
        assert.ok(r.winReason)
        assert.doesNotThrow(() => JSON.stringify(r.view(49000)))
      }
    },
  )
}

test('a real draw can select each new district and award at most one point, including overtime', () => {
  for (let game = 5; game <= 14; game++) {
    const r = new Room(
      'MATCH',
      bank,
      () => 0.4,
      () => 0.6,
    )
    r.add('host', 'Ana')
    r.handle('host', { type: 'bot' }, 0)
    r.handle('host', { type: 'start' }, 0)
    r.set('reveal', 10, 4000)
    r.random = () => (game + 0.5) / 15
    r.tick(4010, 0.033)
    assert.equal(r.game, game)
    assert.ok(r.drawGames.includes(game))
    for (let t = 4043; t <= 61000 && r.phase !== 'result'; t += 33) r.tick(t, 0.033)
    assert.equal(r.phase, 'result')
    assert.equal(
      r.players.reduce((sum, p) => sum + p.score, 0),
      r.winner ? 1 : 0,
    )
    if (game === 13) assert.equal(r.winner, 'bot-1')
  }
})

test('only eligible, timely and bounded pointer messages can extinguish a fire', () => {
  const r = practice(13)
  const { x, z } = r.arena.windows.find((w) => w.until)
  const message = { type: 'aim', round: r.round, phase: 'play', kind: 'click', x, z }
  const cursor = r.arena.aim[0]
  const before = { ...cursor }
  for (const bad of [
    { phase: 'ready' },
    { round: r.round - 1 },
    { kind: 'use' },
    { x: Infinity },
    { x: -7.21 },
    { z: 4.21 },
    { z: NaN },
    { x: '0' },
  ])
    r.handle('host', { ...message, ...bad }, 1210)
  r.players[0].active = false
  r.handle('host', message, 1210)
  r.players[0].active = true
  r.handle('host', message, r.end)
  assert.deepEqual(cursor, before)
  r.handle('host', message, 1210)
  assert.equal(cursor.points, 1)
  r.tick(r.end, 0.033)
  assert.equal(r.winner, 'host')
})

test('flight steers before movement and gifts use the action key', () => {
  const r = practice(11)
  r.handle('host', { type: 'aim', phase: 'play', round: r.round, kind: 'move', x: 3, z: -2 }, 1210)
  r.tick(1233, 0.033)
  assert.ok(r.players[0].x > 0 && r.players[0].z < 0)
  const start = r.players[0].x
  r.handle('host', { type: 'move', phase: 'play', round: r.round, x: -1, z: 0 }, 1240)
  r.tick(1266, 0.033)
  assert.ok(r.players[0].x < start)
  const gifts = practice(8)
  gifts.handle('host', { type: 'action', phase: 'play', round: gifts.round, value: 'use' }, 1210)
  assert.equal(gifts.arena.presents.length, 1)
})

test('a push transfers the bomb only after shield expiry', () => {
  const r = practice(12, 1)
  r.arena.carrier = 'host'
  r.arena.elapsed = 1
  const [p, q] = r.players
  q.x = p.x + 1
  q.z = p.z
  q.shield = 1
  const push = { type: 'action', phase: 'play', round: r.round, value: 'use' }
  r.handle('host', push, 2200)
  assert.equal(r.arena.carrier, 'host')
  q.shield = p.cool = p.pushWait = 0
  r.handle('host', push, 4300)
  assert.equal(r.arena.carrier, q.id)
  assert.equal(q.shield, 1)
})

test('the port crane accelerates through the usual reversal in both modes', () => {
  for (const overtime of [false, true]) {
    const r = practice(14, 0, overtime)
    r.arena.elapsed = overtime ? 4.1 : 11.6
    r.tick(1233, 0.033)
    const speed = r.arena.speed
    r.arena.elapsed += 1
    r.tick(1266, 0.033)
    assert.ok(r.arena.speed > speed && speed > 0)
    assert.equal(r.arena.turning, false)
    assert.equal(r.arena.warning, false)
  }
})
