import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { io } from 'socket.io-client'
import { Room } from '../server/room.js'
import { bank } from '../server/bank.js'
import { arena } from '../server/arena.js'
import { correct, lock } from '../server/quiz.js'
import { createGame } from '../server/http.js'
import { BOT_DIFFICULTIES, DEFAULT_BOT_DIFFICULTY, wrongBotAnswer } from '../server/bot.js'

function generator(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

test('S5 a diving bot turns toward the safe lane before applying the impulse', () => {
  const r = new Room('DIVE', bank, generator(1), generator(2))
  r.add('host', 'Ana')
  r.handle('host', { type: 'bot' }, 0)
  r.handle('host', { type: 'botDifficulty', value: 'very-hard' }, 0)
  r.startSandbox(2, false, 0)
  r.tick(1200, 0.05)
  const bot = r.players[1]
  Object.assign(bot, { x: 0, z: 0, dx: 0, dz: 1 })
  r.arena.drops = Array.from({ length: 15 }, (_, cell) => ({ cell, remaining: 400 })).filter(
    (d) => d.cell !== 2,
  )
  r.tick(1250, 0.05)
  assert.equal(bot.action, 'dive')
  assert.ok(bot.vz < 0)
  assert.ok(bot.z < 0)
})

function until(socket, check) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error('Missing state for ' + socket.id)), 3000)
    function handler(s) {
      if (!check(s)) return
      clearTimeout(timeout)
      socket.off('state', handler)
      resolve(s)
    }
    socket.on('state', handler)
  })
}

test('AI difficulty defaults to normal, rejects invalid values, is host/lobby only, and survives filters & rematch', () => {
  const r = new Room('AI001', bank, generator(1), generator(2))
  r.add('host', 'Daniel')
  r.add('guest', 'Marcos')
  assert.equal(r.config.botDifficulty, DEFAULT_BOT_DIFFICULTY)

  r.handle('guest', { type: 'botDifficulty', value: 'very-hard' }, 10)
  assert.equal(r.config.botDifficulty, 'normal')

  for (const invalid of ['impossible', '', null, 2, undefined]) {
    r.handle('host', { type: 'botDifficulty', value: invalid }, 20)
    assert.equal(r.config.botDifficulty, 'normal')
  }

  for (const level of BOT_DIFFICULTIES) {
    r.handle('host', { type: 'botDifficulty', value: level }, 30)
    assert.equal(r.config.botDifficulty, level)
  }

  r.handle('host', { type: 'botDifficulty', value: 'easy' }, 40)
  r.handle('host', { type: 'config', topics: ['Ciencia'], level: 'Fácil' }, 50)
  assert.equal(r.config.botDifficulty, 'easy')

  r.handle('host', { type: 'start' }, 60)
  r.handle('host', { type: 'botDifficulty', value: 'very-hard' }, 70)
  assert.equal(r.config.botDifficulty, 'easy')

  r.players[0].score = 4
  r.score(r.players[0], 80)
  assert.equal(r.phase, 'final')
  r.handle('host', { type: 'rematch' }, 90)
  assert.equal(r.phase, 'lobby')
  assert.equal(r.config.botDifficulty, 'easy')
})

test('RF-03/RNF-04 bot quiz plans never leak before reveal and sync difficulty over sockets', async (t) => {
  const questions = [
    {
      id: 'q1',
      topic: 'Cultura general',
      difficulty: 'Fácil',
      format: 'Test',
      prompt: 'Capital?',
      options: ['Canberra', 'Sídney', 'Perth', 'Melbourne'],
      answer: 'Canberra',
      variants: [],
      visual: '',
    },
  ]
  const app = createGame(questions)
  app.http.listen(0, '127.0.0.1')
  await once(app.http, 'listening')
  const url = 'http://127.0.0.1:' + app.http.address().port
  const [host, guest] = [0, 1].map(() => io(url, { forceNew: true, reconnection: false }))
  t.after(() => {
    host.close()
    guest.close()
    app.io.close()
  })
  await Promise.all([once(host, 'connect'), once(guest, 'connect')])
  host.emit('enter', { name: 'Daniel' })
  const { code } = await until(host, (s) => s.code)
  guest.emit('enter', { name: 'Binhao', code })
  await until(guest, (s) => s.players.length === 2)
  host.emit('input', { type: 'bot' })
  await until(guest, (s) => s.players.length === 3)

  guest.emit('input', { type: 'botDifficulty', value: 'very-hard' })
  await new Promise((r) => setTimeout(r, 80))
  assert.equal(app.rooms.get(code).config.botDifficulty, 'normal')

  host.emit('input', { type: 'botDifficulty', value: 'hard' })
  const synced = await Promise.all(
    [host, guest].map((c) => until(c, (s) => s.config.botDifficulty === 'hard')),
  )
  assert.ok(synced.every((s) => s.config.botDifficulty === 'hard'))

  const room = app.rooms.get(code)
  room.botRandom = () => 0.99
  host.emit('input', { type: 'start' })
  const qState = await until(guest, (s) => s.phase === 'question')
  assert.equal(qState.solution, undefined)
  assert.doesNotMatch(JSON.stringify(qState), /botPlan|botAi|delayMs/)
  const botView = qState.players.find((p) => p.bot)
  assert.equal(botView.answer, undefined)
})

test('wrongBotAnswer produces valid lockable wrong answers across all 300 bank questions', () => {
  const rand = generator(42)
  for (const q of bank) {
    const r = new Room('WRONG', [q], generator(1), rand)
    r.add('h', 'Host')
    r.handle('h', { type: 'bot' }, 0)
    r.handle('h', { type: 'start' }, 0)
    const wrong = wrongBotAnswer(q, rand)
    assert.equal(typeof wrong, 'string', q.id)
    assert.ok(wrong.trim().length > 0 && wrong.length <= 60, q.id + ': ' + wrong)
    if (q.options.length) assert.ok(q.options.includes(wrong), q.id + ': option mismatch')
    assert.equal(correct(q, wrong), false, q.id + ' accidentally matched answer: ' + wrong)
    assert.equal(lock(r, 'bot-1', wrong, 100), true, q.id + ' failed lock()')
  }
})

test('bot quiz accuracy increases and answer delay decreases monotonically from easy to very-hard', () => {
  const results = {}
  for (const difficulty of BOT_DIFFICULTIES) {
    const r = new Room('QUIZ', bank, generator(7), generator(1337))
    r.add('h', 'Daniel')
    r.handle('h', { type: 'bot' }, 0)
    r.handle('h', { type: 'botDifficulty', value: difficulty }, 0)
    r.lobby(0)
    let hits = 0
    let delaySum = 0
    const rounds = 120
    for (let i = 0; i < rounds; i++) {
      const start = i * 20000
      r.question(start)
      let lockedAt = 10000
      for (let t = 50; t <= 9950; t += 50) {
        r.tick(start + t, 0.05)
        if (r.answers.has('bot-1')) {
          lockedAt = t
          break
        }
      }
      assert.ok(r.answers.has('bot-1'), difficulty + ' bot failed to lock in round ' + i)
      delaySum += lockedAt
      r.reveal(start + 10000)
      if (r.players[1].active) hits++
    }
    results[difficulty] = { rate: hits / rounds, avgDelay: delaySum / rounds }
  }
  assert.ok(results.easy.rate < 0.5, 'easy rate too high: ' + results.easy.rate)
  assert.ok(results.easy.rate < results.normal.rate)
  assert.ok(results.normal.rate < results.hard.rate)
  assert.ok(results.hard.rate < results['very-hard'].rate)
  assert.ok(results['very-hard'].rate > 0.85, 'very-hard rate too low: ' + results['very-hard'].rate)
  assert.ok(results.easy.avgDelay > results.normal.avgDelay)
  assert.ok(results.normal.avgDelay > results.hard.avgDelay)
  assert.ok(results.hard.avgDelay > results['very-hard'].avgDelay)
})

test('minigame AI skill scales monotonically from easy to very-hard across all four districts', () => {
  const scores = {}
  for (const difficulty of BOT_DIFFICULTIES) {
    const perGame = {}
    for (const game of [0, 1, 2, 3]) {
      let total = 0
      const trials = 30
      for (let k = 1; k <= trials; k++) {
        const r = new Room('DUEL', bank, generator(k), generator(k * 7919))
        r.add('h', 'Daniel')
        r.handle('h', { type: 'bot' }, 0)
        r.handle('h', { type: 'botDifficulty', value: difficulty }, 0)
        r.handle('h', { type: 'start' }, 0)
        r.game = game
        arena(r, ['h', 'bot-1'])
        r.set('play', 0, 24000)
        let t = 0
        while (r.phase === 'play' && t < 24000) {
          if (game > 0) {
            const hp = r.players[0]
            hp.active = true
            if (game === 1) {
              const safe = r.arena.tiles.findIndex((x) => x === r.arena.target)
              hp.x = (safe % 5) * 3 - 6
              hp.z = Math.floor(safe / 5) * 3 - 3
            } else if (game === 2) {
              const safe =
                Array.from({ length: 15 }, (_, idx) => idx).find(
                  (idx) => !r.arena.drops.some((d) => d.cell === idx && d.remaining > -220),
                ) ?? 0
              hp.x = (safe % 5) * 3 - 6
              hp.z = Math.floor(safe / 5) * 3 - 3
            } else {
              hp.x = -2.85
              hp.z = 0
              hp.y = 1.5
              hp.vy = 0
              hp.vx = 0
              hp.vz = 0
            }
          }
          t += 33
          r.tick(t, 0.033)
        }
        total += game === 0 ? r.players[1].coins : t / 1000
      }
      perGame[game] = total / trials
    }
    scores[difficulty] = perGame
  }

  for (const game of [0, 1, 2, 3]) {
    assert.ok(
      scores.easy[game] < scores.normal[game],
      `game ${game}: easy (${scores.easy[game]}) should be below normal (${scores.normal[game]})`,
    )
    assert.ok(
      scores.normal[game] < scores.hard[game],
      `game ${game}: normal (${scores.normal[game]}) should be below hard (${scores.hard[game]})`,
    )
    assert.ok(
      scores.hard[game] <= scores['very-hard'][game],
      `game ${game}: hard (${scores.hard[game]}) should not exceed very-hard (${scores['very-hard'][game]})`,
    )
    assert.ok(
      scores.easy[game] * 1.4 < scores['very-hard'][game],
      `game ${game}: easy (${scores.easy[game]}) vs very-hard (${scores['very-hard'][game]}) gap too small`,
    )
  }
})
