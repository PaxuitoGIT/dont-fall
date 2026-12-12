import test from 'node:test'
import assert from 'node:assert/strict'
import { bank } from '../server/bank.js'
import { levels, cycle, normalize, eligible } from '../server/quiz.js'
test('U5/U8 300 distinct questions with valid keys and resources', () => {
  assert.equal(bank.length, 300)
  assert.equal(new Set(bank.map((q) => q.id)).size, 300)
  assert.equal(new Set(bank.map((q) => q.visual + ' ' + q.prompt)).size, 300)
  assert.equal(new Set(bank.map((q) => q.format)).size, 8)
  const topics = new Set(bank.map((q) => q.topic))
  assert.equal(topics.size, 12)
  for (const topic of topics)
    assert.equal(eligible(bank, { topics: [topic], level: 'Mixta' }).length, 25)
  for (const q of bank) {
    assert.ok(q.answer && q.prompt && q.answer.length <= 60, q.id)
    if (q.options.length) {
      assert.ok([2, 4].includes(q.options.length) && q.options.includes(q.answer), q.id)
      assert.equal(new Set(q.options.map(normalize)).size, q.options.length)
    }
    if (q.format === 'Bandera') assert.match(q.visual, /^data:image\/svg/)
    if (q.format === 'Anagrama')
      assert.equal([...q.visual.replaceAll(' ', '')].sort().join(''), [...q.answer].sort().join(''))
  }
})
test('U8 all 30 blocks are balanced and unique', () => {
  const deck = cycle(bank)
  assert.equal(new Set(deck.map((q) => q.id)).size, 300)
  while (deck.length) {
    const block = deck.splice(0, 10)
    assert.deepEqual(
      levels.map((l) => block.filter((q) => q.difficulty === l).length),
      [5, 3, 2],
    )
  }
})
