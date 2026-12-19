import { shuffled } from './quiz.js'
import { resetBotPlay, stepBotPlay } from './bot.js'
import { extras, isSweep } from './extras.js'

const clamp = (v, b) => Math.max(-b, Math.min(v, b))
const clampRange = (v, min, max) => Math.max(min, Math.min(max, v))
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const live = (p) => p.active
const grid = Array.from({ length: 15 }, (_, i) => ({ x: (i % 5) * 3 - 6, z: Math.floor(i / 5) * 3 - 3 }))
const CROSSY_CELL = 2
const CROSSY_MAX_ROW = 48
const CROSSY_HALF_X = 8
const CROSSY_WRAP = 12

export function place(p, index) {
  Object.assign(p, {
    x: index % 2 ? 5 : -5,
    z: index < 2 ? -2.8 : 2.8,
    y: 0,
    dx: 0,
    dz: 1,
    vx: 0,
    vz: 0,
    vy: 0,
    input: {},
    cool: 0,
    pushWait: 0,
    shield: 0,
    stun: 0,
    action: '',
    ball: false,
  })
}
function randomCoinPos(a, players, random = Math.random) {
  let best = { x: 0, z: 0 }
  let bestClear = -1
  for (let tries = 0; tries < 24; tries++) {
    const x = Number(((random() * 2 - 1) * 6.4).toFixed(2))
    const z = Number(((random() * 2 - 1) * 3.5).toFixed(2))
    let clear = Infinity
    for (const c of a.coins) {
      if (!c.pending) clear = Math.min(clear, dist({ x, z }, c) / 1.35)
    }
    for (const bz of [-4, 4]) clear = Math.min(clear, dist({ x, z }, { x: 0, z: bz }) / 1.25)
    for (const p of players) clear = Math.min(clear, dist({ x, z }, p) / 1.6)
    if (clear >= 1) return { x, z }
    if (clear > bestClear) {
      bestClear = clear
      best = { x, z }
    }
  }
  return best
}
const cell = (p) => Math.floor((p.z + 4.5) / 3) * 5 + Math.floor((p.x + 7.5) / 3)
function tiles(a, random) {
  // Mirror both axes so idle opponents start on equivalent tiles. Rotate each wave.
  const numbers = shuffled([0, 1, 2], random)
  const offset = a.wave === 0 ? Math.floor((random ?? Math.random)() * 3) : a.offset
  a.offset = offset
  a.tiles = grid.map(
    (_, i) => numbers[(offset + Math.abs((i % 5) - 2) + Math.abs(Math.floor(i / 5) - 1)) % 3],
  )
  a.target = numbers[a.wave % 3]
  a.closing = Math.max(1500, 3800 - 240 * a.wave - 900 * a.attempt)
  a.closed = false
}
function packageDifficulty(a) {
  const progress = Math.min(1, a.elapsed / 19)
  const warnMs = Math.round(
    a.overtime
      ? Math.max(780, 1220 - 320 * progress - 140 * a.attempt)
      : Math.max(920, 1950 - 980 * progress),
  )
  const intervalMs = Math.round(
    a.overtime
      ? Math.max(165, 340 - 150 * progress - 40 * a.attempt)
      : Math.max(210, 620 - 390 * progress),
  )
  const maxActive = a.overtime
    ? Math.min(12, 7 + Math.floor(progress * 5) + a.attempt)
    : Math.min(11, 5 + Math.floor(progress * 6))
  const minSafe = a.overtime ? 3 : 4
  const level = 1 + Math.floor(a.elapsed / 5) + (a.overtime ? 2 + a.attempt : 0)
  return { warnMs, intervalMs, maxActive, minSafe, level }
}
function spawnPackage(a, random = Math.random, remainingOverride = null, protectedCells = []) {
  const { warnMs, maxActive, minSafe } = packageDifficulty(a)
  const occupied = new Set(a.drops.filter((d) => d.remaining > -300).map((d) => d.cell))
  if (occupied.size >= Math.min(maxActive, 15 - minSafe)) return false
  const rowFree = [0, 0, 0]
  for (let i = 0; i < 15; i++) if (!occupied.has(i)) rowFree[Math.floor(i / 5)]++
  const candidates = []
  for (let i = 0; i < 15; i++) {
    if (!protectedCells.includes(i) && !occupied.has(i) && rowFree[Math.floor(i / 5)] >= 2)
      candidates.push(i)
  }
  if (!candidates.length) return false
  const cellIndex = candidates[Math.floor(random() * candidates.length)]
  a.drops.push({
    id: a.nextDropId++,
    cell: cellIndex,
    warnMs,
    remaining: remainingOverride ?? warnMs,
  })
  return true
}
function syncZones(a) {
  a.zones = a.drops.filter((d) => d.remaining > 0).map((d) => d.cell)
}
function initPackages(a, random = Math.random, protectedCells) {
  const { warnMs, intervalMs, level } = packageDifficulty(a)
  a.drops = []
  a.elapsed = 0
  a.nextDropId = 1
  a.level = level
  for (const factor of [0.65, 0.85, 1.05]) {
    spawnPackage(a, random, Math.round(warnMs * factor), protectedCells)
  }
  a.spawnTimer = Math.round(intervalMs * 0.55)
  syncZones(a)
}
function initCrossy(a, random = Math.random, overtime = false) {
  const lanes = []
  let activeRun = 0
  let roadRun = 0
  let worksRun = 0
  let worksDir = 1
  for (let row = 0; row <= CROSSY_MAX_ROW; row++) {
    if (row <= 1 || row === CROSSY_MAX_ROW) {
      lanes.push({ row, type: 'safe', dir: 1, speed: 0, items: [] })
      activeRun = 0
      roadRun = 0
      worksRun = 0
      continue
    }
    const wantSafe = activeRun >= 4 && (activeRun >= 6 || random() < 0.45)
    if (wantSafe) {
      lanes.push({ row, type: 'safe', dir: 1, speed: 0, items: [] })
      activeRun = 0
      roadRun = 0
      worksRun = 0
      continue
    }
    activeRun++
    // Mostly road lanes (~68%), plus construction pits with moving cranes (~32%).
    const isWorks = row >= 3 && worksRun < 2 && (roadRun >= 4 || random() < 0.32)
    if (isWorks) {
      worksRun++
      roadRun = 0
    } else {
      roadRun++
      worksRun = 0
    }
    const paceBoost = 1 + Math.min(0.45, row * 0.012) + (overtime ? 0.3 : 0)
    if (isWorks) {
      const dir = worksDir
      worksDir = -worksDir
      const speed = Number(((2.1 + random() * 1.1) * paceBoost).toFixed(2))
      const len = Number((3.2 + random() * 0.6).toFixed(2))
      const offset = random() * 8
      const items = [0, 1, 2].map((i) => ({
        x: Number((((offset + i * 8) % 24) - 12).toFixed(2)),
        len,
        kind: 'crane',
        color: i % 2,
      }))
      lanes.push({ row, type: 'works', dir, speed, items })
    } else {
      const dir = random() < 0.5 ? 1 : -1
      const speed = Number(((2.8 + random() * 2.1) * paceBoost).toFixed(2))
      const kinds = [
        ['car', 1.9],
        ['van', 2.55],
        ['truck', 3.25],
      ]
      const [kind, len] = kinds[Math.floor(random() * kinds.length)]
      const count = kind === 'truck' ? 2 : 2 + (random() < 0.45 ? 1 : 0)
      const spacing = 24 / count
      const offset = random() * spacing
      const items = Array.from({ length: count }, (_, i) => ({
        x: Number((((offset + i * spacing) % 24) - 12).toFixed(2)),
        len,
        kind,
        color: Math.floor(random() * 4),
      }))
      lanes.push({ row, type: 'road', dir, speed, items })
    }
  }
  a.lanes = lanes
  a.maxRow = CROSSY_MAX_ROW
}
export function hop(r, p, dx, dz) {
  if (r.phase !== 'play' || r.game !== 4 || !p.active || !r.arena || r.arena.outcome) return false
  if ((p.hopCool || 0) > 0) return false
  if (![-1, 0, 1].includes(dx) || ![-1, 0, 1].includes(dz) || Math.abs(dx) + Math.abs(dz) !== 1)
    return false
  const nextRow = clampRange((p.row || 0) - dz, 0, CROSSY_MAX_ROW)
  const nextLane = r.arena.lanes?.[nextRow]
  let nextX = p.x
  if (dx !== 0) {
    nextX = clamp(p.x + dx * CROSSY_CELL, CROSSY_HALF_X)
    if (nextLane?.type !== 'works')
      nextX = clamp(Math.round(nextX / CROSSY_CELL) * CROSSY_CELL, CROSSY_HALF_X)
  } else if (nextLane?.type !== 'works') {
    nextX = clamp(Math.round(p.x / CROSSY_CELL) * CROSSY_CELL, CROSSY_HALF_X)
  }
  p.row = nextRow
  p.x = Number(nextX.toFixed(2))
  p.z = -nextRow * CROSSY_CELL
  p.dx = dx
  p.dz = dz
  p.hopCool = 0.13
  p.hopAt = r.arena.elapsed || 0
  p.progress = Math.max(p.progress || 0, nextRow)
  if (nextRow >= CROSSY_MAX_ROW) {
    r.arena.outcome = [p]
    r.arena.finishIn = 450
  }
  return true
}
function makeGhost(game, p) {
  const spec =
    game === 0
      ? { mode: 'coin', maxCool: 4, charges: null, maxCharges: null }
      : game === 2
        ? { mode: 'gust', maxCool: 3, charges: null, maxCharges: null }
        : { mode: 'push', maxCool: 3, charges: null, maxCharges: null }
  const x = p.active ? clamp(p.x || 0, game === 4 ? CROSSY_HALF_X : 7.13) : 0
  const z = p.active ? (game === 4 ? p.z || 0 : clamp(p.z || 0, 4.14)) : 0
  return { x, z, tx: x, tz: z, dx: 0, dz: 1, cool: 0, reveal: 0, follow: null, ...spec }
}
function followSpot(target, game = 0) {
  const limitX = game === 4 ? CROSSY_HALF_X : 7.13
  const side = target.x > limitX - 1.7 ? -1.35 : 1.35
  return {
    x: clamp(target.x + side, limitX),
    z:
      game === 4 ? clampRange(target.z, -CROSSY_MAX_ROW * CROSSY_CELL, 2) : clamp(target.z - 0.25, 4.14),
  }
}
export function ghostFollow(r, p, targetId) {
  if (r.phase !== 'play' || p.active || p.bot || !p.ghost) return false
  if (!targetId) {
    p.ghost.follow = null
    return true
  }
  const target = r.players.find((q) => q.id === targetId && q.active)
  if (!target) {
    p.ghost.follow = null
    return false
  }
  const spot = followSpot(target, r.game)
  p.ghost.follow = target.id
  p.ghost.x = p.ghost.tx = spot.x
  p.ghost.z = p.ghost.tz = spot.z
  return true
}
export function ghostTarget(r, p, x, z) {
  if (r.phase !== 'play' || p.active || p.bot || !p.ghost) return false
  if (p.ghost.follow) return false
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false
  p.ghost.tx = clamp(x, r.game === 4 ? CROSSY_HALF_X : 7.13)
  p.ghost.tz = r.game === 4 ? clampRange(z, -CROSSY_MAX_ROW * CROSSY_CELL, 4) : clamp(z, 4.14)
  return true
}
export function ghostAction(r, p, x, z) {
  const g = p.ghost
  if (r.phase !== 'play' || p.active || p.bot || !g || !r.arena || r.arena.outcome) return false
  if (g.cool > 0) return false
  if (g.charges !== null && g.charges <= 0) return false
  if (g.follow) {
    const followed = r.players.find((q) => q.id === g.follow && q.active)
    if (followed) {
      const spot = followSpot(followed, r.game)
      g.tx = g.x = spot.x
      g.tz = g.z = spot.z
    } else {
      g.follow = null
      if (!ghostTarget(r, p, x, z)) return false
      g.x = g.tx
      g.z = g.tz
    }
  } else {
    if (!ghostTarget(r, p, x, z)) return false
    const dx = g.tx - g.x,
      dz = g.tz - g.z
    const d = Math.hypot(dx, dz)
    if (d > 0.05) {
      g.dx = dx / d
      g.dz = dz / d
    }
    g.x = g.tx
    g.z = g.tz
  }
  const all = r.players.filter(live)
  const nudge = (target, force, shieldSec = 1.3) => {
    const d = dist(g, target)
    const nx = d > 0.05 ? (target.x - g.x) / d : g.dx || 1
    const nz = d > 0.05 ? (target.z - g.z) / d : g.dz || 0
    target.vx += nx * force
    target.vz += nz * force
    target.shield = Math.max(target.shield || 0, shieldSec)
  }
  if (r.game === 0) {
    const visibleCoins = r.arena.overtime ? [] : r.arena.coins.filter((c) => !c.delay)
    const nearCoin = visibleCoins
      .filter((c) => dist(g, c) < 2.6)
      .reduce((best, c) => (!best || dist(g, c) < dist(g, best) ? c : best), null)
    if (nearCoin) {
      const rival = all.reduce(
        (best, q) => (!best || dist(nearCoin, q) < dist(nearCoin, best) ? q : best),
        null,
      )
      let nx = g.dx || 1,
        nz = g.dz || 0
      if (rival && dist(rival, nearCoin) < 4.5) {
        const d = dist(rival, nearCoin) || 1
        nx = (nearCoin.x - rival.x) / d
        nz = (nearCoin.z - rival.z) / d
      } else {
        const d = dist(g, nearCoin)
        if (d > 0.1) {
          nx = (nearCoin.x - g.x) / d
          nz = (nearCoin.z - g.z) / d
        }
      }
      nearCoin.x = Number(clamp(nearCoin.x + nx * 2.0, 6.4).toFixed(2))
      nearCoin.z = Number(clamp(nearCoin.z + nz * 2.0, 3.5).toFixed(2))
      nearCoin.born = r.arena.elapsed || 0
      for (const target of all) {
        if (dist(g, target) < 1.3 && target.shield <= 0) nudge(target, 3.5, 1.0)
      }
    } else {
      for (const target of all) {
        if (dist(g, target) < 2.2 && target.shield <= 0) nudge(target, 4.8, 1.1)
      }
    }
  } else if (r.game === 4) {
    const target = all
      .filter((q) => q.shield <= 0 && dist(g, q) < 2.5)
      .reduce((best, q) => (!best || dist(g, q) < dist(g, best) ? q : best), null)
    if (target) {
      const dir = target.x >= g.x ? 1 : -1
      const lane = r.arena.lanes?.[target.row || 0]
      if (lane?.type !== 'works') {
        target.x = Number(clamp(target.x + dir * 0.75, CROSSY_HALF_X).toFixed(2))
      } else {
        target.x = Number(clamp(target.x + dir * 0.45, CROSSY_HALF_X).toFixed(2))
      }
      target.shield = 1.3
    }
  } else if (r.game === 1 || isSweep(r.game)) {
    const target = all
      .filter((q) => q.shield <= 0 && dist(g, q) < 2.5)
      .reduce((best, q) => (!best || dist(g, q) < dist(g, best) ? q : best), null)
    if (target) nudge(target, isSweep(r.game) ? 5.2 : 5.8, 1.3)
  } else {
    for (const target of all) {
      if (target.shield <= 0 && dist(g, target) < 2.6) nudge(target, 5.4, 1.3)
    }
  }
  g.cool = g.maxCool
  if (g.charges !== null) g.charges--
  g.reveal = Math.max(g.reveal || 0, 1.15)
  r.arena.ghostFx = r.arena.ghostFx || []
  r.arena.ghostFx.push({
    id: (r.arena.nextFxId = (r.arena.nextFxId || 0) + 1),
    x: g.x,
    z: g.z,
    mode: g.mode,
    ttl: 0.65,
    maxTtl: 0.65,
    color: p.color,
  })
  return true
}
export function arena(room, ids, overtime = false) {
  const attempt = overtime ? (room.arena?.attempt ?? 0) + 1 : 0
  const a = (room.arena = {
    attempt,
    coins: [],
    balls: [],
    shots: [],
    tiles: [],
    zones: [],
    drops: [],
    lanes: [],
    maxRow: 0,
    ghostFx: [],
    nextFxId: 0,
    elapsed: 0,
    spawnTimer: 0,
    nextDropId: 1,
    level: 1,
    warnMs: 0,
    wave: 0,
    overtime,
    outcome: null,
    finishIn: 0,
  })
  const multipleBots =
    room.game > 0 && room.players.filter((p) => p.bot && ids.includes(p.id)).length > 1
  let idx = 0
  for (const p of room.players) {
    p.active = ids.includes(p.id)
    if (!p.active) {
      p.ghost = p.bot ? null : makeGhost(room.game, p)
      continue
    }
    place(p, idx++)
    if (p.bot) resetBotPlay(p, multipleBots)
    p.ghost = p.bot ? null : makeGhost(room.game, p)
    if (!overtime) p.coins = 0
    if (ids.length === 1) {
      p.x = room.game === 0 ? -3.5 : 0
      p.z = 0
    } else if (ids.length === 2) p.z = 0
    if (overtime) {
      const angle = (Math.PI * 2 * (idx - 1)) / ids.length
      p.x = Math.cos(angle) * 3.5
      p.z = Math.sin(angle) * 3.5
    }
  }
  if (extras[room.game]) return extras[room.game].setup(room, room.players.filter(live))
  if (room.game === 4) {
    initCrossy(a, room.random, overtime)
    const activePlayers = room.players.filter(live)
    const starts =
      activePlayers.length === 1
        ? [0]
        : activePlayers.length === 2
          ? [-2, 2]
          : activePlayers.length === 3
            ? [-4, 0, 4]
            : [-6, -2, 2, 6]
    activePlayers.forEach((p, i) => {
      p.x = starts[i] ?? 0
      p.z = 0
      p.dx = 0
      p.dz = -1
      p.row = 0
      p.progress = 0
      p.hopCool = 0
      p.hopAt = -1
      p.fallType = ''
    })
    return
  }
  if (isSweep(room.game)) {
    a.angle = Math.PI / 2
    a.speed = 0
    let seat = 0
    for (const p of room.players.filter(live)) {
      const theta = Math.PI + (seat++ * 2 * Math.PI) / ids.length + (ids.length === 4 ? Math.PI / 4 : 0)
      p.x = 2.85 * Math.cos(theta)
      p.z = 2.85 * Math.sin(theta)
    }
    return
  }
  if (room.game === 0) {
    if (overtime) a.coins = [{ x: 0, z: 0, value: 1, delay: 0, born: 0 }]
    else {
      const activePlayers = room.players.filter(live)
      a.coins = [{ x: 0, z: 0, value: 3, delay: 0, born: 0 }]
      for (let i = 1; i < 12; i++) {
        const pos = randomCoinPos(a, activePlayers, room.random)
        a.coins.push({ ...pos, value: 1, delay: 0, born: 0 })
      }
    }
    if (!overtime)
      a.balls = [
        { x: 0, z: -4 },
        { x: 0, z: 4 },
      ]
  } else if (room.game === 1) tiles(a, room.random)
  else initPackages(a, room.random, room.players.filter(live).map(cell))
}
export function action(r, p, type) {
  if (!['play', 'lobby'].includes(r.phase) || !p.active || p.cool > 0 || (p.stun || 0) > 0) return
  const lobby = r.phase === 'lobby'
  if (!lobby && r.game === 8 && type === 'use') return extras[8].input(r, p, { kind: 'use' })
  if (type === 'use' && p.ball && !lobby) {
    r.arena.shots.push({ x: p.x, z: p.z, vx: p.dx * 14.5, vz: p.dz * 14.5, owner: p.id })
    p.cool = 0.5
    p.ball = false
  } else if (p.y > 0) return
  else if (type === 'jump' && (lobby || [0, 9, 10].includes(r.game) || isSweep(r.game))) {
    p.vy = 6
    p.cool = 0.42
  } else if (type === 'dive' && !lobby && [1, 2, 9].includes(r.game)) {
    p.vx = p.dx * 13
    p.vz = p.dz * 13
    p.cool = 1.15
  } else if (type === 'use' && (lobby || [1, 2, 3, 4, 5, 10, 12, 14].includes(r.game))) {
    if (isSweep(r.game)) {
      if (p.pushWait > 0) return
      p.pushWait = 2
      p.cool = 0.12
    } else {
      p.pushWait = 2
      p.cool = 2
    }
    for (const other of r.players)
      if (other !== p && other.active && dist(p, other) < 2.05 && other.shield <= 0) {
        const d = dist(p, other) || 1
        other.vx = (15 * (other.x - p.x)) / d
        other.vz = (15 * (other.z - p.z)) / d
        other.shield = 1
        if (!lobby) extras[r.game]?.pushed?.(r, p, other)
        if (!lobby) p.pushes++
      }
    if (lobby && r.lobbyHost && dist(p, { x: 0, z: -3.95 }) < 2.65 && r.lobbyHost.pushed <= 0) {
      r.lobbyHost.pushed = 1.6
      r.lobbyHost.pushCount++
      r.lobbyHost.dance = 0
    }
  } else return
  p.action = type
}
function move(p, dt) {
  p.stun = Math.max(0, (p.stun || 0) - dt)
  let { x = 0, z = 0 } = p.input
  if (p.stun > 0) {
    x = 0
    z = 0
  }
  const len = Math.hypot(x, z)
  if (len > 0) {
    p.dx = x / len
    p.dz = z / len
  }
  p.moving = !!len
  p.x += ((x / Math.max(1, len)) * 5 + p.vx) * dt
  p.z += ((z / Math.max(1, len)) * 5 + p.vz) * dt
  p.vx *= Math.exp(-5 * dt)
  p.vz *= Math.exp(-5 * dt)
  p.vy -= 15 * dt
  p.y = Math.max(0, p.y + p.vy * dt)
  if (!p.y) p.vy = 0
  p.pushWait = Math.max(0, p.pushWait - dt)
  p.cool = Math.max(0, p.cool - dt)
  p.shield = Math.max(0, p.shield - dt)
  if (!p.cool) p.action = ''
}
function collision(p, q) {
  const d = dist(p, q)
  if (d >= 0.94 || Math.abs(p.y - q.y) > 0.75) return
  const dx = d ? (p.x - q.x) / d : 1,
    dz = d ? (p.z - q.z) / d : 0
  const amt = (0.94 - d) / 2
  p.x += dx * amt
  p.z += dz * amt
  q.x -= dx * amt
  q.z -= dz * amt
}
export function simulate(r, dt) {
  const all = r.players.filter(live),
    a = r.arena
  for (const p of all) {
    if (r.phase === 'play') {
      if (p.bot) stepBotPlay(r, p, all, grid, dt, action, hop)
      extras[r.game]?.before?.(r, p)
    }
    if (r.phase === 'play' && r.game === 4) {
      p.hopCool = Math.max(0, (p.hopCool || 0) - dt)
      p.shield = Math.max(0, (p.shield || 0) - dt)
      p.moving = false
      continue
    }
    move(p, dt)
  }
  if (!(r.phase === 'play' && r.game === 4)) {
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) collision(all[i], all[j])
    for (const p of all) {
      p.x = clamp(p.x, 7.13)
      p.z = clamp(p.z, 4.14)
      if (r.phase === 'lobby') {
        if (Math.abs(p.x) < 3.35 && Math.abs(p.z) < 2.06) {
          if (3.35 - Math.abs(p.x) < 2.06 - Math.abs(p.z)) p.x = p.x < 0 ? -3.35 : 3.35
          else p.z = p.z < 0 ? -2.06 : 2.06
        }
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const lz = sz * 2.8
            if (p.x * sx > 5.73 && Math.abs(p.z - lz) < 0.89) {
              const dx = p.x * sx - 5.73
              const dz = 0.89 - Math.abs(p.z - lz)
              if (dx < dz) p.x = sx * 5.73
              else p.z = lz + (p.z < lz ? -0.89 : 0.89)
            }
          }
        }
      }
    }
  }
  if (r.phase === 'lobby') {
    const h = r.lobbyHost
    if (h) {
      h.pushed = Math.max(0, h.pushed - dt)
      h.dance = Math.max(0, h.dance - dt)
      if (h.pushed <= 0 && h.dance <= 0) {
        h.danceCool = Math.max(0, (h.danceCool ?? 6) - dt)
        if (h.danceCool <= 0) {
          h.danceCool = 4
          if ((r.random || Math.random)() < 0.24) h.dance = 3.2
        }
      }
    }
    return
  }
  for (const p of r.players) {
    if (p.active || p.bot || !p.ghost) continue
    const g = p.ghost
    g.cool = Math.max(0, g.cool - dt)
    g.reveal = Math.max(0, g.reveal - dt)
    if (g.follow) {
      const followed = r.players.find((q) => q.id === g.follow && q.active)
      if (followed) {
        const spot = followSpot(followed, r.game)
        g.tx = spot.x
        g.tz = spot.z
      } else {
        g.follow = null
      }
    }
    const dx = g.tx - g.x,
      dz = g.tz - g.z
    const d = Math.hypot(dx, dz)
    if (d > 0.04) {
      const step = Math.min(d, 12 * dt)
      g.dx = dx / d
      g.dz = dz / d
      g.x = clamp(g.x + g.dx * step, r.game === 4 ? CROSSY_HALF_X : 7.13)
      g.z =
        r.game === 4
          ? clampRange(g.z + g.dz * step, -CROSSY_MAX_ROW * CROSSY_CELL, 4)
          : clamp(g.z + g.dz * step, 4.14)
    }
  }
  if (a.ghostFx?.length) {
    for (const fx of a.ghostFx) fx.ttl -= dt
    a.ghostFx = a.ghostFx.filter((fx) => fx.ttl > 0)
  }
  if (extras[r.game]) {
    a.elapsed += dt
    return extras[r.game].tick(r, all, dt)
  }
  if (r.game === 0) {
    a.elapsed += dt
    for (const c of a.coins) {
      if (c.delay > 0) {
        c.delay = Math.max(0, c.delay - dt)
        if (!c.delay && c.pending) {
          const pos = randomCoinPos(a, all, r.random)
          c.x = pos.x
          c.z = pos.z
          c.pending = false
          c.born = a.elapsed
          const hasGold = a.coins.some((o) => o !== c && !o.delay && o.value === 3)
          c.value = !hasGold && (r.random || Math.random)() < 0.22 ? 3 : 1
        }
        continue
      }
      const touching = all.filter((p) => (p.stun || 0) <= 0 && dist(p, c) < 0.72 && p.y < 0.85)
      if (!touching.length) continue
      if (touching.length === 1) {
        touching[0].coins += c.value || 1
        c.delay = 2.4
        c.pending = true
      } else if (a.overtime) return all
      else {
        c.delay = 1
        c.pending = true
      }
    }
    for (const ball of a.balls) {
      if (ball.delay > 0) {
        ball.delay = Math.max(0, ball.delay - dt)
        continue
      }
      const p = all.find((p) => !p.ball && (p.stun || 0) <= 0 && dist(p, ball) < 0.8)
      if (p) {
        p.ball = true
        ball.delay = 6
      }
    }
    a.shots = a.shots.filter((s) => {
      s.x += s.vx * dt
      s.z += s.vz * dt
      const p = all.find(
        (p) =>
          p.id !== s.owner && p.shield <= 0 && (p.stun || 0) <= 0 && dist(p, s) < 0.84 && p.y < 0.78,
      )
      if (p) {
        p.vx = s.vx * 0.85
        p.vz = s.vz * 0.85
        p.vy = 2.6
        p.stun = 2.2
        p.shield = 3
        p.ball = false
        return false
      }
      return Math.abs(s.x) < 8 && Math.abs(s.z) < 5
    })
    if (a.overtime && (r.sandbox?.solo ? all[0]?.coins > 0 : leaders(r).length === 1)) return leaders(r)
  } else if (r.game === 4) {
    a.elapsed += dt
    if (a.outcome) {
      a.finishIn -= dt * 1000
      if (a.finishIn <= 0) return a.outcome
      return
    }
    for (const lane of a.lanes) {
      if (!lane.speed) continue
      for (const item of lane.items) {
        item.x += lane.dir * lane.speed * dt
        if (item.x > CROSSY_WRAP) item.x -= CROSSY_WRAP * 2
        if (item.x < -CROSSY_WRAP) item.x += CROSSY_WRAP * 2
        item.x = Number(item.x.toFixed(3))
      }
    }
    for (const p of all) {
      const lane = a.lanes[p.row || 0]
      if (!lane || lane.type === 'safe') continue
      if (lane.type === 'road') {
        const hit = lane.items.find((item) => Math.abs(p.x - item.x) < item.len * 0.5 + 0.34)
        if (hit) {
          p.active = false
          p.fallType = 'car'
          p.vx = lane.dir * 8
        }
      } else if (lane.type === 'works') {
        const crane = lane.items.find((item) => Math.abs(p.x - item.x) <= item.len * 0.5 + 0.38)
        if (crane) {
          p.x = Number((p.x + lane.dir * lane.speed * dt).toFixed(3))
          if (Math.abs(p.x) > CROSSY_HALF_X + 0.65) {
            p.active = false
            p.fallType = 'pit'
          }
        } else {
          p.active = false
          p.fallType = 'pit'
        }
      }
    }
    const minAlive = r.sandbox?.solo ? 1 : 2
    const remaining = all.filter(live)
    if (remaining.length < minAlive) {
      if (remaining.length) a.outcome = remaining
      else {
        const best = Math.max(...all.map((p) => p.progress || 0))
        a.outcome = all.filter((p) => (p.progress || 0) === best)
      }
      a.finishIn = 480
    }
  } else if (isSweep(r.game)) {
    a.elapsed += dt
    if (a.outcome) {
      a.finishIn -= dt * 1000
      if (a.finishIn <= 0) return a.outcome
      return
    }
    const reverse = r.game === 14 ? Infinity : a.overtime ? 4.5 : 12
    const pace = (a.overtime ? 1.65 : 1.04) + a.elapsed * (r.game === 14 ? 0.1 : 0.064)
    a.speed = a.elapsed < 0.85 ? 0 : pace * Math.max(-1, Math.min(1, (reverse - a.elapsed) / 0.8))
    a.turning = Math.abs(reverse - a.elapsed) < 0.85
    a.warning = reverse - a.elapsed < 2.2 && reverse > a.elapsed
    const before = a.angle
    a.angle += a.speed * dt
    for (const p of all) {
      const radius = Math.hypot(p.x, p.z)
      if (radius < 1.45) {
        const theta = Math.atan2(p.z, p.x)
        p.x = 1.45 * Math.cos(theta)
        p.z = 1.45 * Math.sin(theta)
      }
      const side = (angle) => p.x * Math.sin(angle) - p.z * Math.cos(angle)
      if (
        radius > 4 ||
        (!a.turning && p.y < 0.5 && (Math.abs(side(a.angle)) < 0.39 || side(before) * side(a.angle) < 0))
      )
        p.active = false
    }
    const minAlive = r.sandbox?.solo ? 1 : 2
    const survivors = all.filter(live)
    if (survivors.length < minAlive) {
      a.outcome = survivors.length ? survivors : all
      a.speed = 0
      a.finishIn = 550
    }
  } else if (r.game === 1) {
    if (!a.outcome) a.elapsed += dt
    a.closing -= dt * 1000
    if (!a.closed && a.closing <= 0) {
      a.closed = true
      for (const p of all) p.active = a.tiles[cell(p)] === a.target
      const minAlive = r.sandbox?.solo ? 1 : 2
      const remaining = all.filter(live)
      if (remaining.length < minAlive) a.outcome = remaining.length ? remaining : all
    }
    if (a.closing <= -780) {
      if (a.outcome) return a.outcome
      a.wave++
      tiles(a, r.random)
    }
  } else {
    if (a.outcome) {
      a.finishIn -= dt * 1000
      for (const d of a.drops) d.remaining -= dt * 1000
      if (a.finishIn <= 0) return a.outcome
      return
    }
    a.elapsed += dt
    const { warnMs, intervalMs, level } = packageDifficulty(a)
    a.level = level
    for (const d of a.drops) {
      const prev = d.remaining
      d.remaining -= dt * 1000
      if (prev > 0 && d.remaining <= 0) {
        for (const p of all) {
          if (cell(p) === d.cell) p.active = false
        }
      }
    }
    const minAlive = r.sandbox?.solo ? 1 : 2
    const remaining = all.filter(live)
    if (remaining.length < minAlive) {
      a.outcome = remaining.length ? remaining : all
      a.finishIn = 460
      syncZones(a)
      return
    }
    a.drops = a.drops.filter((d) => d.remaining >= -550)
    a.spawnTimer -= dt * 1000
    const random = r.random || Math.random
    while (a.spawnTimer <= 0) {
      spawnPackage(a, random)
      if ((a.elapsed > 10 || a.overtime) && random() < 0.28) {
        spawnPackage(a, random, warnMs + 160)
      }
      a.spawnTimer += Math.max(120, Math.round(intervalMs * (0.82 + 0.36 * random())))
    }
    syncZones(a)
  }
}
export function leaders(r) {
  const all = r.players.filter(live)
  if (!all.length) return []
  if (extras[r.game]) return extras[r.game].leaders(r, all)
  if (r.game === 0) return all.filter((p) => p.coins === Math.max(...all.map((q) => q.coins)))
  if (r.game === 4) {
    const best = Math.max(...all.map((q) => q.progress || 0))
    return all.filter((p) => (p.progress || 0) === best)
  }
  return all
}
