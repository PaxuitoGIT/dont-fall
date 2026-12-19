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

test('S5 rooftops require airborne landings in order across 7 staggered towers and reset misses', () => {
  const r = match(9)
  assert.equal(r.arena.finishStep, 6)
  assert.equal(r.arena.roofs.length, 7)
  const p = r.players[0]
  p.x = 6.3
  hazards[9].tick(r, r.players)
  assert.equal(p.x, -6.3)

  // Straight jump along z = 0.5 misses staggered roof 1 (baseZ = -1.65).
  p.y = 1
  hazards[9].tick(r, r.players)
  Object.assign(p, { x: -4.2, z: 0.5, y: 0 })
  hazards[9].tick(r, r.players)
  assert.equal(r.arena.climb[p.id].step, 0)
  assert.equal(p.x, -6.3)

  const roofXs = [-6.3, -4.2, -2.1, 0, 2.1, 4.2, 6.3]
  for (let i = 1; i <= 6; i++) {
    p.y = 1
    hazards[9].tick(r, r.players)
    Object.assign(p, { x: roofXs[i], z: r.arena.liveRoofs[i], y: 0 })
    const result = hazards[9].tick(r, r.players)
    assert.equal(r.arena.climb[p.id].step, i)
    assert.deepEqual(hazards[9].leaders(r, r.players), [p])
    if (i === 6) assert.deepEqual(result, [p])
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
    'Clic izq. · Deja una bomba y esquiva las zonas naranjas',
  )
})

test('S5 chain spawns accelerating wild bombs without overlaps, chains transitively, and bots dodge', () => {
  const r = match(8, 2)
  const [a, b] = r.players
  // Before 4.5 s no wild bombs appear.
  r.arena.elapsed = 4.4
  hazards[8].tick(r, r.players)
  assert.equal(r.arena.presents.length, 0)

  // At 4.5 s a wild bomb spawns on an open non-wall tile away from players.
  r.arena.elapsed = 4.5
  hazards[8].tick(r, r.players)
  assert.equal(r.arena.presents.length, 1)
  const w1 = r.arena.presents[0]
  assert.equal(w1.id, null)
  assert.equal(w1.color, -1)
  assert.equal(w1.wild, true)
  assert.equal(w1.fuse, 2.3)
  assert.ok(!r.arena.walls.includes(w1.cell))
  const earlyInterval = r.arena.nextWildBomb - r.arena.elapsed
  assert.ok(Math.abs(earlyInterval - 3.2) < 1e-6)

  // Late game interval accelerates down to 1.15 s.
  r.arena.elapsed = 23
  r.arena.nextWildBomb = 23
  hazards[8].tick(r, r.players)
  const lateInterval = r.arena.nextWildBomb - r.arena.elapsed
  assert.ok(Math.abs(lateInterval - 1.15) < 1e-6)

  // Wild bombs cap at 10 simultaneous active hazards.
  r.arena.presents = Array.from({ length: 10 }, (_, i) => ({
    id: null,
    color: -1,
    wild: true,
    cell: i,
    born: 23,
    fuse: 2.3,
    due: 30,
    line: [i],
  }))
  r.arena.nextWildBomb = 23
  hazards[8].tick(r, r.players)
  assert.equal(r.arena.presents.filter((g) => g.wild).length, 10)

  // Transitive chain between a wild bomb and a player bomb eliminates in the same tick.
  r.arena.presents = [
    { id: null, color: -1, wild: true, cell: 0, born: 0, fuse: 2.3, due: 1.0, line: [0, 1, 2] },
    { id: a.id, color: a.color, wild: false, cell: 2, born: 0, fuse: 2.4, due: 9.0, line: [2, 3, 4] },
  ]
  r.arena.nextWildBomb = 99
  r.arena.elapsed = 1.0
  Object.assign(a, { x: -7.5 + 4.5 * (15 / 9), z: -4.5 + 0.5 * (9 / 5) })
  Object.assign(b, { x: 5, z: 3.6 })
  const res = hazards[8].tick(r, r.players)
  assert.deepEqual(res, [b])
  assert.equal(r.arena.presents.length, 0)
  assert.ok(r.arena.bursts.some((f) => f.cell === 4))
  assert.ok(r.arena.bursts.some((f) => f.color === -1))

  // Overtime wild bombs start at 1.8 s with 1.6 s fuse and 1.0 s interval.
  const ot = match(8, 2)
  ot.arena.overtime = true
  hazards[8].setup(ot, ot.players)
  assert.equal(ot.arena.nextWildBomb, 1.8)
  ot.arena.elapsed = 1.8
  hazards[8].tick(ot, ot.players)
  assert.equal(ot.arena.presents[0].wild, true)
  assert.equal(ot.arena.presents[0].fuse, 1.6)
  assert.ok(Math.abs(ot.arena.nextWildBomb - 2.8) < 1e-6)

  // Bot breaks route timer to dodge when a wild bomb threatens its current cell.
  const br = match(8, 2)
  const bot = br.players[0]
  bot.bot = true
  br.arena.routes[bot.id] = { next: 99, dest: 0 }
  br.arena.presents.push({
    id: null,
    color: -1,
    wild: true,
    cell: 1,
    born: 0,
    fuse: 2.3,
    due: 2.3,
    line: [0, 1, 2],
  })
  hazards[8].bot(br, bot, 0.033, () => {})
  assert.ok(br.arena.routes[bot.id].dest !== 0)
})

test('S5 rooftops oscillate roofs 1, 2, 4, 5, sweep barrier on roof 3, carry players and dive bump', () => {
  const r = match(9, 2)
  const [p, q] = r.players
  p.y = 1
  hazards[9].tick(r, r.players)
  r.arena.elapsed = 1.2
  hazards[9].tick(r, r.players)
  assert.notEqual(r.arena.liveRoofs[1], r.arena.roofs[1])
  assert.notEqual(r.arena.liveRoofs[2], r.arena.roofs[2])
  assert.notEqual(r.arena.liveRoofs[4], r.arena.roofs[4])
  assert.notEqual(r.arena.liveRoofs[5], r.arena.roofs[5])
  assert.equal(r.arena.liveRoofs[0], r.arena.roofs[0])
  assert.equal(r.arena.liveRoofs[3], r.arena.roofs[3])
  assert.equal(r.arena.liveRoofs[6], r.arena.roofs[6])

  // Land on moving roof 1 and verify carrier drift + checkpoint respawn.
  p.y = 1
  hazards[9].tick(r, r.players)
  Object.assign(p, { x: -4.2, z: r.arena.liveRoofs[1], y: 0 })
  hazards[9].tick(r, r.players)
  assert.equal(r.arena.climb[p.id].step, 1)

  const zBefore = p.z
  const roofBefore = r.arena.liveRoofs[1]
  r.arena.elapsed = 1.6
  hazards[9].tick(r, r.players)
  assert.ok(Math.abs(p.z - zBefore - (r.arena.liveRoofs[1] - roofBefore)) < 1e-6)

  // Missing resets to the live oscillating roof Z rather than static base Z.
  p.z = 4
  hazards[9].tick(r, r.players)
  assert.equal(p.x, -4.2)
  assert.ok(Math.abs(p.z - (r.arena.liveRoofs[1] + r.arena.climb[p.id].lane * 0.52)) < 1e-6)

  // Dive-shove pushes nearby unshielded rivals sharing the same rooftop.
  r.arena.climb[q.id].step = 1
  Object.assign(p, { x: -4.2, z: r.arena.liveRoofs[1], action: 'dive', vx: 0, vz: 0, shield: 0 })
  Object.assign(q, { x: -3.6, z: r.arena.liveRoofs[1], vx: 0, vz: 0, shield: 0 })
  hazards[9].tick(r, r.players)
  assert.ok(q.vx > 0 && q.shield > 0)

  // Central rooftop 3 sweeping hazard barrier knocks back grounded players & spares airborne jumpers.
  p.action = ''
  r.arena.climb[p.id].step = 3
  r.arena.climb[q.id].step = 3
  r.arena.elapsed = 0.5
  hazards[9].tick(r, r.players)
  Object.assign(p, { x: 0, z: r.arena.sweepZ, y: 0, vx: 0, vz: 0, stun: 0, shield: 0 })
  Object.assign(q, { x: 0, z: r.arena.sweepZ, y: 0.7, vx: 0, vz: 0, stun: 0, shield: 0 })
  hazards[9].tick(r, r.players)
  assert.ok(p.vx < 0)
  assert.equal(p.stun, 0.35)
  assert.equal(p.shield, 1.0)
  assert.equal(q.vx, 0)
  assert.equal(q.stun, 0)
})

test('S5 climb bots complete all 7 staggered rooftops cleanly', () => {
  const r = match(9, 3)
  let seed = 1337
  r.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  r.botRandom = r.random
  for (const p of r.players) {
    Object.assign(p, {
      bot: true,
      y: 0,
      vy: 0,
      vx: 0,
      vz: 0,
      dx: 1,
      dz: 0,
      cool: 0,
      stun: 0,
      shield: 0,
      input: {},
    })
  }
  const act = (room, p, kind) => {
    if (kind === 'jump' && !p.y && p.cool <= 0) {
      p.vy = 6
      p.cool = 0.42
    }
  }
  let won = null
  const dt = 0.033
  for (let i = 0; i < 900 && !won; i++) {
    r.arena.elapsed += dt
    for (const p of r.players) {
      hazards[9].bot(r, p, dt, act)
      p.stun = Math.max(0, p.stun - dt)
      p.cool = Math.max(0, p.cool - dt)
      p.shield = Math.max(0, p.shield - dt)
      const { x = 0, z = 0 } = p.stun > 0 ? {} : p.input
      const len = Math.hypot(x, z)
      p.x = Math.max(-7.13, Math.min(7.13, p.x + ((x / Math.max(1, len)) * 5 + p.vx) * dt))
      p.z = Math.max(-4.14, Math.min(4.14, p.z + ((z / Math.max(1, len)) * 5 + p.vz) * dt))
      p.vx *= Math.exp(-5 * dt)
      p.vz *= Math.exp(-5 * dt)
      p.vy -= 15 * dt
      p.y = Math.max(0, p.y + p.vy * dt)
      if (!p.y) p.vy = 0
    }
    won = hazards[9].tick(r, r.players)
  }
  assert.ok(won && won.length >= 1)
  assert.ok(won.every((p) => r.arena.climb[p.id].step === 6))
  assert.equal(
    visuals[9].hud({ arena: { climb: { p1: { step: 3 } }, finishStep: 6 } }, 'p1'),
    'Espacio + dirección · Azoteas 3/6 →',
  )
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

  // 8 · Estallido en cadena: 16-bomb pool, player + wild bombs, smooth color interpolation, bursts + confetti
  const g8 = new T.Group()
  const m8 = visuals[8].build(g8, kit)
  assert.equal(m8.gifts.length, 16)
  const r8 = match(8, 2)
  hazards[8].input(r8, r8.players[0], { kind: 'use' })
  r8.arena.presents.push({
    id: null,
    color: -1,
    wild: true,
    cell: 22,
    born: 0,
    fuse: 2.3,
    due: 2.3,
    line: [22, 23, 21],
  })
  visuals[8].update(m8, { arena: r8.arena }, 1.2, kit)
  assert.equal(m8.gifts[0].wrap.visible, true)
  assert.equal(m8.gifts[0].wildStripes.visible, false)
  assert.equal(m8.gifts[1].wrap.visible, true)
  assert.equal(m8.gifts[1].wildStripes.visible, true)
  // Smooth color interpolation (no harsh white flash on late fuse).
  r8.arena.elapsed = 2.1
  visuals[8].update(m8, { arena: r8.arena }, 2.1, kit)
  const lateBody = m8.gifts[0].body.material.color
  assert.ok(lateBody.r < 0.9 && lateBody.g < 0.9 && lateBody.b < 0.9)
  r8.arena.elapsed = 2.5
  hazards[8].tick(r8, r8.players)
  visuals[8].update(m8, { arena: r8.arena }, 2.6, kit)

  // 9 · Salto de altura: 7 roofs, moving roofs + sweepBar synced, no oversized lollipop spheres
  const g9 = new T.Group()
  const m9 = visuals[9].build(g9, kit)
  assert.equal(m9.roofGroups.length, 7)
  g9.traverse((node) => {
    if (node.isMesh && node.geometry === ballGeo) {
      assert.ok(node.scale.x <= 0.13 && node.scale.y <= 0.13 && node.scale.z <= 0.13)
    }
  })
  const r9 = match(9, 2)
  r9.arena.elapsed = 1.2
  hazards[9].tick(r9, r9.players)
  visuals[9].update(m9, { arena: r9.arena }, 1.2, kit)
  for (const idx of [1, 2, 4, 5]) assert.equal(m9.roofGroups[idx].position.z, r9.arena.liveRoofs[idx])
  assert.ok(Math.abs(m9.sweepBar.position.z - (r9.arena.sweepZ - r9.arena.liveRoofs[3])) < 1e-6)

  // 10 · Suelo en obras: cracked amber -> smooth coral -> plummeting -> hidden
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
