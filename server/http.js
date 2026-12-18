import { createServer } from 'node:http'
import { randomBytes, randomInt } from 'node:crypto'
import { Server } from 'socket.io'
import { readFile } from 'node:fs/promises'
import { Room } from './room.js'
import { bank } from './bank.js'

const mime = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  png: 'image/png',
  woff2: 'font/woff2',
  wav: 'audio/wav',
  svg: 'image/svg+xml',
}
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export function createGame(questions = bank, graceMs = 12000) {
  const rooms = new Map()
  const http = createServer(async (req, res) => {
    const path = req.url.split('?')[0].replace(/^\//, '') || 'index.html'
    if (path === 'health') return res.end('ok')
    const type = mime[path.split('.').at(-1)]
    if (!type || !/^[-a-zA-Z0-9_.]+$/.test(path)) {
      res.writeHead(404)
      res.end()
      return
    }
    try {
      const file = await readFile(new URL('../dist/' + path, import.meta.url))
      res.writeHead(200, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' })
      res.end(file)
    } catch {
      res.writeHead(404)
      res.end('Run npm run build')
    }
  })
  const io = new Server(http, { maxHttpBufferSize: 4096, serveClient: false })
  const now = () => Math.floor(performance.now())
  function broadcast(r) {
    io.to(r.code).emit('state', r.view(now()))
  }
  // Tickets never enter Room.view. A new ticket replaces the old one after each recovery.
  const reservations = new Map()
  function remove(r, id) {
    const player = r.players.find((p) => p.id === id)
    if (!player) return
    r.leave(id, now())
    if (!r.players.some((p) => !p.bot)) rooms.delete(r.code)
    else {
      broadcast(r)
      io.to(r.code).emit('notice', player.name + ' ha salido de la sala.')
    }
  }
  io.on('connection', (socket) => {
    let room,
      limit = 0,
      stamp = now()
    let id, token
    function seat(r, playerId) {
      room = r
      id = playerId
      token = randomBytes(24).toString('hex')
      socket.join(r.code)
      socket.emit('seat', { code: r.code, id, token })
      broadcast(r)
    }
    socket.on('resume', (ticket) => {
      if (room) return
      const pending = reservations.get(ticket?.token)
      if (
        !pending ||
        pending.room.code !== ticket.code ||
        pending.id !== ticket.id ||
        now() >= pending.until
      )
        return socket.emit('expired')
      reservations.delete(ticket.token)
      const player = pending.room.players.find((p) => p.id === pending.id)
      if (!rooms.has(pending.room.code) || !player) return socket.emit('expired')
      player.offline = false
      seat(pending.room, player.id)
      io.to(room.code).emit('notice', player.name + ' ha vuelto.')
    })
    socket.on('enter', (payload) => {
      if (room || !payload || typeof payload !== 'object') return
      const { name, code } = payload
      if (code != null && typeof code !== 'string') return
      const key = String(code || '')
        .trim()
        .toUpperCase()
      let r = rooms.get(key)
      if (!key) {
        let id
        do {
          id = Array.from({ length: 5 }, () => alphabet[randomInt(alphabet.length)]).join('')
        } while (rooms.has(id))
        r = new Room(id, questions)
      }
      if (!r) return socket.emit('notice', 'Ese código no existe en este servidor.')
      if (r.phase !== 'lobby') return socket.emit('notice', 'La partida ya ha empezado.')
      if (!r.add(socket.id, name)) return socket.emit('notice', 'Sala llena o nombre vacío.')
      rooms.set(r.code, r)
      seat(r, socket.id)
    })
    socket.on('input', (m) => {
      if (!room) return
      const t = now()
      if (t - stamp >= 1000) {
        limit = 0
        stamp = t
      }
      if (++limit <= 80) room.handle(id, m, t)
    })
    socket.on('exit', () => {
      if (!room) return
      socket.leave(room.code)
      remove(room, id)
      room = null
    })
    socket.on('disconnect', () => {
      if (!room || !rooms.has(room.code)) return
      const player = room.players.find((p) => p.id === id)
      if (!player) return
      player.offline = true
      player.input = {}
      reservations.set(token, { room, id, until: now() + graceMs })
      broadcast(room)
      io.to(room.code).emit('notice', player.name + ' ha perdido la conexión. Reservamos su puesto.')
    })
  })
  let previous = now()
  const timer = setInterval(() => {
    const t = now(),
      dt = Math.min(0.09, (t - previous) / 1000)
    previous = t
    for (const [token, entry] of reservations) {
      if (t < entry.until) continue
      reservations.delete(token)
      remove(entry.room, entry.id)
    }
    for (const room of rooms.values()) {
      room.tick(t, dt)
      const stamp = [
        room.round,
        room.phase,
        room.answers.size,
        room.players.length,
        room.introSkips?.size || 0,
      ].join('.')
      // Skip redundant answer options and inline flag images between events.
      if (room.lastStamp === stamp && !['play', 'lobby'].includes(room.phase) && t - room.sentAt < 900)
        continue
      room.sentAt = t
      room.lastStamp = stamp
      broadcast(room)
    }
  }, 33)
  http.on('close', () => clearInterval(timer))
  return { http, io, rooms }
}
