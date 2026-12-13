import { buildMusic } from './music.js'
import { build } from 'esbuild'
import { copyFile, mkdir } from 'node:fs/promises'
await mkdir('dist', { recursive: true })
await buildMusic('dist')
const copy = (from, to) => copyFile(from, 'dist/' + to)
for (const name of ['index.html', 'game.css', 'cover.png']) await copy('client/' + name, name)
await copy('node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2', 'body.woff2')
await copy('node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2', 'title.woff2')
for (const name of [
  'entrada',
  'pregunta',
  'trampilla',
  'ruleta',
  'final',
  'locutor-saludo',
  'locutor-ironia',
  'locutor-victoria',
  'sala',
]) {
  const version = name.startsWith('locutor') || name === 'sala' ? 'v0.6' : 'v1.0'
  await copy('Docs/arte/audio/' + version + '/' + name + '.wav', name + '.wav')
}
await build({
  entryPoints: ['client/app.js'],
  outdir: 'dist',
  bundle: true,
  format: 'esm',
  splitting: true,
  minify: true,
  legalComments: 'inline',
  loader: { '.svg': 'text' },
  logLevel: 'info',
})
