import test from 'node:test'
import assert from 'node:assert/strict'
import { Room } from '../server/room.js'
import { arena } from '../server/arena.js'

const sampleBank = [
  {
    id: 'Q001',
    topic: 'Cultura general',
    difficulty: 'Fácil',
    options: ['Canberra', 'Sídney'],
    answer: 'Canberra',
  },
]

function setupGhostMatch(game) {
  const r = new Room('GHOST', sampleBank, () => 0.25)
  r.add('human', 'Marcos')
  r.add('p1', 'Ada')
  r.add('p2', 'Luis')
  r.handle('human', { type: 'start' }, 0)
  r.game = game
  arena(r, ['p1', 'p2'])
  r.set('play', 0, 24000)
  return r
}

test('host can add up to 3 AI rivals to fill a 4-seat room, remove them, and enter ghost mode when failing', () => {
  const r = new Room(
    'BOTS4',
    sampleBank,
    () => 0.25,
    () => 0.25,
  )
  r.add('human', 'Marcos')
  for (let i = 0; i < 4; i++) r.handle('human', { type: 'bot' }, i * 10)
  assert.equal(r.players.length, 4)
  assert.equal(r.players.filter((p) => p.bot).length, 3)
  assert.equal(new Set(r.players.map((p) => p.name)).size, 4)
  assert.equal(new Set(r.players.map((p) => p.color)).size, 4)

  r.handle('human', { type: 'bot', value: 'remove' }, 100)
  assert.equal(r.players.length, 3)
  r.handle('human', { type: 'bot' }, 110)
  assert.equal(r.players.length, 4)

  r.handle('human', { type: 'start' }, 200)
  r.handle('human', { type: 'answer', value: 'Sídney', round: 1, phase: 'question' }, 500)
  r.tick(4500, 0.05)
  assert.equal(r.phase, 'reveal')
  for (const t of [8500, 12700, 14700, 16700]) r.tick(t, 0.05)
  assert.equal(r.phase, 'play')
  const human = r.players.find((p) => p.id === 'human')
  assert.equal(human.active, false)
  assert.ok(human.ghost)
  assert.equal(human.ghost.reveal, 0)
})

test('ghost follows clamped mouse target, stays hidden until acting, and active players cannot use ghost controls', () => {
  const r = setupGhostMatch(1)
  const ghostPlayer = r.players[0]
  const activePlayer = r.players[1]

  r.handle('human', { type: 'ghostMove', x: 50, z: -20, round: r.round, phase: 'play' }, 50)
  assert.equal(ghostPlayer.ghost.tx, 7.13)
  assert.equal(ghostPlayer.ghost.tz, -4.14)
  const beforeX = ghostPlayer.ghost.x
  r.tick(100, 0.05)
  assert.ok(ghostPlayer.ghost.x > beforeX)
  assert.equal(ghostPlayer.ghost.reveal, 0)

  const prevCool = activePlayer.ghost.cool
  r.handle('p1', { type: 'ghostAct', x: 0, z: 0, round: r.round, phase: 'play' }, 120)
  assert.equal(activePlayer.ghost.cool, prevCool)
  assert.equal(activePlayer.ghost.reveal, 0)
})

test('Mercado ghost nudges nearby coin on a 4-second cooldown with unlimited uses and reveals briefly', () => {
  const r = setupGhostMatch(0)
  const human = r.players[0]
  const rival = r.players[1]
  const coin = r.arena.coins[0]
  coin.x = 1
  coin.z = 0
  rival.x = 0.2
  rival.z = 0

  r.handle('human', { type: 'ghostAct', x: 1, z: 0, round: r.round, phase: 'play' }, 100)
  assert.ok(coin.x > 1.5)
  assert.ok(Math.abs(coin.x) <= 6.4 && Math.abs(coin.z) <= 3.5)
  assert.equal(human.ghost.cool, 4)
  assert.equal(human.ghost.charges, null)
  assert.ok(human.ghost.reveal > 0)
  assert.equal(r.arena.ghostFx.length, 1)

  const shiftedX = coin.x
  r.handle('human', { type: 'ghostAct', x: coin.x, z: coin.z, round: r.round, phase: 'play' }, 150)
  assert.equal(coin.x, shiftedX)

  for (let i = 1; i <= 82; i++) r.tick(100 + i * 50, 0.05)
  assert.equal(human.ghost.cool, 0)
  assert.equal(human.ghost.reveal, 0)
  r.handle('human', { type: 'ghostAct', x: coin.x, z: coin.z, round: r.round, phase: 'play' }, 4300)
  assert.equal(human.ghost.cool, 4)
  assert.ok(human.ghost.reveal > 0)
})

test('Plaza Neon ghost gives unlimited mild pushes on a 3-second cooldown and rejects invalid inputs', () => {
  const r = setupGhostMatch(1)
  const human = r.players[0]
  const target = r.players[1]
  target.x = 2
  target.z = 0

  r.handle('human', { type: 'ghostAct', x: NaN, z: 0, round: r.round, phase: 'play' }, 50)
  r.handle('human', { type: 'ghostAct', x: 1, z: 0, round: r.round - 1, phase: 'play' }, 60)
  assert.equal(human.ghost.charges, null)
  assert.equal(human.ghost.maxCharges, null)
  assert.equal(human.ghost.maxCool, 3)
  assert.equal(human.ghost.cool, 0)

  r.handle('human', { type: 'ghostAct', x: 1, z: 0, round: r.round, phase: 'play' }, 100)
  assert.ok(target.vx > 4.5 && target.vx < 7)
  assert.ok(target.shield > 0)
  assert.equal(human.ghost.cool, 3)
  assert.equal(human.ghost.charges, null)
  assert.ok(human.ghost.reveal > 0)

  // Rejected during 3-second cooldown
  human.ghost.reveal = 0
  target.vx = 0
  target.shield = 0
  r.handle('human', { type: 'ghostAct', x: 1, z: 0, round: r.round, phase: 'play' }, 200)
  assert.equal(target.vx, 0)
  assert.equal(human.ghost.reveal, 0)

  // Unlimited repeated pushes after cooldown expires
  for (let i = 0; i < 4; i++) {
    r.arena.closing = 1e6
    r.end = 1e9
    for (let step = 1; step <= 62; step++) r.tick(200 + i * 3200 + step * 50, 0.05)
    assert.equal(human.ghost.cool, 0)
    target.x = 2
    target.z = 0
    target.vx = 0
    target.shield = 0
    r.handle(
      'human',
      { type: 'ghostAct', x: 1, z: 0, round: r.round, phase: 'play' },
      200 + (i + 1) * 3200,
    )
    assert.ok(target.vx > 4.5 && target.vx < 7)
    assert.equal(human.ghost.cool, 3)
    assert.equal(human.ghost.charges, null)
  }
})

test('Lluvia de paquetes ghost unleashes unlimited mild radial gusts on a 3-second cooldown', () => {
  const r = setupGhostMatch(2)
  const human = r.players[0]
  const [p1, p2] = [r.players[1], r.players[2]]
  p1.x = 1
  p1.z = 0
  p2.x = -1
  p2.z = 0

  r.handle('human', { type: 'ghostAct', x: 0, z: 0, round: r.round, phase: 'play' }, 100)
  assert.ok(p1.vx > 4 && p2.vx < -4)
  assert.equal(human.ghost.cool, 3)
  assert.equal(human.ghost.charges, null)
  assert.equal(human.ghost.maxCharges, null)
  assert.ok(human.ghost.reveal > 0)
  assert.equal(r.arena.ghostFx[0].mode, 'gust')
})

test('Barrido municipal ghost gives unlimited mild pushes on a 3-second cooldown', () => {
  const r = setupGhostMatch(3)
  const human = r.players[0]
  const target = r.players[1]
  target.x = 2
  target.z = 0

  r.handle('human', { type: 'ghostAct', x: 1, z: 0, round: r.round, phase: 'play' }, 100)
  assert.ok(target.vx > 4 && target.vx < 6.5)
  assert.ok(target.shield > 0)
  assert.equal(human.ghost.cool, 3)
  assert.equal(human.ghost.charges, null)
  assert.equal(human.ghost.maxCharges, null)
  assert.ok(human.ghost.reveal > 0)
})

test('I5 shields and cooldowns limit ghost actions across 15 districts', () => {
  for (let game = 0; game < 15; game++) {
    const cooldown = game === 0 ? 4 : 3
    for (const overtime of [false, true]) {
      const r = setupGhostMatch(game)
      arena(r, ['p1', 'p2'], overtime)
      const [spectator, target] = r.players
      Object.assign(target, { x: 0, z: 0, shield: 1 })
      const deadline = r.end
      const before = structuredClone(target)
      const coins = structuredClone(r.arena.coins)
      const act = () =>
        r.handle('human', { type: 'ghostAct', x: 0, z: 0, round: r.round, phase: 'play' }, 100)
      act()
      act()
      assert.deepEqual(target, before)
      assert.equal(r.arena.ghostFx.length, 1)
      assert.equal(spectator.ghost.cool, cooldown)
      assert.equal(spectator.ghost.charges, null)
      assert.equal(spectator.ghost.maxCharges, null)
      if (overtime) assert.deepEqual(r.arena.coins, coins)
      assert.equal(r.winner, null)
      assert.equal(r.end, deadline)
      assert.ok(r.players.every((p) => p.score === 0))
    }
  }
})

test('ghostFollow teleports beside the focused player without overlapping, and releases when cleared', () => {
  const r = setupGhostMatch(1)
  const human = r.players[0]
  const target = r.players[1]
  target.x = 3.2
  target.z = -1.5

  r.handle('human', { type: 'ghostFollow', target: target.id, round: r.round, phase: 'play' }, 50)
  assert.equal(human.ghost.follow, target.id)
  assert.ok(Math.hypot(human.ghost.x - target.x, human.ghost.z - target.z) >= 1.0)
  assert.ok(Math.hypot(human.ghost.x - target.x, human.ghost.z - target.z) <= 1.6)

  target.x = 4.6
  target.z = -0.4
  r.tick(100, 0.05)
  assert.ok(Math.hypot(human.ghost.tx - target.x, human.ghost.tz - target.z) >= 1.0)
  assert.ok(human.ghost.x > 3.2)

  r.handle('human', { type: 'ghostFollow', target: null, round: r.round, phase: 'play' }, 150)
  assert.equal(human.ghost.follow, null)
  r.handle('human', { type: 'ghostMove', x: -2, z: 1, round: r.round, phase: 'play' }, 160)
  assert.equal(human.ghost.tx, -2)
})

test('ghost reactions reveal the ghost while active and keep tomato behavior intact', () => {
  const r = setupGhostMatch(0)
  const human = r.players[0]

  r.handle('human', { type: 'reaction', value: '👏', round: r.round, phase: 'play' }, 100)
  assert.equal(human.reaction, '👏')
  assert.ok(human.ghost.reveal >= 2)
  assert.equal(human.tomatoes, 0)

  r.handle('human', { type: 'reaction', value: '🍅', round: r.round, phase: 'play' }, 2600)
  assert.equal(human.reaction, '🍅')
  assert.equal(human.tomatoes, 1)
})
