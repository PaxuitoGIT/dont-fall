import { createGame } from './http.js'
import { existsSync } from 'node:fs'
if (!existsSync(new URL('../dist/index.html', import.meta.url))) await import('../scripts/build.js')
const port = Number(process.env.PORT || 3173)
const host = process.env.HOST || '127.0.0.1'
const app = createGame()
app.http.listen(port, host, () => {
  const address = host.includes(':') ? '[' + host + ']' : host
  console.log("Don't Fall! http://" + address + ':' + app.http.address().port)
})
