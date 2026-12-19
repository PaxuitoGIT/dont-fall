// The room owns time, movement and score. Only attempt-specific state lives here.
const steer = (p, x, z) => {
  const d = Math.hypot(x - p.x, z - p.z)
  p.input = d < 0.09 ? {} : { x: (x - p.x) / d, z: (z - p.z) / d }
}
function outcome(r, all) {
  const remaining = all.filter((p) => p.active)
  if (!remaining.length) return r.sandbox?.solo ? [] : all
  if (remaining.length === 1 && !r.sandbox?.solo) return remaining
}
function gridCell(p, w, h) {
  return (
    Math.min(w - 1, Math.max(0, Math.floor(((p.x + 7.5) * w) / 15))) +
    w * Math.min(h - 1, Math.max(0, Math.floor(((p.z + 4.5) * h) / 9)))
  )
}
function center(cell, w, h) {
  return [(((cell % w) + 0.5) * 15) / w - 7.5, ((Math.floor(cell / w) + 0.5) * 9) / h - 4.5]
}
const corners = [0, 44, 8, 36]
const walls = [10, 12, 14, 16, 28, 30, 32, 34]
function ray(cell, step) {
  const next = cell + step
  if (next < 0 || next >= 45 || walls.includes(next) || Math.abs((next % 9) - (cell % 9)) > 1) return -1
  return next
}
function lanes(cell, range) {
  const result = [cell]
  for (const step of [1, -1, 9, -9]) {
    let node = cell
    for (let i = 0; i < range; i++) {
      node = ray(node, step)
      if (node < 0) break
      result.push(node)
    }
  }
  return result
}
function chainRange(a) {
  return a.overtime || a.elapsed >= 18 ? 5 : a.elapsed >= 10 ? 4 : 3
}
function wildInterval(a) {
  if (a.overtime) return 1.0
  const progress = Math.min(1, Math.max(0, (a.elapsed - 4.5) / 18))
  return 3.2 - progress * (3.2 - 1.15)
}
function spawnWildBomb(r, all) {
  const a = r.arena
  if (a.presents.filter((g) => g.wild).length >= 10) {
    a.nextWildBomb = a.elapsed + 0.5
    return false
  }
  const occupied = new Set(a.presents.map((g) => g.cell))
  const underPlayers = new Set(all.map((p) => gridCell(p, 9, 5)))
  const open = []
  const preferred = []
  for (let cell = 0; cell < 45; cell++) {
    if (walls.includes(cell) || occupied.has(cell)) continue
    open.push(cell)
    if (!underPlayers.has(cell)) preferred.push(cell)
  }
  const pool = preferred.length ? preferred : open
  if (!pool.length) {
    a.nextWildBomb = a.elapsed + 0.5
    return false
  }
  const rand = r.random ?? Math.random
  const cell = pool[Math.floor(rand() * pool.length) % pool.length]
  const range = chainRange(a)
  const fuse = a.overtime ? 1.6 : 2.3
  a.blastRange = range
  a.presents.push({
    id: null,
    color: -1,
    wild: true,
    cell,
    born: a.elapsed,
    fuse,
    range,
    due: a.elapsed + fuse,
    line: lanes(cell, range),
  })
  a.nextWildBomb = a.elapsed + wildInterval(a)
  return true
}
function plant(r, p, m) {
  const a = r.arena
  if (m.kind !== 'use' || !p.active || p.stun > 0 || r.phase !== 'play') return false
  const cell = gridCell(p, 9, 5)
  if (walls.includes(cell) || a.presents.some((g) => g.id === p.id || g.cell === cell)) return false
  const range = chainRange(a)
  const fuse = a.overtime ? 1.65 : 2.4
  a.blastRange = range
  a.presents.push({
    id: p.id,
    color: p.color,
    wild: false,
    cell,
    born: a.elapsed,
    fuse,
    range,
    due: a.elapsed + fuse,
    line: lanes(cell, range),
  })
  return true
}
function chainTick(r, all) {
  const a = r.arena
  a.blastRange = chainRange(a)
  if (a.nextWildBomb == null) a.nextWildBomb = a.overtime ? 1.8 : 4.5
  for (const p of all) {
    // Separate on the nearest box face instead of teleporting to a cell centre.
    for (const block of walls) {
      const [x, z] = center(block, 9, 5)
      const dx = p.x - x,
        dz = p.z - z
      if (Math.abs(dx) < 0.89 && Math.abs(dz) < 0.94) {
        if (0.89 - Math.abs(dx) < 0.94 - Math.abs(dz)) p.x = x + Math.sign(dx || 1) * 0.89
        else p.z = z + Math.sign(dz || 1) * 0.94
      }
    }
  }
  a.bursts = a.bursts.filter((f) => f.until > a.elapsed)
  // Resolve the complete transitive chain before eliminating anyone.
  const triggered = new Set(a.presents.filter((g) => g.due <= a.elapsed))
  if (triggered.size) {
    const hits = new Set()
    const hitColors = new Map()
    for (const g of triggered) {
      for (const tile of g.line) {
        hits.add(tile)
        if (!hitColors.has(tile)) hitColors.set(tile, g.color)
      }
      for (const q of a.presents) if (hits.has(q.cell)) triggered.add(q)
    }
    a.presents = a.presents.filter((g) => !triggered.has(g))
    for (const cell of hits)
      a.bursts.push({ cell, born: a.elapsed, until: a.elapsed + 0.45, color: hitColors.get(cell) ?? -1 })
    for (const p of all) if (hits.has(gridCell(p, 9, 5))) p.active = false
  }
  // Spawn wild bombs after detonations so new bombs always grant a full fuse warning.
  if (a.elapsed >= a.nextWildBomb) spawnWildBomb(r, all)
  return outcome(r, all)
}
function chainBot(r, p, dt, action) {
  const a = r.arena,
    here = gridCell(p, 9, 5)
  const danger = new Set(a.presents.flatMap((g) => g.line))
  const strategy = (a.routes[p.id] ??= { next: 0, dest: here })
  if (strategy.next > a.elapsed && !danger.has(here) && !danger.has(strategy.dest)) {
    steer(p, ...center(strategy.dest, 9, 5))
    return
  }
  const targets = r.players.filter((q) => q !== p && q.active)
  if (
    !danger.has(here) &&
    targets.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 4.4) &&
    !a.presents.some((g) => g.id === p.id)
  ) {
    action(r, p, 'use')
    for (const g of a.presents) for (const c of g.line) danger.add(c)
  }
  const seen = new Set([here]),
    queue = [{ at: here, first: null }]
  let best = Infinity,
    dest = here
  for (const { at, first } of queue) {
    if (!danger.has(at)) {
      const [x, z] = center(at, 9, 5)
      const score =
        danger.has(here) || !targets.length
          ? 0
          : Math.min(...targets.map((q) => Math.hypot(q.x - x, q.z - z)))
      if (score < best) {
        best = score
        dest = first ?? at
      }
      if (!best) break
    }
    for (const step of [1, -1, 9, -9]) {
      const next = ray(at, step)
      if (next < 0 || seen.has(next)) continue
      seen.add(next)
      queue.push({ at: next, first: first ?? next })
    }
  }
  strategy.dest = dest
  strategy.next = a.elapsed + 0.24 + (r.botRandom ?? r.random)() * 0.52
  steer(p, ...center(dest, 9, 5))
}
const chain = {
  setup(r, all) {
    Object.assign(r.arena, {
      walls,
      presents: [],
      bursts: [],
      routes: {},
      blastRange: chainRange(r.arena),
      nextWildBomb: r.arena.overtime ? 1.8 : 4.5,
    })
    all.forEach((p, i) => {
      ;[p.x, p.z] = center(corners[i], 9, 5)
    })
  },
  input: plant,
  bot: chainBot,
  tick: chainTick,
  leaders: (_, all) => all,
}

const ROOF_X = [-6.3, -4.2, -2.1, 0, 2.1, 4.2, 6.3]
const ROOF_BASE_Z = [0, -1.65, 1.55, -0.2, -1.7, 1.5, 0]
const ROOF_COUNT = 7
const ROOF_FINISH = 6
const ROOF_HALF_W = 0.86
const ROOF_HALF_D = 1.66
const MOVING_ROOFS = {
  1: { phase: 0, amp: 0.65, otAmp: 0.82, speed: 1.15, otSpeed: 1.8 },
  2: { phase: 2.1, amp: 0.62, otAmp: 0.82, speed: 1.05, otSpeed: 1.72 },
  4: { phase: 1.1, amp: 0.65, otAmp: 0.82, speed: 1.25, otSpeed: 1.9 },
  5: { phase: 3.8, amp: 0.62, otAmp: 0.82, speed: 1.1, otSpeed: 1.78 },
}
const roofX = (i) => ROOF_X[i]
const clampZ = (z) => Math.max(-3.9, Math.min(3.9, z))
function roofZ(roofs, i, elapsed, overtime) {
  const base = roofs[i]
  const spec = MOVING_ROOFS[i]
  if (!spec) return base
  const amp = overtime ? spec.otAmp : spec.amp
  const speed = overtime ? spec.otSpeed : spec.speed
  return base + Math.sin(elapsed * speed + spec.phase) * amp
}
function roofSweepZ(baseZ, elapsed, overtime) {
  return baseZ + Math.sin(elapsed * (overtime ? 3.2 : 2.15)) * 1.25
}
function syncRoofs(a) {
  const prev = a.liveRoofs || a.roofs
  a.liveRoofs = a.roofs.map((_, i) => roofZ(a.roofs, i, a.elapsed, a.overtime))
  a.sweepZ = roofSweepZ(a.roofs[3], a.elapsed, a.overtime)
  return prev
}
function raceLeaders(r, all) {
  const top = Math.max(...all.map((p) => r.arena.climb[p.id].step))
  return all.filter((p) => r.arena.climb[p.id].step === top)
}
const climb = {
  setup(r, all) {
    const a = r.arena
    a.roofs = [...ROOF_BASE_Z]
    a.finishStep = ROOF_FINISH
    a.liveRoofs = a.roofs.map((_, i) => roofZ(a.roofs, i, a.elapsed, a.overtime))
    a.sweepZ = roofSweepZ(a.roofs[3], a.elapsed, a.overtime)
    a.climb = Object.fromEntries(
      all.map((p, i) => {
        const lane = i - (all.length - 1) / 2
        p.x = roofX(0)
        p.z = lane * 0.52
        p.dx = 1
        p.dz = 0
        return [
          p.id,
          { lane, step: 0, air: false, ready: p.bot ? 0.55 + (r.botRandom ?? r.random)() * 0.65 : 0 },
        ]
      }),
    )
  },
  bot(r, p, dt, action) {
    const a = r.arena,
      runner = a.climb[p.id]
    const current = runner.step
    const next = Math.min(ROOF_FINISH, current + 1)
    if (!runner.air && !p.y) {
      if (current === 3 && Math.abs(p.z - a.sweepZ) < 0.78) {
        action(r, p, 'jump')
      } else {
        const aimZ = clampZ(roofZ(a.roofs, next, a.elapsed + 0.38, a.overtime) + runner.lane * 0.42)
        const reach = Math.hypot(roofX(next) - p.x, aimZ - p.z)
        if (reach > 3.3) {
          const deckZ = a.liveRoofs[current]
          steer(p, roofX(current) + 0.42, Math.max(deckZ - 1.15, Math.min(deckZ + 1.15, aimZ)))
          return
        }
        if (a.elapsed < runner.ready) {
          p.input = {}
          return
        }
        action(r, p, 'jump')
        steer(p, roofX(next), aimZ)
        return
      }
    }
    const aimZ = clampZ(roofZ(a.roofs, next, a.elapsed + 0.24, a.overtime) + runner.lane * 0.4)
    steer(p, roofX(next), aimZ)
  },
  tick(r, all) {
    const a = r.arena
    const prevRoofs = syncRoofs(a)
    // Dive-shove knockback lets players bump rivals on rooftops.
    for (const p of all) {
      if (p.action !== 'dive') continue
      for (const q of all) {
        if (q === p || !q.active || (q.shield || 0) > 0) continue
        const d = Math.hypot(q.x - p.x, q.z - p.z)
        if (d < 1.35 && Math.abs((p.y || 0) - (q.y || 0)) < 0.85) {
          const nx = d > 0.01 ? (q.x - p.x) / d : p.dx || 1
          const nz = d > 0.01 ? (q.z - p.z) / d : p.dz || 0
          q.vx = (q.vx || 0) + nx * 8.5
          q.vz = (q.vz || 0) + nz * 8.5
          q.shield = 0.9
        }
      }
    }
    // Sweeping hazard barrier across the central rooftop (index 3).
    for (const p of all) {
      if (
        (p.y || 0) < 0.45 &&
        Math.abs(p.x) < 0.85 &&
        Math.abs(p.z - a.sweepZ) < 0.36 &&
        (p.shield || 0) <= 0
      ) {
        p.vx = -4.8
        p.vz = 0
        p.stun = 0.35
        p.shield = 1.0
      }
    }
    for (const p of all) {
      const runner = a.climb[p.id]
      if (p.y > 0 || p.vy > 0) {
        runner.air = true
        continue
      }
      const current = runner.step,
        next = current + 1
      if (!runner.air && MOVING_ROOFS[current]) {
        p.z += a.liveRoofs[current] - prevRoofs[current]
      }
      const onRoof = (i) =>
        i >= 0 &&
        i < ROOF_COUNT &&
        Math.abs(p.x - roofX(i)) <= ROOF_HALF_W &&
        Math.abs(p.z - a.liveRoofs[i]) <= ROOF_HALF_D
      if (runner.air && onRoof(next)) {
        runner.step++
        runner.ready = a.elapsed + (p.bot ? 0.32 + (r.botRandom ?? r.random)() * 0.55 : 0)
      } else if (!onRoof(current)) {
        // A miss returns to the last completed landing, synced to its live oscillating Z.
        Object.assign(p, {
          x: roofX(current),
          z: a.liveRoofs[current] + runner.lane * 0.52,
          vx: 0,
          vz: 0,
          stun: 0.22,
          shield: Math.max(p.shield || 0, 0.8),
        })
        runner.ready = a.elapsed + 0.45
      }
      runner.air = false
    }
    const finish = all.filter((p) => a.climb[p.id].step === ROOF_FINISH)
    if (finish.length) return finish
  },
  leaders(r, all) {
    return r.sandbox?.solo
      ? all.filter((p) => r.arena.climb[p.id].step === ROOF_FINISH)
      : raceLeaders(r, all)
  },
  input: () => false,
}
// Outer perimeter cells ordered around the border starting from corners inward.
const outerRing = (() => {
  const w = 11,
    h = 7,
    top = [],
    right = [],
    bottom = [],
    left = []
  for (let x = 0; x < w; x++) top.push(x)
  for (let y = 1; y < h - 1; y++) right.push(y * w + (w - 1))
  for (let x = w - 1; x >= 0; x--) bottom.push((h - 1) * w + x)
  for (let y = h - 2; y >= 1; y--) left.push(y * w)
  const order = []
  for (let i = 0; i < Math.max(top.length, right.length, bottom.length, left.length); i++) {
    for (const side of [top, bottom, left, right]) {
      if (i < side.length) order.push(side[i])
    }
  }
  return order
})()
const crumble = {
  setup(r, all) {
    const a = r.arena
    a.collapse = Array(77).fill(0)
    a.collapseStart = Array(77).fill(0)
    a.nextRing = a.overtime ? 5 : 15
    a.ringStep = 0
    a.targets = {}
    all.forEach((p, i) => {
      ;[p.x, p.z] = center([12, 64, 20, 56][i], 11, 7)
    })
  },
  tick(r, all) {
    const a = r.arena
    // Subtle outer-ring collapse wave prevents corner camping after 15 s (5 s in overtime).
    while (a.ringStep < outerRing.length && a.elapsed >= a.nextRing) {
      const idx = outerRing[a.ringStep++]
      if (!a.collapse[idx]) {
        a.collapseStart[idx] = a.elapsed
        a.collapse[idx] = a.elapsed + (a.overtime ? 0.9 : 1.15)
        a.nextRing += a.overtime ? 0.45 : 0.72
      }
    }
    for (const p of all) {
      if (p.y > 0) continue
      const here = gridCell(p, 11, 7)
      if (!a.collapse[here]) {
        a.collapseStart[here] = a.elapsed
        a.collapse[here] = a.elapsed + (a.overtime ? 0.42 : Math.max(0.49, 0.85 - a.elapsed * 0.025))
      } else if (a.collapse[here] <= a.elapsed) p.active = false
    }
    return outcome(r, all)
  },
  bot(r, p, dt, action) {
    const a = r.arena,
      here = gridCell(p, 11, 7)
    let target = a.targets[p.id]
    if (target == null || target === here || a.collapse[target]) {
      const cells = [here + 1, here - 1, here + 11, here - 11].filter(
        (n) => n >= 0 && n < 77 && !a.collapse[n] && Math.abs((n % 11) - (here % 11)) <= 1,
      )
      if (cells.length) target = cells[Math.floor(r.random() * cells.length)]
      else {
        let shortest = Infinity
        for (let n = 0; n < 77; n++)
          if (!a.collapse[n] && n !== here) {
            const [x, z] = center(n, 11, 7),
              d = Math.hypot(x - p.x, z - p.z)
            if (d < shortest) {
              shortest = d
              target = n
            }
          }
        if (shortest < 4.2) action(r, p, 'jump')
      }
      a.targets[p.id] = target
    }
    if (target != null) steer(p, ...center(target, 11, 7))
  },
  leaders: (_, all) => all,
  input: () => false,
}
export const hazards = { 8: chain, 9: climb, 10: crumble }
