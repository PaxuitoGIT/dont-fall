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

const king = {
  leaders,
  input: () => false,
  setup(r, all) {
    spawn(r, all, 4.2)
    r.arena.radius = r.arena.overtime ? 1.08 : 1.75
  },
  bot(r, p, dt, action) {
    steer(p, 0, 0, speed(r, p))
    if (
      r.players.some(
        (q) => q.active && p !== q && Math.hypot(q.x - p.x, q.z - p.z) < 1.9 && q.shield <= 0,
      )
    )
      action(r, p, 'use')
  },
  tick(r, all, dt) {
    const a = r.arena
    for (const p of all) if (Math.hypot(p.x, p.z) <= a.radius) a.points[p.id] += Math.round(dt * 1000)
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
    Object.assign(r.arena, { pads, notes: [], bar: -1, flash: -1, progress: {}, lastPad: {} })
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
      if (pad < 0 || a.flash >= 0 || step >= length || last === pad) continue
      if (a.notes[step] === pad) {
        if (p.bot) a.resume[p.id] = a.elapsed + 1.25 * (1 - speed(r, p))
        a.progress[p.id]++
        a.points[p.id] += step + 1 === length ? 2 : 1
      }
    }
  },
}

// Each parcel has its own rail. Contact pushes the module, then the next
// delivery reverses direction. The rails leave room to walk around either end.
const works = {
  leaders,
  input: () => false,
  setup(r, all) {
    spawn(r, all, 0)
    const a = r.arena
    a.loads = {}
    all.forEach((p, i) => {
      p.x = (i - (all.length - 1) / 2) * 3.45
      p.z = 3.45
      a.loads[p.id] = { x: p.x, z: 1.75, goal: -2.45, color: p.color }
    })
  },
  bot(r, p) {
    const load = r.arena.loads[p.id]
    const dir = Math.sign(load.goal)
    const behind = (load.z - p.z) * dir
    if (behind < 0.48) {
      const side = load.x + (p.x < load.x ? -1 : 1) * 1.14
      steer(p, side, load.z - dir * 1.1, speed(r, p))
    } else if (Math.abs(p.x - load.x) > 0.28) steer(p, load.x, load.z - dir * 0.95, speed(r, p))
    else steer(p, load.x, load.goal, speed(r, p))
  },
  tick(r, all) {
    const a = r.arena
    for (const p of all) {
      const load = a.loads[p.id]
      const dir = Math.sign(load.goal)
      const distance = dir * (load.z - p.z)
      if (Math.abs(p.x - load.x) > 0.76 || distance < 0 || distance >= 0.86) continue
      load.z = p.z + dir * 0.86
      if (dir * (load.goal - load.z) > 0.04) continue
      a.points[p.id]++
      load.z = load.goal
      load.goal = -load.goal
    }
  },
}

export const park = { 5: king, 6: music, 7: works }
