import test from 'node:test'
import assert from 'node:assert/strict'
import { aggregate } from '../scripts/balance.js'
import { MatchReport } from '../server/report.js'
test('A1 weight active times by duration and keep sessions separate', () => {
  const r = {
    playerCount: 2,
    players: [{ watchMs: 0 }, { watchMs: 0 }],
    departures: 0,
    rounds: 1,
    roundOutcomes: { duel: 0 },
    elapsedMs: 2000,
    gameMs: 0,
    questionMs: 1000,
    bot: false,
    rehearsal: false,
  }
  const duel = { ...r, roundOutcomes: { duel: 1 }, elapsedMs: 9000, gameMs: 6000, questionMs: 3000 }
  assert.deepEqual(
    aggregate([r, duel, { ...r, departures: 1 }, { ...r, bot: true }, { ...r, rehearsal: true }]),
    {
      excluded: 3,
      groups: [
        {
          players: 2,
          matches: 2,
          rounds: 2,
          duels: 1,
          gamePercent: 60,
          meanSeconds: 6,
          meanWatchSecondsPerPlayer: 0,
        },
      ],
    },
  )
  assert.throws(() => aggregate([{ ...r, gameMs: -1 }]))
})
test('A1 count answers at reveal and overtime once, flag departures', () => {
  const room = {
    players: [{ id: 1 }, { id: 2 }, { id: 3 }],
    config: {},
    q: { format: 'Test', difficulty: 'Media' },
    game: 0,
    arena: { overtime: true },
  }
  const m = new MatchReport(room, 0)
  let now = 0
  function enter(phase) {
    m.enter(room, phase, now)
    room.phase = phase
    now += 100
  }
  for (const hits of [0, 1, 2]) {
    enter('question')
    room.players.forEach((p, i) => (p.active = i < hits))
    enter('reveal')
  }
  enter('play')
  room.players.pop()
  enter('final')
  const s = m.summary(room)
  assert.deepEqual(s.roundOutcomes, { zero: 1, direct: 1, duel: 1 })
  assert.equal(s.departures, 1)
  assert.equal(s.overtimeMs, 100)
  assert.equal(s.questionMs + s.gameMs + s.transitionMs, s.elapsedMs)
})
