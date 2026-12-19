import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { park } from '../server/park.js'
import { park as visuals } from '../client/park.js'

function match(game, overtime = false, seedVal = 0) {
  const players = [0, 1, 2, 3].map((color) => ({
    id: 'p' + color,
    color,
    active: true,
    dx: 0,
    dz: 1,
    vx: 0,
    vz: 0,
  }))
  const r = { game, players, arena: { overtime, elapsed: 0 }, random: () => seedVal }
  park[game].setup(r, players)
  return r
}

function makeKit(tones = []) {
  const group = (parent, x = 0, y = 0, z = 0) => {
    const object = new T.Group()
    parent.add(object)
    object.position.set(x, y, z)
    return object
  }
  const mesh = (g, c, x, y, z) => group(g, x, y, z)
  return {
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
}

test('Rey del parque moves zone continuously inside bounds, scales speed and has no teleport preview', () => {
  const r = match(5)
  const a = r.arena
  assert.equal(a.nextZone, undefined)
  assert.equal(typeof a.zone.vx, 'number')
  assert.equal(typeof a.zone.vz, 'number')

  const start = { ...a.zone }
  let movedDist = 0
  let prev = { ...a.zone }
  let maxSpeed = 0
  for (let i = 0; i < 400; i++) {
    a.elapsed += 0.05
    park[5].tick(r, r.players, 0.05)
    assert.ok(Math.abs(a.zone.x) <= 4.7 && Math.abs(a.zone.z) <= 2.45)
    const step = Math.hypot(a.zone.x - prev.x, a.zone.z - prev.z)
    assert.ok(step < 0.35, 'zone should glide smoothly without teleporting')
    movedDist += step
    maxSpeed = Math.max(maxSpeed, Math.hypot(a.zone.vx, a.zone.vz))
    prev = { ...a.zone }
  }
  assert.notDeepEqual({ x: a.zone.x, z: a.zone.z }, { x: start.x, z: start.z })
  assert.ok(movedDist > 50, 'zone should traverse the park briskly over 20 s')
  assert.ok(maxSpeed >= 3.8, 'zone speed should ramp up over elapsed time')

  // Overtime is smaller and faster from the start.
  const ot = match(5, true)
  assert.ok(ot.arena.radius < r.arena.radius)
  assert.ok(Math.hypot(ot.arena.zone.vx, ot.arena.zone.vz) > Math.hypot(start.vx, start.vz))

  // Different random seeds produce distinct initial paths.
  const other = match(5, false, 0.37)
  assert.notDeepEqual({ x: start.x, z: start.z }, { x: other.arena.zone.x, z: other.arena.zone.z })
})

test('Rey del parque scores overlapping players equally and directs bots ahead of zone velocity', () => {
  const r = match(5)
  const a = r.arena
  const [p, q] = r.players
  p.x = a.zone.x
  p.z = a.zone.z
  q.x = a.zone.x + a.radius - 0.1
  q.z = a.zone.z
  park[5].tick(r, r.players, 0.05)
  assert.equal(a.points[p.id], 50)
  assert.deepEqual(park[5].leaders(r, r.players), [p, q])

  p.bot = true
  p.x = a.zone.x
  p.z = a.zone.z
  park[5].bot(r, p, 0.033, () => {})
  // Steering from exact zone center should lead in the direction of (vx, vz).
  const dot = p.input.x * a.zone.vx + p.input.z * a.zone.vz
  assert.ok(dot > 0, 'bot should lead ahead along zone velocity')
})

test('Memoria musical emits stepEvent and padPress on correct steps and only pays once per entry', () => {
  const r = match(6)
  const a = r.arena
  const p = r.players[0]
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
  assert.equal(a.lastHit[p.id].pad, 0)
  assert.equal(a.padHits[0], 1.5)
  assert.equal(a.padPress[0].ok, true)
  assert.equal(a.stepEvent.ok, true)
  assert.equal(a.stepEvent.step, 1)
  assert.equal(a.stepEvent.total, 2)
  assert.ok(a.stepEvent.seq > 0)
  advance(1.9, 1)
  assert.equal(a.points[p.id], 3)
  assert.equal(a.stepEvent.step, 2)
  advance(8.1, 2)
  assert.equal(a.progress[p.id], 0)
  assert.equal(a.notes.length, 1)
})

test('Memoria musical resets progress, stuns and records error events on wrong pad', () => {
  const r = match(6)
  const a = r.arena
  const p = r.players[0]
  const tones = []
  const kit = makeKit(tones)
  const scene = visuals[6].build(new T.Group(), kit)

  a.elapsed = 1.3
  Object.assign(p, { x: 0, z: 0 })
  park[6].tick(r, r.players, 0.05)
  assert.equal(a.flash, -1)

  // Step on first correct note (0).
  a.elapsed = 1.4
  Object.assign(p, a.pads[0])
  park[6].tick(r, r.players, 0.05)
  assert.equal(a.progress[p.id], 1)
  visuals[6].update(scene, r, 1.4, kit)
  assert.equal(tones.at(-1), 262)
  assert.match(visuals[6].hud(r, p.id), /✓ 1\/2/)
  assert.equal(scene.bulbs[0].lit.visible, true)
  assert.equal(scene.bulbs[1].off.visible, true)

  // Step on wrong pad (2 instead of 1): resets progress, sets miss timer and stuns.
  a.elapsed = 1.6
  Object.assign(p, a.pads[2])
  park[6].tick(r, r.players, 0.05)
  assert.equal(a.progress[p.id], 0)
  assert.ok(a.miss[p.id] > a.elapsed)
  assert.ok(p.stun >= 0.35)
  assert.equal(a.lastMissPad.pad, 2)
  assert.equal(a.padPress[2].ok, false)
  assert.equal(a.stepEvent.ok, false)
  assert.equal(a.stepEvent.step, 0)
  visuals[6].update(scene, r, 1.6, kit)
  assert.equal(tones.at(-1), 140)
  assert.equal(scene.pads[2].errFlash.visible, true)
  assert.match(visuals[6].hud(r, p.id), /Error! Empieza de nuevo/)
})

test('Memoria musical keeps all pads unlit with strict booleans at setup and spaces pads safely', () => {
  const r = match(6)
  const a = r.arena
  const kit = makeKit()
  const scene = visuals[6].build(new T.Group(), kit)

  // Verify initial state at elapsed = 0 has strict false visibility on every pad (never null).
  assert.strictEqual(a.elapsed, 0)
  assert.strictEqual(a.flash, -1)
  assert.deepEqual(a.padPress, [null, null, null, null])
  visuals[6].update(scene, r, 0, kit)
  for (const pad of scene.pads) {
    assert.strictEqual(pad.okFlash.visible, false)
    assert.strictEqual(pad.errFlash.visible, false)
    assert.strictEqual(pad.ripple.visible, false)
  }
  for (const bulb of scene.bulbs) {
    for (const part of [bulb.rig, bulb.off, bulb.lit, bulb.ok, bulb.err, bulb.halo]) {
      assert.strictEqual(typeof part.visible, 'boolean')
    }
  }

  // Even if state carries a flash or press during the ready phase, pads stay dark.
  r.phase = 'ready'
  a.flash = 1
  a.padPress[0] = { at: 0, ok: true, color: 0, seq: 1 }
  a.padPress[2] = { at: 0, ok: false, color: 1, seq: 2 }
  visuals[6].update(scene, r, 0, kit)
  for (const pad of scene.pads) {
    assert.strictEqual(pad.okFlash.visible, false)
    assert.strictEqual(pad.errFlash.visible, false)
    assert.strictEqual(pad.ripple.visible, false)
  }

  // Pairwise distance between all pads must be at least 5.0 units.
  for (let i = 0; i < a.pads.length; i++) {
    for (let j = i + 1; j < a.pads.length; j++) {
      const dist = Math.hypot(a.pads[i].x - a.pads[j].x, a.pads[i].z - a.pads[j].z)
      assert.ok(dist >= 5.0, `pads ${i} and ${j} too close: ${dist}`)
    }
  }

  // Initial spawns for 2, 3 and 4 players must sit strictly outside every pad trigger radius.
  for (const count of [2, 3, 4]) {
    const players = Array.from({ length: count }, (_, color) => ({
      id: 's' + color,
      color,
      active: true,
    }))
    const room = { game: 6, players, arena: { overtime: false, elapsed: 0 }, random: () => 0 }
    park[6].setup(room, players)
    for (const p of players) {
      for (const pad of room.arena.pads) {
        assert.ok(
          Math.hypot(p.x - pad.x, p.z - pad.z) > 0.95,
          `player ${p.id} spawned inside pad trigger radius`,
        )
      }
    }
  }
})

test('Memoria musical overtime keeps all four notes available without replaying on second eight', () => {
  const r = match(6, true)
  r.arena.elapsed = 8.1
  park[6].tick(r, r.players, 0.05)
  assert.equal(r.arena.flash, -1)
  assert.equal(r.arena.notes.length, 4)
})

test('Obra exprés resolves city-block AABB collisions for players and tethered carts', () => {
  const r = match(7)
  const a = r.arena
  const [p] = r.players
  const block = park[7].BLOCKS[0]
  const load = a.loads[p.id]
  p.x = block.x
  p.z = block.z
  load.x = block.x
  load.z = block.z
  park[7].tick(r, r.players, 0.033)
  assert.ok(
    Math.abs(p.x - block.x) >= block.hx || Math.abs(p.z - block.z) >= block.hz,
    'player should be pushed outside city block',
  )
  assert.ok(
    Math.abs(load.x - block.x) >= block.hx || Math.abs(load.z - block.z) >= block.hz,
    'cart should be pushed outside city block',
  )
})

test('Obra exprés delivers across distant plots, caps a.built to plots and enforces turbo dash cooldown', () => {
  const r = match(7)
  r.phase = 'play'
  const a = r.arena
  const [p] = r.players
  const load = a.loads[p.id]

  // Turbo dash boosts velocity forward and enforces 1.8 s cooldown.
  p.dx = 1
  p.dz = 0
  p.vx = 0
  p.vz = 0
  a.elapsed = 1.0
  assert.equal(park[7].input(r, p, { kind: 'use' }), true)
  assert.ok(p.vx > 8)
  assert.ok(a.shoves[p.id] >= 2.8)
  assert.equal(load.shoveAt, 1.0)
  a.elapsed = 1.5
  assert.equal(park[7].input(r, p, { kind: 'use' }), false)
  a.elapsed = 2.9
  assert.equal(park[7].input(r, p, { kind: 'use' }), true)

  // Complete 10 consecutive deliveries: plot never repeats, distance >= 6, a.built capped at 6 plots.
  for (let i = 0; i < 10; i++) {
    const prevPlot = load.plot
    const prevPos = park[7].PLOTS[prevPlot]
    p.x = load.goalX
    p.z = load.goalZ
    a.elapsed += 0.1
    park[7].tick(r, r.players, 0.033)
    assert.equal(a.points[p.id], i + 1)
    assert.equal(load.deliveries, i + 1)
    assert.notEqual(load.plot, prevPlot)
    const nextPos = park[7].PLOTS[load.plot]
    assert.ok(Math.abs(nextPos.x - prevPos.x) + Math.abs(nextPos.z - prevPos.z) >= 6)
    assert.ok(a.built.length <= park[7].PLOTS.length)
  }
})

test('Obra exprés bots navigate city streets to complete multiple deliveries', () => {
  const r = match(7)
  const a = r.arena
  const p = r.players[0]
  p.bot = true
  r.players = [p]
  r.phase = 'play'
  for (let i = 0; i < 650; i++) {
    a.elapsed += 0.033
    park[7].bot(r, p, 0.033, (room, actor, type) => park[7].input(room, actor, { kind: type }))
    p.x += (p.input.x * 5 + p.vx) * 0.033
    p.z += (p.input.z * 5 + p.vz) * 0.033
    const len = Math.hypot(p.input.x, p.input.z)
    if (len > 0) {
      p.dx = p.input.x / len
      p.dz = p.input.z / len
    }
    p.vx *= Math.exp(-5 * 0.033)
    p.vz *= Math.exp(-5 * 0.033)
    park[7].tick(r, r.players, 0.033)
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z))
  }
  assert.ok(a.points[p.id] >= 3, 'bot should weave around city blocks and finish >= 3 deliveries')
})

test('park districts render in practice, beep once per note and expose identical controls to bot players', () => {
  const tones = []
  const kit = makeKit(tones)
  for (const game of [5, 6, 7]) {
    const r = match(game)
    const p = { id: 'solo', color: 1, active: true, bot: true, dx: 0, dz: 1, vx: 0, vz: 0 }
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
