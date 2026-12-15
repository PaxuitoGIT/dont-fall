import test from 'node:test'
import assert from 'node:assert/strict'
import { Room } from '../server/room.js'
import { arena, simulate, action } from '../server/arena.js'

const center = (idx) => ({ x: (idx % 5) * 3 - 6, z: Math.floor(idx / 5) * 3 - 3 })

function setup(seats = 2, overtime = false) {
  const r = new Room('ABCDE', [{ id: 'x', topic: 'T', difficulty: 'Fácil', options: [], answer: 'A' }])
  for (let i = 0; i < seats; i++) r.add(String(i), 'Ada' + i)
  r.handle('0', { type: 'start' }, 0)
  r.game = 2
  arena(
    r,
    r.players.map((p) => p.id),
    overtime,
  )
  r.set('play', 0, overtime ? 9000 : 24000)
  return r
}

test('U4/S5 Lluvia de paquetes spawns asynchronous drops with escalating difficulty and preserves safe lanes', () => {
  for (const overtime of [false, true]) {
    const r = setup(3, overtime)
    assert.ok(Array.isArray(r.arena.drops))
    assert.ok(r.arena.drops.length >= 2)
    assert.ok(new Set(r.arena.drops.map((d) => d.remaining)).size > 1)
    const initialWarn = r.arena.drops[0].warnMs
    let maxWarnSeen = initialWarn
    let minWarnSeen = initialWarn
    for (let tick = 0; tick < 450; tick++) {
      const safe = Array.from({ length: 15 }, (_, i) => i).filter(
        (i) => !r.arena.drops.some((d) => d.cell === i && d.remaining > -300),
      )
      assert.ok(safe.length >= (overtime ? 3 : 4))
      for (const row of [0, 1, 2]) {
        assert.ok(safe.some((i) => Math.floor(i / 5) === row))
      }
      r.players.forEach((p) => {
        const at = center(safe[0])
        p.x = at.x
        p.z = at.z
      })
      simulate(r, 0.05)
      for (const d of r.arena.drops) {
        maxWarnSeen = Math.max(maxWarnSeen, d.warnMs)
        minWarnSeen = Math.min(minWarnSeen, d.warnMs)
      }
    }
    assert.ok(minWarnSeen < initialWarn)
    assert.ok(r.arena.level >= (overtime ? 5 : 4))
  }
})

test('U4/S5 individual async drop impact eliminates targeted player and awards survivor', () => {
  const r = setup(2)
  const safe = Array.from({ length: 15 }, (_, i) => i).find(
    (i) => !r.arena.drops.some((d) => d.cell === i),
  )
  const target = r.arena.drops[0]
  Object.assign(r.players[0], center(safe))
  Object.assign(r.players[1], center(target.cell))
  target.remaining = 10
  for (const d of r.arena.drops.slice(1)) d.remaining = 5000
  let out = simulate(r, 0.05)
  assert.equal(r.players[0].active, true)
  assert.equal(r.players[1].active, false)
  for (let i = 0; i < 15 && !out; i++) out = simulate(r, 0.05)
  assert.deepEqual(
    out.map((p) => p.id),
    ['0'],
  )
  r.resolve(out, 100)
  assert.equal(r.phase, 'result')
  assert.equal(r.winner, '0')
  assert.equal(r.players[0].score, 1)
})

test('S7 simultaneous wipeout in Lluvia de paquetes caps at two overtime attempts with zero points', () => {
  const r = setup(2)
  let restarts = 0
  for (let step = 0; step < 1400 && r.phase !== 'result'; step++) {
    if (r.phase === 'play' && !r.arena.outcome) {
      const target = r.arena.drops.find((d) => d.remaining > 0)
      const hit = center(target.cell)
      for (const p of r.players) Object.assign(p, hit)
      target.remaining = 1
    }
    const prev = r.phase
    r.tick((step + 1) * 50, 0.05)
    if (prev === 'play' && r.phase === 'ready') restarts++
  }
  assert.equal(r.phase, 'result')
  assert.equal(restarts, 2)
  assert.equal(r.winner, null)
  assert.ok(r.players.every((p) => p.score === 0))
})

test('S5 dive and push work in Lluvia de paquetes while jump is disabled and Pixel seeks safe cell', () => {
  const r = setup(2)
  const [a, b] = r.players
  a.x = 0
  a.z = 0
  b.x = 1
  b.z = 0
  action(r, a, 'jump')
  assert.equal(a.vy, 0)
  action(r, a, 'use')
  assert.equal(a.pushes, 1)
  assert.ok(b.vx > 0)
  b.cool = 0
  b.dx = 0
  b.dz = 1
  action(r, b, 'dive')
  assert.ok(b.vz > 10)

  const rBot = setup(2)
  rBot.players[1].bot = true
  rBot.players[1].x = center(rBot.arena.drops[0].cell).x
  rBot.players[1].z = center(rBot.arena.drops[0].cell).z
  simulate(rBot, 0.05)
  assert.ok(Math.hypot(rBot.players[1].input.x || 0, rBot.players[1].input.z || 0) > 0)
})

test('U3 Room 5-district draw reaches all 5 games, caps drawGames to 4 unique cards and avoids 3 identical draws in a row', () => {
  const seen = new Set()
  for (const roll of [0.05, 0.25, 0.45, 0.65, 0.9]) {
    const r = new Room('ABCDE', [{ id: 'x', topic: 'T', difficulty: 'Fácil', options: [], answer: 'A' }])
    r.random = () => roll
    for (let i = 0; i < 3; i++) r.add(String(i), 'Ada' + i)
    r.handle('0', { type: 'start' }, 0)
    for (const p of r.players) r.answers.set(p.id, 'A')
    r.reveal(0)
    r.tick(r.end, 0.05)
    seen.add(r.game)
    assert.equal(r.drawGames.length, 4)
    assert.equal(new Set(r.drawGames).size, 4)
    assert.ok(r.drawGames.includes(r.game))
  }
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4])

  const r2 = new Room('ABCDE', [{ id: 'x', topic: 'T', difficulty: 'Fácil', options: [], answer: 'A' }])
  r2.random = () => 0.99
  for (let i = 0; i < 3; i++) r2.add(String(i), 'Ada' + i)
  r2.handle('0', { type: 'start' }, 0)
  r2.history = [4, 4]
  for (const p of r2.players) r2.answers.set(p.id, 'A')
  r2.reveal(0)
  r2.tick(r2.end, 0.05)
  assert.notEqual(r2.game, 4)
  assert.equal(r2.drawGames.length, 4)
  assert.ok(r2.drawGames.includes(r2.game))
})
