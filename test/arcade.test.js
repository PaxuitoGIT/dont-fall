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

test('confetti escalates fuse duration as players drop, boosts on open-lane pads and lunges in final two seconds', () => {
  const { r, a, all } = setup(12, 4)
  assert.deepEqual(
    a.boosts.map(({ x, z }) => ({ x, z })),
    [
      { x: -5.35, z: 0 },
      { x: 5.35, z: 0 },
      { x: 0, z: -2.95 },
      { x: 0, z: 2.95 },
    ],
  )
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
  // Carrier final-2s adrenaline adds +0.65 speed over standard carrier bonus
  const owner = all.find((p) => p.id === a.carrier)
  Object.assign(owner, { x: 0, z: -2.0, input: { x: 1, z: 0 } })
  a.elapsed = 1.0
  a.burstAt = 6.7
  arcade[12].tick(r, all, 0.1)
  const normalStep = owner.x
  owner.x = 0
  a.elapsed = 5.0
  arcade[12].tick(r, all, 0.1)
  const urgentStep = owner.x
  assert.ok(urgentStep - normalStep > 0.06)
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

test('confetti fountain bounces with cooldown, separates all 4 kiosks and keeps solo bin clear', () => {
  const { r, a, all } = setup(12, 2)
  const [p, q] = all
  // Fountain separates outward to r = 1.05 and applies outward bounce impulse once per 0.35s
  Object.assign(p, { x: 0.3, z: 0.4, vx: 0, vz: 0 })
  a.elapsed = 0.5
  arcade[12].tick(r, all, 0.03)
  assert.ok(Math.abs(Math.hypot(p.x, p.z) - 1.05) < 1e-6)
  assert.ok(Math.abs(Math.hypot(p.vx, p.vz) - 8.5) < 1e-6)
  assert.ok(p.vx > 0 && p.vz > 0)
  p.x = 0.5
  p.z = 0
  p.vx = 0
  p.vz = 0
  a.elapsed = 0.65
  arcade[12].tick(r, all, 0.03)
  assert.ok(Math.abs(p.x - 1.05) < 1e-6)
  assert.equal(p.vx, 0)
  p.x = 0.5
  a.elapsed = 0.9
  arcade[12].tick(r, all, 0.03)
  assert.equal(p.vx, 8.5)
  // All 4 kiosks push overlapping players out of their AABB (half-size 0.68)
  for (const [kx, kz] of [
    [-3.3, -1.85],
    [3.3, -1.85],
    [-3.3, 1.85],
    [3.3, 1.85],
  ]) {
    Object.assign(q, { x: kx + 0.45, z: kz + 0.1, input: {} })
    arcade[12].tick(r, all, 0.03)
    assert.ok(Math.abs(q.x - kx) >= 0.68 - 1e-6 || Math.abs(q.z - kz) >= 0.68 - 1e-6)
  }
  // Bot steering stays finite near fountain & ready pads
  Object.assign(q, { x: -1.3, z: 0.1, input: {} })
  arcade[12].bot(r, q, 0.03, () => {})
  assert.ok(Number.isFinite(q.input.x) && Number.isFinite(q.input.z))
  // Solo objective bin sits clear of kiosk (3.3, 1.85)
  const solo = setup(12, 1)
  assert.deepEqual(solo.a.bin, { x: 5.2, z: 2.7 })
  assert.ok(Math.hypot(solo.a.bin.x - 3.3, solo.a.bin.z - 1.85) > 1.5)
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

function assertBooleanVisible(root) {
  root.traverse((obj) => {
    assert.equal(typeof obj.visible, 'boolean', `non-boolean visible on ${obj.type}`)
  })
}

test('flight uses dark twilight grid with 8 rigid scrolling strips, no static vertical roads and dim clouds', () => {
  const { kit, colors } = makeTestKit()
  const { r, a } = setup(11, 4)
  a.warn = [{ x: -8.6, z: 0, vx: 5, vz: 0, edgeX: -7.4, edgeZ: 0, at: 0, fireAt: 0.5 }]
  a.air = [{ x: 0, z: 0, vx: 5, vz: 0 }]
  const scene = new T.Group()
  const model = visuals[11].build(scene, kit)
  visuals[11].update(model, r, 0, kit)
  assertBooleanVisible(scene)

  assert.ok(colors.every((c) => /^!?#[0-9a-f]{6}$/i.test(c) || /^!?#[0-9a-f]{3}$/i.test(c)))
  // Bright pastel toy palette removed in favor of dark twilight slate & indigo
  for (const pastel of ['#ff6b6b', '#4ecdc4', '#ffd166', '#5aa9e6', '#b388eb', '#ffe5d9']) {
    assert.ok(!colors.includes(pastel), `unexpected pastel color ${pastel}`)
  }
  assert.ok(colors.includes('#0b1124'))
  assert.ok(colors.includes('#141d34'))
  assert.ok(colors.includes('#8f7a38'))

  // Static base has floor at y = -1.75 and NO static vertical roads or dashes
  assert.ok(model.base.children.every((m) => !(m.geometry instanceof T.TorusGeometry)))
  assert.ok(model.base.children.every((m) => Math.abs(m.position.y + 1.67) > 1e-3))
  assert.ok(model.base.children.every((m) => Math.abs(m.position.y + 1.655) > 1e-3))
  const cityBase = model.base.children.find(
    (m) => Math.abs(m.position.y + 1.75) < 1e-6 && m.scale.x >= 40,
  )
  assert.ok(cityBase)

  // 8 rigid scrolling strips with scale.z === 1 and vertical roads clear of horizontal band
  assert.equal(model.cityStrips.length, 8)
  assert.equal(model.cityStrips.filter((row) => row.hasHelipad).length, 3)
  for (const row of model.cityStrips) {
    assert.equal(row.strip.position.y, -1.65)
    assert.equal(row.strip.scale.z, 1)
    assert.ok(row.strip.position.z >= -12 && row.strip.position.z < 12)
    const vertRoads = row.strip.children.filter(
      (m) =>
        Math.abs(m.position.z + 1.5) < 1e-6 &&
        Math.abs(m.scale.x - 0.68) < 1e-6 &&
        Math.abs(m.scale.z - 2.32) < 1e-6,
    )
    assert.equal(vertRoads.length, 8)
    const rings = row.strip.children.filter((m) => m.geometry instanceof T.TorusGeometry)
    assert.equal(rings.length, row.hasHelipad ? 1 : 0)
  }
  const z0 = model.cityStrips[0].strip.position.z

  // Subtle dimmer translucent clouds between rooftops and helicopters
  assert.ok(model.clouds.length >= 6 && model.clouds.length <= 8)
  for (const cloud of model.clouds) {
    assert.ok(Math.abs(cloud.root.position.y + 0.35) < 0.05)
    for (const puff of cloud.root.children) {
      assert.ok(puff.material instanceof T.MeshBasicMaterial)
      assert.equal(puff.material.transparent, true)
      assert.equal(puff.material.opacity, 0.24)
      assert.equal(puff.material.depthWrite, false)
      assert.equal(puff.material.color.getHexString(), '7e99c7')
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

  for (const time of [1, 7.3]) {
    visuals[11].update(model, r, time, kit)
    for (const row of model.cityStrips) {
      assert.equal(row.strip.scale.z, 1)
      assert.ok(row.strip.position.z >= -12 && row.strip.position.z < 12)
    }
  }
  assert.notEqual(model.cityStrips[0].strip.position.z, z0)
  assert.notEqual(model.clouds[0].root.position.x, cloudX0)
})

test('bomb builds fountain, kiosks with balloons and 6 smooth color-lerping countdown fuse pips', () => {
  const { kit, colors } = makeTestKit()
  const { r, a } = setup(12, 4)
  const scene = new T.Group()
  const model = visuals[12].build(scene, kit)
  visuals[12].update(model, r, 0.5, { ...kit, myId: 'p0' })
  assertBooleanVisible(scene)
  assert.ok(colors.every((c) => /^!?#[0-9a-f]{6}$/i.test(c) || /^!?#[0-9a-f]{3}$/i.test(c)))

  // Fountain bumper ring & animated droplets
  assert.equal(model.bumperRing.geometry.parameters.radius, 1.05)
  assert.equal(model.fountainDrops.length, 16)
  // 4 kiosks x 3 bobbing balloons = 12 balloons
  assert.equal(model.balloons.length, 12)
  const bY0 = model.balloons[0].holder.position.y
  visuals[12].update(model, r, 1.2, { ...kit, myId: 'p0' })
  assert.notEqual(model.balloons[0].holder.position.y, bY0)

  // 6 countdown pips start lit and gold, drain one by one and shift smoothly toward red
  assert.equal(model.pips.length, 6)
  assert.equal(new Set(model.pips.map((p) => p.material)).size, 6)
  assert.ok(model.pips.every((p) => p.visible))
  const startR = model.pips[0].material.color.r
  const startG = model.pips[0].material.color.g
  assert.ok(startR > 0.9 && startG > 0.8)
  a.elapsed = a.burstAt * 0.5
  visuals[12].update(model, r, 1.5, { ...kit, myId: 'p0' })
  assert.equal(model.pips.filter((p) => p.visible).length, 3)
  assert.ok(model.pips[0].material.color.g < startG)
  a.elapsed = a.burstAt - 0.1
  visuals[12].update(model, r, 1.9, { ...kit, myId: 'p0' })
  assert.equal(model.pips.filter((p) => p.visible).length, 1)
  assert.ok(model.pips[0].material.color.g < 0.3)
  assertBooleanVisible(scene)
})

test('alarm shows one color-coded truck per active player and sprays water only from ctx.myId truck', () => {
  const { kit, colors } = makeTestKit()
  const expectedLayouts = {
    1: [0],
    2: [-3.8, 3.8],
    3: [-4.8, 0, 4.8],
    4: [-5.4, -1.8, 1.8, 5.4],
  }
  for (const count of [1, 2, 3, 4]) {
    const { r } = setup(13, count)
    const scene = new T.Group()
    const model = visuals[13].build(scene, kit)
    visuals[13].update(model, r, 0, { ...kit, myId: 'p0' })
    assertBooleanVisible(scene)
    const visibleTrucks = model.trucks.filter((tr) => tr.truck.visible)
    assert.equal(visibleTrucks.length, count)
    assert.deepEqual(
      visibleTrucks.map((tr) => tr.truck.position.x),
      expectedLayouts[count],
    )
    assert.equal(model.trucks[0].halo.visible, true)
    for (let i = 1; i < 4; i++) assert.equal(model.trucks[i].halo.visible, false)
  }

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
  visuals[13].update(model, r, 0, { ...kit, myId: 'p1' })
  assertBooleanVisible(scene)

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
  visuals[13].update(model, r, 0.1, { ...kit, myId: 'p1' })
  assert.ok(model.puffs[0].position.y > 6.35 + 0.6)
  assert.ok(model.puffs[1].position.y > 4.2 + 0.6)
  assert.ok(model.puffs[2].position.y > 2.05 + 0.6)

  // Local crosshair p1 is prominent (1.1), rival crosshair p0 is subtler (0.72)
  const rivalSight = model.sights[0]
  const localSight = model.sights[1]
  assert.ok(Math.abs(rivalSight.m.position.y - 2.05) < 1e-6)
  assert.equal(rivalSight.m.position.z, 0.42)
  assert.equal(rivalSight.m.scale.x, 0.72)
  assert.ok(Math.abs(localSight.m.position.y - 6.35) < 1e-6)
  assert.equal(localSight.m.position.z, 0.42)
  assert.equal(localSight.m.scale.x, 1.1)
  const ring = rivalSight.m.children.find((m) => m.geometry instanceof T.TorusGeometry)
  assert.equal(ring.rotation.x, 0)

  // Water droplets visible ONLY for ctx.myId ('p1', truck X = -1.8), NEVER for rival 'p0'
  a.elapsed = 0
  visuals[13].update(model, r, 0, { ...kit, myId: 'p1' })
  assert.equal(model.trucks[1].halo.visible, true)
  assert.equal(model.trucks[0].halo.visible, false)
  assert.ok(rivalSight.arcDrops.every((d) => d.visible === false))
  assert.ok(localSight.arcDrops.every((d) => d.visible === true))
  assert.equal(localSight.arcDrops[0].position.x, -1.8)
  assert.equal(localSight.arcDrops[0].position.y, 1.15)
  assert.equal(localSight.arcDrops[0].position.z, 2.55)
  const midDrop = localSight.arcDrops[Math.floor(localSight.arcDrops.length / 2)]
  assert.ok(midDrop.position.y > 1.15 && midDrop.position.z < 2.55 && midDrop.position.z > 0.32)

  // Turret swivels toward player's crosshair
  assert.ok(model.trucks[1].turret.rotation.y < 0)
  // Fallback without ctx.myId selects first active non-bot player ('p0')
  visuals[13].update(model, r, 0, kit)
  assert.ok(rivalSight.arcDrops.every((d) => d.visible === true))
  assert.equal(rivalSight.arcDrops[0].position.x, -5.4)
  assert.ok(localSight.arcDrops.every((d) => d.visible === false))
})

test('flight extrapolates missiles and smoothly interpolates pilots between ticks', () => {
  const { kit } = makeTestKit()
  const { r, a, all } = setup(11, 2)
  r.phase = 'play'
  Object.assign(all[0], { x: 0, z: 0, vx: 4, vz: 0 })
  a.air = [{ x: 1, z: -2, vx: 5, vz: 2 }]
  const scene = new T.Group()
  const model = visuals[11].build(scene, kit)
  visuals[11].update(model, r, 0, { ...kit, dt: 0.016, sinceSec: 0 })
  assert.equal(model.pilots[0].root.position.x, 0)
  assert.equal(model.missiles[0].m.position.x, 1)
  assert.equal(model.missiles[0].m.position.z, -2)

  // Move server snapshot forward and verify smooth interpolation & missile extrapolation.
  all[0].x = 2
  visuals[11].update(model, r, 0.05, { ...kit, dt: 0.016, sinceSec: 0.05 })
  assert.ok(
    model.pilots[0].root.position.x > 0 && model.pilots[0].root.position.x < 2.2,
    'helicopter should smooth exponentially instead of snapping',
  )
  assert.ok(Math.abs(model.missiles[0].m.position.x - 1.25) < 1e-6)
  assert.ok(Math.abs(model.missiles[0].m.position.z - -1.9) < 1e-6)
})

test('alarm tracks local aimPointer immediately, smooths rivals and honors aimSprayActive', () => {
  const { kit } = makeTestKit()
  const { r, a } = setup(13, 2)
  r.phase = 'play'
  a.aim[0] = { x: 0, z: 0, next: 0, points: 0 }
  a.aim[1] = { x: 0, z: 0, next: 0, points: 0 }
  const scene = new T.Group()
  const model = visuals[13].build(scene, kit)
  visuals[13].update(model, r, 0, { ...kit, myId: 'p0', dt: 0.016, sinceSec: 0 })
  assert.equal(model.sights[0].m.position.x, 0)
  assert.equal(model.sights[1].m.position.x, 0)
  assert.ok(model.sights[0].arcDrops.every((d) => d.visible === false))

  // Rival snapshot jumps to x=4; local pointer moves immediately to x=-3, top floor z=-2.55.
  a.aim[1].x = 4
  visuals[13].update(model, r, 0.016, {
    ...kit,
    myId: 'p0',
    dt: 0.016,
    sinceSec: 0.016,
    aimPointer: { x: -3, z: -2.55 },
    aimSprayActive: true,
  })
  assert.equal(model.sights[0].m.position.x, -3)
  assert.ok(Math.abs(model.sights[0].m.position.y - 6.35) < 1e-6)
  assert.ok(model.sights[1].m.position.x > 0 && model.sights[1].m.position.x < 4)
  assert.ok(model.sights[0].arcDrops.every((d) => d.visible === true))
  assert.ok(model.sights[1].arcDrops.every((d) => d.visible === false))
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
