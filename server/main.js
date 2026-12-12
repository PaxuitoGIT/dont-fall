import { createGame } from './http.js'
import { existsSync } from 'node:fs'
if (!existsSync(new URL('../dist/index.html', import.meta.url))) await import('../scripts/build.js')
const port = Number(process.env.PORT || 3173)
createGame().http.listen(port, process.env.HOST || '127.0.0.1', () =>
  console.log("Don't Fall! http://localhost:" + port),
)
