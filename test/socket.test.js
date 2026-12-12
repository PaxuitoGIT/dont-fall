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
