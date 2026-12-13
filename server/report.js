// Aggregate only on the server. No aliases, answers or transport identifiers in the export.
export class MatchReport {
  constructor(room, now) {
    this.start = this.previous = now
    this.questionMs = this.gameMs = this.rounds = 0
    this.bot = room.players.some((p) => p.bot)
    this.rehearsal = !!room.config.rehearsal
    this.seats = new Map(
      room.players.map((p, index) => [
        p.id,
        {
          seat: index + 1,
          watchMs: 0,
          answers: 0,
          responseMs: 0,
          plazas: 0,
          survived: 0,
        },
      ]),
    )
    this.byFormat = {}
    this.roundOutcomes = { zero: 0, direct: 0, duel: 0 }
    this.overtimeMs = 0
    this.gameMsByDistrict = {}
  }
  advance(room, now) {
    const dt = Math.max(0, now - this.previous)
    this.previous = now
    if (room.phase === 'question') this.questionMs += dt
    if (room.phase !== 'play') return
    this.gameMs += dt
    if (room.arena?.overtime) this.overtimeMs += dt
    this.gameMsByDistrict[room.game] = (this.gameMsByDistrict[room.game] ?? 0) + dt
    for (const p of room.players) if (!p.active) this.seats.get(p.id).watchMs += dt
  }
  recordAnswer(room, id, now) {
    const row = this.seats.get(id)
    row.answers++
    row.responseMs += now - room.start
    this.format.responseMs += now - room.start
    this.format.answers++
  }
  enter(room, phase, now) {
    this.advance(room, now)
    if (phase === 'question') {
      this.rounds++
      const key = room.q.format + ' / ' + room.q.difficulty
      this.format = this.byFormat[key] ??= { entries: 0, answers: 0, responseMs: 0, hits: 0 }
      this.format.entries += room.players.length
    }
    if (phase === 'reveal') {
      const hits = room.players.filter((p) => p.active).length
      this.format.hits += hits
      this.roundOutcomes[hits === 0 ? 'zero' : hits === 1 ? 'direct' : 'duel']++
    }
    if (phase === 'play' && (room.game === 1 || room.game === 2) && !room.arena.overtime) {
      this.plaza = room.players.filter((p) => p.active).map((p) => p.id)
      for (const id of this.plaza) this.seats.get(id).plazas++
    }
    if (phase === 'final' || phase === 'result') {
      if (this.plaza?.includes(room.winner)) this.seats.get(room.winner).survived++
      this.plaza = null
    }
  }
  summary(room) {
    const active = this.questionMs + this.gameMs
    return {
      playerCount: this.seats.size,
      departures: this.seats.size - room.players.length,
      roundOutcomes: this.roundOutcomes,
      gameMsByDistrict: this.gameMsByDistrict,
      overtimeMs: this.overtimeMs,
      transitionMs: this.previous - this.start - active,
      questionPercent: active ? 100 - Math.round((100 * this.gameMs) / active) : null,
      bot: this.bot,
      rehearsal: this.rehearsal,
      rounds: this.rounds,
      elapsedMs: this.previous - this.start,
      questionMs: this.questionMs,
      gameMs: this.gameMs,
      gamePercent: active ? Math.round((100 * this.gameMs) / active) : null,
      formats: this.byFormat,
      players: room.players.map((p) => {
        const row = this.seats.get(p.id)
        return {
          ...row,
          score: p.score,
          hits: p.hits,
          avgAnswerMs: row.answers ? Math.round(row.responseMs / row.answers) : null,
        }
      }),
    }
  }
}
