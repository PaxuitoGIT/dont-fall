// The studio target is local entertainment. The server sees a normal rate-limited reaction.
export function targetPosition(elapsed) {
  return 50 + 39 * Math.sin(elapsed / 470)
}
export function renderAudience(root, elapsed, left) {
  const host = root.querySelector('.moving-host')
  if (!host) return
  const x = targetPosition(elapsed)
  host.style.left = x + '%'
  root.dataset.aim = Math.abs(x - 50) <= 10 ? 'hit' : 'miss'
  root.querySelector('.stand-clock').textContent = 'Quedan ' + Math.ceil(left / 1000) + ' s'
}
export function shoot(root) {
  if (!root || root.hidden) return
  const hit = root.dataset.aim === 'hit'
  const feedback = root.querySelector('.heckle')
  feedback.textContent = hit ? '¡En plena pantalla!' : '¡Casi! Prueba otra vez.'
  const tomato = root.querySelector('.tomato')
  tomato.animate(
    [
      { transform: 'translate(-50%,52px) scale(.5)', opacity: 0 },
      { opacity: 1, offset: 0.3 },
      { transform: 'translate(-50%,-6px) scale(1.2)', opacity: 0 },
    ],
    { duration: 480 },
  )
  if (hit)
    root
      .querySelector('.moving-host')
      .animate([{ rotate: '0deg' }, { rotate: '-25deg' }, { rotate: '18deg' }, { rotate: '0deg' }], {
        duration: 400,
      })
}
export const stand = `<div class="studio-game">
 <div class="stand-copy"><span class="heckle">Lanza cuando el robot cruce la diana</span><span class="stand-clock"></span></div>
 <div class="track"><span class="bullseye"></span><span class="moving-host" aria-hidden="true">›‿‹</span><span class="tomato" aria-hidden="true"></span></div>
 </div>`
