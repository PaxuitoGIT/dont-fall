import test from 'node:test'
import assert from 'node:assert/strict'
import { hazards } from '../server/hazards.js'
import { hazards as visuals } from '../client/hazards.js'

function match(game, count = 2) {
  const players = Array.from({ length: count }, (_, i) => ({
    id: 'p' + i,
    active: true,
    color: i,
    y: 0,
    vy: 0,
  }))
  const r = {
    arena: { elapsed: 0 },
    phase: 'play',
    players,
    game,
    sandbox: { solo: count === 1 },
    random: () => 0.1,
  }
  hazards[game].setup(r, players)
  return r
}

test('S5 one gift per player, chain resolution in the same tick, crates stop blasts', () => {
  const r = match(8, 3)
  const [a, b, c] = r.players
  const plant = (p) => hazards[8].input(r, p, { kind: 'use' })
  assert.ok(plant(a))
  assert.equal(plant(a), false)
  r.arena.elapsed = 1
  Object.assign(b, { x: -10 / 3, z: -3.6 })
  assert.ok(plant(b))
  Object.assign(c, { x: -5, z: 0 })
  assert.equal(hazards[8].tick(r, r.players), undefined)
  r.arena.elapsed = 2.5
  assert.deepEqual(hazards[8].tick(r, r.players), [c])
  assert.equal(r.arena.presents.length, 0)
  assert.ok(r.arena.bursts.some((f) => f.cell === 20))
  assert.ok(!r.arena.bursts.some((f) => f.cell === 10))
})

test('S7 simultaneous confetti elimination preserves only the tied finalists', () => {
  const r = match(8)
  const [p, q] = r.players
  Object.assign(q, { x: -5, z: -3.6 })
  hazards[8].input(r, p, { kind: 'use' })
  r.arena.elapsed = 3
  assert.deepEqual(hazards[8].tick(r, r.players), [p, q])
  assert.ok(r.players.every((p) => !p.active))
})

test('S5 rooftops require airborne landings in order and reset misses', () => {
  const r = match(9)
  const p = r.players[0]
  p.x = 6
  hazards[9].tick(r, r.players)
  assert.equal(p.x, -6)
  for (let i = 1; i <= 4; i++) {
    p.y = 1
    hazards[9].tick(r, r.players)
    Object.assign(p, { x: i * 3 - 6, z: r.arena.roofs[i], y: 0 })
    const result = hazards[9].tick(r, r.players)
    assert.equal(r.arena.climb[p.id].step, i)
    assert.deepEqual(hazards[9].leaders(r, r.players), [p])
    if (i === 4) assert.deepEqual(result, [p])
  }
})

test('S5 disappearing floors trigger on footfall and ignore airborne players until landing', () => {
  const r = match(10)
  const [p, q] = r.players
  assert.equal(hazards[10].tick(r, r.players), undefined)
  r.arena.elapsed = 0.9
  p.y = 0.5
  assert.deepEqual(hazards[10].tick(r, r.players), [p])
  assert.equal(q.active, false)
  const trial = match(10, 1)
  assert.equal(hazards[10].tick(trial, trial.players), undefined)
  trial.arena.elapsed = 1
  assert.deepEqual(hazards[10].tick(trial, trial.players), [])
})

test('Rooftop, floor and confetti artwork are separate inline illustrations', () => {
  const art = Object.values(visuals).map((d) => d.art())
  assert.equal(new Set(art).size, 3)
  for (const svg of art) {
    assert.match(svg, /<path/)
    assert.doesNotMatch(svg, /undefined|NaN|https?:/)
  }
})
