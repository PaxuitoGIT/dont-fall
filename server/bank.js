import { readFileSync } from 'node:fs'

function flag(code) {
  return readFileSync(
    new URL('../node_modules/flag-icons/flags/4x3/' + code + '.svg', import.meta.url),
    'utf8',
  )
}
export function loadBank(
  records,
  readFlag = flag,
  skip = (id) => console.warn('Missing flag, skipping ' + id),
) {
  const result = []
  for (const q of records) {
    if (q.format !== 'Bandera') {
      result.push(q)
      continue
    }
    if (!/^flag\/[a-z]{2}$/.test(q.visual)) throw Error('Invalid flag code')
    let svg
    try {
      svg = readFlag(q.visual.slice(5))
    } catch (err) {
      if (err.code !== 'ENOENT') throw err
    }
    if (!svg || !/<svg\b[^>]*>[\s\S]*<\/svg>/i.test(svg)) {
      skip(q.id)
      continue
    }
    const clean = svg.replace(/<title[^>]*>.*?<\/title>/gis, '')
    result.push({ ...q, visual: 'data:image/svg+xml;base64,' + Buffer.from(clean).toString('base64') })
  }
  return result
}
export const bank = loadBank(
  JSON.parse(readFileSync(new URL('./questions.json', import.meta.url), 'utf8')),
)
