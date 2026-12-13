import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { io } from 'socket.io-client'
import { createGame } from '../server/http.js'

async function game(t, grace = 12000) {
  const app = createGame(undefined, grace)
  app.http.listen(0, '127.0.0.1')
  await once(app.http, 'listening')
  const clients = []
  t.after(() => {
    clients.forEach((c) => c.close())
    app.io.close()
  })
  async function connect() {
    const c = io('http://127.0.0.1:' + app.http.address().port, { forceNew: true, reconnection: false })
    clients.push(c)
    await once(c, 'connect')
    return c
  }
  const a = await connect(),
    b = await connect()
  a.emit('enter', { name: 'Uno' })
  const [ticket] = await once(a, 'seat')
  b.emit('enter', { name: 'Dos', code: ticket.code })
  const [second] = await once(b, 'seat')
  return { app, a, b, ticket, second, connect, r: app.rooms.get(ticket.code) }
}
function wait(c, accept) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('Missing room state')), 2500)
    function check(s) {
      if (accept(s)) {
        clearTimeout(timer)
        c.off('state', check)
        resolve(s)
      }
    }
    c.on('state', check)
  })
}
test(
  'I4 recover a locked answer, score and seat without exposing the private ticket',
  { timeout: 5000 },
  async (t) => {
    const { a, b, ticket, connect, r } = await game(t)
    a.emit('input', { type: 'start' })
    const s = await wait(a, (s) => s.phase === 'question')
    r.players[0].score = 3
    a.emit('input', { type: 'answer', value: r.q.answer, round: s.round, phase: s.phase })
    const seen = await wait(b, (s) => s.players[0].locked)
    assert.ok(!JSON.stringify(seen).includes(ticket.token))
    const c = await connect()
    c.emit('resume', ticket)
    await once(c, 'expired')
    const lost = wait(b, (s) => s.host === b.id)
    a.close()
    await lost
    c.emit('resume', { ...ticket, token: 'incorrect' })
    await once(c, 'expired')
    const restored = once(c, 'seat')
    const state = wait(c, (s) => s.phase === 'question')
    c.emit('resume', ticket)
    const [replacement] = await restored
    assert.notEqual(replacement.token, ticket.token)
    assert.equal(replacement.id, ticket.id)
    const snapshot = await state
    assert.equal(snapshot.players[0].score, 3)
    assert.equal(snapshot.players[0].locked, true)
    assert.equal(snapshot.solution, undefined)
    assert.equal(snapshot.players[0].answer, undefined)
    const away = wait(b, (s) => s.host === b.id && s.players[0].offline)
    c.close()
    await away
    const d = await connect()
    d.emit('resume', ticket)
    await once(d, 'expired')
  },
)
for (const phase of ['draw', 'play'])
  test(
    'I4 host departure during ' + phase + ' preserves remaining clients',
    { timeout: 5000 },
    async (t) => {
      const { a, b, ticket, connect, r } = await game(t, 250)
      const c = await connect()
      c.emit('enter', { name: 'Tres', code: ticket.code })
      await once(c, 'seat')
      r.handle(a.id, { type: 'start' }, 0)
      for (const p of r.players) r.answers.set(p.id, r.q.answer)
      r.reveal(0)
      r.tick(r.end, 0.05)
      r.set(phase, performance.now(), 20000)
      r.players[0].input = { x: 1, z: 0 }
      const hosts = [b, c].map((client) => wait(client, (s) => s.host === b.id && s.players[0].offline))
      const left = [b, c].map((client) => wait(client, (s) => s.players.length === 2))
      a.close()
      await Promise.all(hosts)
      assert.deepEqual(r.players[0].input, {})
      for (const snapshot of await Promise.all(left)) {
        assert.equal(snapshot.host, b.id)
        assert.equal(snapshot.phase, phase)
        assert.deepEqual(
          snapshot.players.map((p) => p.score),
          [0, 0],
        )
      }
      const d = await connect()
      d.emit('resume', ticket)
      await once(d, 'expired')
    },
  )
test(
  'I4 voluntary exit has no grace period and leaves no resumable seat',
  { timeout: 5000 },
  async (t) => {
    const { a, b, ticket, connect } = await game(t)
    const gone = wait(b, (s) => s.players.length === 1 && s.host === b.id)
    a.emit('exit')
    await gone
    const d = await connect()
    d.emit('resume', ticket)
    await once(d, 'expired')
  },
)
test(
  'I4 resume emits expired cleanly when all players leave and the room is removed',
  { timeout: 5000 },
  async (t) => {
    const { app, a, b, ticket, connect } = await game(t, 120)
    a.close()
    b.close()
    await new Promise((resolve) => setTimeout(resolve, 260))
    assert.equal(app.rooms.size, 0)
    const c = await connect()
    c.emit('resume', ticket)
    await once(c, 'expired')
    assert.equal(app.rooms.size, 0)
  },
)
test(
  'I4 simultaneous host and second disconnects transfer host and recover in reverse order',
  { timeout: 5000 },
  async (t) => {
    const { a, b, ticket, second, connect, r } = await game(t)
    const c = await connect()
    const d = await connect()
    const thirdSeat = once(c, 'seat')
    c.emit('enter', { name: 'Tres', code: ticket.code })
    const [third] = await thirdSeat
    const fourthSeat = once(d, 'seat')
    d.emit('enter', { name: 'Cuatro', code: ticket.code })
    const [fourth] = await fourthSeat
    const ids = [ticket.id, second.id, third.id, fourth.id]
    const started = [a, b, c, d].map((client) => wait(client, (s) => s.phase === 'question'))
    a.emit('input', { type: 'start' })
    await Promise.all(started)
    const scores = [3, 2, 4, 1]
    for (const [i, p] of r.players.entries()) p.score = scores[i]
    const transferred = [c, d].map((client) =>
      wait(client, (s) => s.host === third.id && s.players[0].offline && s.players[1].offline),
    )
    a.close()
    b.close()
    for (const snapshot of await Promise.all(transferred)) {
      const seenIds = snapshot.players.map((p) => p.id)
      const seenScores = snapshot.players.map((p) => p.score)
      assert.equal(snapshot.host, third.id)
      assert.deepEqual(seenIds, ids)
      assert.deepEqual(seenScores, scores)
    }
    const b2 = await connect()
    const secondSeat = once(b2, 'seat')
    const afterSecond = [b2, c, d].map((client) =>
      wait(client, (s) => s.players[0].offline && !s.players[1].offline && s.host === second.id),
    )
    b2.emit('resume', second)
    const [secondNext] = await secondSeat
    assert.notEqual(secondNext.token, second.token)
    assert.equal(secondNext.id, second.id)
    assert.equal(secondNext.code, ticket.code)
    for (const snapshot of await Promise.all(afterSecond)) {
      const seenIds = snapshot.players.map((p) => p.id)
      const seenScores = snapshot.players.map((p) => p.score)
      assert.equal(snapshot.host, second.id)
      assert.deepEqual(seenIds, ids)
      assert.deepEqual(seenScores, scores)
    }
    const probe = await connect()
    for (const stale of [second, secondNext]) {
      const rejected = once(probe, 'expired')
      probe.emit('resume', stale)
      await rejected
    }
    const a2 = await connect()
    const firstSeat = once(a2, 'seat')
    const afterFirst = [a2, b2, c, d].map((client) =>
      wait(client, (s) => s.players.every((p) => !p.offline) && s.host === ticket.id),
    )
    a2.emit('resume', ticket)
    const [firstNext] = await firstSeat
    assert.notEqual(firstNext.token, ticket.token)
    assert.notEqual(firstNext.token, secondNext.token)
    assert.equal(firstNext.id, ticket.id)
    assert.equal(firstNext.code, ticket.code)
    const finalStates = await Promise.all(afterFirst)
    for (const stale of [ticket, firstNext]) {
      const rejected = once(probe, 'expired')
      probe.emit('resume', stale)
      await rejected
    }
    const tokens = [ticket.token, second.token, secondNext.token, firstNext.token]
    for (const snapshot of finalStates) {
      const seenIds = snapshot.players.map((p) => p.id)
      const seenScores = snapshot.players.map((p) => p.score)
      const raw = JSON.stringify(snapshot)
      assert.equal(snapshot.phase, 'question')
      assert.equal(snapshot.host, ticket.id)
      assert.equal(snapshot.players.length, 4)
      assert.equal(new Set(seenIds).size, 4)
      assert.deepEqual(seenIds, ids)
      assert.deepEqual(seenScores, scores)
      assert.ok(tokens.every((token) => !raw.includes(token)))
    }
    assert.equal(r.players.length, 4)
    assert.equal(r.host, ticket.id)
    const serverScores = r.players.map((p) => p.score)
    assert.deepEqual(serverScores, scores)
  },
)
