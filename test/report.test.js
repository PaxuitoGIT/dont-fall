import test from 'node:test'
import assert from 'node:assert/strict'
import { Room } from '../server/room.js'
import { awards, frameCounter } from '../client/results.js'
test('A1 times only questions and actual play, measures spectator time and resets', () => {
  const r = new Room('ABCDE', [
    { id: 'p', topic: 't', format: 'Test', answer: 'SECRET', difficulty: 'Media', options: [] },
  ])
  for (const name of ['One', 'Two', 'Three']) r.add(name, name)
  r.handle('One', { type: 'start' }, 0)
  for (const [i, p] of r.players.entries())
    r.handle(
      p.id,
      { type: 'answer', phase: 'question', round: r.round, value: i < 2 ? 'SECRET' : 'MISS' },
      (i + 1) * 1000,
    )
  r.tick(4000, 0.05)
  assert.equal(r.view(4000).report, undefined)
  for (const t of [8000, 12200, 14200, 16200]) r.tick(t, 0.05)
  r.players[0].score = 4
  r.score(r.players[0], 22200)
  const out = r.view(22200).report
  assert.deepEqual([out.elapsedMs, out.questionMs, out.gameMs, out.gamePercent], [22200, 4000, 6000, 60])
  assert.deepEqual(
    out.players.map((p) => p.watchMs),
    [0, 0, 6000],
  )
  assert.deepEqual(
    out.players.map((p) => p.avgAnswerMs),
    [1000, 2000, 3000],
  )
  assert.deepEqual(out.roundOutcomes, { zero: 0, direct: 0, duel: 1 })
  assert.equal(out.transitionMs, 12200)
  assert.equal(out.questionPercent, 40)
  assert.equal(out.gameMsByDistrict[r.game], 6000)
  assert.equal(out.departures, 0)
  assert.equal(out.formats['Test / Media'].hits, 2)
  assert.doesNotMatch(JSON.stringify(out), /SECRET|One|Two|Three|ABCDE|MISS/)
  r.handle('One', { type: 'rematch' }, 22205)
  assert.equal(r.metrics, null)
  assert.equal(r.view(22206).report, undefined)
})
test('U7 share awards and ignore missing data and universal ties', () => {
  const p = [{ hits: 2 }, { hits: 2 }, { hits: 1 }]
  const rows = [
    { avgAnswerMs: null, plazas: 0 },
    { avgAnswerMs: 4, plazas: 1, survived: 0 },
    { avgAnswerMs: 4, plazas: 1, survived: 1 },
  ]
  assert.deepEqual(awards(p, rows), [
    ['Enciclopedia con patas', p.slice(0, 2)],
    ['Visto y no visto', [p[1]]],
  ])
})
test('S2 exclude idle time and show null when no frame interval was collected', () => {
  const f = frameCounter()
  f.sample(0, 0)
  f.sample(20, 0)
  f.sample(30, null)
  f.sample(1000, 0)
  f.sample(1020, 0)
  assert.deepEqual(f.averages(), [50, ...Array(14).fill(null)])
  f.sample(1025, null)
  f.sample(1030, 14)
  f.sample(1070, 14)
  assert.deepEqual(f.averages(), [50, ...Array(13).fill(null), 25])
})
test('U7 survival award tracks both Plaza Neon and Lluvia de paquetes', () => {
  const r = new Room('ABCDE', [
    { id: 'p', topic: 't', format: 'Test', answer: 'SECRET', difficulty: 'Media', options: [] },
  ])
  for (const name of ['One', 'Two']) r.add(name, name)
  r.handle('One', { type: 'start' }, 0)
  for (const p of r.players)
    r.handle(p.id, { type: 'answer', phase: 'question', round: r.round, value: 'SECRET' }, 1000)
  r.tick(1000, 0.05)
  r.game = 2
  r.arena = { overtime: false }
  r.set('play', 5000, 24000)
  r.players[0].score = 4
  r.score(r.players[0], 9000)
  const out = r.view(9000).report
  assert.deepEqual(
    out.players.map((p) => [p.plazas, p.survived]),
    [
      [1, 1],
      [1, 0],
    ],
  )
})
