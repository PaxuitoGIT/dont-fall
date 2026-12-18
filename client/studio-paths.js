// Distances in studio units. Begin and end on the normal lobby camera.
export function studioFlight(progress, zoom = 1) {
  const u = Math.max(0, Math.min(1, progress))
  const blend = Math.sin(Math.PI * u) ** 2
  const angle = Math.PI * 2 * (u - (Math.sin(Math.PI * 2 * u) / (Math.PI * 2)) * 0.45)
  const radius = (13.8 - blend * 7.65) * zoom
  return {
    x: Math.sin(angle) * radius,
    y: (12.2 - blend * 6.35 + Math.sin(angle * 2) * blend * 0.85) * zoom,
    z: Math.cos(angle) * radius,
    focus: 0.7 + 0.58 * blend,
  }
}

// A rounded rectangular loop with straight roads and tangent turns around the blocks.
export function avenue(distance) {
  const radius = 0.31
  const arc = (Math.PI * radius) / 2
  const horizontal = 4.12
  const vertical = 1.52
  const half = horizontal + vertical + 2 * arc
  const offset = distance % (2 * half)
  const sign = offset < half ? 1 : -1
  const d = offset % half
  const point = (x, z, turn) => ({ x: sign * x, z: sign * z, yaw: turn + (sign === 1 ? 0 : Math.PI) })
  if (d < horizontal) return point(d - 2.06, 1.07, 0)
  if (d < horizontal + arc) {
    const t = (d - horizontal) / radius
    return point(2.06 + radius * Math.sin(t), 0.76 + radius * Math.cos(t), t)
  }
  if (d < horizontal + arc + vertical) return point(2.37, 0.76 - (d - horizontal - arc), Math.PI / 2)
  const t = (d - horizontal - arc - vertical) / radius
  return point(2.06 + radius * Math.cos(t), -0.76 - radius * Math.sin(t), Math.PI / 2 + t)
}
