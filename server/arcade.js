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

function headTo(p, goal) {
  const d = Math.max(1, distance(p, goal))
  p.input = { x: (goal.x - p.x) / d, z: (goal.z - p.z) / d }
}

const flight = {
  setup(r) {
    Object.assign(r.arena, { air: [], launchAt: 0.6, aim: [], wave: 0 })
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
    for (const shot of a.air) {
      const dx = p.x - shot.x - shot.vx * horizon,
        dz = p.z - shot.z - shot.vz * horizon
      const d = Math.hypot(dx, dz)
      if (d < 2.35) {
        x += (dx * 3) / Math.max(0.15, d * d)
        z += (dz * 3) / Math.max(0.15, d * d)
      }
    }
    p.input = { x, z }
  },
  tick(r, all, dt) {
    const a = r.arena
    if (a.elapsed >= a.launchAt && all.length) {
      const vertical = ++a.wave % 3 === 0
      const sign = r.random() < 0.5 ? 1 : -1
      const speed = (a.overtime ? 6.6 : 4.4) + Math.min(2, a.elapsed * 0.1)
      const target = pick(r, all)
      const count = a.overtime ? 3 : 1 + Math.min(2, Math.floor(a.elapsed / 7))
      for (let i = 0; i < count; i++) {
        const offset = [0, 1.55, -1.55][i]
        const axis = (vertical ? target.x : target.z) + offset
        if (Math.abs(axis) > (vertical ? 7.13 : 4.14)) continue
        a.air.push(
          vertical
            ? { x: axis, z: -6 * sign, vx: 0, vz: speed * sign }
            : { x: -9 * sign, z: axis, vx: speed * sign, vz: 0 },
        )
      }
      a.launchAt = a.elapsed + (a.overtime ? 0.41 : Math.max(0.46, 1 - a.elapsed * 0.032))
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

function arm(r, all) {
  const a = r.arena
  a.carrier = pick(r, all).id
  a.burstAt = a.elapsed + (a.overtime ? 2.75 : 6.7)
  a.unlockAt = a.elapsed + 0.48
}

function pass(r, p, q) {
  const a = r.arena
  if (a.carrier !== p.id || !p.active || !q.active || a.elapsed < a.unlockAt || a.elapsed >= a.burstAt)
    return
  a.carrier = q.id
  a.unlockAt = a.elapsed + 1
  q.shield = Math.max(q.shield, 1)
}

const bomb = {
  setup(r, all) {
    arm(r, all)
    if (all.length === 1) r.arena.bin = { x: 4, z: 2 }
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
    if (chasing) {
      headTo(p, target)
      if (distance(p, target) < 2 && a.elapsed >= a.unlockAt) action(r, p, 'use')
    } else {
      const dx = p.x - target.x,
        dz = p.z - target.z
      p.input = {
        x: Math.sign(dx) - p.x * 0.14 + Math.sin(a.elapsed * 2),
        z: Math.sign(dz) - p.z * 0.24 + Math.cos(a.elapsed * 2),
      }
    }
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
      owner.active = false
      const left = all.filter((p) => p !== owner)
      if (left.length <= 1) return left
      arm(r, left)
      return
    }
    const { x = 0, z = 0 } = owner.input
    const boost = (dt * 0.85) / Math.max(1, Math.hypot(x, z))
    owner.x = Math.max(-7.13, Math.min(7.13, owner.x + x * boost))
    owner.z = Math.max(-4.14, Math.min(4.14, owner.z + z * boost))
    if (a.bin) {
      if (distance(owner, a.bin) < 1) return [owner]
      return
    }
    const close = all.find((q) => q !== owner && distance(q, owner) < 1.02 && q.shield <= 0)
    if (close) pass(r, owner, close)
  },
  leaders: live,
}

function ignite(r) {
  const a = r.arena
  const available = a.windows.filter((w) => !w.until)
  if (available.length) pick(r, available).until = a.elapsed + (a.overtime ? 1.45 : 2.5)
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
  w.until = 0
  cursor.points++
}

const alarm = {
  setup(r, all) {
    const a = r.arena
    a.windows = Array.from({ length: 15 }, (_, i) => ({
      x: ((i % 5) - 2) * 2.65,
      z: (Math.floor(i / 5) - 1) * 2.55,
      until: 0,
    }))
    a.aim = []
    for (const p of all)
      a.aim[p.color] = { x: p.x, z: p.z, next: 0, points: 0, think: 0.8 + p.color * 0.12 }
    a.nextFire = 0.55
    for (let i = 0; i < 3; i++) ignite(r)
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
    for (const w of a.windows) if (w.until <= a.elapsed) w.until = 0
    if (a.elapsed >= a.nextFire) {
      ignite(r)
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
