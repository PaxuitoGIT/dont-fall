import test from 'node:test'
import assert from 'node:assert/strict'
import { arena, hop, leaders, simulate, ghostTarget, ghostAction } from '../server/arena.js'
import { Room } from '../server/room.js'
import { bank } from '../server/bank.js'

const sampleBank = [bank.find((q) => q.id === 'Q001')]

function makeCrossyRoom(count = 2, seed = 0.25) {
  let s = Math.floor(seed * 1000) || 7
  const random = () => {
    s = (s * 48271) % 2147483647
    return (s % 10000) / 10000
  }
  const r = {
    game: 4,
    phase: 'play',
    random,
    players: Array.from({ length: count }, (_, i) => ({
      id: 'p' + i,
      name: 'P' + i,
      active: true,
      input: { x: 0, z: 0 },
      score: 0,
      coins: 0,
      x: 0,
      z: 0,
      y: 0,
      vy: 0,
      vz: 0,
      vx: 0,
    })),
  }
  arena(
    r,
    r.players.map((p) => p.id),
  )
  return r
}

test('Hora punta generates road majority, construction works with cranes, and safe sidewalks', () => {
  const r = makeCrossyRoom(2, 0.42)
  const lanes = r.arena.lanes
  assert.equal(lanes.length, 49)
  assert.equal(lanes[0].type, 'safe')
  assert.equal(lanes[48].type, 'safe')
  const roads = lanes.filter((l) => l.type === 'road')
  const works = lanes.filter((l) => l.type === 'works')
  assert.ok(roads.length > works.length, 'car lanes should outnumber street-works pit lanes')
  assert.ok(works.length >= 6, 'there should be multiple street-works crane lanes')
  for (const lane of works) {
    assert.equal(lane.items.length, 3)
    assert.ok(lane.speed > 0)
    assert.ok(lane.items.every((it) => it.kind === 'crane' && it.len > 2))
  }
  for (const lane of roads) {
    assert.ok(lane.items.length >= 2)
    assert.ok(lane.items.every((it) => ['car', 'van', 'truck'].includes(it.kind)))
  }
})

test('Hora punta discrete grid hops advance row by row, enforce cooldown and track progress', () => {
  const r = makeCrossyRoom(2, 0.31)
  const p = r.players[0]
  assert.equal(p.row, 0)
  assert.equal(p.progress, 0)
  const startX = p.x

  // Move forward one cell (-z)
  assert.equal(hop(r, p, 0, -1), true)
  assert.equal(p.row, 1)
  assert.equal(p.z, -2)
  assert.equal(p.progress, 1)

  // Immediate second hop is blocked by cooldown
  assert.equal(hop(r, p, 0, -1), false)
  assert.equal(p.row, 1)

  // Wait out cooldown and hop laterally, then backward
  p.hopCool = 0
  assert.equal(hop(r, p, 1, 0), true)
  assert.equal(p.x, startX + 2)
  assert.equal(p.row, 1)

  p.hopCool = 0
  assert.equal(hop(r, p, 0, 1), true)
  assert.equal(p.row, 0)
  assert.equal(p.progress, 1, 'max progress stays at furthest reached row')
})

test('Hora punta eliminates players hit by cars and carries players safely on moving cranes', () => {
  const r = makeCrossyRoom(3, 0.25)
  const [p0, p1] = r.players
  const road = r.arena.lanes.find((l) => l.type === 'road')
  const works = r.arena.lanes.find((l) => l.type === 'works')

  // Put p0 directly in front of an oncoming car
  p0.row = road.row
  p0.z = -road.row * 2
  p0.x = 0
  road.items = [{ x: 0, len: 2.2, kind: 'car', color: 0 }]

  // Put p1 squarely on top of a moving crane platform
  p1.row = works.row
  p1.z = -works.row * 2
  p1.x = 0
  works.items = [{ x: 0, len: 3.4, kind: 'crane', color: 0 }]
  works.dir = 1
  works.speed = 2

  simulate(r, 0.1)
  assert.equal(p0.active, false)
  assert.equal(p0.fallType, 'car')
  assert.equal(p1.active, true)
  assert.ok(p1.x > 0.15, 'player on crane should drift horizontally with the platform')

  // Now move p1 off the crane into the construction pit
  p1.x = -6
  simulate(r, 0.05)
  assert.equal(p1.active, false)
  assert.equal(p1.fallType, 'pit')
})

test('Hora punta awards victory to farthest player on timeout and triggers overtime on tied distance', () => {
  const r = new Room('CRSY1', sampleBank, () => 0.25)
  r.add('a', 'Ana')
  r.add('b', 'Beto')
  r.handle('a', { type: 'sandboxStart', game: 4, overtime: false }, 100)
  assert.equal(r.phase, 'ready')
  r.tick(r.end, 0.05)
  assert.equal(r.phase, 'play')
  assert.equal(r.end - r.start, 20000, 'Hora punta regulation duration should be 20 seconds')

  r.sandbox = null
  r.players[0].progress = 14
  r.players[1].progress = 9
  assert.deepEqual(
    leaders(r).map((p) => p.id),
    ['a'],
  )
  r.tick(r.end, 0.05)
  assert.equal(r.phase, 'result')
  assert.equal(r.winner, 'a')
  assert.equal(r.players[0].score, 1)
  assert.match(r.winReason, /14 m/)

  // Tied progress starts sudden-death overtime
  const rTie = new Room('CRSY2', sampleBank, () => 0.25)
  rTie.add('a', 'Ana')
  rTie.add('b', 'Beto')
  rTie.handle('a', { type: 'start' }, 0)
  for (const p of rTie.players) rTie.answers.set(p.id, 'Canberra')
  rTie.reveal(0)
  rTie.game = 4
  rTie.phase = 'play'
  arena(rTie, ['a', 'b'])
  rTie.end = 20000
  rTie.players[0].progress = 10
  rTie.players[1].progress = 10
  rTie.tick(20000, 0.05)
  assert.equal(rTie.phase, 'ready')
  assert.equal(rTie.arena.overtime, true)
})

test('Hora punta bots advance across lanes and ghosts can roam/nudge far down the road', () => {
  const r = makeCrossyRoom(3, 0.19)
  r.players[0].bot = true
  r.players[1].bot = true
  r.players[2].active = false
  r.players[2].ghost = {
    x: 0,
    z: 0,
    tx: 0,
    tz: 0,
    dx: 0,
    dz: 1,
    cool: 0,
    maxCool: 3,
    charges: null,
    maxCharges: null,
    reveal: 0,
    follow: null,
    mode: 'push',
  }
  r.config = { botDifficulty: 'hard' }

  for (let i = 0; i < 80; i++) simulate(r, 0.05)
  assert.ok(
    Math.max(r.players[0].progress, r.players[1].progress) >= 2,
    'bots should hop forward across Hora punta lanes',
  )

  // Ghost can move beyond the normal 4.14 arena z bound and trigger a nudge
  const rGhost = makeCrossyRoom(3, 0.19)
  rGhost.players[2].active = false
  rGhost.players[2].ghost = {
    x: 0,
    z: 0,
    tx: 0,
    tz: 0,
    dx: 0,
    dz: 1,
    cool: 0,
    maxCool: 3,
    charges: null,
    maxCharges: null,
    reveal: 0,
    follow: null,
    mode: 'push',
  }
  const target = rGhost.players[0]
  target.row = 12
  target.z = -24
  target.x = 0
  ghostTarget(rGhost, rGhost.players[2], 0, -24)
  assert.equal(rGhost.players[2].ghost.tz, -24)
  const beforeX = target.x
  const acted = ghostAction(rGhost, rGhost.players[2], 0.5, -24)
  assert.equal(acted, true)
  assert.notEqual(target.x, beforeX)
  assert.equal(rGhost.players[2].ghost.cool, 3)
  assert.equal(rGhost.players[2].ghost.charges, null)
})
