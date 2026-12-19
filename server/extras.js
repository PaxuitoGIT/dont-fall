import { park } from './park.js'
import { hazards } from './hazards.js'
import { arcade } from './arcade.js'

export const extras = { ...park, ...hazards, ...arcade }
export const isSweep = (game) => game === 3

export function extraResult(game, arena, winner, solo) {
  if (!winner) {
    if (solo && game === 9) return 'Tiempo agotado antes de llegar a la meta'
    return
  }
  switch (game) {
    case 5:
      return (arena.points[winner.id] / 1000).toFixed(2) + ' s en la zona'
    case 6:
      return arena.points[winner.id] + ' puntos de memoria'
    case 7:
      return arena.points[winner.id] + ' entregas completadas'
    case 9:
      return arena.climb[winner.id].step + ' de ' + (arena.finishStep ?? 6) + ' tramos superados'
    case 12:
      if (solo) return '¡Bomba desactivada!'
      break
    case 13:
      return arena.aim[winner.color].points + ' incendios apagados'
  }
}
