import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { io } from 'socket.io-client'
import { createGame } from '../server/http.js'

const app = createGame()
const clients = []
const signal = AbortSignal.timeout(15000)
function state(client, check) {
  return new Promise((resolve, reject) => {
    function listener(s) {
      if (!check(s)) return
      client.off('state', listener)
      resolve(s)
    }
    signal.addEventListener('abort', () => reject(Error('Room state timeout')), { once: true })
    client.on('state', listener)
  })
}
try {
  app.http.listen(0, '127.0.0.1')
  await once(app.http, 'listening')
  const url = 'http://127.0.0.1:' + app.http.address().port
  assert.equal(await (await fetch(url + '/health', { signal })).text(), 'ok')
  const assets = JSON.parse(await readFile(new URL('../dist/assets.json', import.meta.url), 'utf8'))
  for (const asset of assets) {
    const res = await fetch(url + '/' + asset, { signal })
    assert.equal(res.status, 200, asset)
    assert.ok((await res.arrayBuffer()).byteLength > 0, asset)
  }
  assert.equal(app.rooms.size, 0)
  const [a, b] = ['Uno', 'Dos'].map(() =>
    io(url, { forceNew: true, reconnection: false, transports: ['websocket'] }),
  )
  clients.push(a, b)
  await Promise.all(clients.map((c) => once(c, 'connect', { signal })))
  a.emit('enter', { name: 'Uno' })
  const { code } = await state(a, (s) => s.players.length === 1)
  b.emit('enter', { name: 'Dos', code })
  const seats = await Promise.all(clients.map((c) => state(c, (s) => s.players.length === 2)))
  assert.ok(seats.every((s) => s.host === a.id && s.code === code))
  a.emit('input', { type: 'start' })
  const questions = await Promise.all(clients.map((c) => state(c, (s) => s.phase === 'question')))
  assert.deepEqual(questions[0].question, questions[1].question)
  assert.ok(questions.every((s) => !('solution' in s) && !('answer' in s.question)))
  console.log(
    'PASS · localhost · ' + assets.length + ' assets · two WebSocket clients · shared private quiz',
  )
} finally {
  for (const c of clients) c.close()
  app.io.close()
}
