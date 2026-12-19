import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { io } from 'socket.io-client'
import { Room } from '../server/room.js'
import { bank } from '../server/bank.js'
import { createGame } from '../server/http.js'

const sampleBank = [bank.find((q) => q.id === 'Q001')]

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

test('solo sandbox launches the original five districts directly without scoring or instant exit', () => {
  for (const game of [0, 1, 2, 3, 4]) {
    const r = new Room('SBX' + game, sampleBank, () => 0.25)
    r.add('solo', 'Daniel')
    r.handle('solo', { type: 'sandboxStart', game, overtime: false }, 10)
    assert.equal(r.phase, 'ready')
    assert.equal(r.game, game)
    assert.equal(r.sandbox.solo, true)
    assert.equal(r.metrics, null)

    r.tick(1210, 0.05)
    assert.equal(r.phase, 'play')
    r.tick(1260, 0.05)
    assert.equal(r.phase, 'play')

    if (game === 0) {
      r.players[0].coins = 4
      r.tick(r.end, 0.05)
      assert.equal(r.phase, 'result')
      assert.equal(r.winner, 'solo')
      assert.match(r.winReason, /4 monedas/)
    } else if (game === 1) {
      const unsafe = r.arena.tiles.findIndex((tile) => tile !== r.arena.target)
      r.players[0].x = (unsafe % 5) * 3 - 6
      r.players[0].z = Math.floor(unsafe / 5) * 3 - 3
      r.arena.closing = 10
      for (let t = 1310; t <= 3000 && r.phase === 'play'; t += 50) r.tick(t, 0.05)
      assert.equal(r.phase, 'result')
      assert.equal(r.winner, null)
      assert.match(r.winReason, /Eliminado en Plaza Neón/)
      assert.doesNotMatch(r.winReason, /\(0\.0 s\)/)
    } else if (game === 2) {
      const drop = r.arena.drops[0]
      r.players[0].x = (drop.cell % 5) * 3 - 6
      r.players[0].z = Math.floor(drop.cell / 5) * 3 - 3
      for (const item of r.arena.drops.slice(1)) item.remaining = 5000
      drop.remaining = 10
      for (let t = 1310; t <= 2500 && r.phase === 'play'; t += 50) r.tick(t, 0.05)
      assert.equal(r.phase, 'result')
      assert.equal(r.winner, null)
      assert.match(r.winReason, /Eliminado en Lluvia de paquetes/)
    } else if (game === 3) {
      r.players[0].x = 5
      for (let t = 1310; t <= 2500 && r.phase === 'play'; t += 50) r.tick(t, 0.05)
      assert.equal(r.phase, 'result')
      assert.equal(r.winner, null)
      assert.match(r.winReason, /Eliminado en Barrido municipal/)
    } else {
      const works = r.arena.lanes.find((l) => l.type === 'works')
      r.players[0].row = works.row
      r.players[0].z = -works.row * 2
      r.players[0].x = 7.9
      works.items = [{ x: -6, len: 2.2, kind: 'crane', color: 0 }]
      for (let t = 1310; t <= 2500 && r.phase === 'play'; t += 50) r.tick(t, 0.05)
      assert.equal(r.phase, 'result')
      assert.equal(r.winner, null)
      assert.match(r.winReason, /Eliminado en Hora punta/)
    }
    assert.equal(r.players[0].score, 0)
    assert.equal(r.end, 0)
  }
})

test('solo sandbox supports normal play and overtime in each expansion district', () => {
  for (let game = 5; game < 15; game++) {
    for (const overtime of [false, true]) {
      const r = new Room('SBX' + game, sampleBank, () => 0.25)
      r.add('solo', 'Daniel')
      r.handle('solo', { type: 'sandboxStart', game, overtime }, 10)
      assert.equal(r.phase, 'ready')
      assert.equal(r.game, game)
      assert.equal(r.sandbox.solo, true)
      assert.equal(r.arena.overtime, overtime)
      r.tick(1210, 0.05)
      r.tick(1260, 0.05)
      assert.equal(r.phase, 'play')
      assert.equal(r.end - r.start, overtime ? 9000 : 24000)
      r.handle('solo', { type: 'sandboxExit' }, 1310)
      assert.equal(r.phase, 'lobby')
      assert.equal(r.players[0].score, 0)
      assert.equal(r.metrics, null)
    }
  }
})

test('solo Mercado overtime without a coin ends without a winner and can be retried', () => {
  const r = new Room('OT02', sampleBank, () => 0.25)
  r.add('solo', 'Ana')
  r.handle('solo', { type: 'sandboxStart', game: 0, overtime: true }, 0)
  r.tick(1200, 0.05)
  const deadline = r.end
  r.tick(deadline, 0.05)
  assert.equal(r.phase, 'result')
  assert.equal(r.view(deadline).winner, null)
  assert.equal(r.winnerName, null)
  assert.equal(r.winReason, 'Tiempo agotado sin moneda')
  assert.equal(r.players[0].score, 0)

  r.handle('solo', { type: 'sandboxRestart' }, deadline + 1)
  assert.equal(r.phase, 'ready')
  assert.equal(r.arena.overtime, true)
  assert.equal(r.winReason, '')
  r.tick(r.end, 0.05)
  r.players[0].x = 0
  r.players[0].z = 0
  r.tick(deadline + 1300, 0.05)
  assert.equal(r.winner, 'solo')
  assert.equal(r.players[0].score, 0)
})

test('solo Mercado overtime waits until the golden coin is picked up or timer expires', () => {
  const r = new Room('OT01', sampleBank, () => 0.25)
  r.add('solo', 'Daniel')
  r.handle('solo', { type: 'sandboxStart', game: 0, overtime: true }, 0)
  assert.equal(r.arena.overtime, true)
  assert.equal(r.players[0].x, 3.5)

  r.tick(1200, 0.05)
  assert.equal(r.phase, 'play')
  r.tick(1250, 0.05)
  assert.equal(r.phase, 'play')
  assert.equal(r.players[0].coins, 0)

  r.players[0].x = 0
  r.players[0].z = 0
  r.tick(1300, 0.05)
  assert.equal(r.phase, 'result')
  assert.equal(r.winner, 'solo')
  assert.match(r.winReason, /Moneda de oro recogida/)
  assert.equal(r.players[0].score, 0)
})

test('sandbox enforces host authorization, ignores invalid games, blocks competitive misuse and returns cleanly to lobby', () => {
  const r = new Room('AUTH', sampleBank, () => 0.25)
  r.add('host', 'Daniel')
  r.add('guest', 'Marcos')

  r.handle('guest', { type: 'sandboxStart', game: 1, overtime: false }, 10)
  assert.equal(r.phase, 'lobby')
  assert.equal(r.sandbox, null)

  r.handle('host', { type: 'sandboxStart', game: 15, overtime: false }, 20)
  assert.equal(r.phase, 'lobby')
  assert.equal(r.sandbox, null)

  r.handle('host', { type: 'sandboxStart', game: 1, overtime: true }, 30)
  assert.equal(r.phase, 'ready')
  assert.equal(r.sandbox.solo, false)
  assert.equal(r.arena.overtime, true)
  assert.equal(r.arena.attempt, 1)

  r.handle('host', { type: 'sandboxRestart' }, 40)
  assert.equal(r.phase, 'ready')
  assert.equal(r.round, 2)
  assert.equal(r.game, 1)
  assert.equal(r.arena.attempt, 1)

  r.handle('host', { type: 'sandboxStart', game: 2, overtime: true }, 45)
  assert.equal(r.game, 2)
  assert.equal(r.arena.overtime, true)
  assert.equal(r.arena.attempt, 1)

  r.handle('host', { type: 'sandboxStart', game: 3, overtime: false }, 50)
  assert.equal(r.game, 3)
  assert.equal(r.arena.overtime, false)
  assert.equal(r.round, 4)

  r.handle('host', { type: 'sandboxExit' }, 60)
  assert.equal(r.phase, 'lobby')
  assert.equal(r.sandbox, null)
  assert.equal(r.round, 0)
  assert.ok(r.players.every((p) => p.score === 0))

  // Real competitive match refuses sandbox commands.
  r.handle('host', { type: 'start' }, 70)
  assert.equal(r.phase, 'question')
  r.handle('host', { type: 'sandboxStart', game: 2, overtime: false }, 80)
  r.handle('host', { type: 'sandboxExit' }, 90)
  assert.equal(r.phase, 'question')
  assert.equal(r.sandbox, null)
})

test('RF-08 solo practice follows the entrant when a reserved guest reconnects', () => {
  for (const leaving of ['host', 'guest']) {
    const r = new Room('SEAT', sampleBank, () => 0.25)
    r.add('host', 'Ana')
    r.add('guest', 'Bea')
    r.players[1].offline = true
    r.handle('host', { type: 'sandboxStart', game: 0 }, 0)
    r.tick(1200, 0.05)
    r.players[1].offline = false
    assert.equal(r.players[1].active, false)
    r.leave(leaving, 1300)
    if (leaving === 'host') {
      assert.equal(r.host, 'guest')
      assert.equal(r.phase, 'lobby')
      assert.equal(r.sandbox, null)
      assert.equal(r.winner, null)
      assert.equal(r.players[0].active, true)
    } else {
      assert.equal(r.phase, 'play')
      assert.equal(r.host, 'host')
    }
  }
})

test('sandbox synchronizes start, district switch and lobby return over real sockets', async (t) => {
  const app = createGame(sampleBank)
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
  guest.emit('enter', { name: 'Marcos', code })
  await until(guest, (s) => s.players.length === 2)

  guest.emit('input', { type: 'sandboxStart', game: 2, overtime: false })
  await new Promise((r) => setTimeout(r, 80))
  assert.equal(app.rooms.get(code).phase, 'lobby')

  host.emit('input', { type: 'sandboxStart', game: 0, overtime: false })
  const started = await Promise.all(
    [host, guest].map((c) => until(c, (s) => s.phase === 'ready' && s.sandbox?.game === 0)),
  )
  assert.ok(started.every((s) => s.game === 0 && s.sandbox.solo === false))

  host.emit('input', { type: 'sandboxStart', game: 3, overtime: true })
  const switched = await Promise.all(
    [host, guest].map((c) => until(c, (s) => s.game === 3 && s.arena?.overtime === true)),
  )
  assert.ok(switched.every((s) => s.sandbox.game === 3))

  host.emit('input', { type: 'sandboxExit' })
  const returned = await Promise.all([host, guest].map((c) => until(c, (s) => s.phase === 'lobby')))
  assert.ok(returned.every((s) => !s.sandbox && s.players.every((p) => p.score === 0)))
})
