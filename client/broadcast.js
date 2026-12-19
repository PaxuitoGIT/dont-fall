import { DISTRICTS } from '../server/districts.js'
import { extras } from './extras.js'
import { posterArt } from './poster-art.js'
export { DISTRICTS }
// The server chooses the district. The local reel is only a broadcast effect.
export const DRAW_MS = 4200
export const DRAW_LOCK_MS = 900
export const DRAW_SPIN_MS = 3300
export const REEL_START = 1
export const REEL_LAND = 16
export const REEL_LENGTH = 19

export function wheelPos(remaining) {
  if (remaining <= DRAW_LOCK_MS) return REEL_LAND
  const u = Math.max(0, Math.min(1, 1 - (remaining - DRAW_LOCK_MS) / DRAW_SPIN_MS))
  const ease = 1 - Math.pow(1 - u, 2.8)
  return REEL_START + (REEL_LAND - REEL_START) * ease
}
export function wheelStep(remaining) {
  if (remaining <= DRAW_LOCK_MS) return -1
  return REEL_LAND - Math.round(wheelPos(remaining))
}
export function wheelIndex(remaining, winner, count = DISTRICTS.length) {
  const step = wheelStep(remaining)
  return step < 0 ? winner : (((winner - step) % count) + count) % count
}
export function reelSequence(order, winner) {
  const list = Array.isArray(order) && order.length ? order : DISTRICTS.map((d) => d.id)
  const winnerPos = Math.max(0, list.indexOf(winner))
  return Array.from(
    { length: REEL_LENGTH },
    (_, k) => list[(((winnerPos + (k - REEL_LAND)) % list.length) + list.length) % list.length],
  )
}

function portArt() {
  return `<rect width="220" height="122" fill="#604ca6"/><path fill="#fa8494" d="M0 39h220v45H0z"/><circle cx="151" cy="48" r="31" fill="#ffdd83"/>
<path fill="#238cbc" d="M0 70h220v52H0z"/><path stroke="#71e4ff" stroke-width="3" d="M3 83h47m122 9h43M8 105h38m135 4h26"/>
<g stroke="#281840" stroke-width="3" stroke-linejoin="round"><path fill="#ffb02e" d="M22 78L30 9h10l10 69H39l-5-45-3 45z"/><path fill="#ffe763" d="M6 17L35 4l69 16v6H6z"/><path fill="none" d="M88 26v14m-8 8 8-8 8 8"/><rect x="69" y="46" width="38" height="21" rx="2" fill="#f25441"/><path d="M77 50v13m8-13v13m8-13v13m8-13v13" stroke="#ad2849"/>
<ellipse cx="113" cy="95" rx="77" ry="23" fill="#193852"/><ellipse cx="113" cy="88" rx="77" ry="21" fill="#516486" stroke="#95ffee"/><path fill="#ffcd29" d="M103 89V69h20v20q-10 6-20 0z"/>
<path stroke-width="14" stroke-linecap="round" d="M31 98l167-54"/><path stroke="#ff4637" stroke-width="9" stroke-linecap="round" d="M31 98l167-54"/><path stroke="white" stroke-width="9" stroke-dasharray="9 13" d="M31 98l167-54"/><circle cx="113" cy="71" r="11" fill="#ffd532"/></g><path fill="none" stroke="#fff9ae" stroke-width="3" d="M159 44q32-17 49-7m-39-5 19-6M52 105l27-7"/>`
}
export function districtArt(index) {
  const art = index === 14 ? portArt() : (extras[index]?.art() ?? posterArt(index))
  return '<svg aria-hidden="true" viewBox="0 0 220 122">' + art + '</svg>'
}

export function drawCards(games, slots, winner = 0) {
  const list = Array.isArray(slots) && slots.length ? slots : games.map((_, i) => i)
  const target = list.includes(winner) ? winner : list[0]
  const strip = reelSequence(list, target)
  return `<div class="center lottery"><small id="draw-title">¿DÓNDE JUGAMOS?</small>
    <div class="roulette-window" data-slots="3">
      <div class="roulette-needle" aria-hidden="true"></div>
      <div class="wheel" id="wheel-strip" style="--pos:${REEL_START}">${strip.map((gameId, k) => `<div id="wheel${k}" class="wheel-card" data-slot="${k}" data-game="${gameId}">${districtArt(gameId)}<strong>${games[gameId]}</strong></div>`).join('')}</div>
    </div>
    <span class="draw-track"></span></div>`
}
export function line(round, n) {
  const choices =
    n > 1
      ? [
          '¡Hay duelo! Que gire la ruleta.',
          '¡Más de un acierto! Nos vamos a la ciudad.',
          'El punto se decide en la pista.',
        ]
      : n
        ? [
            'Un punto sin despeinarse.',
            '¡En solitario y por la puerta grande!',
            'Una respuesta de oro. El resto, al sótano.',
          ]
        : [
            '¿Habéis estudiado juntos?',
            'Menudo silencio. Hasta la ruleta se ha dormido.',
            '¡Planta baja para todo el mundo!',
          ]
  return choices[(round - 1) % choices.length]
}
