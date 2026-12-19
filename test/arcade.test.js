import test from 'node:test'
import assert from 'node:assert/strict'
import { arcade } from '../server/arcade.js'
import { arcade as visuals } from '../client/arcade.js'
import * as T from 'three'

function setup(game, size = 2, overtime = false, random = () => 0) {
  const all = Array.from({ length: size }, (_, color) => ({
    id: 'p' + color,
    color,
    x: color * 2,
    z: 0,
    dx: 0,
    dz: 1,
    y: 0,
    active: true,
    shield: 0,
    input: {},
  }))
  const r = { game, players: all, arena: { elapsed: 0, overtime }, random }
  arcade[game].setup(r, all)
  return { r, all, a: r.arena }
}

test('flight steers toward valid pointers and eliminates only hit pilots', () => {
  const { r, a, all } = setup(11)
  arcade[11].input(r, all[0], { x: 3, z: -2 })
  arcade[11].input(r, all[0], { x: NaN, z: 1 })
  arcade[11].before(r, all[0])
  assert.ok(all[0].input.x > 0 && all[0].input.z < 0)
  a.air = [{ x: 0, z: 0, vx: 4, vz: 0 }]
  assert.deepEqual(arcade[11].tick(r, all, 0.05), [all[1]])
  assert.equal(all[0].active, false)
})

test('flight waves telegraph warnings for 0.5 s and still reach pilots parked at the movement bounds', () => {
  const { r, a, all } = setup(11, 1)
  Object.assign(all[0], { x: 7.13, z: 4.14 })
  a.elapsed = 1
  arcade[11].tick(r, all, 0.03)
  assert.equal(a.warn.length, 1)
  assert.equal(a.air.length, 0)
  assert.equal(a.warn[0].z, 4.14)
  for (const time of [1.55, 2.2, 2.75, 3.3, 3.85]) {
    a.elapsed = time
    arcade[11].tick(r, all, 0.03)
  }
  assert.equal(a.air.length, 3)
  assert.equal(a.air[0].z, 4.14)
  assert.equal(a.air[2].x, 7.13)
})

test('flight queues diagonal cross-shots after ten seconds and during overtime', () => {
  const { r, a, all } = setup(11, 2, false)
  a.wave = 3
  a.elapsed = 10.5
  a.launchAt = 10.5
  arcade[11].tick(r, all, 0.03)
  assert.equal(a.warn.length, 2)
  assert.ok(a.warn.every((w) => w.vx !== 0 && w.vz !== 0))
  a.elapsed = 11.05
  arcade[11].tick(r, all, 0.03)
  assert.equal(a.warn.length, 0)
  assert.equal(a.air.length, 2)
  assert.ok(a.air.every((s) => Math.abs(s.x) < 9.2 && Math.abs(s.z) < 6.2))
  // Bot dodges warned shots cleanly
  arcade[11].bot(r, all[0])
  assert.ok(Number.isFinite(all[0].input.x) && Number.isFinite(all[0].input.z))
})

test('simultaneous flight hits preserve the tied pilots for overtime', () => {
  const { r, a, all } = setup(11, 2, true)
  a.air = all.map((p) => ({ x: p.x, z: 0, vx: 0, vz: 3 }))
  assert.deepEqual(arcade[11].tick(r, all, 0.03), all)
})

test('confetti passes on contact and push, protects the receiver, tracks pop and preserves the fuse', () => {
  const { r, a, all } = setup(12)
  const [p, q] = all
  q.x = 0.94
  a.elapsed = 0.55
  const fuse = a.burstAt
  arcade[12].tick(r, all, 0.03)
  assert.equal(a.carrier, q.id)
  assert.equal(a.pop?.kind, 'pass')
  arcade[12].pushed(r, q, p)
  assert.equal(a.carrier, q.id)
  assert.equal(q.shield, 1)
  a.elapsed = 1.6
  arcade[12].pushed(r, q, p)
  assert.equal(a.carrier, p.id)
  assert.equal(fuse, a.burstAt)
  a.elapsed = fuse
  assert.deepEqual(arcade[12].tick(r, all, 0.03), [q])
  assert.equal(p.active, false)
  assert.equal(a.pop?.kind, 'boom')
})

test('confetti escalates fuse duration as players drop and boosts runners on plaza pads', () => {
  const { r, a, all } = setup(12, 4)
  assert.equal(a.boosts.length, 4)
  assert.equal(a.burstAt, 6.7)
  // Step onto first boost pad and verify speed boost + pad cooldown
  const pad = a.boosts[0]
  const runner = all[1]
  Object.assign(runner, { x: pad.x, z: pad.z, input: { x: 1, z: 0 } })
  const startX = runner.x
  arcade[12].tick(r, all, 0.1)
  assert.ok(a.boosted[runner.id] > a.elapsed)
  assert.ok(pad.readyAt > a.elapsed)
  assert.ok(runner.x > startX + 0.2)
  // Detonate down to 3, then 2 players and verify escalating fuses
  a.elapsed = a.burstAt
  arcade[12].tick(
    r,
    all.filter((p) => p.active),
    0.03,
  )
  assert.ok(Math.abs(a.burstAt - a.elapsed - 5.2) < 1e-6)
  a.elapsed = a.burstAt
  arcade[12].tick(
    r,
    all.filter((p) => p.active),
    0.03,
  )
  assert.ok(Math.abs(a.burstAt - a.elapsed - 4.0) < 1e-6)
  assert.match(visuals[12].hud(r, a.carrier), /clic izq\./)
})

test('confetti resolves four-player overtime before nine seconds and offers a solo objective', () => {
  const { r, a, all } = setup(12, 4, true)
  let result
  for (let i = 0; i < 3; i++) {
    a.elapsed = a.burstAt
    result = arcade[12].tick(
      r,
      all.filter((p) => p.active),
      0.03,
    )
  }
  assert.ok(a.elapsed < 9)
  assert.deepEqual(result, [all[3]])
  const solo = setup(12, 1)
  Object.assign(solo.all[0], solo.a.bin)
  assert.deepEqual(arcade[12].tick(solo.r, solo.all, 0.03), solo.all)
})

test('fire window accepts one click, never movement, stale flames, spectators or repeated sprays', () => {
  const { r, a, all } = setup(13)
  const spray = (p, i, kind = 'click') => arcade[13].input(r, p, { ...a.windows[i], kind })
  // Initial 3 setup flames are always standard +1 pt flames
  assert.equal(a.windows.filter((w) => w.until > 0 && !w.big).length, 3)
  spray(all[0], 0, 'move')
  assert.equal(a.aim[0].points, 0)
  spray(all[0], 0)
  spray(all[1], 0)
  spray(all[0], 1)
  assert.deepEqual(
    a.aim.map((c) => c.points),
    [1, 0],
  )
  assert.deepEqual(arcade[13].leaders(r, all), [all[0]])
  assert.equal(a.puffs.length, 1)
  assert.equal(a.puffs[0].x, a.windows[0].x)
  all[0].active = false
  a.elapsed = 0.5
  spray(all[0], 1)
  assert.equal(a.aim[0].points, 1)
  spray(all[1], 1)
  a.elapsed = 3
  spray(all[1], 2)
  assert.equal(a.aim[1].points, 1)
  assert.deepEqual(arcade[13].leaders(r, all), all)
})

test('alarm spawns big blazes worth two points after setup and expires steam puffs', () => {
  const { r, a, all } = setup(13, 2, false, () => 0.1)
  assert.ok(a.windows.filter((w) => w.until > 0).every((w) => !w.big))
  a.elapsed = 0.6
  arcade[13].tick(r, all, 0.03)
  const big = a.windows.find((w) => w.until > a.elapsed && w.big)
  assert.ok(big)
  arcade[13].input(r, all[0], { x: big.x, z: big.z, kind: 'click' })
  assert.equal(a.aim[0].points, 2)
  assert.equal(big.big, false)
  assert.equal(a.puffs.length, 1)
  a.elapsed = a.puffs[0].until + 0.05
  arcade[13].tick(r, all, 0.03)
  assert.equal(a.puffs.length, 0)
})

function makeTestKit() {
  const cube = new T.BoxGeometry()
  const globe = new T.SphereGeometry(0.5, 8, 6)
  const mats = new Map()
  const colors = []
  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new T.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  const shape = (parent, geo, color, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1) => {
    colors.push(String(color))
    const key = String(color)
    if (!mats.has(key)) {
      mats.set(
        key,
        key.startsWith('!')
          ? new T.MeshBasicMaterial({ color: key.slice(1) })
          : new T.MeshStandardMaterial({ color: key }),
      )
    }
    const m = new T.Mesh(geo, mats.get(key))
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    parent.add(m)
    return m
  }
  const box = (g, c, ...spec) => shape(g, cube, c, ...spec)
  const soft = (g, c, ...spec) => shape(g, cube, c, ...spec)
  const ball = (g, c, ...spec) => shape(g, globe, c, ...spec)
  return {
    colors,
    kit: {
      T,
      group,
      ball,
      box,
      soft,
      shape,
      batch: () => {},
      palette: ['#f00', '#0f0', '#00f', '#ff0'],
    },
  }
}

test('flight scrolls rooftop helipads inside city strips with clouds and sleek under-skid halos', () => {
  const { kit, colors } = makeTestKit()
  const { r, a } = setup(11, 4)
  a.warn = [{ x: -8.6, z: 0, vx: 5, vz: 0, edgeX: -7.4, edgeZ: 0, at: 0, fireAt: 0.5 }]
  a.air = [{ x: 0, z: 0, vx: 5, vz: 0 }]
  const scene = new T.Group()
  const model = visuals[11].build(scene, kit)
  visuals[11].update(model, r, 0, kit)

  assert.ok(colors.every((c) => /^!?#[0-9a-f]{6}$/i.test(c) || /^!?#[0-9a-f]{3}$/i.test(c)))
  // Static base has a wide twilight city floor at y = -1.75 and no static centered H helipad ring
  assert.ok(model.base.children.every((m) => !(m.geometry instanceof T.TorusGeometry)))
  const cityBase = model.base.children.find(
    (m) => Math.abs(m.position.y + 1.75) < 1e-6 && m.scale.x >= 40,
  )
  assert.ok(cityBase)

  // Scrolling strips carry 3 embedded rooftop H helipads at y = -1.65
  assert.equal(model.cityStrips.filter((row) => row.hasHelipad).length, 3)
  for (const row of model.cityStrips) {
    assert.equal(row.strip.position.y, -1.65)
    const rings = row.strip.children.filter((m) => m.geometry instanceof T.TorusGeometry)
    assert.equal(rings.length, row.hasHelipad ? 1 : 0)
  }
  const z0 = model.cityStrips[0].strip.position.z

  // Drifting translucent clouds between rooftops and helicopters
  assert.ok(model.clouds.length >= 6 && model.clouds.length <= 8)
  for (const cloud of model.clouds) {
    assert.ok(Math.abs(cloud.root.position.y + 0.35) < 0.05)
    for (const puff of cloud.root.children) {
      assert.ok(puff.material instanceof T.MeshStandardMaterial)
      assert.equal(puff.material.transparent, true)
      assert.equal(puff.material.opacity, 0.55)
    }
  }
  const cloudX0 = model.clouds[0].root.position.x

  // Sleek thin under-skid halo & elevated flight altitude
  const pilot = model.pilots[0]
  assert.ok(Math.abs(pilot.root.position.y - 0.78) < 0.06)
  const halo = pilot.body.children.find((m) => m.geometry instanceof T.TorusGeometry)
  assert.ok(halo)
  assert.equal(halo.position.y, -0.38)
  assert.equal(halo.geometry.parameters.radius, 0.55)
  assert.equal(halo.geometry.parameters.tube, 0.032)

  visuals[11].update(model, r, 1, kit)
  assert.notEqual(model.cityStrips[0].strip.position.z, z0)
  assert.notEqual(model.clouds[0].root.position.x, cloudX0)
})

test('alarm maps windows, flames, rising puffs, sights and water jets onto the upright vertical facade', () => {
  const { kit, colors } = makeTestKit()
  const { r, a } = setup(13, 4)
  // Light top (i=2, z=-2.55), middle (i=7, z=0), and bottom (i=12, z=2.55) windows
  for (const w of a.windows) w.until = 0
  a.windows[2].until = 3
  a.windows[7].until = 3
  a.windows[7].big = true
  a.windows[12].until = 3
  a.puffs = [
    { x: a.windows[2].x, z: a.windows[2].z, until: 0.75 },
    { x: a.windows[7].x, z: a.windows[7].z, until: 0.75 },
    { x: a.windows[12].x, z: a.windows[12].z, until: 0.75 },
  ]
  a.aim[0] = { x: -2.65, z: 2.55, next: 1.0, points: 0 }
  a.aim[1] = { x: 5.3, z: -2.55, next: 1.0, points: 0 }

  const scene = new T.Group()
  const model = visuals[13].build(scene, kit)
  visuals[13].update(model, r, 0, kit)

  assert.ok(colors.every((c) => /^!?#[0-9a-f]{6}$/i.test(c) || /^!?#[0-9a-f]{3}$/i.test(c)))
  // Flames stand upright on the vertical facade at z = 0.28
  assert.ok(Math.abs(model.flames[2].m.position.y - 6.2) < 1e-6)
  assert.ok(Math.abs(model.flames[7].m.position.y - 4.05) < 1e-6)
  assert.ok(Math.abs(model.flames[12].m.position.y - 1.9) < 1e-6)
  assert.equal(model.flames[2].m.position.z, 0.28)
  assert.equal(model.flames[7].crown.visible, true)

  // Steam puffs start at facadeY(z) and drift upward along +Y as time advances
  assert.ok(Math.abs(model.puffs[0].position.y - 6.35) < 1e-6)
  assert.ok(Math.abs(model.puffs[1].position.y - 4.2) < 1e-6)
  assert.ok(Math.abs(model.puffs[2].position.y - 2.05) < 1e-6)
  assert.equal(model.puffs[0].position.z, 0.38)
  a.elapsed = 0.375
  visuals[13].update(model, r, 0.1, kit)
  assert.ok(model.puffs[0].position.y > 6.35 + 0.6)
  assert.ok(model.puffs[1].position.y > 4.2 + 0.6)
  assert.ok(model.puffs[2].position.y > 2.05 + 0.6)

  // Camera-facing vertical sights (rotation.x === 0) sit at (cx, facadeY(cz), 0.42)
  const leftSight = model.sights[0]
  const rightSight = model.sights[1]
  assert.ok(Math.abs(leftSight.m.position.y - 2.05) < 1e-6)
  assert.equal(leftSight.m.position.z, 0.42)
  assert.ok(Math.abs(rightSight.m.position.y - 6.35) < 1e-6)
  assert.equal(rightSight.m.position.z, 0.42)
  const ring = leftSight.m.children.find((m) => m.geometry instanceof T.TorusGeometry)
  assert.equal(ring.rotation.x, 0)

  // Water jets launch from nearest fire truck nozzle (±4.2, 1.15, 2.55) to target (cx, facadeY(cz), 0.32)
  a.elapsed = 0
  visuals[13].update(model, r, 0, kit)
  assert.equal(leftSight.arcDrops[0].position.x, -4.2)
  assert.equal(leftSight.arcDrops[0].position.y, 1.15)
  assert.equal(leftSight.arcDrops[0].position.z, 2.55)
  assert.equal(rightSight.arcDrops[0].position.x, 4.2)
  assert.equal(rightSight.arcDrops[0].position.y, 1.15)
  assert.equal(rightSight.arcDrops[0].position.z, 2.55)
  const midDrop = leftSight.arcDrops[Math.floor(leftSight.arcDrops.length / 2)]
  assert.ok(midDrop.position.y > 1.15 && midDrop.position.z < 2.55 && midDrop.position.z > 0.32)
})

test('all arcade illustrations and scenery build and update without browser state', () => {
  const { kit } = makeTestKit()
  for (const game of [11, 12, 13]) {
    const { r, a, all } = setup(game, 4)
    if (game === 11) {
      a.warn = [{ x: -8.6, z: 0, vx: 5, vz: 0, edgeX: -7.4, edgeZ: 0, at: 0, fireAt: 0.5 }]
      a.air = [{ x: 0, z: 0, vx: 5, vz: 0 }]
    }
    if (game === 12) {
      a.pop = { x: 0, z: 0, at: 0, kind: 'boom' }
      a.elapsed = 0.2
    }
    if (game === 13) {
      a.windows[0].big = true
      a.puffs = [{ x: 0, z: 0, until: 1.2 }]
      a.aim[0].next = 1.1
    }
    const scene = new T.Group()
    const view = visuals[game]
    const model = view.build(scene, kit)
    view.update(model, r, 1, kit)
    assert.ok(scene.children.length > 0)
    assert.match(view.art(), /<path/)
    assert.ok(view.hud(r, all[0].id))
  }
})
