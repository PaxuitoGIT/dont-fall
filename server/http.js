import { createServer } from 'node:http'
import { randomInt } from 'node:crypto'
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
export function createGame(questions = bank) {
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
  io.on('connection', (socket) => {
    let room,
      limit = 0,
      stamp = now()
    function leave() {
      if (!room) return
      socket.leave(room.code)
      room.leave(socket.id, now())
      if (!room.host) rooms.delete(room.code)
      else broadcast(room)
      room = null
    }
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
      room = r
      socket.join(r.code)
      broadcast(r)
    })
    socket.on('input', (m) => {
      if (!room) return
      const t = now()
      if (t - stamp >= 1000) {
        limit = 0
        stamp = t
      }
      if (++limit <= 80) room.handle(socket.id, m, t)
    })
    socket.on('exit', leave)
    socket.on('disconnect', leave)
  })
  let previous = now()
  const timer = setInterval(() => {
    const t = now(),
      dt = Math.min(0.09, (t - previous) / 1000)
    previous = t
    for (const room of rooms.values()) {
      room.tick(t, dt)
      const stamp = [room.round, room.phase, room.answers.size, room.players.length].join('.')
      // Skip redundant answer options and inline flag images between events.
      if (room.lastStamp === stamp && !['play', 'lobby'].includes(room.phase) && t - room.sentAt < 900)
        continue
      room.sentAt = t
      room.lastStamp = stamp
      broadcast(room)
    }
  }, 50)
  http.on('close', () => clearInterval(timer))
  return { http, io, rooms }
}
