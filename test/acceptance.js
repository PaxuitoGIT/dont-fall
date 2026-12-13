// Real clocks, four local sockets. Only the question bank is fixed.
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { io } from 'socket.io-client'
import { createGame } from '../server/http.js'
import { bank } from '../server/bank.js'

const app = createGame(bank.filter((q) => q.id === 'Q001'))
const clients = []
app.http.listen(0, '127.0.0.1')
await once(app.http, 'listening')
const origin = 'http://127.0.0.1:' + app.http.address().port
function phase(expected, round) {
  return Promise.all(
    clients.map(
      (c) =>
        new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            c.off('state', read)
            reject(Error('Missing ' + expected + ' round ' + round))
          }, 16000)
          function read(s) {
            if (s.phase !== expected || (round != null && s.round !== round)) return
            clearTimeout(timeout)
            c.off('state', read)
            resolve(s)
          }
          c.on('state', read)
        }),
    ),
  )
}
try {
  let code
  for (const name of ['Ana', 'Bruno', 'Clara', 'Dani']) {
    const c = io(origin, { forceNew: true, reconnection: false })
    clients.push(c)
    await once(c, 'connect', { signal: AbortSignal.timeout(5000) })
    c.emit('enter', { name, code })
    const [seat] = await once(c, 'seat', { signal: AbortSignal.timeout(5000) })
    code = seat.code
  }
  const host = clients[0]
  const start = performance.now()
  host.emit('input', { type: 'start' })
  for (let round = 1; round <= 6; round++) {
    const questions = await phase('question', round)
    for (const s of questions) {
      assert.equal(s.end - s.start, 10000)
      assert.equal(s.solution, undefined)
      assert.equal(s.players.length, 4)
    }
    if (round > 1)
      clients.forEach((c, i) =>
        c.emit('input', { type: 'answer', phase: 'question', round, value: i ? 'Perth' : 'Canberra' }),
      )
    const reveals = await phase('reveal', round)
    if (round === 1) assert.ok(reveals[0].start >= questions[0].end)
    for (const s of reveals) assert.equal(s.players.filter((p) => p.active).length, round === 1 ? 0 : 1)
    const results = await phase(round === 6 ? 'final' : 'result', round)
    for (const s of results)
      assert.deepEqual(
        s.players.map((p) => p.score),
        [round - 1, 0, 0, 0],
      )
  }
  host.emit('input', { type: 'rematch' })
  for (const s of await phase('lobby')) assert.ok(s.players.every((p) => p.score === 0))
  console.log(
    'PASS 4 local clients, real deadline, five direct points and rematch in',
    Math.round(performance.now() - start),
    'ms',
  )
} finally {
  clients.forEach((c) => c.close())
  app.io.close()
}
