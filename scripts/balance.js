import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export function aggregate(reports) {
  const groups = new Map()
  let excluded = 0
  for (const r of reports) {
    if (
      ![2, 3, 4].includes(r.playerCount) ||
      ![r.gameMs, r.questionMs, r.elapsedMs, r.rounds, r.departures, r.roundOutcomes?.duel].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      ) ||
      r.gameMs + r.questionMs > r.elapsedMs ||
      !r.rounds ||
      !Array.isArray(r.players) ||
      r.players.some((p) => !Number.isFinite(p.watchMs) || p.watchMs < 0 || p.watchMs > r.gameMs)
    )
      throw Error('Expected a complete balance report')
    if (r.bot !== false || r.rehearsal !== false || r.departures || r.players.length !== r.playerCount) {
      excluded++
      continue
    }
    const size = r.playerCount
    const row = groups.get(size) ?? {
      size,
      matches: 0,
      rounds: 0,
      duels: 0,
      time: 0,
      game: 0,
      active: 0,
      watch: 0,
    }
    groups.set(size, row)
    row.matches++
    row.rounds += r.rounds
    row.duels += r.roundOutcomes.duel
    row.time += r.elapsedMs
    row.active += r.gameMs + r.questionMs
    row.game += r.gameMs
    row.watch += r.players.reduce((sum, p) => sum + p.watchMs, 0)
  }
  return {
    excluded,
    groups: [...groups.values()]
      .sort((a, b) => a.size - b.size)
      .map((r) => ({
        players: r.size,
        matches: r.matches,
        rounds: r.rounds,
        duels: r.duels,
        gamePercent: r.active ? Math.round((100 * r.game) / r.active) : null,
        meanSeconds: Math.round(r.time / 1000 / r.matches),
        meanWatchSecondsPerPlayer: Math.round(r.watch / 1000 / r.matches / r.size),
      })),
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const files = process.argv.slice(2)
  if (!files.length) throw Error('Usage: node scripts/balance.js match1.json [match2.json ...]')
  console.log(JSON.stringify(aggregate(files.map((f) => JSON.parse(readFileSync(f, 'utf8')))), null, 2))
}
