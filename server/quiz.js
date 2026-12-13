export function shuffled(items, random = Math.random) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
export function normalize(value) {
  return String(value)
    .trim()
    .toUpperCase()
    .normalize('NFC')
    .replace(/[ÁÉÍÓÚÜ]/g, (c) => c.normalize('NFD')[0])
}
export const levels = ['Fácil', 'Media', 'Difícil']
export function eligible(bank, config) {
  return bank.filter(
    (q) =>
      config.topics.includes(q.topic) && (config.level === 'Mixta' || q.difficulty === config.level),
  )
}
export function cycle(pool, last, random = Math.random) {
  const groups = levels.map((l) =>
    shuffled(
      pool.filter((q) => q.difficulty === l),
      random,
    ),
  )
  const result = []
  while (result.length < pool.length) {
    const block = groups.flatMap((group, i) => group.splice(0, [5, 3, 2][i]))
    for (const group of groups) block.push(...group.splice(0, 10 - block.length))
    result.push(...shuffled(block, random))
  }
  if (result.length > 1 && result[0].id === last) [result[0], result[1]] = [result[1], result[0]]
  return result
}
export function publicQuestion(q, random = Math.random) {
  const { prompt, format, topic, difficulty, visual, options } = q
  return {
    prompt,
    format,
    topic,
    difficulty,
    visual,
    options: format === 'Verdadero o falso' ? options : shuffled(options, random),
  }
}
export function lock(room, id, value, now) {
  if (now >= room.end) return false
  if (room.phase !== 'question' || !room.players.some((p) => p.id === id) || room.answers.has(id))
    return false
  if (typeof value !== 'string' || !value.trim() || value.length > 60) return false
  if (room.q.options.length && !room.q.options.includes(value)) return false
  room.answers.set(id, value.trim())
  room.metrics?.recordAnswer(room, id, now)
  return true
}
export function correct(q, value) {
  if (!value) return false
  const answer = normalize(value)
  if (
    q.format === 'Completar palabra' &&
    q.variants?.some((v) => normalize(v) === answer.replace(/\s+/gu, ''))
  )
    return true
  return [q.answer, ...(q.variants || [])].some((a) => normalize(a) === answer)
}
