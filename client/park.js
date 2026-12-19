// Each vignette shares a 220 by 122 viewBox with the roulette and sandbox.
function parkArt() {
  return `<path fill="#66dafa" d="M0 0h220v122H0z"/><circle fill="#fff49c" cx="173" cy="27" r="20"/>
 <path fill="#eaffff" d="M-5 32q0-12 10-10 10-19 25-2 17-3 15 12m120 1q-2-10 12-9 10-15 24-1 14 1 11 10"/>
 <path fill="#5a90be" d="M0 70V45h26V28h19v12h14V22h27v34h58V30h16v13h35V24h15v15h10v45z"/>
 <path fill="#53b779" d="M0 59q110-26 220 0v63H0z"/><path fill="#90db61" d="M0 72q110-25 220 0v40H0z"/>
 <path fill="#e8dec2" d="M0 117 90 61h14L47 122H0m220 0L118 60h16l86 47"/>
 ${[16, 43, 177, 204].map((x, i) => `<g transform="translate(${x} ${i === 1 || i === 2 ? 59 : 74})"><ellipse rx="16" ry="5" fill="#309574"/><path stroke="#843f39" stroke-width="5" d="M0 0v-22"/><path fill="#187a58" d="M-15-14 0-42l15 28z"/><path fill="#259e6d" d="M-11-24 0-46l11 22z"/><path fill="#3bc27f" d="M-7-33 0-48l7 15z"/></g>`).join('')}
 <ellipse cx="110" cy="91" rx="68" ry="21" fill="#098266"/><ellipse cx="110" cy="85" rx="66" ry="21" fill="#50ca79" stroke="#ffe245" stroke-width="5"/>
 <ellipse cx="110" cy="85" rx="51" ry="15" fill="#13a778" stroke="#fff9ac" stroke-width="2" stroke-dasharray="6 4"/>
 <ellipse cx="110" cy="81" rx="37" ry="9" fill="#14695e"/>
 <g transform="rotate(-7 110 61)" stroke="#652f4d" stroke-linejoin="round"><path fill="#ffb02c" stroke-width="4" d="M77 67 65 21l27 17 18-27 19 27 26-17-12 46q-34 11-66 0Z"/>
 <path fill="#ffed72" stroke="none" d="m70 28 24 16 16-28 15 27 25-13-9 23H78z"/>
 <path fill="#ff5381" stroke-width="2" d="M100 48l10-13 10 13-10 11z"/><path stroke="#fff299" stroke-width="6" d="M79 62q31 8 62 0"/>
 ${[
   [65, 21],
   [110, 11],
   [155, 21],
 ]
   .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff294" stroke-width="2"/>`)
   .join('')}</g>
 <path fill="#fffbea" d="m47 86 3 8 9 2-9 3-3 9-3-9-9-3 9-2zm128-72 3 6 6 2-6 2-3 6-2-6-7-2 7-2z"/>`
}
function musicArt() {
  return `<path fill="#1b1246" d="M0 0h220v122H0z"/><path fill="#2d1c6e" d="m0 0 112 106L64 0m93 0-46 105L220 0"/><path fill="#151d62" d="M0 58h220v64H0z"/>
 ${Array.from({ length: 22 }, (_, i) => `<path stroke="${i % 2 ? '#ae48f2' : '#44dbff'}" stroke-width="6" d="M${5 + i * 10} 55v-${9 + ((i * 19) % 28)}"/>`).join('')}
 <path fill="none" stroke="#4f45a8" d="M0 70h220M0 90h220M0 115h220M55 58 8 122M90 58l-15 64m50-64 17 64m20-64 52 64"/>
 ${['#ff497d', '#4da6ff', '#2bf0a8', '#ffd23f'].map((col, i) => `<g transform="translate(${[110, 166, 110, 54][i]} ${[58, 79, 99, 79][i]})"><path fill="${col}" stroke="#100c40" stroke-width="3" d="M-41-5 0-20 41-5V3L0 19-41 3z"/><path fill="#0e1530" d="M-34-5 0-17 34-5 0 7z"/><circle cy="-5" r="5" fill="${col}"/></g>`).join('')}
 <g transform="rotate(6 105 35)" fill="#ffd23f" stroke="#241049" stroke-width="4" stroke-linejoin="round"><path d="M77 46a12 9 0 1 0 10 9V25l39-11v20a12 9 0 1 0 10 9V0L77 15Z"/><path stroke="#fff598" stroke-width="3" d="m82 18 49-13"/></g>
 <path fill="#fff" d="m51 8 2 7 8 2-8 3-2 7-2-7-8-3 8-2zm126 12 3 7 6 2-6 3-3 6-2-6-6-3 6-2z"/>`
}
function worksArt() {
  return `<path fill="#ff9e59" d="M0 0h220v122H0z"/><circle fill="#ffef9d" cx="57" cy="40" r="33"/>
 <path fill="#b55b59" d="M0 78V36h14v9h22v24h19V50h19v27h87V50h24V23h18v37h17v35H0z"/>
 <path fill="#2c3040" d="M0 82h220v40H0z"/><path stroke="#ffcf33" stroke-width="3" stroke-dasharray="10 7" d="M0 102h220"/>
 <rect x="18" y="64" width="66" height="22" rx="3" fill="#dce0ec" stroke="#421e49" stroke-width="2"/>
 <rect x="136" y="64" width="66" height="22" rx="3" fill="#dce0ec" stroke="#421e49" stroke-width="2"/>
 <path fill="#ff6b6b" stroke="#421e49" stroke-width="2" d="M28 50h26v18H28z"/><path fill="#fff5c3" d="M25 50l16-12 16 12z"/>
 <path fill="#3bc27f" stroke="#421e49" stroke-width="2" d="M148 48h28v20h-28z"/><path fill="#ffe047" d="M145 48l17-12 17 12z"/>
 <path stroke="#421e49" stroke-width="3" fill="#ff4648" d="M88 57h42v26H88z"/><path fill="#fff5c3" d="M84 57l25-14 25 14z"/>
 <circle cx="97" cy="86" r="5" fill="#231947"/><circle cx="121" cy="86" r="5" fill="#231947"/>
 <rect x="97" y="65" width="9" height="10" fill="#8cf9ff"/><rect x="112" y="65" width="9" height="10" fill="#8cf9ff"/>`
}

const scores = (s, id) => s.arena.points[id]
function floor(g, kit, color) {
  const base = kit.group(g)
  kit.soft(base, '#1a2457', 0, -0.32, 0, 15.4, 0.51, 9.5)
  kit.box(base, color, 0, -0.06, 0, 15, 0.12, 9)
  return base
}

function leaderColor(s) {
  const entries = Object.entries(s.arena.points || {})
  if (!entries.length) return -1
  const best = Math.max(...entries.map(([, pts]) => pts))
  if (best <= 0) return -1
  const tops = entries.filter(([, pts]) => pts === best)
  if (tops.length !== 1) return -1
  const player = s.players?.find((p) => p.id === tops[0][0])
  return player ? player.color : -1
}

function buildBench(base, kit, x, z, facing = 1) {
  const { box } = kit
  for (const sx of [-0.54, 0.54]) {
    box(base, '#2c324a', x + sx, 0.16, z, 0.09, 0.32, 0.36)
    box(base, '#2c324a', x + sx, 0.38, z - facing * 0.15, 0.08, 0.4, 0.08)
  }
  box(base, '#b56c3d', x, 0.29, z + facing * 0.03, 1.32, 0.07, 0.38)
  box(base, '#cf854e', x, 0.52, z - facing * 0.14, 1.32, 0.14, 0.07)
  box(base, '#b56c3d', x, 0.38, z - facing * 0.14, 1.32, 0.11, 0.07)
}

function buildPlanter(base, kit, x, z, offset = 0) {
  const { box, shape, T } = kit
  const flowerCols = ['#ff5d8f', '#ffd23f', '#a884ff', '#ff8a3d']
  box(base, '#cfc3a7', x, 0.1, z, 1.65, 0.2, 0.48)
  box(base, '#5c4030', x, 0.21, z, 1.48, 0.03, 0.34)
  for (let k = -1; k <= 1; k++) {
    shape(
      base,
      new T.OctahedronGeometry(0.115),
      flowerCols[(offset + k + 4) % 4],
      x + k * 0.42,
      0.28,
      z + (k % 2) * 0.05,
    )
    box(base, '#1f8a5b', x + k * 0.42, 0.24, z + (k % 2) * 0.05, 0.18, 0.05, 0.18)
  }
}

function buildPillarLantern(base, kit, x, z) {
  const { box, shape, T } = kit
  box(base, '#a5614d', x, 0.39, z, 0.48, 0.78, 0.48)
  box(base, '#dfd3b8', x, 0.84, z, 0.58, 0.12, 0.58)
  box(base, '#2c3345', x, 0.94, z, 0.28, 0.08, 0.28)
  shape(base, new T.OctahedronGeometry(0.21), '!#ffe9a8', x, 1.13, z)
  box(base, '#2c3345', x, 1.32, z, 0.24, 0.05, 0.24)
}

function buildHedgeBay(base, kit, x, z, w, d) {
  const { box } = kit
  box(base, '#bfb59c', x, 0.09, z, w, 0.18, d)
  box(base, '#125f43', x, 0.39, z, w - 0.06, 0.42, d - 0.08)
  box(base, '#1d7e57', x, 0.63, z, w - 0.14, 0.08, d - 0.16)
}

function buildConicalTree(g, kit, x, z, scale = 1) {
  const { group, shape, T } = kit
  const tree = group(g, x, 0, z)
  shape(
    tree,
    new T.CylinderGeometry(0.14 * scale, 0.19 * scale, 0.8 * scale, 6),
    '#7c4835',
    0,
    0.4 * scale,
    0,
  )
  const canopy = group(tree, 0, 0.7 * scale, 0)
  shape(canopy, new T.ConeGeometry(0.95 * scale, 1.25 * scale, 7), '#187a58', 0, 0.58 * scale, 0)
  shape(canopy, new T.ConeGeometry(0.76 * scale, 1.08 * scale, 7), '#259e6d', 0, 1.22 * scale, 0)
  shape(canopy, new T.ConeGeometry(0.52 * scale, 0.88 * scale, 7), '#3bc27f', 0, 1.78 * scale, 0)
  return canopy
}

const king = {
  art: parkArt,
  build(g, kit) {
    const { group, T, shape, box, batch, palette } = kit
    const base = floor(g, kit, '#1fa176')

    // Manicured alternating lawn stripes flush over base deck.
    for (let i = -3; i <= 3; i++) box(base, '#2ab885', i * 2, 0.004, 0, 1, 0.008, 8.92)

    // Symmetrical paved stone cross-plaza split cleanly around central disc (zero z-fighting).
    const plaza = '#e8dec2'
    const curb = '#cfc2a0'
    shape(base, new T.CylinderGeometry(2.06, 2.06, 0.008, 48), curb, 0, 0.008, 0)
    shape(base, new T.CylinderGeometry(1.9, 1.9, 0.008, 48), plaza, 0, 0.012, 0)
    shape(base, new T.RingGeometry(1.22, 1.42, 48), '#32947f', 0, 0.018, 0).rotation.x = -Math.PI / 2
    shape(base, new T.RingGeometry(0.68, 0.8, 40), '#fff5d6', 0, 0.019, 0).rotation.x = -Math.PI / 2
    shape(base, new T.CircleGeometry(0.66, 36), '#237873', 0, 0.018, 0).rotation.x = -Math.PI / 2
    for (const sx of [-1, 1]) {
      box(base, curb, sx * 4.7, 0.008, 0, 5.54, 0.004, 1.5)
      box(base, plaza, sx * 4.7, 0.011, 0, 5.48, 0.006, 1.32)
    }
    for (const sz of [-1, 1]) {
      box(base, curb, 0, 0.008, sz * 3.2, 1.5, 0.004, 2.52)
      box(base, plaza, 0, 0.011, sz * 3.2, 1.32, 0.006, 2.46)
    }

    // Perimeter brick pillars topped by warm globe lanterns framing walkways.
    for (const sz of [-1, 1]) {
      const z = sz * 4.68
      for (const x of [-7.68, -4.6, -1.35, 1.35, 4.6, 7.68]) buildPillarLantern(base, kit, x, z)
      buildHedgeBay(base, kit, -6.14, z, 2.5, 0.44)
      buildHedgeBay(base, kit, -2.975, z, 2.66, 0.44)
      buildHedgeBay(base, kit, 2.975, z, 2.66, 0.44)
      buildHedgeBay(base, kit, 6.14, z, 2.5, 0.44)
    }
    for (const sx of [-1, 1]) {
      const x = sx * 7.68
      for (const z of [-1.35, 1.35]) buildPillarLantern(base, kit, x, z)
      buildHedgeBay(base, kit, x, -3.015, 0.44, 2.7)
      buildHedgeBay(base, kit, x, 3.015, 0.44, 2.7)
    }

    // Wooden benches and tidy flower planters recessed along north and south hedges.
    buildBench(base, kit, -3.0, -4.18, 1)
    buildBench(base, kit, 3.0, -4.18, 1)
    buildBench(base, kit, -3.0, 4.18, -1)
    buildBench(base, kit, 3.0, 4.18, -1)
    buildPlanter(base, kit, -6.14, -4.18, 0)
    buildPlanter(base, kit, 6.14, -4.18, 1)
    buildPlanter(base, kit, -6.14, 4.18, 2)
    buildPlanter(base, kit, 6.14, 4.18, 3)

    batch(base)

    // Faceted conical toy trees strictly outside the perimeter hedge.
    const treeSpecs = [
      [-8.4, -6.05, 1.1],
      [-5.8, -6.05, 0.98],
      [-2.9, -6.05, 1.12],
      [2.9, -6.05, 1.12],
      [5.8, -6.05, 0.98],
      [8.4, -6.05, 1.1],
      [-9.1, -3.2, 0.96],
      [-9.1, 0.3, 1.05],
      [-9.1, 3.3, 0.92],
      [9.1, -3.2, 0.96],
      [9.1, 0.3, 1.05],
      [9.1, 3.3, 0.92],
    ]
    const trees = treeSpecs.map(([x, z, scale]) => ({
      canopy: buildConicalTree(g, kit, x, z, scale),
      phase: x * 0.5 + z * 0.3,
    }))

    // Sleek continuously moving golden capture ring.
    const zone = group(g)
    shape(zone, new T.RingGeometry(0.86, 1, 56), '!#ffde41', 0, 0.032, 0).rotation.x = -Math.PI / 2
    shape(zone, new T.RingGeometry(0.75, 0.79, 48), '!#fff7a8', 0, 0.034, 0).rotation.x = -Math.PI / 2
    if (T.Mesh && T.MeshBasicMaterial) {
      const inner = new T.Mesh(
        new T.CircleGeometry(0.86, 56),
        new T.MeshBasicMaterial({
          color: '#24cf8c',
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
        }),
      )
      inner.position.set(0, 0.026, 0)
      inner.rotation.x = -Math.PI / 2
      zone.add(inner)
    } else {
      shape(zone, new T.CircleGeometry(0.86, 56), '#24cf8c', 0, 0.026, 0).rotation.x = -Math.PI / 2
    }
    const leaderRings = palette.map((col) => {
      const ring = shape(zone, new T.RingGeometry(1.02, 1.15, 56), '!' + col, 0, 0.036, 0)
      ring.rotation.x = -Math.PI / 2
      ring.visible = false
      return ring
    })
    box(zone, '!#ffde41', 0, 0.036, 0, 0.16, 0.01, 0.52)
    box(zone, '!#ffde41', 0, 0.036, 0, 0.52, 0.01, 0.16)

    // Geometric low-poly golden crown outside zone scaling so it stays crisp in overtime.
    const crown = group(g, 0, 1.68, 0)
    shape(crown, new T.CylinderGeometry(0.46, 0.39, 0.22, 8), '!#ffbe26', 0, 0, 0)
    const rim = shape(crown, new T.TorusGeometry(0.4, 0.036, 6, 8), '!#ffe875', 0, -0.09, 0)
    rim.rotation.x = Math.PI / 2
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2
      const sx = Math.cos(angle) * 0.36
      const sz = Math.sin(angle) * 0.36
      const spike = shape(crown, new T.ConeGeometry(0.155, 0.36, 4), '!#ffdf4d', sx, 0.26, sz)
      spike.rotation.y = -angle
      shape(crown, new T.OctahedronGeometry(0.055), '!#fffce0', sx, 0.45, sz)
    }
    shape(crown, new T.OctahedronGeometry(0.095), '!#ff3b6b', 0, 0.01, 0.44)

    return { zone, leaderRings, crown, trees }
  },
  update(model, s, t) {
    const a = s.arena
    const zPos = a.zone || { x: 0, z: 0, vx: 0, vz: 0 }
    model.zone.position.set(zPos.x, 0, zPos.z)
    model.zone.scale.set(a.radius, 1, a.radius)

    const leader = leaderColor(s)
    model.leaderRings.forEach((ring, i) => {
      ring.visible = i === leader
      if (ring.visible) {
        const pulse = 1 + Math.sin(t * 7) * 0.045
        ring.scale.set(pulse, pulse, 1)
      }
    })

    model.crown.position.set(zPos.x, 1.66 + Math.sin(t * 3.1) * 0.14, zPos.z)
    model.crown.rotation.y = t * 1.5
    model.crown.rotation.z = -(zPos.vx || 0) * 0.035
    model.crown.rotation.x = (zPos.vz || 0) * 0.035

    for (const { canopy, phase } of model.trees) {
      canopy.rotation.z = Math.sin(t * 1.3 + phase) * 0.045
      canopy.rotation.x = Math.cos(t * 1.05 + phase) * 0.025
    }
  },
  hud(s, id) {
    return scores(s, id) == null
      ? 'Rey del parque'
      : 'Sigue el círculo · ' + (scores(s, id) / 1000).toFixed(1) + ' s'
  },
}

const pitches = [262, 330, 392, 523]
const PAD_COLS = ['#ff497d', '#4da6ff', '#2bf0a8', '#ffd23f']

const music = {
  art: musicArt,
  build(g, kit) {
    const { T, box, soft, ball, shape, group, batch } = kit
    const base = floor(g, kit, '#17123a')
    for (let i = -7; i <= 7; i++) box(base, '#3d307c', i, 0.005, 0, 0.024, 0.008, 9)
    for (let i = -4; i <= 4; i++) box(base, '#3d307c', 0, 0.005, i, 15, 0.008, 0.024)
    const floorRing = shape(base, new T.RingGeometry(0.984, 1.016, 64), '!#5b46c2', 0, 0.01, 0)
    floorRing.rotation.x = -Math.PI / 2
    floorRing.scale.set(4.35, 3.05, 1)

    // Sleek dark concert stage riser at back with twin speaker stacks.
    box(base, '#141033', 0, 0.31, -4.65, 14.8, 0.62, 1.15)
    box(base, '!#44dbff', 0, 0.6, -4.06, 14.8, 0.05, 0.04)
    box(base, '!#ff497d', 0, 0.06, -4.06, 14.8, 0.05, 0.04)
    for (const sx of [-6.25, 6.25]) {
      box(base, '#171730', sx, 1.38, -4.45, 1.45, 2.05, 1.05)
      box(base, '#25264a', sx, 1.38, -3.91, 1.25, 1.85, 0.05)
      for (const wy of [0.92, 1.8]) {
        shape(base, new T.RingGeometry(0.24, 0.38, 24), '!#43d8ff', sx, wy, -3.87)
        ball(base, '#2e2b54', sx, wy, -3.89, 0.42, 0.42, 0.08)
      }
    }

    // Center DJ/synth booth mounted on stage riser.
    box(base, '#1c1545', 0, 0.9, -4.42, 4.2, 1.24, 0.96)
    box(base, '!#44dbff', 0, 1.46, -3.92, 4.0, 0.06, 0.04)
    box(base, '#2d245e', 0, 1.54, -4.35, 3.8, 0.1, 0.72)
    for (let k = -5; k <= 5; k++) {
      box(base, k % 2 ? '#1a1830' : '!#f5f7ff', k * 0.18, 1.61, -4.16, 0.15, 0.06, 0.3)
    }
    for (const tx of [-1.42, 1.42]) {
      shape(base, new T.CylinderGeometry(0.24, 0.24, 0.06, 20), '#121024', tx, 1.61, -4.36)
      shape(base, new T.RingGeometry(0.18, 0.22, 20), '!#ffd23f', tx, 1.65, -4.36).rotation.x =
        -Math.PI / 2
    }

    // Clean rear truss framing the equalizer deck (no sweeping floor cones or blobs).
    for (const sx of [-6.9, 6.9]) box(base, '#2d3354', sx, 2.45, -4.85, 0.26, 4.9, 0.26)
    box(base, '#384069', 0, 4.82, -4.85, 14.0, 0.24, 0.24)
    for (let i = 0; i < 4; i++) {
      box(base, '!' + PAD_COLS[i], (i - 1.5) * 3.1, 4.64, -4.74, 0.72, 0.1, 0.1)
    }
    batch(base)

    // Four glowing sequence progress bulbs mounted along the front face of the DJ/synth riser.
    const bulbs = Array.from({ length: 4 }, (_, i) => {
      const rig = group(g, (i - 1.5) * 0.86, 0.76, -3.91)
      const housing = shape(rig, new T.CylinderGeometry(0.25, 0.25, 0.08, 20), '#2c2754', 0, 0, 0)
      housing.rotation.x = Math.PI / 2
      const off = shape(rig, new T.CylinderGeometry(0.17, 0.17, 0.09, 20), '#1d193d', 0, 0, 0.01)
      off.rotation.x = Math.PI / 2
      const lit = shape(rig, new T.CylinderGeometry(0.18, 0.18, 0.1, 20), '!' + PAD_COLS[i], 0, 0, 0.02)
      lit.rotation.x = Math.PI / 2
      const ok = shape(rig, new T.CylinderGeometry(0.18, 0.18, 0.1, 20), '!#2bf0a8', 0, 0, 0.02)
      ok.rotation.x = Math.PI / 2
      const err = shape(rig, new T.CylinderGeometry(0.18, 0.18, 0.1, 20), '!#ff224c', 0, 0, 0.02)
      err.rotation.x = Math.PI / 2
      const halo = shape(rig, new T.RingGeometry(0.2, 0.29, 20), '!#fff8b8', 0, 0, 0.06)
      lit.visible = ok.visible = err.visible = halo.visible = false
      return { rig, off, lit, ok, err, halo }
    })

    // Animated equalizer bars behind the stage riser.
    const eqBars = []
    for (let i = 0; i < 18; i++) {
      const bar = box(g, '!' + PAD_COLS[i % 4], i * 0.68 - 5.78, 1.0, -5.08, 0.42, 1, 0.16)
      eqBars.push(bar)
    }

    // Four sleek beveled arcade floor pads with ONE bold clean emblem centered per pad.
    const pads = pitches.map((_, i) => {
      const col = PAD_COLS[i]
      const pad = group(g)
      soft(pad, '!' + col, 0, 0.045, 0, 1.92, 0.12, 1.92)
      soft(pad, '#0e1530', 0, 0.1, 0, 1.64, 0.065, 1.64)
      const okFlash = soft(pad, '!#fff6bf', 0, 0.106, 0, 1.6, 0.068, 1.6)
      const errFlash = soft(pad, '!#ff224c', 0, 0.11, 0, 1.78, 0.072, 1.78)
      okFlash.visible = false
      errFlash.visible = false

      const emblem = group(pad, 0, 0.155, 0)
      if (i === 0) {
        // Bold clean ring
        shape(emblem, new T.RingGeometry(0.4, 0.6, 32), '!' + col, 0, 0, 0).rotation.x = -Math.PI / 2
      } else if (i === 1) {
        // Bold sharp triangle pointing up (-z)
        const tri = shape(emblem, new T.CircleGeometry(0.58, 3), '!' + col, 0, 0, 0.06)
        tri.rotation.x = -Math.PI / 2
        tri.rotation.z = Math.PI / 2
      } else if (i === 2) {
        // Bold clean diamond
        box(emblem, '!' + col, 0, 0, 0, 0.78, 0.036, 0.78).rotation.y = Math.PI / 4
      } else {
        // Bold crisp centered double-eighth note (♫) lying flat with zero dots underneath.
        for (const nx of [-0.21, 0.23]) {
          shape(emblem, new T.CylinderGeometry(0.155, 0.155, 0.04, 20), '!' + col, nx, 0, 0.2)
        }
        box(emblem, '!' + col, -0.08, 0, -0.06, 0.075, 0.04, 0.5)
        box(emblem, '!' + col, 0.36, 0, -0.06, 0.075, 0.04, 0.5)
        box(emblem, '!' + col, 0.14, 0, -0.3, 0.515, 0.04, 0.115)
      }

      const ripple = shape(pad, new T.RingGeometry(0.82, 1.0, 40), '!' + col, 0, 0.175, 0)
      ripple.rotation.x = -Math.PI / 2
      ripple.visible = false

      return { pad, okFlash, errFlash, emblem, ripple }
    })

    return { pads, bulbs, eqBars, lastKey: null, lastStepSeq: 0, lastMissAt: -1 }
  },
  update(model, s, t, ctx) {
    const { beep } = ctx
    const a = s.arena
    const missPad = a.lastMissPad && a.elapsed - a.lastMissPad.at < 0.45 ? a.lastMissPad.pad : -1
    const missAge = missPad >= 0 ? a.elapsed - a.lastMissPad.at : 1

    model.pads.forEach(({ pad, okFlash, errFlash, emblem, ripple }, i) => {
      const press = a.padPress?.[i]
      const pressAge = press ? a.elapsed - press.at : 99
      const okPressed = Boolean(press && press.ok && pressAge >= 0 && pressAge < 0.45)
      const errPressed = Boolean(
        (press && !press.ok && pressAge >= 0 && pressAge < 0.45) || i === missPad,
      )
      const activeErrAge = press && !press.ok && pressAge >= 0 && pressAge < 0.45 ? pressAge : missAge
      const flashing = i === a.flash

      let shakeX = 0
      let bounceY = 0
      let padScale = 1
      if (errPressed) {
        shakeX = Math.sin(activeErrAge * 68) * 0.17 * Math.max(0, 1 - activeErrAge / 0.45)
        bounceY = -0.04 * Math.max(0, 1 - activeErrAge / 0.45)
        padScale = 1.05
      } else if (okPressed) {
        bounceY = -0.1 * Math.exp(-pressAge * 9) * Math.cos(pressAge * 24)
        padScale = 1 + 0.14 * Math.exp(-pressAge * 8)
      } else if (flashing) {
        padScale = 1.13
        bounceY = 0.04
      }
      pad.position.set(a.pads[i].x + shakeX, bounceY, a.pads[i].z)
      pad.scale.setScalar(padScale)

      const active = s.phase !== 'ready'
      okFlash.visible = Boolean(active && (flashing || (okPressed && pressAge < 0.28)))
      errFlash.visible = Boolean(active && errPressed)
      emblem.position.y = okFlash.visible ? 0.17 : 0.155

      const hitAt = a.padHits?.[i] ?? -1
      const hitAge = hitAt >= 0 ? a.elapsed - hitAt : 99
      const showRipple = Boolean(active && (flashing || okPressed || (hitAge >= 0 && hitAge < 0.48)))
      ripple.visible = showRipple
      if (showRipple) {
        const progress = flashing ? (t * 2.4) % 1 : Math.min(1, (okPressed ? pressAge : hitAge) / 0.45)
        const scale = 0.9 + progress * 1.15
        ripple.scale.set(scale, scale, 1)
      }
    })

    // Sequence progress bulbs on DJ/synth riser front face.
    const localId =
      ctx?.myId ??
      s.me ??
      s.players?.find((p) => p.active && !p.bot)?.id ??
      s.players?.find((p) => p.active)?.id
    const barLen = a.overtime ? 4 : 2 + Math.min(2, Math.max(0, a.bar ?? 0))
    const total = Math.max(barLen, a.notes?.length || 0)
    const done = localId != null ? a.progress?.[localId] || 0 : 0
    const isErr = localId != null && (a.miss?.[localId] ?? -1) > a.elapsed
    const isComplete = total > 0 && done >= total && a.flash < 0 && !isErr
    const blinkErr = isErr && Math.floor(t * 14) % 2 === 0
    model.bulbs.forEach(({ rig, off, lit, ok, err, halo }, i) => {
      rig.visible = i < total
      if (!rig.visible) return
      err.visible = isErr && blinkErr
      ok.visible = isComplete
      lit.visible = !isErr && !isComplete && i < done
      off.visible = !err.visible && !ok.visible && !lit.visible
      halo.visible = lit.visible || ok.visible || err.visible
    })

    const boost = a.flash >= 0 ? 1.65 : 1
    model.eqBars.forEach((bar, i) => {
      const h = (0.4 + Math.abs(Math.sin(t * (3 + (i % 5) * 0.45) + i * 0.65)) * 1.45) * boost
      bar.scale.y = h
      bar.position.y = 0.62 + h * 0.5
    })

    const key = a.bar + '-' + a.notes.length
    if (a.flash >= 0 && key !== model.lastKey) beep(pitches[a.flash])
    model.lastKey = key

    if (a.stepEvent && a.stepEvent.seq !== model.lastStepSeq) {
      model.lastStepSeq = a.stepEvent.seq
      if (!a.stepEvent.id || a.stepEvent.id === localId)
        beep(a.stepEvent.ok ? pitches[a.stepEvent.pad] : 140)
      if (!a.stepEvent.ok && a.lastMissPad && (!a.stepEvent.id || a.stepEvent.id === localId))
        model.lastMissAt = a.lastMissPad.at
    } else if (
      a.lastMissPad &&
      a.lastMissPad.at !== model.lastMissAt &&
      (!a.lastMissPad.id || a.lastMissPad.id === localId)
    ) {
      beep(140)
      model.lastMissAt = a.lastMissPad.at
    }
  },
  hud(s, id) {
    const a = s.arena
    if (a.flash >= 0) return 'Escucha · ' + ['Do', 'Mi', 'Sol', 'Do ↑'][a.flash]
    if (scores(s, id) == null) return 'Memoria musical'
    if (a.miss?.[id] > a.elapsed) return '✗ ¡Error! Empieza de nuevo'
    return '✓ ' + a.progress[id] + '/' + a.notes.length + ' · ' + scores(s, id) + ' pts'
  },
}

const WORKS_BLOCKS = [
  { x: -3.6, z: -1.55, w: 3.2, d: 1.5, wall: '#ff7b6b', awning: '#ffd23f' },
  { x: 3.6, z: -1.55, w: 3.2, d: 1.5, wall: '#4cd3a5', awning: '#ffffff' },
  { x: -3.6, z: 1.55, w: 3.2, d: 1.5, wall: '#66b3ff', awning: '#ffe066' },
  { x: 3.6, z: 1.55, w: 3.2, d: 1.5, wall: '#ffd166', awning: '#ff6b8a' },
]

const WORKS_PLOTS = [
  { x: -6.0, z: -3.2 },
  { x: 0, z: -3.2 },
  { x: 6.0, z: -3.2 },
  { x: -6.0, z: 3.2 },
  { x: 0, z: 3.2 },
  { x: 6.0, z: 3.2 },
]

const HOUSE_SLOTS = [
  { x: -6.0, z: -5.1, rot: 0 },
  { x: 0, z: -5.1, rot: 0 },
  { x: 6.0, z: -5.1, rot: 0 },
  { x: -6.0, z: 5.1, rot: Math.PI },
  { x: 0, z: 5.1, rot: Math.PI },
  { x: 6.0, z: 5.1, rot: Math.PI },
]

function buildCityBlock(base, kit, spec) {
  const { box, shape, T } = kit
  const { x, z, w, d, wall, awning } = spec
  // Curb & light-grey raised sidewalk slab.
  box(base, '#b0b7c9', x, 0.08, z, w + 0.04, 0.16, d + 0.04)
  box(base, '#dce0ec', x, 0.17, z, w - 0.06, 0.04, d - 0.06)

  // Low-profile colorful toy kiosk/shop on inner side so players remain clearly readable.
  const sx = x - Math.sign(x) * 0.45
  box(base, wall, sx, 0.47, z, 1.15, 0.56, 0.82)
  box(base, '#faf4e6', sx, 0.77, z, 1.21, 0.06, 0.88)
  box(base, '#2c3348', sx, 0.36, z + 0.42, 0.22, 0.34, 0.04)
  box(base, '!#8ef8ff', sx + 0.3, 0.46, z + 0.42, 0.24, 0.2, 0.04)
  box(base, '!#8ef8ff', sx - 0.3, 0.46, z + 0.42, 0.24, 0.2, 0.04)
  for (let k = -2; k <= 2; k++) {
    box(base, k % 2 ? awning : '#ff4d6d', sx + k * 0.22, 0.65, z + 0.5, 0.21, 0.09, 0.24).rotation.x =
      0.35
  }

  // Tiny faceted park tree, bench and compact streetlamp on the block plaza.
  const tx = x + Math.sign(x) * 0.92
  shape(base, new T.CylinderGeometry(0.06, 0.08, 0.32, 6), '#7c4835', tx, 0.34, z - 0.18)
  shape(base, new T.ConeGeometry(0.32, 0.52, 6), '#1f8a5b', tx, 0.64, z - 0.18)
  shape(base, new T.ConeGeometry(0.22, 0.38, 6), '#3bc27f', tx, 0.86, z - 0.18)

  const bx = tx - Math.sign(x) * 0.38
  box(base, '#2c324a', bx, 0.26, z + 0.38, 0.42, 0.06, 0.18)
  box(base, '#b56c3d', bx, 0.31, z + 0.38, 0.44, 0.04, 0.18)

  const lx = x + Math.sign(x) * 1.32
  box(base, '#2c3345', lx, 0.52, z + 0.46, 0.06, 0.68, 0.06)
  shape(base, new T.OctahedronGeometry(0.085), '!#ffe9a8', lx, 0.88, z + 0.46)
}

function buildMiniatureHouse(parent, kit, color, low = false) {
  const { group, box, shape, T } = kit
  const unit = group(parent)
  const h = low ? 0.44 : 0.56
  box(unit, '#cfd4e2', 0, 0.03, 0, 1.24, 0.06, 0.9)
  box(unit, '#faf2df', 0, 0.06 + h * 0.5, 0, 1.04, h, 0.76)
  const roof = shape(
    unit,
    new T.ConeGeometry(0.76, low ? 0.34 : 0.44, 4),
    color,
    0,
    0.06 + h + (low ? 0.16 : 0.21),
    0,
    1.16,
    1,
    0.88,
  )
  roof.rotation.y = Math.PI / 4
  box(unit, '#6e4738', 0, 0.22, 0.39, 0.2, 0.28, 0.04)
  box(unit, '!#ffe89a', -0.29, 0.3, 0.39, 0.18, 0.18, 0.04)
  box(unit, '!#ffe89a', 0.29, 0.3, 0.39, 0.18, 0.18, 0.04)
  return unit
}

const works = {
  art: worksArt,
  build(g, kit) {
    const { T, box, soft, shape, group, batch, palette } = kit
    const base = floor(g, kit, '#2c3040')

    // Outer concrete sidewalk aprons framing the miniature city streets.
    box(base, '#c8cedd', 0, 0.04, -5.12, 16.7, 0.16, 1.24)
    box(base, '#c8cedd', 0, 0.04, 5.12, 16.7, 0.16, 1.24)
    box(base, '#c8cedd', -7.95, 0.04, 0, 0.9, 0.16, 9.0)
    box(base, '#c8cedd', 7.95, 0.04, 0, 0.9, 0.16, 9.0)

    // Crisp yellow dashed centerlines along outer & central streets.
    for (const rz of [-3.2, 0, 3.2]) {
      for (let x = -6.7; x <= 6.7; x += 0.95) {
        if (Math.abs(x) < 0.7 || Math.abs(Math.abs(x) - 6.0) < 0.65) continue
        box(base, '#ffcf33', x, 0.006, rz, 0.48, 0.006, 0.09)
      }
    }
    for (const cx of [-6.0, 0, 6.0]) {
      for (let z = -3.7; z <= 3.7; z += 0.9) {
        if (Math.abs(z) < 0.6 || Math.abs(Math.abs(z) - 3.2) < 0.65) continue
        box(base, '#ffcf33', cx, 0.006, z, 0.09, 0.006, 0.46)
      }
    }

    // Clean intersection zebra stripes around central cross-avenue.
    for (const [ix, iz, horiz] of [
      [-1.05, 0, false],
      [1.05, 0, false],
      [0, -1.0, true],
      [0, 1.0, true],
    ]) {
      for (let k = -2; k <= 2; k++) {
        if (horiz) box(base, '#eef1f8', k * 0.28, 0.007, iz, 0.13, 0.006, 0.42)
        else box(base, '#eef1f8', ix, 0.007, k * 0.26, 0.42, 0.006, 0.12)
      }
    }

    // Faint painted plot bays at all 6 intersections.
    for (const pt of WORKS_PLOTS) {
      for (const s of [-1, 1]) {
        box(base, '#50586e', pt.x + s * 0.62, 0.007, pt.z, 0.08, 0.006, 1.28)
        box(base, '#50586e', pt.x, 0.007, pt.z + s * 0.62, 1.28, 0.006, 0.08)
      }
    }

    // 4 raised miniature city blocks with low-profile shops, trees, benches and streetlamps.
    for (const b of WORKS_BLOCKS) buildCityBlock(base, kit, b)

    // Empty house foundations along outer sidewalk slots.
    for (const slot of HOUSE_SLOTS) {
      box(base, '#9fa8bf', slot.x, 0.13, slot.z, 1.32, 0.04, 0.96)
    }

    // Compact yellow tower crane tucked neatly behind the NW sidewalk corner.
    const craneX = -7.85
    const craneZ = -5.05
    box(base, '#3f4259', craneX, 0.22, craneZ, 0.9, 0.44, 0.9)
    for (const sx of [-0.22, 0.22]) {
      for (const sz of [-0.22, 0.22]) {
        box(base, '#ffcd32', craneX + sx, 2.2, craneZ + sz, 0.09, 4.0, 0.09)
      }
    }
    box(base, '#ffcd32', craneX + 1.8, 4.25, craneZ, 4.8, 0.2, 0.36)
    box(base, '#ffba22', craneX + 0.2, 3.85, craneZ + 0.3, 0.62, 0.56, 0.62)
    shape(base, new T.ConeGeometry(0.32, 0.72, 4), '#ffcd32', craneX, 4.72, craneZ)

    batch(base)

    // Gently swaying hook under the compact NW crane boom.
    const hook = group(g, craneX + 3.4, 4.18, craneZ)
    box(hook, '#2b2d42', 0, -0.9, 0, 0.05, 1.8, 0.05)
    box(hook, '#ffcd32', 0, -1.85, 0, 0.3, 0.24, 0.22)

    // Pre-built colorful low-rise houses per plot slot (toggled cleanly via visibility).
    const builtSlots = HOUSE_SLOTS.map((slot, plotIdx) => {
      const holder = group(g, slot.x, 0.12, slot.z)
      holder.rotation.y = slot.rot
      const variants = palette.map((col) => {
        const unit = buildMiniatureHouse(holder, kit, col, plotIdx >= 3)
        unit.visible = false
        return unit
      })
      holder.visible = false
      return { holder, variants }
    })

    // Per-player wheeled house-module cart and active target plot beacon.
    const rigs = palette.map((col) => {
      const root = group(g)
      root.visible = false

      const cart = group(root)
      // Flatbed chassis + 4 neat round wheels
      box(cart, '#24293d', 0, 0.15, 0, 0.68, 0.1, 0.78)
      for (const wx of [-0.36, 0.36]) {
        for (const wz of [-0.24, 0.24]) {
          const wheel = shape(
            cart,
            new T.CylinderGeometry(0.12, 0.12, 0.09, 12),
            '#171a26',
            wx,
            0.12,
            wz,
          )
          wheel.rotation.z = Math.PI / 2
        }
      }
      // Strapped prefab house module on cart
      soft(cart, col, 0, 0.42, 0, 0.62, 0.44, 0.64)
      box(cart, '#faf4e6', 0, 0.65, 0, 0.68, 0.06, 0.7)
      shape(cart, new T.ConeGeometry(0.42, 0.28, 4), col, 0, 0.82, 0).rotation.y = Math.PI / 4
      box(cart, '!#8ef8ff', 0, 0.46, 0.33, 0.26, 0.18, 0.04)
      box(cart, '!#8ef8ff', 0, 0.46, -0.33, 0.26, 0.18, 0.04)
      const boostBurst = shape(cart, new T.RingGeometry(0.24, 0.38, 18), '!#49f6ff', 0, 0.18, -0.52)
      boostBurst.rotation.x = -Math.PI / 2
      boostBurst.visible = false

      // Active target plot glowing foundation + corner pylons + floating bobbing arrow.
      const beacon = group(g)
      beacon.visible = false
      const padFrame = group(beacon)
      for (const s of [-1, 1]) {
        box(padFrame, '!' + col, s * 0.66, 0.025, 0, 0.11, 0.04, 1.42)
        box(padFrame, '!' + col, 0, 0.025, s * 0.66, 1.42, 0.04, 0.11)
      }
      const pylons = [
        [-0.68, -0.68],
        [0.68, -0.68],
        [-0.68, 0.68],
        [0.68, 0.68],
      ].map(([px, pz]) => {
        box(beacon, '#25293b', px, 0.16, pz, 0.14, 0.28, 0.14)
        return shape(beacon, new T.OctahedronGeometry(0.11), '!' + col, px, 0.38, pz)
      })
      const arrow = group(beacon, 0, 1.9, 0)
      const cone = shape(arrow, new T.ConeGeometry(0.3, 0.62, 4), '!' + col, 0, 0, 0)
      cone.rotation.x = Math.PI
      const collar = shape(arrow, new T.TorusGeometry(0.22, 0.04, 6, 16), '!#fff8b8', 0, 0.34, 0)
      collar.rotation.x = Math.PI / 2

      return { root, cart, boostBurst, beacon, padFrame, pylons, arrow }
    })

    return { hook, builtSlots, rigs }
  },
  update(model, s, t) {
    model.hook.rotation.z = Math.sin(t * 1.1) * 0.1
    model.hook.rotation.x = Math.cos(t * 0.85) * 0.05

    const a = s.arena
    const built = a.built || []
    model.builtSlots.forEach(({ holder, variants }, plotIdx) => {
      const record = built.find((h) => h.plot === plotIdx)
      holder.visible = !!record
      if (!record) return
      variants.forEach((unit, ci) => {
        unit.visible = ci === record.color
      })
      const age = Math.max(0, (a.elapsed || 0) - (record.at || 0))
      const pop = age < 0.38 ? 0.18 + Math.sin((age / 0.38) * Math.PI * 0.68) * 0.94 : 1
      holder.scale.setScalar(Math.min(1.12, pop))
    })

    const entries = Object.entries(a.loads || {})
    const plotCounts = new Map()
    model.rigs.forEach(({ root, cart, boostBurst, beacon, padFrame, pylons, arrow }, i) => {
      const entry = entries.find(([, q]) => q.color === i)
      root.visible = !!entry
      beacon.visible = !!entry
      if (!entry) return
      const [, item] = entry
      cart.position.set(item.x, 0, item.z)
      cart.rotation.y = Math.atan2(item.fx || 0, item.fz ?? 1)
      const shoved = item.shoveAt != null && a.elapsed - item.shoveAt < 0.28
      cart.scale.set(shoved ? 0.9 : 1, shoved ? 1.08 : 1, shoved ? 1.2 : 1)
      boostBurst.visible = shoved

      const stackIdx = plotCounts.get(item.plot) || 0
      plotCounts.set(item.plot, stackIdx + 1)
      beacon.position.set(item.goalX, 0, item.goalZ)
      padFrame.scale.setScalar(1 + stackIdx * 0.12)
      const pulse = Math.sin(t * 7 + i) > -0.2
      pylons.forEach((cap) => {
        cap.visible = pulse
      })
      arrow.position.y = 1.85 + stackIdx * 0.66 + Math.sin(t * 4.5 + i) * 0.22
      arrow.rotation.y = t * 2.2
    })
  },
  hud(s, id) {
    return scores(s, id) == null ? 'Obra exprés' : 'Entregas · ' + scores(s, id) + ' · Clic/E Turbo'
  },
}

export const park = { 5: king, 6: music, 7: works }
