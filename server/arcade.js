const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
const pick = (r, items) => items[Math.floor(r.random() * items.length)]
const valid = (p, m) =>
  p.active &&
  Number.isFinite(m.x) &&
  Number.isFinite(m.z) &&
  Math.abs(m.x) <= 7.2 &&
  Math.abs(m.z) <= 4.2
const live = (r, all) => all
const skill = (r) => ({ easy: 0, normal: 1, hard: 2, 'very-hard': 3 })[r.config?.botDifficulty] ?? 1
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

const WARN_LEAD = 0.5
const BOOST_DURATION = 1.1
const BOOST_COOLDOWN = 2.4
const BOOST_SPEED = 2.6
const PUFF_DURATION = 0.75
const BIG_FIRE_CHANCE = 0.25

const FOUNTAIN_RADIUS = 1.05
const FOUNTAIN_BOUNCE = 8.5
const FOUNTAIN_COOLDOWN = 0.35
const KIOSK_HALF = 0.68
const KIOSKS = [
  { x: -3.3, z: -1.85 },
  { x: 3.3, z: -1.85 },
  { x: -3.3, z: 1.85 },
  { x: 3.3, z: 1.85 },
]

const BOOST_PADS = [
  { x: -5.35, z: 0 },
  { x: 5.35, z: 0 },
  { x: 0, z: -2.95 },
  { x: 0, z: 2.95 },
]

function separateBombObstacles(a, p, applyBounce) {
  const d = Math.hypot(p.x, p.z)
  if (d < FOUNTAIN_RADIUS) {
    const nx = d > 1e-6 ? p.x / d : 1
    const nz = d > 1e-6 ? p.z / d : 0
    p.x = nx * FOUNTAIN_RADIUS
    p.z = nz * FOUNTAIN_RADIUS
    if (applyBounce && a.elapsed >= (a.bounceCool[p.id] || 0)) {
      p.vx = nx * FOUNTAIN_BOUNCE
      p.vz = nz * FOUNTAIN_BOUNCE
      a.bounceCool[p.id] = a.elapsed + FOUNTAIN_COOLDOWN
    }
  }
  for (const k of KIOSKS) {
    const dx = p.x - k.x
    const dz = p.z - k.z
    const ox = KIOSK_HALF - Math.abs(dx)
    const oz = KIOSK_HALF - Math.abs(dz)
    if (ox > 0 && oz > 0) {
      if (ox <= oz) p.x = k.x + (dx < 0 ? -KIOSK_HALF : KIOSK_HALF)
      else p.z = k.z + (dz < 0 ? -KIOSK_HALF : KIOSK_HALF)
    }
  }
  p.x = clamp(p.x, -7.13, 7.13)
  p.z = clamp(p.z, -4.14, 4.14)
}

function headTo(p, goal) {
  const d = Math.max(1, distance(p, goal))
  p.input = { x: (goal.x - p.x) / d, z: (goal.z - p.z) / d }
}

function edgeHit(tx, tz, ux, uz, hx, hz) {
  const txEdge = ux > 0 ? (-hx - tx) / ux : ux < 0 ? (hx - tx) / ux : -Infinity
  const tzEdge = uz > 0 ? (-hz - tz) / uz : uz < 0 ? (hz - tz) / uz : -Infinity
  const t = Math.max(txEdge, tzEdge)
  return { x: tx + ux * t, z: tz + uz * t }
}

function queueShot(a, x, z, vx, vz, edgeX, edgeZ) {
  a.warn.push({
    x,
    z,
    vx,
    vz,
    edgeX,
    edgeZ,
    at: a.elapsed,
    fireAt: a.elapsed + WARN_LEAD,
  })
}

const flight = {
  setup(r) {
    Object.assign(r.arena, { air: [], warn: [], launchAt: 0.6, aim: [], wave: 0 })
  },
  input(r, p, m) {
    if (!valid(p, m)) return
    r.arena.aim[p.color] = { x: m.x, z: m.z }
  },
  before(r, p) {
    const target = r.arena.aim[p.color]
    if (target) headTo(p, target)
  },
  bot(r, p) {
    const a = r.arena
    const horizon = 0.3 + 0.1 * skill(r)
    let x = -p.x * 0.22,
      z = -p.z * 0.22
    const dodge = (shot, isWarn) => {
      const speedSq = Math.max(0.01, shot.vx * shot.vx + shot.vz * shot.vz)
      const relX = p.x - shot.x
      const relZ = p.z - shot.z
      const proj = (relX * shot.vx + relZ * shot.vz) / speedSq
      if (proj < -0.25 || proj > (isWarn ? 2.4 : horizon + 0.75)) return
      const cx = shot.x + shot.vx * Math.max(0, proj)
      const cz = shot.z + shot.vz * Math.max(0, proj)
      const dx = p.x - cx
      const dz = p.z - cz
      const d = Math.hypot(dx, dz)
      const reach = isWarn ? 1.85 : 2.35
      if (d < reach) {
        const len = Math.sqrt(speedSq)
        const nx = d < 0.08 ? -shot.vz / len : dx / d
        const nz = d < 0.08 ? shot.vx / len : dz / d
        const weight = isWarn ? 2.2 : 3.2
        const push = weight / Math.max(0.18, d * d)
        x += nx * push
        z += nz * push
      }
    }
    for (const shot of a.air) dodge(shot, false)
    for (const shot of a.warn || []) dodge(shot, true)
    p.input = { x, z }
  },
  tick(r, all, dt) {
    const a = r.arena
    if (!a.warn) a.warn = []
    if (a.elapsed >= a.launchAt && all.length) {
      const wave = ++a.wave
      const sign = r.random() < 0.5 ? 1 : -1
      const speed = (a.overtime ? 6.6 : 4.4) + Math.min(2, a.elapsed * 0.1)
      const target = pick(r, all)
      const diagonal = (a.overtime || a.elapsed >= 10) && wave % 4 === 0
      if (diagonal) {
        const dirs = [
          [Math.SQRT1_2 * sign, Math.SQRT1_2],
          [-Math.SQRT1_2 * sign, Math.SQRT1_2],
        ]
        if (a.overtime) dirs.push([Math.SQRT1_2 * sign, -Math.SQRT1_2])
        for (const [ux, uz] of dirs) {
          const spawn = edgeHit(target.x, target.z, ux, uz, 8.6, 5.6)
          const edge = edgeHit(target.x, target.z, ux, uz, 7.4, 4.4)
          queueShot(a, spawn.x, spawn.z, ux * speed, uz * speed, edge.x, edge.z)
        }
      } else {
        const vertical = wave % 3 === 0
        const count = a.overtime ? 3 : 1 + Math.min(2, Math.floor(a.elapsed / 7))
        for (let i = 0; i < count; i++) {
          const offset = [0, 1.55, -1.55][i]
          const axis = (vertical ? target.x : target.z) + offset
          if (Math.abs(axis) > (vertical ? 7.13 : 4.14)) continue
          if (vertical) queueShot(a, axis, -5.8 * sign, 0, speed * sign, axis, -4.4 * sign)
          else queueShot(a, -8.8 * sign, axis, speed * sign, 0, -7.4 * sign, axis)
        }
      }
      a.launchAt = a.elapsed + (a.overtime ? 0.48 : Math.max(0.55, 1.05 - a.elapsed * 0.032))
    }
    if (a.warn.length) {
      const pending = []
      for (const w of a.warn) {
        if (a.elapsed >= w.fireAt) a.air.push({ x: w.x, z: w.z, vx: w.vx, vz: w.vz })
        else pending.push(w)
      }
      a.warn = pending
    }
    for (const shot of a.air) {
      shot.x += shot.vx * dt
      shot.z += shot.vz * dt
      for (const p of all) if (distance(p, shot) < 0.61) p.active = false
    }
    a.air = a.air.filter((s) => Math.abs(s.x) < 9.2 && Math.abs(s.z) < 6.2)
    const left = all.filter((p) => p.active)
    if (left.length <= 1 && left.length < all.length) return left.length ? left : all
  },
  leaders: live,
}

function fuseFor(count, overtime) {
  if (overtime) return 2.75
  if (count >= 4) return 6.7
  if (count === 3) return 5.2
  if (count === 2) return 4.0
  return 6.7
}

function arm(r, all) {
  const a = r.arena
  a.carrier = pick(r, all).id
  a.burstAt = a.elapsed + fuseFor(all.length, a.overtime)
  a.unlockAt = a.elapsed + 0.48
}

function pass(r, p, q) {
  const a = r.arena
  if (a.carrier !== p.id || !p.active || !q.active || a.elapsed < a.unlockAt || a.elapsed >= a.burstAt)
    return
  a.carrier = q.id
  a.unlockAt = a.elapsed + 1
  q.shield = Math.max(q.shield, 1)
  a.pop = { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, at: a.elapsed, kind: 'pass' }
}

const bomb = {
  setup(r, all) {
    const a = r.arena
    a.boosts = BOOST_PADS.map((b) => ({ x: b.x, z: b.z, readyAt: 0 }))
    a.boosted = {}
    a.bounceCool = {}
    a.pop = null
    for (const p of all) separateBombObstacles(a, p, false)
    arm(r, all)
    if (all.length === 1) a.bin = { x: 5.2, z: 2.7 }
  },
  pushed: pass,
  bot(r, p, dt, action) {
    const a = r.arena
    const opponents = r.players.filter((q) => q.active && q !== p)
    const chasing = a.carrier === p.id
    const target = chasing
      ? opponents.sort((u, v) => distance(u, p) - distance(v, p))[0]
      : opponents.find((q) => q.id === a.carrier)
    if (!target) return
    let ix, iz
    if (chasing) {
      const td = Math.max(1, distance(p, target))
      ix = (target.x - p.x) / td
      iz = (target.z - p.z) / td
      if (distance(p, target) < 2 && a.elapsed >= a.unlockAt) action(r, p, 'use')
    } else {
      const dx = p.x - target.x,
        dz = p.z - target.z
      ix = Math.sign(dx) - p.x * 0.14 + Math.sin(a.elapsed * 2)
      iz = Math.sign(dz) - p.z * 0.24 + Math.cos(a.elapsed * 2)
    }
    const isBoosted = a.elapsed < (a.boosted?.[p.id] || 0)
    if (!isBoosted && a.boosts?.length) {
      const botToTarget = distance(p, target)
      let bestPad = null
      let bestDist = chasing ? 3.2 : 3.6
      for (const pad of a.boosts) {
        if (a.elapsed < pad.readyAt) continue
        const pd = distance(p, pad)
        if (pd >= bestDist) continue
        if (chasing) {
          const toPad = Math.max(0.01, pd)
          const align = (ix * (pad.x - p.x) + iz * (pad.z - p.z)) / toPad
          if (align > 0.15 || pd < botToTarget * 0.8) {
            bestDist = pd
            bestPad = pad
          }
        } else if (distance(pad, target) > botToTarget * 0.85) {
          bestDist = pd
          bestPad = pad
        }
      }
      if (bestPad) {
        const pd = Math.max(0.01, bestDist)
        ix += ((bestPad.x - p.x) / pd) * 1.35
        iz += ((bestPad.z - p.z) / pd) * 1.35
      }
    }
    // Steer smoothly around the central fountain and 4 kiosk pillars.
    const steerAway = (ox, oz, clearDist, weight) => {
      const dx = p.x - ox
      const dz = p.z - oz
      const d = Math.hypot(dx, dz)
      if (d >= clearDist) return
      const nx = d > 1e-4 ? dx / d : 1
      const nz = d > 1e-4 ? dz / d : 0
      const strength = weight * (1 - d / clearDist)
      const side = ix * -nz + iz * nx >= 0 ? 1 : -1
      ix += (nx + -nz * side * 0.7) * strength
      iz += (nz + nx * side * 0.7) * strength
    }
    steerAway(0, 0, FOUNTAIN_RADIUS + 0.95, 2.8)
    for (const k of KIOSKS) {
      const cx = clamp(p.x, k.x - KIOSK_HALF, k.x + KIOSK_HALF)
      const cz = clamp(p.z, k.z - KIOSK_HALF, k.z + KIOSK_HALF)
      steerAway(cx, cz, 0.9, 2.4)
    }
    p.input = { x: ix, z: iz }
  },
  tick(r, all, dt) {
    const a = r.arena
    if (!all.length) return []
    const owner = all.find((p) => p.id === a.carrier)
    if (!owner) {
      if (all.length === 1 && !a.bin) return all
      arm(r, all)
      return
    }
    if (a.elapsed >= a.burstAt) {
      a.pop = { x: owner.x, z: owner.z, at: a.elapsed, kind: 'boom' }
      owner.active = false
      const left = all.filter((p) => p !== owner)
      if (left.length <= 1) return left
      arm(r, left)
      return
    }
    if (!a.boosts) a.boosts = BOOST_PADS.map((b) => ({ x: b.x, z: b.z, readyAt: 0 }))
    if (!a.boosted) a.boosted = {}
    if (!a.bounceCool) a.bounceCool = {}
    for (const pad of a.boosts) {
      if (a.elapsed < pad.readyAt) continue
      const runner = all.find((p) => distance(p, pad) < 0.85)
      if (runner) {
        a.boosted[runner.id] = a.elapsed + BOOST_DURATION
        pad.readyAt = a.elapsed + BOOST_COOLDOWN
      }
    }
    const urgent = a.burstAt - a.elapsed < 2
    for (const p of all) {
      const { x = 0, z = 0 } = p.input || {}
      const len = Math.hypot(x, z)
      if (len <= 0) continue
      const isOwner = p === owner
      const extra =
        (isOwner ? 0.85 + (urgent ? 0.65 : 0) : 0) +
        (a.elapsed < (a.boosted[p.id] || 0) ? BOOST_SPEED : 0)
      if (extra <= 0) continue
      const step = (dt * extra) / Math.max(1, len)
      p.x = clamp(p.x + x * step, -7.13, 7.13)
      p.z = clamp(p.z + z * step, -4.14, 4.14)
    }
    for (const p of all) separateBombObstacles(a, p, true)
    if (a.bin) {
      if (distance(owner, a.bin) < 1) return [owner]
      return
    }
    const close = all.find((q) => q !== owner && distance(q, owner) < 1.02 && q.shield <= 0)
    if (close) pass(r, owner, close)
  },
  leaders: live,
}

function ignite(r, allowBig = true) {
  const a = r.arena
  const available = a.windows.filter((w) => !w.until)
  if (!available.length) return
  const w = pick(r, available)
  w.until = a.elapsed + (a.overtime ? 1.45 : 2.5)
  w.big = allowBig && r.random() < BIG_FIRE_CHANCE
}

function spray(r, p, m) {
  const a = r.arena
  if (!valid(p, m)) return
  const cursor = a.aim[p.color]
  if (!cursor) return
  cursor.x = m.x
  cursor.z = m.z
  if (m.kind !== 'click' || cursor.next > a.elapsed) return
  cursor.next = a.elapsed + 0.26
  const w = a.windows.find(
    (w) => w.until > a.elapsed && Math.abs(m.x - w.x) < 1.15 && Math.abs(m.z - w.z) < 1.05,
  )
  if (!w) return
  const pts = w.big ? 2 : 1
  w.until = 0
  w.big = false
  cursor.points += pts
  if (!a.puffs) a.puffs = []
  a.puffs.push({ x: w.x, z: w.z, until: a.elapsed + PUFF_DURATION })
}

const alarm = {
  setup(r, all) {
    const a = r.arena
    a.windows = Array.from({ length: 15 }, (_, i) => ({
      x: ((i % 5) - 2) * 2.65,
      z: (Math.floor(i / 5) - 1) * 2.55,
      until: 0,
      big: false,
    }))
    a.aim = []
    a.puffs = []
    for (const p of all)
      a.aim[p.color] = { x: p.x, z: p.z, next: 0, points: 0, think: 0.8 + p.color * 0.12 }
    a.nextFire = 0.55
    for (let i = 0; i < 3; i++) ignite(r, false)
  },
  input: spray,
  bot(r, p) {
    const a = r.arena
    const cursor = a.aim[p.color]
    if (cursor.think > a.elapsed) return
    cursor.think = a.elapsed + 0.96 - skill(r) * 0.17 + r.random() * 0.54
    const lit = a.windows.filter((w) => w.until > a.elapsed)
    if (lit.length) spray(r, p, { ...pick(r, lit), kind: 'click' })
  },
  tick(r, all) {
    const a = r.arena
    for (const w of a.windows) {
      if (w.until <= a.elapsed) {
        w.until = 0
        w.big = false
      }
    }
    if (a.puffs?.length) a.puffs = a.puffs.filter((pf) => pf.until > a.elapsed)
    if (a.elapsed >= a.nextFire) {
      ignite(r, true)
      a.nextFire = a.elapsed + (a.overtime ? 0.32 : Math.max(0.36, 0.8 - all.length * 0.1))
    }
  },
  leaders(r, all) {
    const points = (p) => r.arena.aim[p.color].points
    const best = Math.max(...all.map(points))
    return all.filter((p) => points(p) === best)
  },
}

export const arcade = { 11: flight, 12: bomb, 13: alarm }
