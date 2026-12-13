import { networkInterfaces } from 'node:os'
import { isIPv4 } from 'node:net'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export function selectAddress(interfaces, requested) {
  const options = new Set(
    Object.values(interfaces)
      .flat()
      .filter(
        (i) =>
          i &&
          !i.internal &&
          isIPv4(i.address) &&
          /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(i.address),
      )
      .map((i) => i.address),
  )
  if (requested && options.has(requested)) return requested
  if (!requested && options.size === 1) return [...options][0]
  if (!options.size) throw Error('Conecta el equipo a una red privada con IPv4.')
  throw Error('Selecciona la IPv4 de la red del aula con LAN_IP entre ' + [...options].join(', '))
}

export function isEntrypoint(metaUrl, entry = process.argv[1]) {
  if (!entry) return false
  const self = resolve(fileURLToPath(metaUrl))
  const target = resolve(entry)
  return process.platform === 'win32' ? self.toLowerCase() === target.toLowerCase() : self === target
}

if (isEntrypoint(import.meta.url)) {
  if (!existsSync(new URL('../dist/index.html', import.meta.url)))
    throw Error('Ejecuta npm run build antes de iniciar la LAN.')
  process.env.HOST = selectAddress(networkInterfaces(), process.env.LAN_IP)
  process.env.PORT = '3173'
  await import('../server/main.js')
}
