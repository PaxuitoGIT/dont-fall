import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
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

test('S5 chain blast range escalates from 3 to 4 after 10 s and 5 after 18 s or overtime', () => {
  const r = match(8, 2)
  const [a] = r.players
  const plantAt = (elapsed, cellX, cellZ) => {
    r.arena.presents = []
    r.arena.elapsed = elapsed
    Object.assign(a, { x: cellX, z: cellZ })
    assert.ok(hazards[8].input(r, a, { kind: 'use' }))
    return r.arena.presents[0]
  }
  const early = plantAt(2, -7.5 + 0.5 * (15 / 9), -4.5 + 0.5 * (9 / 5))
  assert.equal(early.range, 3)
  assert.equal(early.born, 2)
  assert.ok(early.line.includes(3))
  assert.ok(!early.line.includes(4))

  const mid = plantAt(11, -7.5 + 0.5 * (15 / 9), -4.5 + 0.5 * (9 / 5))
  assert.equal(mid.range, 4)
  assert.ok(mid.line.includes(4))
  assert.ok(!mid.line.includes(5))

  const late = plantAt(19, -7.5 + 0.5 * (15 / 9), -4.5 + 0.5 * (9 / 5))
  assert.equal(late.range, 5)
  assert.ok(late.line.includes(5))

  r.arena.overtime = true
  const ot = plantAt(1, -7.5 + 0.5 * (15 / 9), -4.5 + 0.5 * (9 / 5))
  assert.equal(ot.range, 5)
  assert.equal(
    visuals[8].hud({ arena: { presents: [], elapsed: 0 } }, 'p1'),
    'Clic izq. · Deja un regalo y esquiva las franjas rosas',
  )
})

test('S5 rooftops oscillate roofs 1 and 3 in sync with onRoof, carrier drift, respawn and dive bump', () => {
  const r = match(9, 2)
  const [p, q] = r.players
  p.y = 1
  hazards[9].tick(r, r.players)
  r.arena.elapsed = 1.2
  Object.assign(p, { x: -3, z: r.arena.roofs[1] + Math.sin(1.2 * 1.15) * 1.05, y: 0 })
  hazards[9].tick(r, r.players)
  assert.equal(r.arena.climb[p.id].step, 1)
  assert.ok(r.arena.liveRoofs[1] > r.arena.roofs[1])
  assert.ok(r.arena.liveRoofs[3] < r.arena.roofs[3])
  assert.equal(r.arena.liveRoofs[0], r.arena.roofs[0])
  assert.equal(r.arena.liveRoofs[2], r.arena.roofs[2])
  assert.equal(r.arena.liveRoofs[4], r.arena.roofs[4])

  // Standing on roof 1 carries the player smoothly along its oscillation.
  const zBefore = p.z
  const roofBefore = r.arena.liveRoofs[1]
  r.arena.elapsed = 1.6
  hazards[9].tick(r, r.players)
  assert.ok(Math.abs(p.z - zBefore - (r.arena.liveRoofs[1] - roofBefore)) < 1e-6)

  // Missing resets to the live oscillating roof Z rather than static base Z.
  p.z = 4
  hazards[9].tick(r, r.players)
  assert.equal(p.x, -3)
  assert.ok(Math.abs(p.z - (r.arena.liveRoofs[1] + r.arena.climb[p.id].lane * 0.58)) < 1e-6)

  // Dive-shove pushes nearby unshielded rivals sharing the same rooftop.
  r.arena.climb[q.id].step = 1
  Object.assign(p, { x: -3, z: r.arena.liveRoofs[1], action: 'dive', vx: 0, vz: 0, shield: 0 })
  Object.assign(q, { x: -2.4, z: r.arena.liveRoofs[1], vx: 0, vz: 0, shield: 0 })
  hazards[9].tick(r, r.players)
  assert.ok(q.vx > 0 && q.shield > 0)
})

test('S5 crumble records multi-stage warning timestamps and starts outer-ring wave after 15 s / overtime', () => {
  const r = match(10, 2)
  const [p, q] = r.players
  hazards[10].tick(r, r.players)
  assert.ok(r.arena.collapse[12] > 0)
  assert.equal(r.arena.collapseStart[12], 0)
  assert.equal(r.arena.collapse[0], 0)

  // Keep players airborne so only the outer-ring wave triggers corner tiles.
  p.y = q.y = 1
  r.arena.elapsed = 15.1
  hazards[10].tick(r, r.players)
  assert.ok(r.arena.collapse[0] > 15.1)
  assert.equal(r.arena.collapseStart[0], 15.1)
  assert.ok(r.arena.collapse[0] - r.arena.collapseStart[0] >= 1.1)

  const ot = match(10, 2)
  ot.arena.overtime = true
  ot.arena.nextRing = 5
  ot.players.forEach((pl) => (pl.y = 1))
  ot.arena.elapsed = 5.1
  hazards[10].tick(ot, ot.players)
  assert.ok(ot.arena.collapse[0] > 5.1)
  assert.equal(ot.arena.collapseStart[0], 5.1)
})

test('All three hazards 3D scenes build, batch and animate active states cleanly', () => {
  const cube = new T.BoxGeometry()
  const ballGeo = new T.SphereGeometry(0.5, 8, 6)
  const mats = new Map()
  const matOf = (c) => {
    const id = String(c)
    if (!mats.has(id))
      mats.set(
        id,
        id.startsWith('!')
          ? new T.MeshBasicMaterial({ color: id.slice(1) })
          : new T.MeshStandardMaterial({ color: c }),
      )
    return mats.get(id)
  }
  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new T.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  const shape = (parent, geo, c, x, y, z, w = 1, h = 1, d = 1) => {
    const m = new T.Mesh(geo, matOf(c))
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    parent.add(m)
    return m
  }
  const batch = (g) => {
    const buckets = new Map()
    for (const m of [...g.children]) {
      const key = m.geometry.uuid + m.material.uuid
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key).push(m)
      g.remove(m)
    }
    for (const rows of buckets.values()) {
      const mesh = new T.InstancedMesh(rows[0].geometry, rows[0].material, rows.length)
      g.add(mesh)
    }
  }
  const kit = {
    T,
    box: (g, c, ...s) => shape(g, cube, c, ...s),
    soft: (g, c, ...s) => shape(g, cube, c, ...s),
    ball: (g, c, ...s) => shape(g, ballGeo, c, ...s),
    group,
    shape,
    palette: ['#ff3556', '#287aff', '#00e29a', '#ffbb1b'],
    batch,
    beep: () => {},
  }

  // 8 · Estallido en cadena: presents + bursts + warning glow + confetti
  const g8 = new T.Group()
  const m8 = visuals[8].build(g8, kit)
  const r8 = match(8, 2)
  hazards[8].input(r8, r8.players[0], { kind: 'use' })
  visuals[8].update(m8, { arena: r8.arena }, 1.2, kit)
  r8.arena.elapsed = 2.5
  hazards[8].tick(r8, r8.players)
  visuals[8].update(m8, { arena: r8.arena }, 2.6, kit)

  // 9 · Salto de altura: oscillating roofs sync cleanly to 3D roof groups
  const g9 = new T.Group()
  const m9 = visuals[9].build(g9, kit)
  const r9 = match(9, 2)
  r9.arena.elapsed = 1.2
  hazards[9].tick(r9, r9.players)
  visuals[9].update(m9, { arena: r9.arena }, 1.2, kit)
  assert.equal(m9.roofGroups[1].position.z, r9.arena.liveRoofs[1])
  assert.equal(m9.roofGroups[3].position.z, r9.arena.liveRoofs[3])

  // 10 · Suelo en obras: cracked amber -> critical red -> plummeting -> hidden
  const g10 = new T.Group()
  const m10 = visuals[10].build(g10, kit)
  const r10 = match(10, 2)
  r10.arena.collapseStart[0] = 0
  r10.arena.collapse[0] = 1.0
  for (const elapsed of [0.2, 0.75, 1.25, 1.9]) {
    r10.arena.elapsed = elapsed
    visuals[10].update(m10, { arena: r10.arena }, elapsed, kit)
  }
})

test('Rooftop, floor and confetti artwork are separate inline illustrations', () => {
  const art = Object.values(visuals).map((d) => d.art())
  assert.equal(new Set(art).size, 3)
  for (const svg of art) {
    assert.match(svg, /<path/)
    assert.doesNotMatch(svg, /undefined|NaN|https?:/)
  }
})
