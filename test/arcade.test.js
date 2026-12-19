import test from 'node:test'
import assert from 'node:assert/strict'
import { arcade } from '../server/arcade.js'
import { arcade as visuals } from '../client/arcade.js'
import * as T from 'three'

function setup(game, size = 2, overtime = false) {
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
  const r = { game, players: all, arena: { elapsed: 0, overtime }, random: () => 0 }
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

test('flight waves still reach pilots parked at the movement bounds', () => {
  const { r, a, all } = setup(11, 1)
  Object.assign(all[0], { x: 7.13, z: 4.14 })
  for (const time of [1, 2, 3]) {
    a.elapsed = time
    arcade[11].tick(r, all, 0.03)
  }
  assert.equal(a.air.length, 3)
  assert.equal(a.air[0].z, 4.14)
  assert.equal(a.air[2].x, 7.13)
})

test('simultaneous flight hits preserve the tied pilots for overtime', () => {
  const { r, a, all } = setup(11, 2, true)
  a.air = all.map((p) => ({ x: p.x, z: 0, vx: 0, vz: 3 }))
  assert.deepEqual(arcade[11].tick(r, all, 0.03), all)
})

test('confetti passes on contact and push, protects the receiver and preserves the fuse', () => {
  const { r, a, all } = setup(12)
  const [p, q] = all
  q.x = 0.94
  a.elapsed = 0.55
  const fuse = a.burstAt
  arcade[12].tick(r, all, 0.03)
  assert.equal(a.carrier, q.id)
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

test('all arcade illustrations and scenery build and update without browser state', () => {
  const group = (parent) => {
    const g = new T.Group()
    parent.add(g)
    return g
  }
  const mesh = (g) => {
    const m = new T.Mesh()
    g.add(m)
    return m
  }
  const kit = {
    T,
    group,
    ball: mesh,
    box: mesh,
    soft: mesh,
    shape: mesh,
    batch: () => {},
    palette: ['#f00', '#0f0', '#00f', '#ff0'],
  }
  for (const game of [11, 12, 13]) {
    const { r, all } = setup(game, 4)
    const scene = new T.Group()
    const view = visuals[game]
    const model = view.build(scene, kit)
    view.update(model, r, 1, kit)
    assert.ok(scene.children.length > 0)
    assert.match(view.art(), /<path/)
    assert.ok(view.hud(r, all[0].id))
  }
})
