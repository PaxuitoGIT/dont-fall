import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { park } from '../server/park.js'
import { park as visuals } from '../client/park.js'

function match(game, overtime = false) {
  const players = [0, 1, 2, 3].map((color) => ({ id: 'p' + color, color, active: true }))
  const r = { game, players, arena: { overtime, elapsed: 0 }, random: () => 0 }
  park[game].setup(r, players)
  return r
}

test('Rey del parque counts overlapping time equally and only advances tied leaders', () => {
  const r = match(5)
  const [p, q] = r.players
  p.x = p.z = q.x = 0
  q.z = r.arena.radius
  park[5].tick(r, r.players, 0.05)
  assert.equal(r.arena.points[p.id], 50)
  assert.deepEqual(park[5].leaders(r, r.players), [p, q])
  assert.ok(match(5, true).arena.radius < r.arena.radius)
})

test('Memoria musical reveals beats progressively and only pays once for each correct entry', () => {
  const r = match(6),
    a = r.arena,
    p = r.players[0]
  function advance(time, pad) {
    a.elapsed = time
    Object.assign(p, a.pads[pad])
    park[6].tick(r, r.players, 0.05)
  }
  advance(0.1, 0)
  assert.deepEqual(a.notes, [0])
  advance(0.75, 1)
  assert.deepEqual(a.notes, [0, 1])
  advance(1.3, 1)
  assert.equal(a.points[p.id], 0)
  advance(1.5, 0)
  advance(1.7, 0)
  assert.equal(a.points[p.id], 1)
  advance(1.9, 1)
  assert.equal(a.points[p.id], 3)
  advance(8.1, 2)
  assert.equal(a.progress[p.id], 0)
  assert.equal(a.notes.length, 1)
})

test('Memoria musical overtime leaves all nine seconds available without replaying on second eight', () => {
  const r = match(6, true)
  r.arena.elapsed = 8.1
  park[6].tick(r, r.players, 0.05)
  assert.equal(r.arena.flash, -1)
  assert.equal(r.arena.notes.length, 4)
})

test('Obra exprés only moves the owner’s load and reverses the delivery on contact with a parcel', () => {
  const r = match(7),
    a = r.arena
  const [p, q] = r.players
  const load = a.loads[p.id]
  q.x = p.x
  q.z = load.z
  park[7].tick(r, r.players, 0.05)
  assert.equal(load.z, 1.75)
  for (let i = 0; i < 32; i++) {
    p.z -= 0.16
    park[7].tick(r, r.players, 0.033)
  }
  assert.equal(a.points[p.id], 1)
  assert.equal(a.points[q.id], 0)
  assert.equal(load.goal, 2.45)
  assert.deepEqual(park[7].leaders(r, r.players), [p])
})

test('park districts render in practice, beep once per note and expose identical controls to bot players', () => {
  const group = (parent, x = 0, y = 0, z = 0) => {
    const object = new T.Group()
    parent.add(object)
    object.position.set(x, y, z)
    return object
  }
  const mesh = (g, c, x, y, z) => group(g, x, y, z)
  const tones = []
  const kit = {
    T,
    group,
    shape: (g, geo, c, ...rest) => mesh(g, c, ...rest),
    ball: mesh,
    box: mesh,
    soft: mesh,
    palette: ['red', 'green', 'yellow', 'blue'],
    batch: () => {},
    beep: (freq) => tones.push(freq),
  }
  for (const game of [5, 6, 7]) {
    const r = match(game)
    const p = { id: 'solo', color: 1, active: true, bot: true }
    r.players = [p]
    park[game].setup(r, r.players)
    const scene = visuals[game].build(new T.Group(), kit)
    park[game].bot(r, p, 0.033, () => {})
    assert.ok(Number.isFinite(p.input.x + p.input.z))
    park[game].tick(r, r.players, 0.033)
    for (let i = 0; i < 2; i++) visuals[game].update(scene, r, i, kit)
    assert.ok(visuals[game].hud(r, p.id))
    assert.ok(visuals[game].hud(r, 'guest'))
    assert.match(visuals[game].art(), /<path/)
  }
  assert.deepEqual(tones, [262])
})
