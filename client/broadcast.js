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

export const DISTRICTS = [
  {
    id: 0,
    name: 'Mercado a la fuga',
    short: 'Mercado',
    category: 'Monedas',
    duration: '24 s',
    desc: 'Recoge monedas y lanza pelotas',
  },
  {
    id: 1,
    name: 'Plaza Neón',
    short: 'Plaza',
    category: 'Supervivencia',
    duration: '24 s',
    desc: 'Alcanza la baldosa con el símbolo',
  },
  {
    id: 2,
    name: 'Lluvia de paquetes',
    short: 'Paquetes',
    category: 'Supervivencia',
    duration: '24 s',
    desc: 'Esquiva las zonas de impacto',
  },
  {
    id: 3,
    name: 'Barrido municipal',
    short: 'Barrido',
    category: 'Supervivencia',
    duration: '24 s',
    desc: 'Salta la barra giratoria y empuja',
  },
  {
    id: 4,
    name: 'Hora punta',
    short: 'Hora punta',
    category: 'Carrera',
    duration: '20 s',
    desc: 'Salta casilla a casilla entre coches y grúas',
  },
]

export function districtArt(index) {
  const art =
    index === 0
      ? // Mercado a la fuga: striped stall, beveled coins, +3 bonus coin & dodgeball arc
        `<rect x="10" y="96" width="200" height="18" rx="6" fill="#1b2458" opacity="0.65"/>
         <path d="M26 38H194V102H26Z" fill="#7c2848" stroke="#180e36" stroke-width="3"/>
         <rect x="36" y="42" width="148" height="46" fill="#3a1638"/>
         <path d="M36 62H184M72 42V88M148 42V88" stroke="#5f244c" stroke-width="2" opacity="0.6"/>
         <path d="M18 14H202L210 38H10Z" fill="#ff3c55" stroke="#180e36" stroke-width="3"/>
         ${Array.from(
           { length: 7 },
           (_, i) =>
             `<path d="M${14 + i * 27.5} 14H${41.5 + i * 27.5}L${41.5 + i * 27.5} 37A13.8 11 0 0 1 ${14 + i * 27.5} 37Z" fill="${i % 2 ? '#fff4cf' : '#ff3c55'}" stroke="#180e36" stroke-width="2"/>`,
         ).join('')}
         <rect x="14" y="84" width="192" height="22" rx="5" fill="#e65f52" stroke="#180e36" stroke-width="3"/>
         <rect x="18" y="87" width="184" height="6" rx="3" fill="#ff987d"/>
         <path d="M28 95H192" stroke="#9e2f3c" stroke-width="3" opacity="0.5"/>
         ${[
           [58, 72, 16, false],
           [110, 58, 22, true],
           [162, 72, 16, false],
         ]
           .map(
             ([cx, cy, r, big]) =>
               `<g transform="translate(${cx} ${cy})">
                 <ellipse cx="0" cy="${r + 2}" rx="${r * 0.72}" ry="4" fill="#180e36" opacity="0.45"/>
                 <circle r="${r}" fill="#ff9d00" stroke="#180e36" stroke-width="3"/>
                 <circle r="${r - 4}" fill="#ffd233" stroke="#fff3a8" stroke-width="2"/>
                 ${big ? '<path d="M0-11L3.3-3.5L11-2.5L5.2 2.8L6.8 10.5L0 6.5L-6.8 10.5L-5.2 2.8L-11-2.5L-3.3-3.5Z" fill="#fff9c4" stroke="#b86500" stroke-width="1.5"/>' : '<path d="M0-8L6 0L0 8L-6 0Z" fill="#fff7b8"/>'}
                 <path d="M${-r * 0.45} ${-r * 0.35}A${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.1} ${-r * 0.62}" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
               </g>`,
           )
           .join('')}
         <path d="M132 24L142 30L148 39" fill="none" stroke="#fff3a8" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4"/>
         <g transform="translate(184 26)">
           <circle r="13" fill="#ff3052" stroke="#180e36" stroke-width="2.5"/>
           <path d="M-9-2C-3-6 4-6 10-2M-8 5C-2 2 5 2 9 5" fill="none" stroke="#ff9aaa" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
           <circle cx="-4" cy="-5" r="3" fill="#fff" opacity="0.7"/>
         </g>
         <path d="M84 36L86 42L92 44L86 46L84 52L82 46L76 44L82 42Z M139 48L140.5 52L144.5 53.5L140.5 55L139 59L137.5 55L133.5 53.5L137.5 52Z" fill="#fff6b8"/>`
      : index === 1
        ? // Plaza Neón: perspective grid, falling pit & 3D beveled glowing symbol tiles
          `<path d="M10 108L48 32H172L210 108Z" fill="#170f42" stroke="#6c45df" stroke-width="2.5"/>
           <path d="M29 70H191M19 90H201M39 50H181M79 32L58 108M110 32V108M141 32L162 108" stroke="#532ca8" stroke-width="2" opacity="0.7"/>
           <rect x="88" y="83" width="44" height="18" rx="4" fill="#07041c" stroke="#3c217a" stroke-width="2"/>
           ${[
             [
               46,
               74,
               -8,
               '#ff3562',
               '#ff8aa3',
               '#9d143b',
               '<circle r="13" fill="none" stroke="#fff" stroke-width="6"/>',
             ],
             [
               110,
               46,
               0,
               '#1fa8ff',
               '#8be0ff',
               '#0b519c',
               '<path d="M-12-12L12 12M-12 12L12-12" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/>',
             ],
             [
               174,
               74,
               8,
               '#ffbe1c',
               '#fff09c',
               '#9c5c00',
               '<path d="M0-14L14 0L0 14L-14 0Z" fill="none" stroke="#fff" stroke-width="5.5" stroke-linejoin="round"/>',
             ],
           ]
             .map(
               ([tx, ty, rot, fill, hi, side, glyph]) =>
                 `<g transform="translate(${tx} ${ty}) rotate(${rot})">
                   <rect x="-31" y="-17" width="62" height="52" rx="11" fill="${side}" stroke="#120b34" stroke-width="3"/>
                   <rect x="-31" y="-26" width="62" height="49" rx="11" fill="${fill}" stroke="#120b34" stroke-width="3"/>
                   <rect x="-25" y="-21" width="50" height="38" rx="7" fill="none" stroke="${hi}" stroke-width="2.5" opacity="0.85"/>
                   ${glyph}
                 </g>`,
             )
             .join('')}
           <path d="M18 24L20 29L25 31L20 33L18 38L16 33L11 31L16 29Z M200 18L202 23L207 25L202 27L200 32L198 27L193 25L198 23Z" fill="#7ff8ff"/>`
        : index === 2
          ? // Lluvia de paquetes: glowing target zones + 3D shaded falling parcels with speed lines
            `<rect x="12" y="84" width="196" height="24" rx="7" fill="#232c59" stroke="#ffca28" stroke-width="3"/>
             <rect x="16" y="88" width="188" height="10" rx="4" fill="#32417a"/>
             ${[54, 110, 166]
               .map(
                 (cx) =>
                   `<g transform="translate(${cx} 96)">
                     <ellipse rx="23" ry="8" fill="#ff2e55" opacity="0.35"/>
                     <ellipse rx="16" ry="5.5" fill="none" stroke="#ff5274" stroke-width="2.5"/>
                     <ellipse rx="7" ry="2.6" fill="#ffd2dc"/>
                   </g>`,
               )
               .join('')}
             <path d="M46 12V30M62 8V28M104 4V16M116 4V18M158 14V34M174 10V32" stroke="#ffe5a3" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
             ${[
               [54, 52, -10, 0.96],
               [110, 34, 4, 1.08],
               [166, 56, 9, 0.94],
             ]
               .map(
                 ([px, py, rot, sc]) =>
                   `<g transform="translate(${px} ${py}) rotate(${rot}) scale(${sc})">
                     <rect x="-20" y="-17" width="40" height="36" rx="5" fill="#b36b2c" stroke="#181232" stroke-width="2.8"/>
                     <rect x="-20" y="-20" width="40" height="33" rx="5" fill="#f0a857" stroke="#181232" stroke-width="2.5"/>
                     <path d="M-19-11H19" stroke="#ffd89c" stroke-width="3" opacity="0.7"/>
                     <path d="M-4.5-20H4.5V16H-4.5Z M-20-6H20V2H-20Z" fill="#ff3b5c"/>
                     <path d="M-4.5-20H4.5V-12H-4.5Z" fill="#ff738a"/>
                     <rect x="7" y="-16" width="10" height="7" rx="1.5" fill="#fff7df" stroke="#181232" stroke-width="1"/>
                     <path d="M9-13H15M9-11H13" stroke="#5b6680" stroke-width="1.2"/>
                   </g>`,
               )
               .join('')}
             <path d="M54 74V84M110 60V83M166 76V84" stroke="#ff5274" stroke-width="2.5" stroke-dasharray="3 3" opacity="0.85"/>`
          : index === 3
            ? // Barrido municipal: 3D circular deck, rotation arcs, striped sweeper bar & turret
              `<ellipse cx="110" cy="76" rx="94" ry="38" fill="#0d1b49" stroke="#120c30" stroke-width="3"/>
               <ellipse cx="110" cy="68" rx="94" ry="37" fill="#1e3f82" stroke="#4fffe0" stroke-width="4.5"/>
               <ellipse cx="110" cy="68" rx="68" ry="26" fill="#27509e" stroke="#62fff0" stroke-width="2" opacity="0.65"/>
               <ellipse cx="110" cy="68" rx="34" ry="13" fill="#162e66" stroke="#ffca2b" stroke-width="2.5"/>
               <path d="M36 44A80 30 0 0 1 82 32" fill="none" stroke="#6fffe8" stroke-width="3.5" stroke-linecap="round"/>
               <path d="M77 26L87 32L78 39" fill="none" stroke="#6fffe8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
               <path d="M184 92A80 30 0 0 1 138 104" fill="none" stroke="#ffd84d" stroke-width="3.5" stroke-linecap="round"/>
               <path d="M143 110L133 104L142 97" fill="none" stroke="#ffd84d" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
               <g transform="translate(110 66) rotate(-20)">
                 <rect x="-82" y="-5" width="164" height="18" rx="8" fill="#120d30" opacity="0.55"/>
                 <rect x="-82" y="-10" width="164" height="18" rx="8" fill="#ff5a1f" stroke="#120d30" stroke-width="3"/>
                 ${[-62, -38, -14, 10, 34, 58].map((sx) => `<path d="M${sx} -8H${sx + 12}L${sx + 6} 6H${sx - 6}Z" fill="#fff4bd"/>`).join('')}
                 <rect x="-84" y="-11" width="10" height="20" rx="4" fill="#ff2952" stroke="#120d30" stroke-width="2"/>
                 <rect x="74" y="-11" width="10" height="20" rx="4" fill="#ff2952" stroke="#120d30" stroke-width="2"/>
               </g>
               <circle cx="110" cy="66" r="18" fill="#18204d" stroke="#120d30" stroke-width="3"/>
               <circle cx="110" cy="63" r="15" fill="#ffb824" stroke="#fff3a8" stroke-width="2.5"/>
               <circle cx="110" cy="61" r="6" fill="#ff4d6d" stroke="#fff" stroke-width="1.8"/>`
            : // Hora punta: sidewalks, road lanes, cars, hazard pit, cones & hanging crane platform
              `<rect x="10" y="10" width="200" height="102" rx="10" fill="#2d385c" stroke="#5deeff" stroke-width="3"/>
               <rect x="13" y="13" width="194" height="13" rx="6" fill="#6477a8"/>
               <rect x="13" y="96" width="194" height="13" rx="6" fill="#6477a8"/>
               <rect x="12" y="26" width="196" height="22" fill="#141933"/>
               <rect x="12" y="74" width="196" height="22" fill="#141933"/>
               <path d="M16 37H204M16 85H204" stroke="#ffe57a" stroke-dasharray="11 9" stroke-width="2.5" opacity="0.7"/>
               <rect x="12" y="48" width="196" height="26" fill="#090a1d"/>
               <path d="M12 48H208M12 74H208" stroke="#ffbe1e" stroke-dasharray="10 8" stroke-width="4"/>
               <g transform="translate(26 52)">
                 <polygon points="0,12 6,1 12,12" fill="#ff6d1f" stroke="#120d2e" stroke-width="1.8"/>
                 <path d="M3 8H9" stroke="#fff" stroke-width="2"/>
               </g>
               <g transform="translate(182 52)">
                 <polygon points="0,12 6,1 12,12" fill="#ff6d1f" stroke="#120d2e" stroke-width="1.8"/>
                 <path d="M3 8H9" stroke="#fff" stroke-width="2"/>
               </g>
               <g transform="translate(28 28)">
                 <rect x="2" y="2" width="44" height="18" rx="6" fill="#090b1d" opacity="0.6"/>
                 <rect x="0" y="0" width="44" height="18" rx="6" fill="#ff3c5d" stroke="#120d2e" stroke-width="2"/>
                 <rect x="11" y="3" width="21" height="12" rx="3" fill="#82eeff"/>
                 <rect x="41" y="3" width="3" height="4" rx="1" fill="#fff59d"/>
                 <rect x="41" y="11" width="3" height="4" rx="1" fill="#fff59d"/>
               </g>
               <g transform="translate(132 76)">
                 <rect x="2" y="2" width="58" height="18" rx="5" fill="#090b1d" opacity="0.6"/>
                 <rect x="0" y="0" width="58" height="18" rx="5" fill="#299cff" stroke="#120d2e" stroke-width="2"/>
                 <rect x="18" y="2" width="38" height="14" rx="3" fill="#6ac6ff"/>
                 <rect x="5" y="3" width="11" height="12" rx="2" fill="#8af0ff"/>
                 <rect x="0" y="3" width="3" height="4" rx="1" fill="#fff59d"/>
                 <rect x="0" y="11" width="3" height="4" rx="1" fill="#fff59d"/>
               </g>
               <path d="M84 52V10M136 52V10" stroke="#e4edff" stroke-width="2.6"/>
               <rect x="72" y="51" width="76" height="20" rx="5" fill="#ffb81e" stroke="#18132b" stroke-width="2.5"/>
               <path d="M76 55H144" stroke="#fff3a8" stroke-width="2.5" opacity="0.8"/>
               <path d="M80 65H140" stroke="#b35b00" stroke-width="2.5" stroke-dasharray="6 4"/>
               <circle cx="84" cy="54" r="2.6" fill="#3a4566"/>
               <circle cx="136" cy="54" r="2.6" fill="#3a4566"/>`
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
