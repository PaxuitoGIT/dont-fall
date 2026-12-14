import { shuffled } from './quiz.js'

const clamp = (v, b) => Math.max(-b, Math.min(v, b))
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const live = (p) => p.active
const grid = Array.from({ length: 15 }, (_, i) => ({ x: (i % 5) * 3 - 6, z: Math.floor(i / 5) * 3 - 3 }))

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
function makeGhost(game, p) {
  const spec =
    game === 0
      ? { mode: 'coin', maxCool: 4, charges: null, maxCharges: null }
      : game === 1
        ? { mode: 'push', maxCool: 2.5, charges: 3, maxCharges: 3 }
        : game === 3
          ? { mode: 'push', maxCool: 2.6, charges: 3, maxCharges: 3 }
          : { mode: 'gust', maxCool: 2.8, charges: 3, maxCharges: 3 }
  const x = p.active ? clamp(p.x || 0, 7.13) : 0
  const z = p.active ? clamp(p.z || 0, 4.14) : 0
  return { x, z, tx: x, tz: z, dx: 0, dz: 1, cool: 0, reveal: 0, ...spec }
}
export function ghostTarget(r, p, x, z) {
  if (r.phase !== 'play' || p.active || p.bot || !p.ghost) return false
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false
  p.ghost.tx = clamp(x, 7.13)
  p.ghost.tz = clamp(z, 4.14)
  return true
}
export function ghostAction(r, p, x, z) {
  const g = p.ghost
  if (r.phase !== 'play' || p.active || p.bot || !g || !r.arena || r.arena.outcome) return false
  if (g.cool > 0) return false
  if (g.charges !== null && g.charges <= 0) return false
  if (Number.isFinite(x) && Number.isFinite(z)) {
    const nextX = clamp(x, 7.13)
    const nextZ = clamp(z, 4.14)
    const dx = nextX - g.x
    const dz = nextZ - g.z
    const d = Math.hypot(dx, dz)
    if (d > 0.05) {
      g.dx = dx / d
      g.dz = dz / d
    }
    g.tx = g.x = nextX
    g.tz = g.z = nextZ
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
      const rival = nearest(nearCoin, all)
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
  } else if (r.game === 1 || r.game === 3) {
    const target = all
      .filter((q) => q.shield <= 0 && dist(g, q) < 2.5)
      .reduce((best, q) => (!best || dist(g, q) < dist(g, best) ? q : best), null)
    if (target) nudge(target, r.game === 3 ? 5.2 : 5.8, 1.3)
  } else {
    for (const target of all) {
      if (target.shield <= 0 && dist(g, target) < 2.6) nudge(target, 5.4, 1.3)
    }
  }
  g.cool = g.maxCool
  if (g.charges !== null) g.charges--
  g.reveal = 1.15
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
    if (p.bot) {
      if (multipleBots) reactions.set(p, { wait: 0 })
      else reactions.delete(p)
    }
    p.ghost = p.bot ? null : makeGhost(room.game, p)
    if (!overtime) p.coins = 0
    if (ids.length === 2) p.z = 0
    if (overtime) {
      const angle = (Math.PI * 2 * (idx - 1)) / ids.length
      p.x = Math.cos(angle) * 3.5
      p.z = Math.sin(angle) * 3.5
    }
  }
  if (room.game === 3) {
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
  if (type === 'use' && p.ball && !lobby) {
    r.arena.shots.push({ x: p.x, z: p.z, vx: p.dx * 14.5, vz: p.dz * 14.5, owner: p.id })
    p.cool = 0.5
    p.ball = false
  } else if (p.y > 0) return
  else if (type === 'jump' && (lobby || r.game === 0 || r.game === 3)) {
    p.vy = 6
    p.cool = 0.42
  } else if (type === 'dive' && !lobby && (r.game === 1 || r.game === 2)) {
    p.vx = p.dx * 13
    p.vz = p.dz * 13
    p.cool = 1.15
  } else if (type === 'use' && (lobby || r.game > 0)) {
    if (r.game === 3) {
      if (p.pushWait > 0) return
      p.pushWait = 2
      p.cool = 0.12
    } else p.cool = 2
    for (const other of r.players)
      if (other !== p && other.active && dist(p, other) < 2.05 && other.shield <= 0) {
        const d = dist(p, other) || 1
        other.vx = (10 * (other.x - p.x)) / d
        other.vz = (10 * (other.z - p.z)) / d
        other.shield = 1
        if (!lobby) p.pushes++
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
function nearest(p, items) {
  return items.reduce((best, c) => (!best || dist(p, c) < dist(p, best) ? c : best), null)
}
// Private per-attempt decision timers. Keep steering toward the last observed target
// between decisions. A single practice bot retains its original immediate response.
const reactions = new WeakMap()
function readyToDecide(r, p, dt) {
  const state = reactions.get(p)
  if (!state) return true
  if (r.game === 1 && state.wave !== r.arena.wave) {
    state.wave = r.arena.wave
    // Plaza bots read each new tile pattern once. Parcels and the arm need repeated checks.
    state.wait = 0.4 + r.botRandom() * 2.5
    state.goal = null
    p.input = {}
  }
  state.wait -= dt
  if (state.wait > 0) {
    if (state.goal) steer(p, state.goal)
    return false
  }
  if (r.game === 3) state.wait = 0.09 + r.botRandom() * 0.32
  else if (r.game === 2) state.wait = 0.25 + r.botRandom() * 0.82
  return true
}
function steer(p, goal) {
  p.input = goal && dist(p, goal) > 0.32 ? { x: (goal.x - p.x) * 0.42, z: (goal.z - p.z) * 0.42 } : {}
}
export function simulate(r, dt) {
  const all = r.players.filter(live),
    a = r.arena
  for (const p of all) {
    if (p.bot && r.phase === 'play' && readyToDecide(r, p, dt)) {
      let goals
      if (r.game === 0) goals = a.coins.filter((c) => !c.delay)
      else if (r.game === 3) {
        const radius = Math.hypot(p.x, p.z) || 1
        goals = [{ x: (2.7 * p.x) / radius, z: (2.7 * p.z) / radius }]
        const ahead = a.angle + a.speed * 0.26
        if (a.speed && !p.y && Math.abs(p.x * Math.sin(ahead) - p.z * Math.cos(ahead)) < 0.55)
          action(r, p, 'jump')
      } else if (r.game === 1) goals = grid.filter((c, i) => a.tiles[i] === a.target)
      else {
        goals = grid.filter((_, i) => !a.drops.some((d) => d.cell === i && d.remaining > -220))
        if (!goals.length) {
          let bestIdx = 0
          let bestRem = -Infinity
          for (let i = 0; i < 15; i++) {
            const drop = a.drops.find((d) => d.cell === i && d.remaining > 0)
            const rem = drop ? drop.remaining : Infinity
            if (rem > bestRem) {
              bestRem = rem
              bestIdx = i
            }
          }
          goals = [grid[bestIdx]]
        }
      }
      const goal = nearest(p, goals)
      const memory = reactions.get(p)
      if (memory) memory.goal = goal
      steer(p, goal)
      if (r.game === 0 && p.ball && (p.stun || 0) <= 0 && p.cool <= 0) {
        const target = all.find((q) => {
          if (q === p || q.shield > 0 || (q.stun || 0) > 0) return false
          const d = dist(p, q)
          return d > 0.5 && d < 6.5 && ((q.x - p.x) * p.dx + (q.z - p.z) * p.dz) / d > 0.85
        })
        if (target) action(r, p, 'use')
      }
    }
    move(p, dt)
  }
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) collision(all[i], all[j])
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
  if (r.phase === 'lobby') return
  for (const p of r.players) {
    if (p.active || p.bot || !p.ghost) continue
    const g = p.ghost
    g.cool = Math.max(0, g.cool - dt)
    g.reveal = Math.max(0, g.reveal - dt)
    const dx = g.tx - g.x,
      dz = g.tz - g.z
    const d = Math.hypot(dx, dz)
    if (d > 0.04) {
      const step = Math.min(d, 12 * dt)
      g.dx = dx / d
      g.dz = dz / d
      g.x = clamp(g.x + g.dx * step, 7.13)
      g.z = clamp(g.z + g.dz * step, 4.14)
    }
  }
  if (a.ghostFx?.length) {
    for (const fx of a.ghostFx) fx.ttl -= dt
    a.ghostFx = a.ghostFx.filter((fx) => fx.ttl > 0)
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
    if (a.overtime && leaders(r).length === 1) return leaders(r)
  } else if (r.game === 3) {
    a.elapsed += dt
    if (a.outcome) {
      a.finishIn -= dt * 1000
      if (a.finishIn <= 0) return a.outcome
      return
    }
    const reverse = a.overtime ? 4.5 : 12
    const pace = (a.overtime ? 1.65 : 1.04) + a.elapsed * 0.064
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
    const survivors = all.filter(live)
    if (survivors.length < 2) {
      a.outcome = survivors.length ? survivors : all
      a.speed = 0
      a.finishIn = 550
    }
  } else if (r.game === 1) {
    a.closing -= dt * 1000
    if (!a.closed && a.closing <= 0) {
      a.closed = true
      for (const p of all) p.active = a.tiles[cell(p)] === a.target
      const remaining = all.filter(live)
      if (remaining.length < 2) a.outcome = remaining.length ? remaining : all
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
    const remaining = all.filter(live)
    if (remaining.length < 2) {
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
  return r.game === 0 ? all.filter((p) => p.coins === Math.max(...all.map((q) => q.coins))) : all
}
