import { MatchReport } from './report.js'
import { DISTRICTS } from './districts.js'
import { extras, extraResult } from './extras.js'
import { cycle, correct, eligible, levels, lock, publicQuestion } from './quiz.js'
import {
  place,
  arena,
  simulate,
  leaders,
  action,
  hop,
  ghostTarget,
  ghostAction,
  ghostFollow,
} from './arena.js'
import { BOT_DIFFICULTIES, DEFAULT_BOT_DIFFICULTY, clearBotState, tickBotAnswers } from './bot.js'

const nameOf = (value) =>
  typeof value === 'string' ? value.trim().replace(/\s+/gu, ' ').slice(0, 14) : ''
const phases = ['draw', 'travel', 'ready', 'play']
const botNames = ['Pixel · IA', 'Byte · IA', 'Chip · IA']
const ALL_GAMES = DISTRICTS.map((district) => district.id)
const DISTRICT_NAMES = Object.fromEntries(DISTRICTS.map(({ id, name }) => [id, name]))
function pickDrawGames(chosen, random) {
  const slots = [...ALL_GAMES]
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[slots[i], slots[j]] = [slots[j], slots[i]]
  }
  if (!slots.includes(chosen)) slots[0] = chosen
  return slots
}
export class Room {
  constructor(code, bank, random = Math.random, botRandom = Math.random) {
    this.code = code
    this.bank = bank
    this.random = random
    this.botRandom = botRandom
    this.players = []
    this.round = 0
    this.phase = 'lobby'
    this.end = 0
    this.topics = [...new Set(bank.map((q) => q.topic))]
    this.config = { topics: this.topics, level: 'Mixta', botDifficulty: DEFAULT_BOT_DIFFICULTY }
    this.count = bank.length
    this.answers = new Map()
    this.introSkips = new Set()
    this.history = []
    this.sandbox = null
    this.soloEntrantId = null
    this.lobbyHost = { pushed: 0, pushCount: 0, dance: 0, danceCool: 6 }
  }
  get host() {
    return this.players.find((p) => !p.bot && !p.offline)?.id
  }
  add(id, name, bot = false) {
    if (this.phase !== 'lobby' || this.players.length >= 4 || !nameOf(name)) return false
    const color = [0, 1, 2, 3].find((c) => !this.players.some((p) => p.color === c))
    const p = {
      id,
      name: nameOf(name),
      color,
      hair: color,
      face: [0, 2, 1, 3][color],
      accessory: color === 1 ? 1 : 0,
      bot,
      active: true,
    }
    this.players.push(p)
    place(p, color)
    this.reset(p)
    return true
  }
  reset(p) {
    Object.assign(p, { score: 0, coins: 0, hits: 0, falls: 0, pushes: 0, tomatoes: 0, talk: 0 })
  }
  leave(id, now) {
    if (this.phase !== 'final') this.metrics?.advance(this, now)
    this.players = this.players.filter((p) => p.id !== id)
    this.answers.delete(id)
    this.introSkips.delete(id)
    if (this.phase === 'lobby' || this.phase === 'final') return
    if (this.sandbox?.solo) {
      if (id === this.soloEntrantId) this.lobby(now)
      return
    }
    if (this.players.length < 2) return this.lobby(now)
    if (this.phase === 'intro') {
      this.maybeSkipIntro(now)
      return
    }
    if (phases.includes(this.phase)) {
      if (this.arena?.outcome) {
        this.arena.outcome = this.arena.outcome.filter((p) => p.id !== id)
        if (this.arena.outcome.length < 2) this.score(this.arena.outcome[0], now)
        return
      }
      const alive = this.players.filter((p) => p.active)
      if (alive.length < 2)
        this.score(alive[0], now, alive[0] ? 'Rival retirado de la prueba' : 'Sin clasificados en sala')
    }
  }
  set(phase, now, ms = 0) {
    if (phase === 'lobby') this.metrics = null
    if (phase === 'question' && !this.metrics) this.metrics = new MatchReport(this, now)
    this.metrics?.enter(this, phase, now)
    this.phase = phase
    this.start = now
    this.end = ms ? now + ms : 0
    for (const p of this.players) {
      p.input = {}
      p.talk = 0
    }
  }
  lobby(now) {
    this.set('lobby', now)
    this.round = 0
    this.resolved = 0
    this.q = null
    this.arena = null
    this.game = null
    this.drawGames = null
    this.sandbox = null
    this.soloEntrantId = null
    this.winner = null
    this.winnerName = null
    this.winReason = ''
    this.history = []
    this.answers.clear()
    this.introSkips.clear()
    this.deck = []
    this.lobbyHost = { pushed: 0, pushCount: 0, dance: 0, danceCool: 6 }
    this.players.forEach((p) => {
      place(p, p.color)
      p.active = true
      p.ghost = null
      clearBotState(p)
      this.reset(p)
    })
  }
  question(now) {
    if (!this.deck.length) this.deck = cycle(eligible(this.bank, this.config), this.q?.id, this.random)
    if (!this.q && this.config.rehearsal) {
      // Exchange two easy questions, keeping mixed blocks balanced.
      const demo = this.deck.findIndex((q) => q.id === 'Q001')
      const easy = this.deck.findIndex((q) => q.difficulty === 'Fácil')
      if (demo >= 0 && easy >= 0) {
        ;[this.deck[demo], this.deck[easy]] = [this.deck[easy], this.deck[demo]]
        ;[this.deck[0], this.deck[easy]] = [this.deck[easy], this.deck[0]]
      }
    }
    this.q = this.deck.shift()
    this.publicQ = publicQuestion(this.q, this.random)
    this.round++
    this.answers.clear()
    this.introSkips.clear()
    this.winner = null
    this.winnerName = null
    this.winReason = ''
    this.game = null
    this.drawGames = null
    this.arena = null
    for (const p of this.players) {
      place(p, p.color)
      p.active = true
      p.ghost = null
      clearBotState(p)
      p.coins = 0
    }
    this.set('question', now, 10000)
  }
  startSandbox(game, overtime, now) {
    if (!ALL_GAMES.includes(game)) return false
    const activeIds = this.players.filter((p) => !p.offline).map((p) => p.id)
    if (!activeIds.length) return false
    this.sandbox = { game, overtime: !!overtime, solo: activeIds.length === 1 }
    this.soloEntrantId = this.sandbox.solo ? activeIds[0] : null
    this.metrics = null
    this.q = null
    this.publicQ = null
    this.arena = null
    this.answers.clear()
    this.round++
    this.resolved = 0
    this.winner = null
    this.winnerName = null
    this.winReason = ''
    this.game = game
    this.players.forEach((p) => {
      p.score = 0
      p.coins = 0
      p.ghost = null
      clearBotState(p)
      p.active = activeIds.includes(p.id)
    })
    arena(this, activeIds, !!overtime)
    this.set('ready', now, 1200)
    return true
  }
  reveal(now) {
    for (const p of this.players) {
      p.active = correct(this.q, this.answers.get(p.id))
      if (p.active) p.hits++
      else p.falls++
    }
    this.set('reveal', now, 4000)
  }
  score(winner, now, reason) {
    if (this.resolved === this.round) return
    this.resolved = this.round
    const districtName = DISTRICT_NAMES[this.game]
    reason ||= extraResult(this.game, this.arena, winner, this.sandbox?.solo)
    if (this.sandbox) {
      if (this.sandbox.solo) {
        const soloPlayer = winner || this.players.find((p) => !p.offline)
        const survived =
          this.game === 0 ? !this.arena.overtime || soloPlayer?.coins > 0 : !!winner?.active
        this.winner = survived ? soloPlayer?.id || null : null
        this.winnerName = survived ? soloPlayer?.name : null
        this.winReason =
          reason ||
          (this.game === 0
            ? this.arena?.overtime
              ? soloPlayer?.coins > 0
                ? '¡Moneda de oro recogida!'
                : 'Tiempo agotado sin moneda'
              : (soloPlayer?.coins ?? 0) + ' monedas recogidas'
            : this.game === 4
              ? survived
                ? (soloPlayer?.progress ?? 0) + ' m avanzados en ' + districtName
                : 'Eliminado en ' + districtName + ' (' + (soloPlayer?.progress ?? 0) + ' m)'
              : survived
                ? 'Supervivencia completada en ' + districtName
                : 'Eliminado en ' + districtName + ' (' + (this.arena?.elapsed || 0).toFixed(1) + ' s)')
      } else {
        this.winner = winner?.id || null
        this.winnerName = winner?.name
        this.winReason =
          reason ||
          (this.game === 0
            ? winner
              ? this.arena?.overtime
                ? '¡Moneda de oro en prórroga!'
                : winner.coins + ' monedas recogidas'
              : 'Empate tras 2 prórrogas'
            : this.game === 4
              ? winner
                ? (winner.progress ?? 0) + ' m avanzados en ' + districtName
                : 'Empate tras 2 prórrogas'
              : winner
                ? 'Último en pie en ' + districtName
                : 'Empate tras 2 prórrogas')
      }
      this.set('result', now, 0)
      return
    }
    this.winner = winner?.id || null
    this.winnerName = winner?.name
    this.winReason =
      reason ||
      (this.game == null
        ? winner
          ? 'Acierto en solitario'
          : 'Nadie acertó la pregunta'
        : this.game === 0
          ? winner
            ? this.arena?.overtime
              ? '¡Moneda de oro en prórroga!'
              : winner.coins + ' monedas recogidas'
            : 'Empate tras 2 prórrogas'
          : this.game === 4
            ? winner
              ? (winner.progress ?? 0) + ' m avanzados en ' + districtName
              : 'Empate tras 2 prórrogas'
            : winner
              ? 'Último en pie en ' + districtName
              : 'Empate tras 2 prórrogas')
    if (winner && ++winner.score === 5) this.set('final', now)
    else this.set('result', now, 3100)
  }
  resolve(players, now) {
    if (this.sandbox?.solo) {
      const solo = players[0]
      return this.score(this.game === 0 || solo?.active ? solo : null, now)
    }
    if (players.length <= 1) return this.score(players[0], now)
    // Resolve a unique winner first, even on the last allowed attempt.
    if (this.arena.attempt >= 2) return this.score(null, now)
    arena(
      this,
      players.map((p) => p.id),
      true,
    )
    this.set('ready', now, 2400)
  }
  tick(now, dt) {
    if (this.phase === 'lobby') return simulate(this, dt)
    if (this.phase === 'question') {
      tickBotAnswers(this, now)
      if (now >= this.end || this.answers.size === this.players.length) this.reveal(now)
      return
    }
    if (this.phase === 'play') {
      this.metrics?.advance(this, now)
      if (now >= this.end) return this.resolve(this.arena?.outcome || leaders(this), now)
      const result = simulate(this, dt)
      if (result) this.resolve(result, now)
      return
    }
    if (!this.end || now < this.end) return
    if (this.phase === 'intro') return this.question(now)
    if (this.phase === 'reveal') {
      const active = this.players.filter((p) => p.active)
      if (active.length < 2) return this.score(active[0], now)
      const recent = this.history.slice(-2)
      const pool =
        recent.length === 2 && recent[0] === recent[1]
          ? ALL_GAMES.filter((g) => g !== recent[0])
          : ALL_GAMES
      this.game =
        this.config.rehearsal && this.q?.id === 'Q001'
          ? 11
          : pool[Math.floor(this.random() * pool.length)]
      this.drawGames = pickDrawGames(this.game, this.random)
      this.history.push(this.game)
      arena(
        this,
        active.map((p) => p.id),
      )
      this.set('draw', now, 4200)
    } else if (this.phase === 'draw') this.set('travel', now, 2000)
    else if (this.phase === 'travel') this.set('ready', now, 2000)
    else if (this.phase === 'ready')
      this.set('play', now, this.arena.overtime ? 9000 : this.game === 4 ? 20000 : 24000)
    else if (this.phase === 'result') this.question(now)
  }
  handle(id, m, now) {
    const p = this.players.find((p) => p.id === id)
    if (!p || !m || typeof m !== 'object') return
    const host = id === this.host
    if (m.type === 'rematch' && host && this.phase === 'final') return this.lobby(now)
    if (host && (this.phase === 'lobby' || this.sandbox)) {
      if (m.type === 'sandboxStart' && ALL_GAMES.includes(m.game))
        return this.startSandbox(m.game, Boolean(m.overtime), now)
      if (m.type === 'sandboxRestart' && this.sandbox)
        return this.startSandbox(this.sandbox.game, this.sandbox.overtime, now)
      if (m.type === 'sandboxExit' && this.sandbox) return this.lobby(now)
    }
    if (this.phase === 'lobby') {
      if (m.type === 'style') {
        if (nameOf(m.name)) p.name = nameOf(m.name)
        for (const key of ['color', 'hair', 'accessory', 'face']) {
          if (![0, 1, 2, 3].includes(m[key])) continue
          if (key === 'color' && this.players.some((q) => q.color === m.color)) continue
          p[key] = m[key]
        }
      }
      if (host && m.type === 'bot') {
        const bots = this.players.filter((q) => q.bot)
        if (m.value === 'remove') {
          if (bots.length) this.leave(bots.at(-1).id, now)
        } else if (this.players.length < 4) {
          const nextIdx = [1, 2, 3].find((i) => !this.players.some((q) => q.id === 'bot-' + i)) || 1
          const nextName =
            botNames.find((label) => !this.players.some((q) => q.name === label)) || 'Bot ' + nextIdx
          this.add('bot-' + nextIdx, nextName, true)
        }
      }
      if (host && m.type === 'botDifficulty' && BOT_DIFFICULTIES.includes(m.value)) {
        this.config = { ...this.config, botDifficulty: m.value }
      }
      if (
        host &&
        m.type === 'config' &&
        Array.isArray(m.topics) &&
        [...levels, 'Mixta'].includes(m.level)
      ) {
        const botDifficulty = BOT_DIFFICULTIES.includes(m.botDifficulty)
          ? m.botDifficulty
          : this.config.botDifficulty
        this.config = {
          level: m.level,
          topics: this.topics.filter((t) => m.topics.includes(t)),
          botDifficulty,
        }
        const pool = eligible(this.bank, this.config)
        this.config.rehearsal = m.rehearsal === true && pool.some((q) => q.id === 'Q001')
        this.count = pool.length
      }
      const connected = this.players.filter((p) => !p.offline).length
      if (host && m.type === 'start' && this.count && connected >= 2) {
        this.lobby(now)
        if (m.intro === true) {
          this.introSkips.clear()
          this.set('intro', now, 6200)
        } else this.question(now)
      }
    }
    if (m.round !== this.round || m.phase !== this.phase) return
    if (m.type === 'skipIntro' && this.phase === 'intro' && !p.bot) {
      this.introSkips.add(id)
      this.maybeSkipIntro(now)
      return
    }
    if (m.type === 'answer') lock(this, id, m.value, now)
    if (this.phase === 'play' && (now >= this.end || this.arena?.outcome)) return
    if (
      m.type === 'reaction' &&
      !p.active &&
      this.phase === 'play' &&
      now >= p.talk &&
      ['👏', '🍅', '👻'].includes(m.value)
    ) {
      p.reaction = m.value
      if (m.value === '🍅') {
        p.talk = now + 1200
        p.tomatoes++
      } else {
        p.talk = now + 2400
        if (p.ghost) p.ghost.reveal = Math.max(p.ghost.reveal || 0, 2.4)
      }
    }
    if (m.type === 'ghostMove') ghostTarget(this, p, m.x, m.z)
    if (m.type === 'ghostFollow') ghostFollow(this, p, m.target)
    if (m.type === 'ghostAct') ghostAction(this, p, m.x, m.z)
    if (!p.active || !['lobby', 'play'].includes(this.phase)) return
    if (
      m.type === 'aim' &&
      this.phase === 'play' &&
      !p.offline &&
      !p.bot &&
      [11, 13].includes(this.game) &&
      ['move', 'click'].includes(m.kind) &&
      Number.isFinite(m.x) &&
      Math.abs(m.x) <= 7.2 &&
      Number.isFinite(m.z) &&
      Math.abs(m.z) <= 4.2
    )
      return extras[this.game].input(this, p, m)
    if (m.type === 'move' && this.game !== 13 && [-1, 0, 1].includes(m.x) && [-1, 0, 1].includes(m.z)) {
      if (this.game === 11 && (m.x || m.z)) this.arena.aim[p.color] = null
      p.input = { x: m.x, z: m.z }
    }
    if (m.type === 'hop') hop(this, p, m.x, m.z)
    if (m.type === 'action') action(this, p, m.value)
  }
  maybeSkipIntro(now) {
    if (this.phase !== 'intro') return
    const humans = this.players.filter((p) => !p.bot && !p.offline)
    if (humans.length > 0 && humans.every((q) => this.introSkips.has(q.id))) this.question(now)
  }
  view(now) {
    const { code, config, topics, count, phase, round, start, end, game, arena, winner, host, sandbox } =
      this
    const show = phase === 'reveal'
    const players = this.players.map(({ input, talk, reaction, ...p }) => ({
      ...p,
      reaction: talk > now ? reaction : null,
      locked: this.answers.has(p.id),
      answer: show ? this.answers.get(p.id) || 'Sin respuesta' : undefined,
    }))
    return {
      code,
      host,
      players,
      config,
      topics,
      count,
      phase,
      round,
      start,
      end,
      now,
      game,
      drawGames: this.drawGames,
      arena,
      lobbyHost: phase === 'lobby' ? this.lobbyHost : undefined,
      introSkip:
        phase === 'intro'
          ? {
              votes: [...this.introSkips].filter((sid) =>
                this.players.some((q) => q.id === sid && !q.bot && !q.offline),
              ),
              needed: this.players.filter((q) => !q.bot && !q.offline).length,
            }
          : undefined,
      sandbox,
      winner,
      winnerName: this.winnerName,
      winReason: this.winReason,
      question: phase === 'question' || show ? this.publicQ : undefined,
      report: phase === 'final' ? this.metrics?.summary(this) : undefined,
      solution: show ? this.q.answer : undefined,
    }
  }
}
