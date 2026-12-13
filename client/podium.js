// Equal scores get equal heights. The winner stands near the centre, even with four seats.
export function podiumLayout(players) {
  const ordered = [...players].sort((a, b) => b.score - a.score)
  const slots = [[0], [0, 1], [1, 0, 2], [1, 2, 0, 3]][ordered.length - 1] ?? []
  return ordered.map((p, index) => ({
    id: p.id,
    x: (slots[index] - (players.length - 1) / 2) * 2.12,
    height: p.score === 5 ? 1.84 : 0.48 + p.score * 0.21,
    winner: p.score === 5,
  }))
}
