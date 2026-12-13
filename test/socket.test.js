import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { io } from 'socket.io-client'
import { createGame } from '../server/http.js'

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
test('I1/I2/I3 capacity, privacy, rooms and shared draw over real sockets', async (t) => {
  const app = createGame([
    {
      id: 't',
      topic: 'Test',
      prompt: 'Secret?',
      difficulty: 'Fácil',
      format: 'Test',
      options: ['a', 'b', 'c', 'd'],
      answer: 'b',
    },
  ])
  app.http.listen(0, '127.0.0.1')
  await once(app.http, 'listening')
  const url = 'http://127.0.0.1:' + app.http.address().port
  const clients = Array.from({ length: 6 }, () => io(url, { forceNew: true }))
  t.after(() => {
    clients.forEach((c) => c.close())
    app.io.close()
  })
  await Promise.all(clients.map((c) => once(c, 'connect')))
  const [a, b, c, d, e, f] = clients
  a.emit('enter', { name: 'Uno' })
  const { code } = await until(a, (s) => s.code)
  f.emit('enter', { name: 'Otra sala' })
  const separate = await until(f, (s) => s.code)
  assert.notEqual(separate.code, code)
  e.emit('enter', { name: 'Test', code: '00000' })
  assert.match((await once(e, 'notice'))[0], /no existe/)
  for (const client of [b, c, d]) {
    client.emit('enter', { name: 'Otro', code })
    await until(client, (s) => s.code === code)
  }
  e.emit('enter', { name: 'Quinto', code })
  assert.match((await once(e, 'notice'))[0], /llena/)
  a.emit('input', { type: 'start' })
  const state = await until(a, (s) => s.phase === 'question')
  assert.equal(state.solution, undefined)
  assert.equal(state.question.answer, undefined)
  const answer = { type: 'answer', value: 'b', round: state.round, phase: 'question' }
  a.emit('input', answer)
  const waiting = await until(b, (s) => s.players[0].locked)
  assert.equal(waiting.players[0].answer, undefined)
  b.emit('input', answer)
  for (const client of [c, d]) client.emit('input', { ...answer, value: 'a' })
  const reveal = await until(a, (s) => s.phase === 'reveal')
  assert.equal(reveal.solution, 'b')
  assert.deepEqual(
    reveal.players.map((p) => p.active),
    [true, true, false, false],
  )
  app.rooms.get(code).end = 1
  const draws = await Promise.all([a, b, c, d].map((client) => until(client, (s) => s.phase === 'draw')))
  assert.ok(draws.every((s) => s.game === draws[0].game && s.end === draws[0].end))
  assert.equal((await until(f, (s) => s.code)).players.length, 1)
  assert.equal((await fetch(url + '/server/questions.json')).status, 404)
})
test('I1 parallel race for fourth seat, mid-match join rejection and two-room isolation', async (t) => {
  const questions = [
    {
      id: 'q1',
      topic: 'Ciencia',
      prompt: 'Planeta rojo?',
      difficulty: 'Fácil',
      format: 'Test',
      options: ['Marte', 'Venus', 'Saturno', 'Mercurio'],
      answer: 'Marte',
      variants: [],
      visual: '',
    },
    {
      id: 'q2',
      topic: 'Música',
      prompt: 'Cuerdas guitarra?',
      difficulty: 'Difícil',
      format: 'Test',
      options: ['4', '5', '6', '8'],
      answer: '6',
      variants: [],
      visual: '',
    },
  ]
  const app = createGame(questions)
  app.http.listen(0, '127.0.0.1')
  await once(app.http, 'listening')
  const url = 'http://127.0.0.1:' + app.http.address().port
  const clients = Array.from({ length: 8 }, () => io(url, { forceNew: true, reconnection: false }))
  t.after(() => {
    clients.forEach((c) => c.close())
    app.io.close()
  })
  await Promise.all(clients.map((c) => once(c, 'connect')))
  const [a, b, c, d, e, f, g, late] = clients
  a.emit('enter', { name: 'Ana' })
  const { code } = await until(a, (s) => s.code)
  for (const [client, name] of [
    [b, 'Beto'],
    [c, 'Celia'],
  ]) {
    client.emit('enter', { name, code })
    await until(client, (s) => s.code === code)
  }
  const raced = Promise.all(
    [d, e].map(
      (client) =>
        new Promise((resolve) => {
          const onSeat = (seat) => {
            client.off('notice', onNotice)
            resolve({ outcome: 'joined', seat })
          }
          const onNotice = (msg) => {
            client.off('seat', onSeat)
            resolve({ outcome: 'rejected', msg })
          }
          client.once('seat', onSeat)
          client.once('notice', onNotice)
        }),
    ),
  )
  d.emit('enter', { name: 'Dani', code })
  e.emit('enter', { name: 'Elena', code })
  const results = await raced
  assert.equal(results.filter((r) => r.outcome === 'joined').length, 1)
  const rejected = results.find((r) => r.outcome === 'rejected')
  assert.ok(rejected)
  assert.match(rejected.msg, /llena/)
  assert.equal(app.rooms.get(code).players.length, 4)

  f.emit('enter', { name: 'Fran' })
  const room2 = await until(f, (s) => s.code)
  g.emit('enter', { name: 'Gala', code: room2.code })
  await until(g, (s) => s.players.length === 2)
  assert.notEqual(room2.code, code)

  f.emit('input', { type: 'config', topics: ['Música'], level: 'Difícil' })
  const room2Cfg = await until(g, (s) => s.count === 1 && s.config.level === 'Difícil')
  assert.deepEqual(room2Cfg.config.topics, ['Música'])
  assert.equal(app.rooms.get(code).count, 2)

  a.emit('input', { type: 'start' })
  await until(a, (s) => s.phase === 'question')
  late.emit('enter', { name: 'Tarde', code })
  assert.match((await once(late, 'notice'))[0], /ya ha empezado/)
  assert.equal(app.rooms.get(room2.code).phase, 'lobby')
})
test('I6 special characters, Ñ, silence and privacy across text and choice rounds', async (t) => {
  const questions = [
    {
      id: 'txt',
      topic: 'Ciencia',
      prompt: 'Completa palabra',
      difficulty: 'Fácil',
      format: 'Completar palabra',
      options: [],
      answer: 'PIÑÓN',
      variants: [],
      visual: 'P _ Ñ _ N',
    },
    {
      id: 'opt',
      topic: 'Ciencia',
      prompt: 'Elige',
      difficulty: 'Fácil',
      format: 'Test',
      options: ['A', 'B', 'C', 'D'],
      answer: 'A',
      variants: [],
      visual: '',
    },
  ]
  const app = createGame(questions)
  app.http.listen(0, '127.0.0.1')
  await once(app.http, 'listening')
  const url = 'http://127.0.0.1:' + app.http.address().port
  const clients = Array.from({ length: 4 }, () => io(url, { forceNew: true, reconnection: false }))
  t.after(() => {
    clients.forEach((c) => c.close())
    app.io.close()
  })
  await Promise.all(clients.map((c) => once(c, 'connect')))
  const [a, b, c, outsider] = clients
  const outsiderEvents = []
  outsider.on('state', (s) => outsiderEvents.push(s))
  outsider.emit('enter', { name: 'Fuera' })
  await until(outsider, (s) => s.code)

  a.emit('enter', { name: 'Uno' })
  const { code } = await until(a, (s) => s.code)
  b.emit('enter', { name: 'Dos', code })
  await until(b, (s) => s.players.length === 2)
  c.emit('enter', { name: 'Tres', code })
  await until(c, (s) => s.players.length === 3)
  const room = app.rooms.get(code)
  room.random = () => 0.01
  const q1Ready = until(a, (s) => s.phase === 'question')
  a.emit('input', { type: 'start' })
  const q1 = await q1Ready
  room.q = questions[0]
  room.publicQ = {
    prompt: questions[0].prompt,
    format: questions[0].format,
    topic: questions[0].topic,
    difficulty: questions[0].difficulty,
    visual: questions[0].visual,
    options: [],
  }
  const literal = '<script>alert("x")</script> & ñ'
  const lockedReady = until(c, (s) => s.players[0].locked && s.players[1].locked)
  a.emit('input', { type: 'answer', value: 'pinon', round: q1.round, phase: 'question' })
  b.emit('input', { type: 'answer', value: literal, round: q1.round, phase: 'question' })
  const locked = await lockedReady
  assert.doesNotMatch(JSON.stringify(locked), /PIÑÓN|pinon|<script>/)
  const rev1Ready = until(c, (s) => s.phase === 'reveal')
  room.end = 1
  const rev1 = await rev1Ready
  assert.equal(rev1.solution, 'PIÑÓN')
  assert.equal(rev1.players[0].active, false)
  assert.equal(rev1.players[1].answer, literal)
  assert.equal(rev1.players[2].answer, 'Sin respuesta')

  const res1Ready = until(a, (s) => s.phase === 'result')
  room.end = 1
  await res1Ready
  room.deck = [questions[1]]
  const q2Ready = until(a, (s) => s.phase === 'question' && s.round === 2)
  room.end = 1
  const q2 = await q2Ready
  const hiddenReady = until(b, (s) => s.round === 2 && s.players[0].locked)
  a.emit('input', { type: 'answer', value: 'A', round: q2.round, phase: 'question' })
  const hidden = await hiddenReady
  assert.equal(hidden.players[0].answer, undefined)
  assert.equal(hidden.solution, undefined)
  const rev2Ready = until(b, (s) => s.phase === 'reveal' && s.round === 2)
  b.emit('input', { type: 'answer', value: 'B', round: q2.round, phase: 'question' })
  c.emit('input', { type: 'answer', value: 'C', round: q2.round, phase: 'question' })
  const rev2 = await rev2Ready
  assert.equal(rev2.solution, 'A')
  assert.deepEqual(
    rev2.players.map((p) => p.answer),
    ['A', 'B', 'C'],
  )
  assert.ok(outsiderEvents.every((s) => s.code !== code && !JSON.stringify(s).includes('PIÑÓN')))
})
test('I8/I10 host-only filters sync counts over sockets, block zero pools and persist across cycles and rematch', async (t) => {
  const questions = [
    {
      id: 'c1',
      topic: 'Ciencia',
      prompt: 'C1?',
      difficulty: 'Fácil',
      format: 'Test',
      options: ['1', '2', '3', '4'],
      answer: '1',
      variants: [],
      visual: '',
    },
    {
      id: 'c2',
      topic: 'Ciencia',
      prompt: 'C2?',
      difficulty: 'Difícil',
      format: 'Test',
      options: ['1', '2', '3', '4'],
      answer: '1',
      variants: [],
      visual: '',
    },
    {
      id: 'm1',
      topic: 'Música',
      prompt: 'M1?',
      difficulty: 'Fácil',
      format: 'Test',
      options: ['1', '2', '3', '4'],
      answer: '1',
      variants: [],
      visual: '',
    },
    {
      id: 'm2',
      topic: 'Música',
      prompt: 'M2?',
      difficulty: 'Fácil',
      format: 'Test',
      options: ['1', '2', '3', '4'],
      answer: '1',
      variants: [],
      visual: '',
    },
  ]
  const app = createGame(questions)
  app.http.listen(0, '127.0.0.1')
  await once(app.http, 'listening')
  const url = 'http://127.0.0.1:' + app.http.address().port
  const [a, b] = [0, 1].map(() => io(url, { forceNew: true, reconnection: false }))
  t.after(() => {
    a.close()
    b.close()
    app.io.close()
  })
  await Promise.all([once(a, 'connect'), once(b, 'connect')])
  a.emit('enter', { name: 'Host' })
  const { code } = await until(a, (s) => s.code)
  b.emit('enter', { name: 'Guest', code })
  await until(b, (s) => s.players.length === 2)

  b.emit('input', { type: 'config', topics: ['Música'], level: 'Fácil' })
  await new Promise((r) => setTimeout(r, 80))
  assert.equal(app.rooms.get(code).count, 4)

  a.emit('input', { type: 'config', topics: [], level: 'Mixta' })
  const zeroStates = await Promise.all([a, b].map((c) => until(c, (s) => s.count === 0)))
  assert.ok(zeroStates.every((s) => s.config.topics.length === 0))
  a.emit('input', { type: 'start' })
  await new Promise((r) => setTimeout(r, 80))
  assert.equal(app.rooms.get(code).phase, 'lobby')

  a.emit('input', { type: 'config', topics: ['Música'], level: 'Fácil' })
  const filtered = await Promise.all([a, b].map((c) => until(c, (s) => s.count === 2)))
  assert.ok(filtered.every((s) => s.config.level === 'Fácil' && s.config.topics[0] === 'Música'))

  a.emit('input', { type: 'start' })
  const seenIds = []
  const room = app.rooms.get(code)
  for (let round = 1; round <= 3; round++) {
    const qState = await until(a, (s) => s.phase === 'question' && s.round === round)
    assert.equal(qState.question.topic, 'Música')
    assert.equal(qState.question.difficulty, 'Fácil')
    seenIds.push(room.q.id)
    a.emit('input', { type: 'config', topics: ['Ciencia'], level: 'Difícil' })
    a.emit('input', { type: 'answer', value: '1', round, phase: 'question' })
    b.emit('input', { type: 'answer', value: '2', round, phase: 'question' })
    await until(a, (s) => s.phase === 'reveal' && s.round === round)
    room.end = 1
    await until(a, (s) => s.phase === 'result' && s.round === round)
    if (round < 3) room.end = 1
  }
  assert.equal(new Set(seenIds.slice(0, 2)).size, 2)
  assert.notEqual(seenIds[2], seenIds[1])
  assert.deepEqual(room.config.topics, ['Música'])

  room.players[0].score = 4
  room.end = 1
  const finalQ = await until(a, (s) => s.phase === 'question' && s.round === 4)
  a.emit('input', { type: 'answer', value: '1', round: finalQ.round, phase: 'question' })
  b.emit('input', { type: 'answer', value: '2', round: finalQ.round, phase: 'question' })
  await until(a, (s) => s.phase === 'reveal' && s.round === 4)
  room.end = 1
  await until(a, (s) => s.phase === 'final')
  a.emit('input', { type: 'rematch' })
  const back = await Promise.all([a, b].map((c) => until(c, (s) => s.phase === 'lobby')))
  assert.ok(
    back.every(
      (s) =>
        s.round === 0 &&
        s.count === 2 &&
        s.config.level === 'Fácil' &&
        s.config.topics.length === 1 &&
        s.config.topics[0] === 'Música',
    ),
  )
})
