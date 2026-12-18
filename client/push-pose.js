// Barrido clears the action before its independent push cooldown expires.
export function pushReach(player, sinceSnapshot = 0) {
  const remaining = Math.max(player.pushWait || 0, player.action === 'use' ? player.cool : 0)
  const age = 2 - remaining + sinceSnapshot
  if (age < 0 || age >= 0.46) return 0
  const t = age < 0.11 ? age / 0.11 : Math.min(1, (0.46 - age) / 0.27)
  return t * t * (3 - 2 * t)
}
