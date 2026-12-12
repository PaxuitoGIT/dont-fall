import { readFileSync } from 'node:fs'
export const bank = JSON.parse(readFileSync(new URL('./questions.json', import.meta.url), 'utf8'))
for (const q of bank) {
  if (q.format === 'Bandera') {
    const code = q.visual.slice(5)
    if (!/^[a-z]{2}$/.test(code)) throw Error('Invalid flag code')
    const file = new URL('../node_modules/flag-icons/flags/4x3/' + code + '.svg', import.meta.url)
    const svg = readFileSync(file, 'utf8').replace(/<title[^>]*>.*?<\/title>/gis, '')
    q.visual = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64')
  }
}
