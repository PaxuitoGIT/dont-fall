import test from 'node:test'
import assert from 'node:assert/strict'
import { Room } from '../server/room.js'
import { arena } from '../server/arena.js'

const center = (idx) => ({ x: (idx % 5) * 3 - 6, z: Math.floor(idx / 5) * 3 - 3 })

function duel(game, seats, random = () => 0.25) {
  const r = new Room(
    'ABCDE',
    [{ id: 'x', topic: 'T', difficulty: 'Fácil', options: [], answer: 'A' }],
    random,
  )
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
function safePackageCell(a) {
  return Array.from({ length: 15 }, (_, i) => i).find(
    (i) => !a.drops.some((d) => d.cell === i && d.remaining > -300),
  )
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
        assert.equal(r.game, game)
        assert.equal(restarts, 2)
        assert.equal(r.winner, null)
        assert.equal(r.winReason, 'Empate tras 2 prórrogas')
        assert.ok(r.players.every((p) => p.score === 0))
        r.tick(r.end, 0.05)
        assert.equal(r.phase, 'question')
        assert.equal(r.round, 2)
        assert.equal(r.arena, null)
      },
    )
  }
for (const n of [2, 4]) {
  test(
    'S7 surviving ties in district 2 with ' +
      n +
      ' players cap at two overtime attempts with zero points',
    () => {
      const r = duel(2, n)
      const levels = [r.arena.level]
      const warns = [r.arena.drops[0].warnMs]
      let restarts = 0,
        t = 0
      while (t < 47000 && r.phase !== 'result') {
        if (r.phase === 'play' && !r.arena.outcome) {
          const safe = center(safePackageCell(r.arena))
          for (const p of r.players) if (p.active) Object.assign(p, safe)
        }
        t += 50
        const phase = r.phase
        r.tick(t, 0.05)
        if (phase === 'play' && r.phase === 'ready') {
          restarts++
          levels.push(r.arena.level)
          warns.push(r.arena.drops[0].warnMs)
        }
      }
      assert.equal(r.phase, 'result')
      assert.equal(r.game, 2)
      assert.equal(restarts, 2)
      assert.equal(t, 46800)
      assert.equal(r.winner, null)
      assert.equal(r.winReason, 'Empate tras 2 prórrogas')
      assert.ok(r.players.every((p) => p.score === 0))
      assert.ok(levels[1] > levels[0] && levels[2] > levels[1])
      assert.ok(warns[1] < warns[0] && warns[2] < warns[1])
    },
  )
}
test('I9 only joint leaders restart, bystanders cannot take the tiebreak coin, and the last attempt can award the fifth point', () => {
  const r = duel(0, 4)
  const [a, b, c] = r.players
  a.score = 4
  a.coins = b.coins = 4
  r.tick(r.end, 0.05)
  assert.deepEqual(
    r.players.map((p) => p.active),
    [true, true, false, false],
  )
  r.tick(r.end, 0.05)
  c.x = c.z = 0
  r.tick(r.start + 50, 0.05)
  assert.equal(r.phase, 'play')
  assert.equal(c.coins, 0)
  a.x = -0.5
  b.x = 0.5
  a.z = b.z = 0
  r.tick(r.start + 100, 0.05)
  assert.equal(r.phase, 'ready')
  r.tick(r.end, 0.05)
  a.x = a.z = 0
  r.tick(r.start + 50, 0.05)
  assert.equal(r.phase, 'final')
  assert.equal(a.score, 5)
  assert.equal(r.winner, a.id)
  assert.ok(r.players.slice(1).every((p) => p.score === 0))
})
test('U4/S7 Plaza Neon keeps only tied finalists across repeated ties, tightens closing time and awards one point', () => {
  const r = duel(1, 4)
  const [a, b, c, d] = r.players
  const safeCell = () => center(r.arena.tiles.findIndex((tile) => tile === r.arena.target))
  const unsafeCell = () => center(r.arena.tiles.findIndex((tile) => tile !== r.arena.target))
  let t = 0
  const closingByAttempt = [r.arena.closing]
  // Wave 0: a and d survive, b and c fall.
  Object.assign(a, safeCell())
  Object.assign(d, safeCell())
  Object.assign(b, unsafeCell())
  Object.assign(c, unsafeCell())
  while (r.arena.wave === 0) {
    t += 50
    r.tick(t, 0.05)
  }
  assert.deepEqual(
    r.players.map((p) => p.active),
    [true, false, false, true],
  )
  // Wave 1: a and d fall simultaneously -> overtime attempt 1.
  Object.assign(a, unsafeCell())
  Object.assign(d, unsafeCell())
  while (r.phase === 'play') {
    t += 50
    r.tick(t, 0.05)
  }
  assert.equal(r.phase, 'ready')
  assert.equal(r.game, 1)
  assert.equal(r.arena.overtime, true)
  assert.equal(r.arena.attempt, 1)
  closingByAttempt.push(r.arena.closing)
  assert.deepEqual(
    r.players.map((p) => p.active),
    [true, false, false, true],
  )
  // Enter attempt 1 and tie again simultaneously -> overtime attempt 2.
  t = r.end
  r.tick(t, 0.05)
  assert.equal(r.phase, 'play')
  Object.assign(a, unsafeCell())
  Object.assign(d, unsafeCell())
  while (r.phase === 'play') {
    t += 50
    r.tick(t, 0.05)
  }
  assert.equal(r.phase, 'ready')
  assert.equal(r.arena.attempt, 2)
  closingByAttempt.push(r.arena.closing)
  assert.deepEqual(
    r.players.map((p) => p.active),
    [true, false, false, true],
  )
  assert.deepEqual(closingByAttempt, [3800, 2900, 2000])
  // Enter attempt 2: a survives alone and wins exactly one point.
  t = r.end
  r.tick(t, 0.05)
  Object.assign(a, safeCell())
  Object.assign(d, unsafeCell())
  while (r.phase === 'play') {
    t += 50
    r.tick(t, 0.05)
  }
  assert.equal(r.phase, 'result')
  assert.equal(r.winner, a.id)
  assert.deepEqual(
    r.players.map((p) => p.score),
    [1, 0, 0, 0],
  )
})
test('U4/S7 Lluvia de paquetes keeps only tied finalists across repeated ties, increases difficulty and awards one point', () => {
  const r = duel(2, 4)
  const [a, b, c, d] = r.players
  const levels = [r.arena.level]
  const warns = [r.arena.drops[0].warnMs]
  let t = 0
  const hitWithDrop = (victims, survivors) => {
    const drop = r.arena.drops.find((item) => item.remaining > 0)
    const safe = center(safePackageCell(r.arena))
    const hit = center(drop.cell)
    for (const p of survivors) Object.assign(p, safe)
    for (const p of victims) Object.assign(p, hit)
    for (const item of r.arena.drops) if (item !== drop) item.remaining = 5000
    drop.remaining = 10
  }
  // Eliminate c and d first so only a and b remain.
  hitWithDrop([c, d], [a, b])
  t += 50
  r.tick(t, 0.05)
  assert.deepEqual(
    r.players.map((p) => p.active),
    [true, true, false, false],
  )
  // Simultaneous wipeout of a and b -> overtime attempt 1.
  hitWithDrop([a, b], [])
  while (r.phase === 'play') {
    t += 50
    r.tick(t, 0.05)
  }
  assert.equal(r.phase, 'ready')
  assert.equal(r.game, 2)
  assert.equal(r.arena.overtime, true)
  assert.equal(r.arena.attempt, 1)
  levels.push(r.arena.level)
  warns.push(r.arena.drops[0].warnMs)
  assert.deepEqual(
    r.players.map((p) => p.active),
    [true, true, false, false],
  )
  // Attempt 1 simultaneous wipeout -> overtime attempt 2.
  t = r.end
  r.tick(t, 0.05)
  hitWithDrop([a, b], [])
  while (r.phase === 'play') {
    t += 50
    r.tick(t, 0.05)
  }
  assert.equal(r.phase, 'ready')
  assert.equal(r.arena.attempt, 2)
  levels.push(r.arena.level)
  warns.push(r.arena.drops[0].warnMs)
  assert.deepEqual(
    r.players.map((p) => p.active),
    [true, true, false, false],
  )
  assert.ok(levels[1] > levels[0] && levels[2] > levels[1])
  assert.ok(warns[1] < warns[0] && warns[2] < warns[1])
  // Attempt 2: a survives while b is hit -> a receives exactly one point.
  t = r.end
  r.tick(t, 0.05)
  hitWithDrop([b], [a])
  while (r.phase === 'play') {
    t += 50
    r.tick(t, 0.05)
  }
  assert.equal(r.phase, 'result')
  assert.equal(r.winner, a.id)
  assert.deepEqual(
    r.players.map((p) => p.score),
    [1, 0, 0, 0],
  )
})
for (const game of [1, 2, 3]) {
  test(
    'RF-16/I4 departure during pending tie animation in district ' +
      game +
      ' respects pending qualifiers',
    () => {
      const setupPendingTie = () => {
        const r = duel(game, 3)
        const [a, b, c] = r.players
        c.active = false
        let t = 0
        if (game === 1) {
          const unsafe = center(r.arena.tiles.findIndex((tile) => tile !== r.arena.target))
          Object.assign(a, unsafe)
          Object.assign(b, unsafe)
          r.arena.closing = 10
          t += 50
          r.tick(t, 0.05)
        } else if (game === 3) {
          a.x = -5
          b.x = 5
          t += 50
          r.tick(t, 0.05)
        } else {
          const drop = r.arena.drops.find((item) => item.remaining > 0)
          const hit = center(drop.cell)
          Object.assign(a, hit)
          Object.assign(b, hit)
          for (const item of r.arena.drops) if (item !== drop) item.remaining = 5000
          drop.remaining = 10
          t += 50
          r.tick(t, 0.05)
        }
        assert.equal(r.phase, 'play')
        assert.equal(r.arena.outcome.length, 2)
        return { r, t }
      }
      // Spectator leaves during tie animation: tiebreak must still launch for the two tied finalists.
      {
        const { r, t: start } = setupPendingTie()
        let t = start
        r.leave('2', t)
        assert.equal(r.phase, 'play')
        while (r.phase === 'play') {
          t += 50
          r.tick(t, 0.05)
        }
        assert.equal(r.phase, 'ready')
        assert.equal(r.arena.overtime, true)
        assert.deepEqual(
          r.players.map((p) => [p.id, p.active]),
          [
            ['0', true],
            ['1', true],
          ],
        )
      }
      // One tied finalist leaves during tie animation: the remaining finalist scores immediately.
      {
        const { r, t } = setupPendingTie()
        r.leave('1', t)
        assert.equal(r.phase, 'result')
        assert.equal(r.winner, '0')
        assert.equal(r.players.find((p) => p.id === '0').score, 1)
      }
    },
  )
}
