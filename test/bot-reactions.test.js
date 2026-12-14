import test from 'node:test'
import assert from 'node:assert/strict'
import { Room } from '../server/room.js'
import { bank } from '../server/bank.js'
import { arena } from '../server/arena.js'

function generator(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function run(game, count, seed, difficulty = 'normal') {
  const soloVeryHard = count === 1 && difficulty === 'very-hard'
  const r = new Room(
    'ABCDE',
    bank,
    generator(seed),
    soloVeryHard
      ? () => assert.fail('Solo very-hard bot must react immediately')
      : generator(seed * 7919),
  )
  r.add('host', 'Ana')
  for (let j = 0; j < count; j++) r.handle('host', { type: 'bot' }, 0)
  r.handle('host', { type: 'botDifficulty', value: difficulty }, 0)
  r.handle('host', { type: 'start' }, 0)
  r.game = game
  arena(
    r,
    r.players.map((p) => p.id),
  )
  r.set('play', 0, 24000)
  let t = 0
  while (r.phase !== 'result' && t < 48000) {
    t += 33
    r.tick(t, 0.033)
  }
  assert.equal(r.phase, 'result')
  assert.ok(r.arena.attempt <= 2)
  assert.equal(
    r.players.reduce((sum, p) => sum + p.score, 0),
    r.winner ? 1 : 0,
  )
  return r.winner
}
for (const game of [1, 2, 3]) {
  test('S5/S7 practice can resolve survival district ' + game + ' with one to three bots', (t) => {
    const soloVeryHardWins = Array.from({ length: 30 }, (_, i) =>
      run(game, 1, i + 1, 'very-hard'),
    ).filter(Boolean)
    assert.equal(soloVeryHardWins.length, 30)
    assert.ok(!soloVeryHardWins.includes('host'))
    for (const count of [1, 2, 3]) {
      const winners = Array.from({ length: 30 }, (_, i) => run(game, count, i + 1, 'normal')).filter(
        Boolean,
      )
      t.diagnostic(count + ' normal bots resolved ' + winners.length + '/30')
      if (count === 1) {
        assert.ok(winners.length >= 24, '1 normal bot resolved ' + winners.length + '/30')
        continue
      }
      assert.ok(winners.length >= 20, count + ' bots resolved ' + winners.length + '/30')
      assert.ok(new Set(winners).size >= 2)
    }
  })
}
