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
  const d = Math.max(0.5, Math.hypot(x - p.x, z - p.z))
  p.input = { x: (speed * (x - p.x)) / d, z: (speed * (z - p.z)) / d }
}

function speed(r, p) {
  const pace = { easy: 0.56, normal: 0.76, hard: 0.91, 'very-hard': 1 }[r.config?.botDifficulty] ?? 0.76
  return pace * (r.arena.botPace[p.id] ?? 1)
}

function pickZone(r, current) {
  const rand = r.random ?? Math.random
  for (let i = 0; i < 6; i++) {
    const x = Number(((rand() * 2 - 1) * 4.2).toFixed(2))
    const z = Number(((rand() * 2 - 1) * 2.2).toFixed(2))
    if (Math.hypot(x - current.x, z - current.z) >= 2.2) return { x, z }
  }
  const sx = current.x >= 0 ? -1 : 1
  const sz = current.z >= 0 ? -1 : 1
  return { x: Number((sx * 3.4).toFixed(2)), z: Number((sz * 1.6).toFixed(2)) }
}

const king = {
  leaders,
  input: () => false,
  setup(r, all) {
    spawn(r, all, 4.2)
    const a = r.arena
    a.radius = a.overtime ? 1.08 : 1.75
    a.zone = { x: 0, z: 0 }
    a.nextZone = null
    a.zoneMoves = a.overtime ? [4.5] : [8, 16]
    a.zoneIndex = 0
  },
  bot(r, p, dt, action) {
    const target = r.arena.nextZone || r.arena.zone || { x: 0, z: 0 }
    steer(p, target.x, target.z, speed(r, p))
    if (
      r.players.some(
        (q) => q.active && p !== q && Math.hypot(q.x - p.x, q.z - p.z) < 1.9 && q.shield <= 0,
      )
    )
      action(r, p, 'use')
  },
  tick(r, all, dt) {
    const a = r.arena
    if (!a.zone) a.zone = { x: 0, z: 0 }
    const moveAt = a.zoneMoves?.[a.zoneIndex]
    if (moveAt !== undefined) {
      if (!a.nextZone && a.elapsed >= moveAt - 1.5) a.nextZone = pickZone(r, a.zone)
      if (a.elapsed >= moveAt) {
        a.zone = a.nextZone || pickZone(r, a.zone)
        a.nextZone = null
        a.zoneIndex++
      }
    }
    for (const p of all)
      if (Math.hypot(p.x - a.zone.x, p.z - a.zone.z) <= a.radius) a.points[p.id] += Math.round(dt * 1000)
  },
}

// Only published beats exist. There is no future sequence to infer from a snapshot.
const pads = [
  { x: 0, z: -2.45 },
  { x: 2.6, z: 0 },
  { x: 0, z: 2.45 },
  { x: -2.6, z: 0 },
]
const music = {
  leaders,
  input: () => false,
  setup(r, all) {
    spawn(r, all, 4.2)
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
      const pad = pads.findIndex((c) => Math.hypot(p.x - c.x, p.z - c.z) <= 1)
      const last = a.lastPad[p.id]
      a.lastPad[p.id] = pad
      const step = a.progress[p.id]
      if (pad < 0 || a.flash >= 0 || step >= length || last === pad || (p.stun || 0) > 0) continue
      if (a.notes[step] === pad) {
        if (p.bot) a.resume[p.id] = a.elapsed + 1.25 * (1 - speed(r, p))
        a.progress[p.id]++
        a.points[p.id] += step + 1 === length ? 2 : 1
        a.lastHit[p.id] = { id: p.id, pad, at: a.elapsed }
        a.padHits[pad] = a.elapsed
      } else {
        a.progress[p.id] = 0
        a.miss[p.id] = a.elapsed + 0.45
        a.lastMissPad = { pad, at: a.elapsed }
        p.stun = Math.max(p.stun || 0, 0.35)
        if (p.bot) a.resume[p.id] = a.elapsed + 0.55
      }
    }
  },
}

// Each parcel has its own rail. Contact or a shove pushes the module, crossing
// the lane boost chevron nudges it ahead, and each delivery reverses direction.
function applyBoost(a, load, prevZ) {
  if (load.boostUsed) return
  const dir = Math.sign(load.goal)
  const crossed = dir * prevZ <= 0 && dir * load.z >= 0
  if (crossed || Math.abs(load.z) <= 0.45) {
    load.boostUsed = true
    load.z += dir * 0.65
    load.boostAt = a.elapsed
  }
}

function deliverLoad(a, p, load) {
  const dir = Math.sign(load.goal)
  if (dir * (load.goal - load.z) > 0.04) return false
  a.points[p.id]++
  load.z = load.goal
  load.goal = -load.goal
  load.boostUsed = false
  return true
}

const works = {
  leaders,
  input(r, p, m) {
    if (m?.kind !== 'use' || (r.phase && r.phase !== 'play') || !p.active || (p.stun || 0) > 0)
      return false
    const a = r.arena
    const load = a.loads?.[p.id]
    if (!load || (a.shoves?.[p.id] ?? 0) > a.elapsed) return false
    const dir = Math.sign(load.goal)
    const behind = dir * (load.z - p.z)
    if (Math.abs(p.x - load.x) > 0.95 || behind < 0 || behind > 1.75) return false
    const prevZ = load.z
    load.z += dir * 1.65
    a.shoves[p.id] = a.elapsed + 1.8
    load.shoveAt = a.elapsed
    if (!deliverLoad(a, p, load)) {
      applyBoost(a, load, prevZ)
      deliverLoad(a, p, load)
    }
    return true
  },
  setup(r, all) {
    spawn(r, all, 0)
    const a = r.arena
    a.loads = {}
    a.shoves = {}
    a.boosts = {}
    all.forEach((p, i) => {
      p.x = (i - (all.length - 1) / 2) * 3.45
      p.z = 3.45
      a.loads[p.id] = { x: p.x, z: 1.75, goal: -2.45, color: p.color, boostUsed: false }
      a.shoves[p.id] = 0
      a.boosts[p.id] = { x: p.x, z: 0 }
    })
  },
  bot(r, p, dt, action) {
    const a = r.arena
    const load = a.loads[p.id]
    const dir = Math.sign(load.goal)
    const behind = (load.z - p.z) * dir
    if (behind < 0.48) {
      const side = load.x + (p.x < load.x ? -1 : 1) * 1.14
      steer(p, side, load.z - dir * 1.1, speed(r, p))
    } else if (Math.abs(p.x - load.x) > 0.28) {
      steer(p, load.x, load.z - dir * 0.95, speed(r, p))
    } else {
      steer(p, load.x, load.goal, speed(r, p))
      if (behind <= 1.55 && (a.shoves?.[p.id] ?? 0) <= a.elapsed) action?.(r, p, 'use')
    }
  },
  tick(r, all) {
    const a = r.arena
    for (const p of all) {
      const load = a.loads[p.id]
      const dir = Math.sign(load.goal)
      const distance = dir * (load.z - p.z)
      if (Math.abs(p.x - load.x) > 0.76 || distance < 0 || distance >= 0.86) continue
      const prevZ = load.z
      load.z = p.z + dir * 0.86
      if (!deliverLoad(a, p, load)) {
        applyBoost(a, load, prevZ)
        deliverLoad(a, p, load)
      }
    }
  },
}

export const park = { 5: king, 6: music, 7: works }
