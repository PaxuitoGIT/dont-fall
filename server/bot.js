import { correct, lock } from './quiz.js'
import { extras, isSweep } from './extras.js'

export const BOT_DIFFICULTIES = ['easy', 'normal', 'hard', 'very-hard']
export const DEFAULT_BOT_DIFFICULTY = 'normal'

export const BOT_PROFILES = {
  easy: {
    accuracy: { Fácil: 0.45, Media: 0.3, Difícil: 0.15 },
    delayMs: [3400, 6200],
    staggerMs: 350,
    speedScale: 0.62,
    marketThink: [0.48, 0.9],
    coinNoise: 3.8,
    goldWeight: 1,
    throwChance: 0.15,
    pauseChance: 0.2,
    plazaReact: [0.95, 2.25],
    plazaMistake: 0.32,
    packageThink: [0.42, 0.88],
    packageNoticeMs: 850,
    packageMistake: 0.24,
    sweepThink: [0.22, 0.45],
    sweepMiss: 0.35,
    sweepJitter: 0.14,
    sweepRadius: 3.15,
    crossyThink: [0.46, 0.86],
    crossyMistake: 0.24,
    canDive: false,
    pushChance: 0,
  },
  normal: {
    accuracy: { Fácil: 0.72, Media: 0.58, Difícil: 0.42 },
    delayMs: [2200, 4200],
    staggerMs: 300,
    speedScale: 0.8,
    marketThink: [0.24, 0.46],
    coinNoise: 1.5,
    goldWeight: 1.8,
    throwChance: 0.45,
    pauseChance: 0.06,
    plazaReact: [0.45, 1.35],
    plazaMistake: 0.12,
    packageThink: [0.35, 0.82],
    packageNoticeMs: 1280,
    packageMistake: 0.18,
    sweepThink: [0.12, 0.28],
    sweepMiss: 0.13,
    sweepJitter: 0.08,
    sweepRadius: 2.85,
    crossyThink: [0.24, 0.44],
    crossyMistake: 0.1,
    canDive: false,
    pushChance: 0.15,
  },
  hard: {
    accuracy: { Fácil: 0.88, Media: 0.78, Difícil: 0.65 },
    delayMs: [1700, 3300],
    staggerMs: 240,
    speedScale: 0.93,
    marketThink: [0.1, 0.22],
    coinNoise: 0.4,
    goldWeight: 2.8,
    throwChance: 0.78,
    pauseChance: 0,
    plazaReact: [0.15, 0.6],
    plazaMistake: 0.03,
    packageThink: [0.1, 0.28],
    packageNoticeMs: 1850,
    packageMistake: 0.02,
    sweepThink: [0.06, 0.16],
    sweepMiss: 0.03,
    sweepJitter: 0.04,
    sweepRadius: 2.65,
    crossyThink: [0.15, 0.26],
    crossyMistake: 0.03,
    canDive: true,
    pushChance: 0.4,
  },
  'very-hard': {
    accuracy: { Fácil: 0.97, Media: 0.93, Difícil: 0.88 },
    delayMs: [1100, 2300],
    staggerMs: 180,
    speedScale: 1,
    marketThink: [0, 0.05],
    coinNoise: 0,
    goldWeight: 3.8,
    throwChance: 1,
    pauseChance: 0,
    plazaReact: [0, 0],
    plazaMistake: 0,
    packageThink: [0, 0.04],
    packageNoticeMs: 3000,
    packageMistake: 0,
    sweepThink: [0, 0.04],
    sweepMiss: 0,
    sweepJitter: 0,
    sweepRadius: 2.5,
    crossyThink: [0.13, 0.18],
    crossyMistake: 0,
    canDive: true,
    pushChance: 0.8,
  },
}

const quizPlans = new WeakMap()
const playMemory = new WeakMap()
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const cell = (p) => Math.floor((p.z + 4.5) / 3) * 5 + Math.floor((p.x + 7.5) / 3)
const range = ([min, max], rand) => (max <= min ? min : min + rand() * (max - min))

export function normalizeBotDifficulty(value) {
  return BOT_DIFFICULTIES.includes(value) ? value : DEFAULT_BOT_DIFFICULTY
}

export function botProfile(difficulty) {
  return BOT_PROFILES[normalizeBotDifficulty(difficulty)]
}

export function botAccuracy(difficulty, questionDifficulty) {
  const { accuracy } = botProfile(difficulty)
  return accuracy[questionDifficulty] ?? accuracy.Media
}

export function wrongBotAnswer(q, random = Math.random) {
  if (q.options?.length) {
    const wrong = q.options.filter((opt) => !correct(q, opt))
    if (wrong.length) return wrong[Math.floor(random() * wrong.length)]
  }
  const raw = String(q.answer || '').trim()
  if (q.format === 'Operación matemática' && /^-?\d+$/.test(raw)) {
    const num = Number(raw)
    const offsets = [-4, -3, -2, -1, 1, 2, 3, 4]
    const step = offsets[Math.floor(random() * offsets.length)]
    const candidate = String(num > 0 && num + step < 0 ? num + Math.abs(step) : num + step)
    if (!correct(q, candidate)) return candidate
  }
  if (q.format === 'Anagrama' && raw.length >= 2) {
    const chars = [...raw]
    for (let i = 0; i < chars.length - 1; i++) {
      if (chars[i] !== chars[i + 1]) {
        ;[chars[i], chars[i + 1]] = [chars[i + 1], chars[i]]
        const candidate = chars.join('')
        if (!correct(q, candidate)) return candidate
        ;[chars[i], chars[i + 1]] = [chars[i + 1], chars[i]]
      }
    }
  }
  if (q.format === 'Completar palabra' && typeof q.visual === 'string' && q.visual.includes('_')) {
    const letters = 'AEIOURLSNT'
    const offset = Math.floor(random() * letters.length)
    let filled = ''
    let idx = 0
    for (const token of q.visual.trim().split(/\s+/)) {
      if (token === '_') filled += letters[(offset + idx++) % letters.length]
      else filled += token
    }
    if (filled && filled.length <= 60 && !correct(q, filled)) return filled
  }
  const fallbacks = ['Ni idea', 'Paso', 'Duda']
  for (let i = 0; i < fallbacks.length; i++) {
    const pick = fallbacks[(Math.floor(random() * fallbacks.length) + i) % fallbacks.length]
    if (!correct(q, pick)) return pick
  }
  return 'Sin acierto'
}

export function clearBotState(player) {
  quizPlans.delete(player)
  playMemory.delete(player)
}

export function resetBotPlay(player, multipleBots = false) {
  playMemory.set(player, {
    wait: 0,
    goal: null,
    wave: -1,
    waveWrong: false,
    sweepArmed: false,
    sweepMiss: false,
    sweepLead: 0.26,
    multipleBots,
  })
}

export function tickBotAnswers(room, now) {
  const difficulty = normalizeBotDifficulty(room.config?.botDifficulty)
  const profile = botProfile(difficulty)
  const rand = room.botRandom || Math.random
  let botIndex = 0
  for (const p of room.players) {
    if (!p.bot) continue
    let plan = quizPlans.get(p)
    if (!plan || plan.round !== room.round || plan.qId !== room.q?.id) {
      const willHit = rand() < botAccuracy(difficulty, room.q?.difficulty)
      const delayMs = Math.min(
        9200,
        Math.round(range(profile.delayMs, rand) + botIndex * profile.staggerMs),
      )
      plan = {
        round: room.round,
        qId: room.q?.id,
        delayMs,
        value: willHit ? room.q.answer : wrongBotAnswer(room.q, rand),
      }
      quizPlans.set(p, plan)
    }
    if (now - room.start > plan.delayMs) lock(room, p.id, plan.value, now)
    botIndex++
  }
}

function steer(p, goal, speedScale, stopRadius = 0.28) {
  if (!goal) {
    p.input = {}
    return
  }
  const dx = goal.x - p.x
  const dz = goal.z - p.z
  const d = Math.hypot(dx, dz)
  if (d <= stopRadius) {
    p.input = {}
    return
  }
  const mag = Math.min(speedScale, d * 0.85 * speedScale)
  p.input = { x: (dx / d) * mag, z: (dz / d) * mag }
}

function diveTowardGoal(room, p, actionFn) {
  // Actions run before move() updates the facing direction for this tick.
  const { x, z } = p.input
  const length = Math.hypot(x, z)
  if (!length) return
  p.dx = x / length
  p.dz = z / length
  actionFn(room, p, 'dive')
}

function nearest(p, items) {
  return items.reduce((best, c) => (!best || dist(p, c) < dist(p, best) ? c : best), null)
}

function pickMarketGoal(p, arena, profile, rand) {
  const coins = arena.coins.filter((c) => !c.delay)
  if (!coins.length) return null
  if (profile.pauseChance > 0 && rand() < profile.pauseChance) return null
  let best = null
  let bestScore = Infinity
  for (const c of coins) {
    const valueFactor = (c.value || 1) >= 3 ? profile.goldWeight : 1
    const score = dist(p, c) / valueFactor + rand() * profile.coinNoise
    if (score < bestScore) {
      bestScore = score
      best = c
    }
  }
  return best
}

function pickPackageGoal(p, arena, grid, profile, rand) {
  const dangerous = new Set(
    arena.drops
      .filter((d) => d.remaining > -220 && d.remaining <= profile.packageNoticeMs)
      .map((d) => d.cell),
  )
  const myCell = cell(p)
  if (!dangerous.has(myCell)) return grid[myCell]
  let safe = grid.filter((_, i) => !dangerous.has(i))
  if (!safe.length) {
    let bestIdx = 0
    let bestRem = -Infinity
    for (let i = 0; i < grid.length; i++) {
      const drop = arena.drops.find((d) => d.cell === i && d.remaining > 0)
      const rem = drop ? drop.remaining : Infinity
      if (rem > bestRem) {
        bestRem = rem
        bestIdx = i
      }
    }
    safe = [grid[bestIdx]]
  }
  if (profile.packageMistake > 0 && safe.length > 1 && rand() < profile.packageMistake) {
    return safe[Math.floor(rand() * safe.length)]
  }
  return nearest(p, safe)
}

function tryPush(room, p, all, profile, rand, actionFn, deterministic = false, extraCheck = () => true) {
  if (profile.pushChance <= 0 || p.cool > 0 || (isSweep(room.game) && p.pushWait > 0)) return
  const target = all.find(
    (q) => q !== p && q.active && q.shield <= 0 && dist(p, q) < 1.95 && extraCheck(q),
  )
  if (target && (deterministic || rand() < profile.pushChance)) actionFn(room, p, 'use')
}

export function stepBotPlay(room, p, all, grid, dt, actionFn, hopFn) {
  if (extras[room.game]) return extras[room.game].bot(room, p, dt, actionFn)
  const difficulty = normalizeBotDifficulty(room.config?.botDifficulty)
  const profile = botProfile(difficulty)
  const rand = room.botRandom || Math.random
  const a = room.arena
  let mem = playMemory.get(p)
  if (!mem) {
    mem = {
      wait: 0,
      goal: null,
      wave: -1,
      waveWrong: false,
      sweepArmed: false,
      sweepMiss: false,
      sweepLead: 0.26,
      multipleBots: false,
    }
    playMemory.set(p, mem)
  }

  // Solo very-hard bot keeps zero-delay immediate reactions; multiple very-hard bots stagger slightly to break ties.
  const soloVeryHard = difficulty === 'very-hard' && !mem.multipleBots

  if (room.game === 4) {
    mem.wait -= dt
    if (mem.wait > 0 || (p.hopCool || 0) > 0 || !hopFn) return
    mem.wait = range(profile.crossyThink, rand)
    const lanes = a.lanes || []
    const curLane = lanes[p.row || 0]
    const nextRow = (p.row || 0) + 1
    const nextLane = lanes[nextRow]
    const wrapX = (val) => ((((val + 12) % 24) + 24) % 24) - 12
    const laneSafeAt = (lane, x, lookAhead = 0.22) => {
      if (!lane || lane.type === 'safe') return true
      if (lane.type === 'road') {
        return !lane.items.some((item) => {
          const nx = wrapX(item.x + lane.dir * lane.speed * lookAhead)
          return Math.abs(x - item.x) < item.len * 0.5 + 0.85 || Math.abs(x - nx) < item.len * 0.5 + 0.85
        })
      }
      return lane.items.some((item) => {
        const nx = wrapX(item.x + lane.dir * lane.speed * 0.14)
        return Math.abs(x - nx) <= item.len * 0.5 + 0.12
      })
    }
    const snapX = curLane?.type === 'works' ? p.x : Math.max(-8, Math.min(8, Math.round(p.x / 2) * 2))
    const mistake = rand() < profile.crossyMistake
    if (nextLane && (mistake || laneSafeAt(nextLane, snapX))) {
      hopFn(room, p, 0, -1)
      return
    }
    if (curLane?.type === 'works' && Math.abs(p.x) > 5.8) {
      hopFn(room, p, p.x > 0 ? -1 : 1, 0)
      return
    }
    if (nextLane?.type === 'works' && curLane?.type === 'safe') {
      const crane = nextLane.items.reduce(
        (best, item) => (!best || Math.abs(item.x - p.x) < Math.abs(best.x - p.x) ? item : best),
        null,
      )
      if (crane && Math.abs(crane.x - p.x) > 1.8) {
        hopFn(room, p, crane.x > p.x ? 1 : -1, 0)
      }
    }
    return
  }

  if (room.game === 0) {
    mem.wait -= dt
    if (mem.wait <= 0) {
      mem.goal = pickMarketGoal(p, a, profile, rand)
      mem.wait = soloVeryHard ? 0 : range(profile.marketThink, rand)
    } else if (mem.goal && mem.goal.delay) {
      mem.goal = null
    }
    steer(p, mem.goal, profile.speedScale)
    if (p.ball && (p.stun || 0) <= 0 && p.cool <= 0) {
      const target = all.find((q) => {
        if (q === p || q.shield > 0 || (q.stun || 0) > 0) return false
        const d = dist(p, q)
        return d > 0.5 && d < 6.5 && ((q.x - p.x) * p.dx + (q.z - p.z) * p.dz) / d > 0.85
      })
      if (target && (soloVeryHard || rand() < profile.throwChance)) actionFn(room, p, 'use')
    }
    return
  }

  if (room.game === 1) {
    if (mem.wave !== a.wave) {
      mem.wave = a.wave
      mem.goal = null
      p.input = {}
      if (soloVeryHard) {
        mem.wait = 0
        mem.waveWrong = false
      } else if (difficulty === 'very-hard') {
        mem.wait = a.overtime ? 0.2 + rand() * 0.9 : 0.08 + rand() * 0.45
        mem.waveWrong = a.overtime && rand() < 0.12
      } else {
        const extra = mem.multipleBots && a.overtime ? 0.25 : 0
        mem.wait = range(profile.plazaReact, rand) + extra * rand()
        mem.waveWrong = rand() < profile.plazaMistake + (mem.multipleBots && a.overtime ? 0.08 : 0)
      }
    }
    mem.wait -= dt
    if (mem.wait > 0) {
      steer(p, mem.goal, profile.speedScale)
      return
    }
    if (!mem.goal) {
      const targets = grid.filter((_, i) =>
        mem.waveWrong ? a.tiles[i] !== a.target : a.tiles[i] === a.target,
      )
      mem.goal = nearest(p, targets.length ? targets : grid)
    }
    steer(p, mem.goal, profile.speedScale)
    if (profile.canDive && !mem.waveWrong && a.closing < 650 && mem.goal && dist(p, mem.goal) > 1.35) {
      diveTowardGoal(room, p, actionFn)
    }
    if (!mem.waveWrong && a.tiles[cell(p)] === a.target && a.closing < 1400) {
      tryPush(room, p, all, profile, rand, actionFn, soloVeryHard)
    }
    return
  }

  if (room.game === 2) {
    mem.wait -= dt
    if (mem.wait <= 0) {
      mem.goal = pickPackageGoal(p, a, grid, profile, rand)
      mem.wait = soloVeryHard
        ? 0
        : difficulty === 'very-hard'
          ? a.overtime
            ? 0.2 + rand() * 0.75
            : 0.08 + rand() * 0.34
          : range(profile.packageThink, rand) + (mem.multipleBots && a.overtime ? 0.25 * rand() : 0)
    }
    steer(p, mem.goal, profile.speedScale)
    if (profile.canDive) {
      const imminent = a.drops.find((d) => d.cell === cell(p) && d.remaining > 0 && d.remaining < 460)
      if (imminent && mem.goal && dist(p, mem.goal) > 0.8) diveTowardGoal(room, p, actionFn)
    }
    if (!a.drops.some((d) => d.cell === cell(p) && d.remaining > 0)) {
      tryPush(room, p, all, profile, rand, actionFn, soloVeryHard)
    }
    return
  }

  // Both rotating-arm districts share a jump predictor.
  const radius = Math.hypot(p.x, p.z) || 1
  const targetGoal = { x: (profile.sweepRadius * p.x) / radius, z: (profile.sweepRadius * p.z) / radius }
  mem.wait -= dt
  if (mem.wait <= 0) {
    mem.goal = targetGoal
    mem.wait = soloVeryHard
      ? 0
      : difficulty === 'very-hard'
        ? 0.06 + rand() * 0.22
        : range(profile.sweepThink, rand)
  }
  steer(p, mem.goal || targetGoal, profile.speedScale)

  if (a.speed && !a.turning) {
    const side = (angle) => p.x * Math.sin(angle) - p.z * Math.cos(angle)
    const nowDist = Math.abs(side(a.angle))
    const nextDist = Math.abs(side(a.angle + a.speed * 0.05))
    if (nowDist > 1.1 && !mem.sweepArmed) {
      mem.sweepArmed = true
      if (soloVeryHard) {
        mem.sweepMiss = false
        mem.sweepLead = 0.26
      } else {
        const extraMulti =
          mem.multipleBots && difficulty === 'very-hard' ? (a.overtime ? 0.14 : 0.06) : 0
        const speedPressure = a.overtime ? 0.06 : Math.abs(a.speed) > 1.55 ? 0.04 : 0
        mem.sweepMiss = rand() < Math.min(0.65, profile.sweepMiss + extraMulti + speedPressure)
        mem.sweepLead = mem.sweepMiss
          ? rand() < 0.5
            ? 0.92
            : -1
          : 0.26 + (rand() * 2 - 1) * profile.sweepJitter
      }
    } else if (nowDist < 0.45 && mem.sweepArmed) {
      mem.sweepArmed = false
    }
    if (!p.y && mem.sweepLead > 0 && nextDist < nowDist) {
      const ahead = a.angle + a.speed * mem.sweepLead
      if (Math.abs(side(ahead)) < 0.55) actionFn(room, p, 'jump')
    }
  }
  tryPush(room, p, all, profile, rand, actionFn, soloVeryHard, (q) => Math.hypot(q.x, q.z) > 2.2)
}
