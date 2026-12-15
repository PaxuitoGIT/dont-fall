export function awards(players, rows) {
  const result = []
  function prize(label, score, direction = 1) {
    const values = rows.map((row, i) => score(row, players[i]))
    const valid = values.filter(Number.isFinite)
    if (valid.length < 2 || new Set(valid).size < 2) return
    const best = direction === 1 ? Math.max(...valid) : Math.min(...valid)
    result.push([label, players.filter((_, i) => values[i] === best)])
  }
  prize('Enciclopedia con patas', (_, p) => p.hits)
  prize('Cliente del sótano', (_, p) => p.falls)
  prize('Manos inquietas', (_, p) => p.pushes)
  prize('Tomate de oro', (_, p) => p.tomatoes)
  prize('A mi ritmo', (r) => r.avgAnswerMs)
  prize('Visto y no visto', (r) => (r.plazas ? r.survived : null), -1)
  return result
}
export function frameCounter() {
  let last = null
  const districts = [
    { frames: 0, ms: 0 },
    { frames: 0, ms: 0 },
    { frames: 0, ms: 0 },
    { frames: 0, ms: 0 },
    { frames: 0, ms: 0 },
  ]
  return {
    sample(time, game) {
      if (game == null) {
        last = null
        return
      }
      const row = districts[game]
      if (!row) return
      if (last != null) {
        row.ms += time - last
        row.frames++
      }
      last = time
    },
    averages() {
      return districts.map((row) => (row.ms > 0 ? Math.round((1000 * row.frames) / row.ms) : null))
    },
  }
}
