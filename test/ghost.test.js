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
  for (const t of [8500, 10500, 12500, 14500]) r.tick(t, 0.05)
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

  const prevCharges = activePlayer.ghost.charges
  r.handle('p1', { type: 'ghostAct', x: 0, z: 0, round: r.round, phase: 'play' }, 120)
  assert.equal(activePlayer.ghost.charges, prevCharges)
  assert.equal(activePlayer.ghost.reveal, 0)
})

for (const game of [0, 1, 2, 3])
  for (const overtime of [false, true]) {
    test(
      'I5 ghost clicks have no competitive effect in district ' + game + (overtime ? ' overtime' : ''),
      () => {
        const control = setupGhostMatch(game),
          observed = setupGhostMatch(game)
        if (overtime)
          for (const r of [control, observed]) {
            arena(r, ['p1', 'p2'], true)
            r.set('play', 0, 9000)
          }
        // Use identical starting conditions, including all pickups and hazards.
        observed.arena = structuredClone(control.arena)
        const ghost = observed.players[0].ghost
        const click = (x, z) =>
          observed.handle('human', { type: 'ghostAct', x, z, phase: 'play', round: observed.round }, 10)
        const point = game === 0 ? observed.arena.coins[0] : observed.players[1]
        click(point.x, point.z)
        assert.equal(observed.arena.ghostFx.length, 1)
        assert.equal(ghost.cool, game === 0 ? 4 : ghost.maxCool)
        assert.equal(ghost.charges, game === 0 ? null : 2)
        assert.ok(ghost.reveal > 0)
        click(0, 0)
        assert.equal(observed.arena.ghostFx.length, 1)
        for (let ms = 0; ms <= 24000 && control.phase === 'play'; ms += 50) {
          assert.deepEqual(observed.players.slice(1), control.players.slice(1))
          const { ghostFx, nextFxId, ...board } = observed.arena
          const { ghostFx: ignored, nextFxId: unused, ...expected } = control.arena
          assert.deepEqual(board, expected)
          control.tick(ms + 50, 0.05)
          observed.tick(ms + 50, 0.05)
        }
        assert.ok(ghost.cool < ghost.maxCool)
        assert.equal(observed.phase, control.phase)
        assert.equal(observed.end, control.end)
        assert.equal(observed.winner, control.winner)
        assert.deepEqual(
          observed.players.map((p) => p.score),
          control.players.map((p) => p.score),
        )
      },
    )
  }
test('I5 ghost limits reject invalid inputs and exhausted actions', () => {
  const r = setupGhostMatch(1),
    g = r.players[0].ghost
  const act = (x, round = r.round) =>
    r.handle('human', { type: 'ghostAct', x, z: 0, round, phase: 'play' }, 10)
  act(NaN)
  act(1, r.round - 1)
  assert.equal(g.charges, 3)
  for (let i = 0; i < 4; i++) {
    g.cool = 0
    act(i)
  }
  assert.equal(g.charges, 0)
  assert.equal(r.arena.ghostFx.length, 3)
})
