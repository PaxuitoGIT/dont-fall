import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadBank } from '../server/bank.js'
import { correct } from '../server/quiz.js'
const raw = JSON.parse(readFileSync(new URL('../server/questions.json', import.meta.url)))
const sheet = readFileSync(new URL('../Docs/Banco-editorial.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
// The editorial worksheet uses a single physical line per question and doubled quotes.
function fields(row) {
  const values = []
  let field = '',
    quoted = false
  for (let i = 0; i < row.length; i++) {
    const c = row[i]
    if (c === '"') {
      if (quoted && row[i + 1] === '"') {
        field += '"'
        i++
      } else quoted = !quoted
    } else if (c === ',' && !quoted) {
      values.push(field)
      field = ''
    } else field += c
  }
  assert.equal(quoted, false)
  return [...values, field]
}
test('U5 every editorial row matches its runtime question by ID', () => {
  const rows = sheet.slice(1).map(fields)
  const index = new Map(rows.map((row) => [row[0], row]))
  assert.equal(rows.length, 300)
  assert.equal(index.size, 300)
  for (const q of raw) {
    const row = index.get(q.id)
    assert.equal(row.length, 13)
    assert.deepEqual(
      [...row.slice(0, 4), ...row.slice(7, 12)],
      [
        q.id,
        q.topic,
        q.difficulty,
        q.format,
        q.prompt,
        q.options.join(' | '),
        q.answer,
        q.variants.join(' | '),
        q.visual,
      ],
      q.id,
    )
    if (q.format === 'Completar palabra') {
      const letters = q.visual.split(' ')
      const missing = [...q.answer].filter((_, i) => letters[i] === '_')
      assert.ok(correct(q, q.answer), q.id)
      assert.ok(!correct(q, missing.join('')), q.id)
      assert.ok(!correct(q, missing.join(' ')), q.id)
    }
    const num = Number(q.id.slice(1))
    if (num >= 101 && num <= 200) assert.ok(row[12].trim().length > 0, q.id + ' missing source')
  }
  const tallin = raw.find((q) => q.id === 'Q068')
  assert.ok(correct(tallin, 'TALLIN'))
  assert.ok(correct(tallin, 'TALLINN'))
})
test('S4 omit missing and malformed flags before drawing a question', () => {
  const sample = raw.filter((q) => ['Q001', 'Q051', 'Q053', 'Q055'].includes(q.id))
  const omitted = []
  const bank = loadBank(
    sample,
    (code) => {
      if (code === 'es') throw Object.assign(Error('Missing'), { code: 'ENOENT' })
      if (code === 'jp') return '<html>broken</html>'
      return '<svg><title>Country</title><path/></svg>'
    },
    (id) => omitted.push(id),
  )
  assert.deepEqual(omitted, ['Q051', 'Q053'])
  assert.deepEqual(
    bank.map((q) => q.id),
    ['Q001', 'Q055'],
  )
  assert.ok(!Buffer.from(bank[1].visual.split(',')[1], 'base64').toString().includes('Country'))
  assert.equal(sample[1].visual, 'flag/es')
})
