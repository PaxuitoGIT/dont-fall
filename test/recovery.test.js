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
for (const phase of [
  'lobby',
  'question',
  'reveal',
  'draw',
  'travel',
  'ready',
  'play',
  'result',
  'final',
])
  test(
    'I4 host departure during ' + phase + ' preserves remaining clients',
    { timeout: 5000 },
    async (t) => {
      const { a, b, ticket, connect, r } = await game(t, 250)
      const c = await connect()
      c.emit('enter', { name: 'Tres', code: ticket.code })
      await once(c, 'seat')
      if (phase !== 'lobby') {
        r.handle(a.id, { type: 'start' }, 0)
        if (phase !== 'question') {
          for (const p of r.players) r.answers.set(p.id, r.q.answer)
          r.reveal(0)
          if (!['reveal', 'result', 'final'].includes(phase)) {
            r.tick(r.end, 0.05)
          }
          if (phase === 'final') {
            r.players[1].score = 5
            r.winner = b.id
            r.winnerName = r.players[1].name
          }
        }
        r.set(phase, performance.now(), ['lobby', 'final'].includes(phase) ? 0 : 20000)
      }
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
          phase === 'final' ? [5, 0] : [0, 0],
        )
      }
      const d = await connect()
      d.emit('resume', ticket)
      await once(d, 'expired')
    },
  )
test(
  'I4 dropping below two players mid-match returns remaining player to lobby as host',
  { timeout: 5000 },
  async (t) => {
    const { a, b, r } = await game(t, 180)
    a.emit('input', { type: 'start' })
    await wait(b, (s) => s.phase === 'question')
    r.players[1].score = 2
    const back = wait(b, (s) => s.phase === 'lobby' && s.host === b.id && s.players.length === 1)
    a.close()
    const snapshot = await back
    assert.equal(snapshot.players[0].score, 0)
    assert.equal(snapshot.round, 0)
  },
)
test(
  'I4 qualifier exit during draw awards default point with departure reason',
  { timeout: 5000 },
  async (t) => {
    const { a, b, ticket, connect, r } = await game(t)
    const c = await connect()
    c.emit('enter', { name: 'Tres', code: ticket.code })
    await once(c, 'seat')
    r.random = () => 0.1
    r.handle(a.id, { type: 'start' }, 0)
    r.answers.set(a.id, r.q.answer)
    r.answers.set(b.id, r.q.answer)
    r.reveal(0)
    r.tick(r.end, 0.05)
    assert.equal(r.phase, 'draw')
    const won = [b, c].map((client) => wait(client, (s) => s.phase === 'result'))
    a.emit('exit')
    for (const snapshot of await Promise.all(won)) {
      assert.equal(snapshot.host, b.id)
      assert.equal(snapshot.winner, b.id)
      assert.equal(snapshot.players.find((p) => p.id === b.id).score, 1)
      assert.match(snapshot.winReason, /retirad/i)
    }
  },
)
test(
  'I4 lobby blocks start while second player is offline and allows it after recovery',
  { timeout: 5000 },
  async (t) => {
    const { a, b, ticket, connect, r } = await game(t, 3000)
    const [bSeat] = await new Promise((resolve) => {
      b.emit('exit')
      resolve([null])
    })
    void bSeat
    await wait(a, (s) => s.players.length === 1)
    const guest = await connect()
    guest.emit('enter', { name: 'Dos', code: ticket.code })
    const [guestTicket] = await once(guest, 'seat')
    await wait(a, (s) => s.players.length === 2)
    const offline = wait(a, (s) => s.players[1].offline)
    guest.close()
    await offline
    a.emit('input', { type: 'start' })
    await new Promise((resolve) => setTimeout(resolve, 100))
    assert.equal(r.phase, 'lobby')
    const back = await connect()
    const restored = wait(a, (s) => !s.players[1].offline)
    back.emit('resume', guestTicket)
    await restored
    a.emit('input', { type: 'start' })
    const started = await wait(back, (s) => s.phase === 'question')
    assert.equal(started.round, 1)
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
