function spawn(r, all, radius) {
  const a = r.arena
  a.points = {}
  a.botPace = {}
  all.forEach((p, i) => {
    const angle = (2 * Math.PI * i) / all.length + Math.PI / 4
    p.x = radius * Math.cos(angle)
    p.z = radius * Math.sin(angle)
    a.points[p.id] = 0
    if (p.bot) a.botPace[p.id] = 0.7 + 0.3 * (r.botRandom ?? Math.random)()
  })
}

function leaders(r, all) {
  const { points } = r.arena
  const best = Math.max(...all.map((p) => points[p.id]))
  return all.filter((p) => points[p.id] === best)
}

function steer(p, x, z, speed = 1) {
  const d = Math.max(0.35, Math.hypot(x - p.x, z - p.z))
  p.input = { x: (speed * (x - p.x)) / d, z: (speed * (z - p.z)) / d }
}

function speed(r, p) {
  const pace = { easy: 0.56, normal: 0.76, hard: 0.91, 'very-hard': 1 }[r.config?.botDifficulty] ?? 0.76
  return pace * (r.arena.botPace[p.id] ?? 1)
}

const KING_AMP_X = 4.65
const KING_AMP_Z = 2.38

function zoneCurve(u, seed) {
  const { dir = 1, phaseX = 0, phaseZ = 0 } = seed || {}
  const s = u * dir
  // Multi-harmonic Lissajous figure-8 stays inside |x| <= 4.65, |z| <= 2.38.
  const x = KING_AMP_X * (0.78 * Math.sin(s + phaseX) + 0.22 * Math.sin(2 * s + phaseX * 0.5 + 0.7))
  const z = KING_AMP_Z * (0.76 * Math.sin(2 * s + phaseZ) + 0.24 * Math.cos(3 * s + phaseZ * 0.6))
  const dxdu =
    dir * KING_AMP_X * (0.78 * Math.cos(s + phaseX) + 0.44 * Math.cos(2 * s + phaseX * 0.5 + 0.7))
  const dzdu =
    dir * KING_AMP_Z * (1.52 * Math.cos(2 * s + phaseZ) - 0.72 * Math.sin(3 * s + phaseZ * 0.6))
  return { x, z, dxdu, dzdu }
}

function kingSpeed(a) {
  if (a.overtime) return 3.6 + Math.min(1, a.elapsed / 8) * 1.1
  return 2.8 + Math.min(1, a.elapsed / 22) * 1.4
}

function syncZone(a) {
  const c = zoneCurve(a.zonePhase || 0, a.zoneSeed)
  const targetSpeed = kingSpeed(a)
  const rate = targetSpeed / Math.max(1.5, Math.hypot(c.dxdu, c.dzdu))
  a.zone = {
    x: Number(c.x.toFixed(3)),
    z: Number(c.z.toFixed(3)),
    vx: Number((c.dxdu * rate).toFixed(3)),
    vz: Number((c.dzdu * rate).toFixed(3)),
  }
  return c
}

const king = {
  leaders,
  input: () => false,
  setup(r, all) {
    spawn(r, all, 4.2)
    const a = r.arena
    const rand = r.random ?? Math.random
    a.radius = a.overtime ? 1.12 : 1.72
    a.zoneSeed = {
      dir: rand() < 0.5 ? 1 : -1,
      phaseX: rand() * Math.PI * 2,
      phaseZ: rand() * Math.PI * 2,
    }
    a.zonePhase = 0
    syncZone(a)
  },
  bot(r, p, dt, action) {
    const z = r.arena.zone || { x: 0, z: 0, vx: 0, vz: 0 }
    const leadX = Math.max(-4.7, Math.min(4.7, z.x + (z.vx || 0) * 0.35))
    const leadZ = Math.max(-2.45, Math.min(2.45, z.z + (z.vz || 0) * 0.35))
    steer(p, leadX, leadZ, speed(r, p))
    if (
      r.players.some(
        (q) => q.active && p !== q && Math.hypot(q.x - p.x, q.z - p.z) < 1.9 && q.shield <= 0,
      )
    )
      action(r, p, 'use')
  },
  tick(r, all, dt) {
    const a = r.arena
    if (!a.zoneSeed) a.zoneSeed = { dir: 1, phaseX: 0, phaseZ: 0 }
    if (a.zonePhase == null) a.zonePhase = 0
    if (dt > 0) {
      const c = zoneCurve(a.zonePhase, a.zoneSeed)
      a.zonePhase += (kingSpeed(a) * dt) / Math.max(1.5, Math.hypot(c.dxdu, c.dzdu))
    }
    syncZone(a)
    for (const p of all)
      if (Math.hypot(p.x - a.zone.x, p.z - a.zone.z) <= a.radius) a.points[p.id] += Math.round(dt * 1000)
  },
}

// Only published beats exist. There is no future sequence to infer from a snapshot.
const pads = [
  { x: 0, z: -3.05 },
  { x: 4.35, z: 0 },
  { x: 0, z: 3.05 },
  { x: -4.35, z: 0 },
]
const music = {
  leaders,
  input: () => false,
  setup(r, all) {
    spawn(r, all, 1.35)
    Object.assign(r.arena, {
      pads,
      notes: [],
      bar: -1,
      flash: -1,
      progress: {},
      lastPad: {},
      miss: {},
      lastHit: {},
      padHits: pads.map(() => -1),
      padPress: pads.map(() => null),
      stepEvent: null,
      stepSeq: 0,
      lastMissPad: null,
    })
  },
  bot(r, p) {
    const a = r.arena
    const next = a.notes[a.progress[p.id]]
    const pace = speed(r, p)
    if (a.flash >= 0 || next === undefined) steer(p, 0, 0, pace)
    else if (a.elapsed < a.resume[p.id]) p.input = {}
    else steer(p, pads[next].x, pads[next].z, pace)
  },
  tick(r, all) {
    const a = r.arena
    const bar = a.overtime ? 0 : Math.min(2, Math.floor(a.elapsed / 8))
    if (a.bar !== bar) {
      a.bar = bar
      a.notes = []
      a.resume = {}
      a.miss = {}
      for (const p of all) a.progress[p.id] = 0
    }
    const length = a.overtime ? 4 : 2 + bar
    const beat = Math.floor((a.elapsed - bar * 8) / (a.overtime ? 0.45 : 0.6))
    while (a.notes.length < length && a.notes.length <= beat) {
      const last = a.notes.at(-1)
      const n = Math.floor(r.random() * (last === undefined ? 4 : 3))
      a.notes.push(n >= last ? n + 1 : n)
    }
    a.flash = beat < length ? a.notes.at(-1) : -1
    for (const p of all) {
      const pad = pads.findIndex((c) => Math.hypot(p.x - c.x, p.z - c.z) <= 0.95)
      const last = a.lastPad[p.id]
      a.lastPad[p.id] = pad
      const step = a.progress[p.id]
      if (pad < 0 || a.flash >= 0 || step >= length || last === pad || (p.stun || 0) > 0) continue
      if (a.notes[step] === pad) {
        if (p.bot) a.resume[p.id] = a.elapsed + 1.25 * (1 - speed(r, p))
        const nextStep = step + 1
        a.progress[p.id] = nextStep
        a.points[p.id] += nextStep === length ? 2 : 1
        a.lastHit[p.id] = { id: p.id, pad, at: a.elapsed }
        a.padHits[pad] = a.elapsed
        a.stepSeq = (a.stepSeq || 0) + 1
        a.padPress[pad] = { at: a.elapsed, ok: true, color: p.color, seq: a.stepSeq }
        a.stepEvent = {
          id: p.id,
          pad,
          ok: true,
          step: nextStep,
          total: length,
          at: a.elapsed,
          seq: a.stepSeq,
        }
      } else {
        a.progress[p.id] = 0
        a.miss[p.id] = a.elapsed + 0.55
        a.lastMissPad = { pad, at: a.elapsed, id: p.id }
        a.stepSeq = (a.stepSeq || 0) + 1
        a.padPress[pad] = { at: a.elapsed, ok: false, color: p.color, seq: a.stepSeq }
        a.stepEvent = {
          id: p.id,
          pad,
          ok: false,
          step: 0,
          total: length,
          at: a.elapsed,
          seq: a.stepSeq,
        }
        p.stun = Math.max(p.stun || 0, 0.35)
        if (p.bot) a.resume[p.id] = a.elapsed + 0.55
      }
    }
  },
}

// Four raised miniature city blocks leave a 3x3 street grid (outer ring + central cross avenue).
const BLOCKS = [
  { x: -3.6, z: -1.55, hx: 1.6, hz: 0.75 },
  { x: 3.6, z: -1.55, hx: 1.6, hz: 0.75 },
  { x: -3.6, z: 1.55, hx: 1.6, hz: 0.75 },
  { x: 3.6, z: 1.55, hx: 1.6, hz: 0.75 },
]

const PLOTS = [
  { x: -6.0, z: -3.2 },
  { x: 0, z: -3.2 },
  { x: 6.0, z: -3.2 },
  { x: -6.0, z: 3.2 },
  { x: 0, z: 3.2 },
  { x: 6.0, z: 3.2 },
]

const STREET_X = [-6.0, 0, 6.0]
const STREET_Z = [-3.2, 0, 3.2]

const STARTS = [
  { x: -1.15, z: -3.2, dx: 1, dz: 0, plot: 5 },
  { x: 1.15, z: -3.2, dx: -1, dz: 0, plot: 3 },
  { x: -1.15, z: 3.2, dx: 1, dz: 0, plot: 2 },
  { x: 1.15, z: 3.2, dx: -1, dz: 0, plot: 0 },
]

const PLAYER_PAD = 0.42
const CART_PAD = 0.34
const CART_OFFSET = 0.85
const CART_MAX_TETHER = 1.25
const DELIVER_RADIUS = 1.25

function resolveBlocks(entity, pad, maxX = 7.13, maxZ = 4.14) {
  for (const b of BLOCKS) {
    const hx = b.hx + pad
    const hz = b.hz + pad
    const dx = entity.x - b.x
    const dz = entity.z - b.z
    const ox = hx - Math.abs(dx)
    const oz = hz - Math.abs(dz)
    if (ox > 0 && oz > 0) {
      if (ox < oz) {
        entity.x = b.x + (dx < 0 ? -hx : hx)
        if (entity.vx && Math.sign(entity.vx) !== Math.sign(dx || 1)) entity.vx = 0
      } else {
        entity.z = b.z + (dz < 0 ? -hz : hz)
        if (entity.vz && Math.sign(entity.vz) !== Math.sign(dz || 1)) entity.vz = 0
      }
    }
  }
  entity.x = Math.max(-maxX, Math.min(maxX, entity.x))
  entity.z = Math.max(-maxZ, Math.min(maxZ, entity.z))
}

function segmentHitsBox(x0, z0, x1, z1, b, pad) {
  const minX = b.x - b.hx - pad
  const maxX = b.x + b.hx + pad
  const minZ = b.z - b.hz - pad
  const maxZ = b.z + b.hz + pad
  const dx = x1 - x0
  const dz = z1 - z0
  let t0 = 0
  let t1 = 1
  for (const [p, q] of [
    [-dx, x0 - minX],
    [dx, maxX - x0],
    [-dz, z0 - minZ],
    [dz, maxZ - z0],
  ]) {
    if (p === 0) {
      if (q < 0) return false
    } else {
      const r = q / p
      if (p < 0) {
        if (r > t1) return false
        if (r > t0) t0 = r
      } else {
        if (r < t0) return false
        if (r < t1) t1 = r
      }
    }
  }
  return true
}

function segmentClear(x0, z0, x1, z1, pad = 0.5) {
  return !BLOCKS.some((b) => segmentHitsBox(x0, z0, x1, z1, b, pad))
}

function nearestCoord(val, coords) {
  return coords.reduce((best, c) => (Math.abs(c - val) < Math.abs(best - val) ? c : best), coords[0])
}

function nextStreetWaypoint(px, pz, gx, gz) {
  if (segmentClear(px, pz, gx, gz, PLAYER_PAD + 0.04)) return { x: gx, z: gz }
  const cx = nearestCoord(px, STREET_X)
  const rz = nearestCoord(pz, STREET_Z)
  const onCol = Math.abs(px - cx) <= 0.28
  const onRow = Math.abs(pz - rz) <= 0.28
  if (onCol && onRow) {
    if (Math.abs(gx - cx) >= Math.abs(gz - rz)) return { x: gx, z: rz }
    return { x: cx, z: gz }
  }
  if (onCol) return { x: cx, z: gz }
  if (onRow) return { x: gx, z: rz }
  return Math.abs(px - cx) <= Math.abs(pz - rz) ? { x: cx, z: pz } : { x: px, z: rz }
}

function pickNextPlot(r, prevPlot) {
  const prev = PLOTS[prevPlot] || { x: 0, z: 0 }
  const rand = r.random ?? Math.random
  const far = []
  const distant = []
  const fallback = []
  PLOTS.forEach((pt, idx) => {
    if (idx === prevPlot) return
    const manhattan = Math.abs(pt.x - prev.x) + Math.abs(pt.z - prev.z)
    fallback.push(idx)
    if (manhattan >= 6) distant.push(idx)
    if (manhattan >= 10) far.push(idx)
  })
  const pool = far.length ? far : distant.length ? distant : fallback
  return pool[Math.floor(rand() * pool.length)]
}

function updateCart(load, p, dt) {
  const dirLen = Math.hypot(p.dx || 0, p.dz || 0)
  const fx = dirLen > 0.01 ? p.dx / dirLen : 1
  const fz = dirLen > 0.01 ? p.dz / dirLen : 0
  const targetX = p.x + fx * CART_OFFSET
  const targetZ = p.z + fz * CART_OFFSET
  const alpha = Math.min(1, 1 - Math.exp(-12 * Math.max(dt || 0, 0.016)))
  load.x += (targetX - load.x) * alpha
  load.z += (targetZ - load.z) * alpha
  const dx = load.x - p.x
  const dz = load.z - p.z
  const dist = Math.hypot(dx, dz)
  if (dist > CART_MAX_TETHER) {
    load.x = p.x + (dx / dist) * CART_MAX_TETHER
    load.z = p.z + (dz / dist) * CART_MAX_TETHER
  }
  resolveBlocks(load, CART_PAD, 6.9, 3.95)
  load.fx = Number(fx.toFixed(3))
  load.fz = Number(fz.toFixed(3))
  load.x = Number(load.x.toFixed(3))
  load.z = Number(load.z.toFixed(3))
}

function deliverLoad(r, a, p, load) {
  const goalDist = Math.hypot(load.x - load.goalX, load.z - load.goalZ)
  const playerDist = Math.hypot(p.x - load.goalX, p.z - load.goalZ)
  if (goalDist >= DELIVER_RADIUS && playerDist >= DELIVER_RADIUS) return false
  const prevPlot = load.plot
  a.points[p.id]++
  load.deliveries = (load.deliveries || 0) + 1
  const existing = a.built.find((h) => h.plot === prevPlot)
  if (existing) {
    existing.color = p.color
    existing.at = a.elapsed
  } else {
    a.built.push({ plot: prevPlot, color: p.color, at: a.elapsed })
  }
  load.plot = pickNextPlot(r, prevPlot)
  load.goalX = PLOTS[load.plot].x
  load.goalZ = PLOTS[load.plot].z
  load.deliveredAt = a.elapsed
  return true
}

const works = {
  BLOCKS,
  PLOTS,
  leaders,
  input(r, p, m) {
    if (m?.kind !== 'use' || (r.phase && r.phase !== 'play') || !p.active || (p.stun || 0) > 0)
      return false
    const a = r.arena
    const load = a.loads?.[p.id]
    if (!load || (a.shoves?.[p.id] ?? 0) > a.elapsed) return false
    const dirLen = Math.hypot(p.dx || 0, p.dz || 0)
    const fx = dirLen > 0.01 ? p.dx / dirLen : 1
    const fz = dirLen > 0.01 ? p.dz / dirLen : 0
    const burst = 11.5
    p.vx = (p.vx || 0) * 0.25 + fx * burst
    p.vz = (p.vz || 0) * 0.25 + fz * burst
    p.dx = fx
    p.dz = fz
    a.shoves[p.id] = a.elapsed + 1.8
    load.shoveAt = a.elapsed
    return true
  },
  setup(r, all) {
    spawn(r, all, 0)
    const a = r.arena
    a.loads = {}
    a.shoves = {}
    a.built = []
    all.forEach((p, i) => {
      const start = STARTS[i % STARTS.length]
      p.x = start.x
      p.z = start.z
      p.dx = start.dx
      p.dz = start.dz
      p.vx = 0
      p.vz = 0
      const goal = PLOTS[start.plot]
      a.loads[p.id] = {
        x: Number((p.x + p.dx * CART_OFFSET).toFixed(3)),
        z: Number((p.z + p.dz * CART_OFFSET).toFixed(3)),
        fx: p.dx,
        fz: p.dz,
        plot: start.plot,
        goalX: goal.x,
        goalZ: goal.z,
        color: p.color,
        deliveries: 0,
        shoveAt: null,
      }
      a.shoves[p.id] = 0
    })
  },
  bot(r, p, dt, action) {
    const a = r.arena
    const load = a.loads[p.id]
    if (!load) return
    const wp = nextStreetWaypoint(p.x, p.z, load.goalX, load.goalZ)
    steer(p, wp.x, wp.z, speed(r, p))
    if ((a.shoves?.[p.id] ?? 0) <= a.elapsed) {
      const dx = wp.x - p.x
      const dz = wp.z - p.z
      const dist = Math.hypot(dx, dz)
      if (dist > 2.2 && segmentClear(p.x, p.z, wp.x, wp.z, 0.5)) {
        const fx = p.dx || 0
        const fz = p.dz || 0
        const fLen = Math.hypot(fx, fz)
        if (fLen > 0.01 && (fx * dx + fz * dz) / (dist * fLen) > 0.85) action?.(r, p, 'use')
      }
    }
  },
  tick(r, all, dt = 0.033) {
    const a = r.arena
    if (!a.built) a.built = []
    for (const p of all) {
      resolveBlocks(p, PLAYER_PAD)
      const load = a.loads[p.id]
      if (!load) continue
      updateCart(load, p, dt)
      deliverLoad(r, a, p, load)
    }
  },
}

export const park = { 5: king, 6: music, 7: works }
