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
export function wheelIndex(remaining, winner, count = 5) {
  const step = wheelStep(remaining)
  return step < 0 ? winner : (((winner - step) % count) + count) % count
}
export function reelSequence(order, winner) {
  const list = Array.isArray(order) && order.length ? order : [0, 1, 2, 3, 4]
  const winnerPos = Math.max(0, list.indexOf(winner))
  return Array.from(
    { length: REEL_LENGTH },
    (_, k) => list[(((winnerPos + (k - REEL_LAND)) % list.length) + list.length) % list.length],
  )
}

function preview(index) {
  const art =
    index === 4
      ? '<rect x="14" y="16" width="192" height="90" rx="10" fill="#252c4a" stroke="#5ceaff" stroke-width="3"/><rect x="14" y="48" width="192" height="24" fill="#10142a"/><path d="M16 48H204M16 72H204" stroke="#ffca21" stroke-dasharray="10 8" stroke-width="4"/><rect x="74" y="51" width="72" height="18" rx="4" fill="#ffb91e" stroke="#18132b" stroke-width="2"/><path d="M84 51V16M136 51V16" stroke="#d8e6ff" stroke-width="2.5"/><path d="M20 32H200M20 90H200" stroke="#ffe98a" stroke-dasharray="12 10" stroke-width="2.5" opacity="0.7"/><rect x="34" y="22" width="38" height="18" rx="5" fill="#ff4769"/><rect x="44" y="25" width="16" height="12" rx="2" fill="#7de8ff"/><rect x="132" y="80" width="46" height="20" rx="5" fill="#32a4ff"/><rect x="140" y="83" width="16" height="14" rx="2" fill="#7de8ff"/>'
      : index === 3
        ? '<ellipse cx="110" cy="68" rx="91" ry="43" fill="#244782" stroke="#4cfdd1" stroke-width="5"/><path d="M42 93L178 43" stroke="#ff6729" stroke-width="14"/><path d="M42 93L178 43" stroke="#fff6c1" stroke-dasharray="6 10" stroke-width="12"/><circle cx="110" cy="68" r="13" fill="#ffb629"/>'
        : index === 0
          ? `<path fill="#b9534f" d="M25 35H195V109H25Z"/>
       <path fill="#672551" d="M35 42H185V94H35Z"/>
       ${Array.from({ length: 7 }, (_, i) => `<path transform="translate(${12 + i * 28} 0)" fill="${i % 2 ? '#fff5cd' : '#ff384d'}" d="M0 26L4 7H26L28 26V32A14 12 0 0 1 0 32Z"/>`).join('')}
       <rect x="17" y="88" width="186" height="19" rx="5" fill="#ff7461"/>
       ${[62, 110, 158].map((x, i) => `<g transform="translate(${x} ${i === 1 ? 53 : 71})"><circle r="19" fill="#ffac0d" stroke="#fff488" stroke-width="4"/><path fill="#fff9bd" d="M0-12L8 0L0 12L-8 0Z"/></g>`).join('')}`
          : index === 1
            ? `<path d="M0 87L45 35L90 87L135 35L180 87L220 35" fill="none" stroke="#7328b2" stroke-width="4"/>
       ${['#ff3862', '#24a9ff', '#ffc31e'].map((color, i) => `<g transform="translate(${45 + 65 * i} ${i === 1 ? 40 : 71}) rotate(${(i - 1) * 10})"><rect x="-29" y="-19" width="58" height="53" rx="10" fill="#180c57"/><rect x="-29" y="-26" width="58" height="50" rx="10" fill="${color}" stroke="#ffefff" stroke-width="2"/><path stroke="white" fill="none" stroke-width="6" d="${['M-12 0a12 12 0 1 1 24 0a12 12 0 1 1 -24 0', 'M-12-12L12 12M-12 12L12-12', 'M0-15L15 0L0 15L-15 0Z'][i]}"/></g>`).join('')}`
            : `<rect x="14" y="84" width="192" height="22" rx="6" fill="#2c355f" stroke="#ffc31e" stroke-width="3"/>
       ${[55, 110, 165].map((x) => `<ellipse cx="${x}" cy="95" rx="20" ry="7" fill="#ff3b5c" opacity="0.85"/>`).join('')}
       ${[
         [55, 42, -8],
         [110, 26, 4],
         [165, 52, 7],
       ]
         .map(
           ([x, y, rot]) =>
             `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-18" y="-18" width="36" height="36" rx="5" fill="#e59a4c" stroke="#ffe1a8" stroke-width="2"/><path fill="#ff3b5c" d="M-4-18H4V18H-4Z M-18-4H18V4H-18Z"/><rect x="5" y="-13" width="9" height="7" rx="1" fill="#fff7df"/></g>`,
         )
         .join('')}`
  return '<svg aria-hidden="true" viewBox="0 0 220 122">' + art + '</svg>'
}

export function drawCards(games, slots, winner = 0) {
  const list = Array.isArray(slots) && slots.length ? slots : games.map((_, i) => i)
  const target = list.includes(winner) ? winner : list[0]
  const strip = reelSequence(list, target)
  return `<div class="center lottery"><small id="draw-title">¿DÓNDE JUGAMOS?</small>
    <div class="roulette-window" data-slots="3">
      <div class="roulette-needle" aria-hidden="true"></div>
      <div class="wheel" id="wheel-strip" style="--pos:${REEL_START}">${strip.map((gameId, k) => `<div id="wheel${k}" class="wheel-card" data-slot="${k}" data-game="${gameId}">${preview(gameId)}<strong>${games[gameId]}</strong></div>`).join('')}</div>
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
