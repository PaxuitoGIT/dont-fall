// The server chooses the district. The local wheel is only a broadcast effect.
export function wheelIndex(remaining, winner) {
  const offset = Math.max(0, Math.min(1, (remaining - 460) / 1540))
  return (winner + Math.floor(12 * offset ** 1.65)) % 2
}

function preview(index) {
  const art =
    index === 0
      ? `<path fill="#b9534f" d="M25 35H195V109H25Z"/>
       <path fill="#672551" d="M35 42H185V94H35Z"/>
       ${Array.from({ length: 7 }, (_, i) => `<path transform="translate(${12 + i * 28} 0)" fill="${i % 2 ? '#fff5cd' : '#ff384d'}" d="M0 26L4 7H26L28 26V32A14 12 0 0 1 0 32Z"/>`).join('')}
       <rect x="17" y="88" width="186" height="19" rx="5" fill="#ff7461"/>
       ${[62, 110, 158].map((x, i) => `<g transform="translate(${x} ${i === 1 ? 53 : 71})"><circle r="19" fill="#ffac0d" stroke="#fff488" stroke-width="4"/><path fill="#fff9bd" d="M0-12L8 0L0 12L-8 0Z"/></g>`).join('')}`
      : `<path d="M0 87L45 35L90 87L135 35L180 87L220 35" fill="none" stroke="#7328b2" stroke-width="4"/>
       ${['#ff3862', '#24a9ff', '#ffc31e'].map((color, i) => `<g transform="translate(${45 + 65 * i} ${i === 1 ? 40 : 71}) rotate(${(i - 1) * 10})"><rect x="-29" y="-19" width="58" height="53" rx="10" fill="#180c57"/><rect x="-29" y="-26" width="58" height="50" rx="10" fill="${color}" stroke="#ffefff" stroke-width="2"/><path stroke="white" fill="none" stroke-width="6" d="${['M-12 0a12 12 0 1 1 24 0a12 12 0 1 1 -24 0', 'M-12-12L12 12M-12 12L12-12', 'M0-15L15 0L0 15L-15 0Z'][i]}"/></g>`).join('')}`
  return '<svg aria-hidden="true" viewBox="0 0 220 122">' + art + '</svg>'
}

export function drawCards(games) {
  return `<div class="center lottery"><small id="draw-title">¿DÓNDE JUGAMOS?</small>
    <div class="wheel">${games.map((name, i) => `<div id="wheel${i}">${preview(i)}<strong>${name}</strong></div>`).join('')}</div>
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
