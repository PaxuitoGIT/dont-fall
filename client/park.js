// Each vignette shares a 220 by 122 viewBox with the roulette and sandbox.
function parkArt() {
  return `<path fill="#66dafa" d="M0 0h220v122H0z"/><circle fill="#fff49c" cx="173" cy="27" r="20"/>
 <path fill="#eaffff" d="M-5 32q0-12 10-10 10-19 25-2 17-3 15 12m120 1q-2-10 12-9 10-15 24-1 14 1 11 10"/>
 <path fill="#5a90be" d="M0 70V45h26V28h19v12h14V22h27v34h58V30h16v13h35V24h15v15h10v45z"/>
 <path fill="#53b779" d="M0 59q110-26 220 0v63H0z"/><path fill="#90db61" d="M0 72q110-25 220 0v40H0z"/>
 <path fill="#ffd497" d="M0 117 90 61h14L47 122H0m220 0L118 60h16l86 47"/>
 ${[16, 43, 177, 204].map((x, i) => `<g transform="translate(${x} ${i === 1 || i === 2 ? 59 : 74})"><ellipse rx="16" ry="5" fill="#309574"/><path stroke="#843f39" stroke-width="5" d="M0 0v-22"/><path fill="#108464" d="M-16-13v-19L0-44l16 12v19L0-8z"/><path fill="#21c886" d="M-16-13v-19L0-44v36z"/><path fill="#8afa89" d="M-16-32 0-44l16 12-16 6z"/></g>`).join('')}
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
   .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff294" stroke-width="2"/>`)
   .join('')}</g>
 <path fill="#fffbea" d="m47 86 3 8 9 2-9 3-3 9-3-9-9-3 9-2zm128-72 3 6 6 2-6 2-3 6-2-6-7-2 7-2z"/>`
}
function musicArt() {
  return `<path fill="#2a145f" d="M0 0h220v122H0z"/><path fill="#4a219f" d="m0 0 112 106L64 0m93 0-46 105L220 0"/><path fill="#151d62" d="M0 58h220v64H0z"/>
 ${Array.from({ length: 22 }, (_, i) => `<path stroke="${i % 2 ? '#ae48f2' : '#44dbff'}" stroke-width="6" d="M${5 + i * 10} 55v-${9 + ((i * 19) % 28)}"/>`).join('')}
 <path fill="none" stroke="#6357d7" d="M0 70h220M0 90h220M0 115h220M55 58 8 122M90 58l-15 64m50-64 17 64m20-64 52 64"/>
 ${['#ff497d', '#ffcd46', '#33f8c1', '#649aff'].map((col, i) => `<g transform="translate(${[110, 166, 110, 54][i]} ${[58, 79, 99, 79][i]})"><path fill="${col}" stroke="#100c40" stroke-width="3" d="M-41-5 0-20 41-5V3L0 19-41 3z"/><path fill="${i === 2 ? '#fbffd3' : '#392261'}" d="M-34-5 0-17 34-5 0 7z"/><circle cy="-5" r="5" fill="${col}"/></g>`).join('')}
 <g transform="rotate(6 105 35)" fill="#ffcf32" stroke="#241049" stroke-width="4" stroke-linejoin="round"><path d="M77 46a12 9 0 1 0 10 9V25l39-11v20a12 9 0 1 0 10 9V0L77 15Z"/><path stroke="#fff598" stroke-width="3" d="m82 18 49-13"/></g>
 <path fill="#fff" d="m51 8 2 7 8 2-8 3-2 7-2-7-8-3 8-2zm126 12 3 7 6 2-6 3-3 6-2-6-6-3 6-2z"/>`
}
function worksArt() {
  return `<path fill="#ff9e59" d="M0 0h220v122H0z"/><circle fill="#ffef9d" cx="57" cy="40" r="33"/>
 <path fill="#b55b59" d="M0 78V36h14v9h22v24h19V50h19v27h87V50h24V23h18v37h17v35H0z"/>
 <path fill="#393762" d="M0 86 220 69v53H0z"/><path stroke="#63649a" stroke-width="2" d="M0 98 220 78M0 120l220-31M54 82l-21 40m111-46 58 46"/>
 <path fill="none" stroke="#692f3e" stroke-width="4" d="M24 111V11h153v11H45v85M26 31l17 15-17 15 17 15-17 15 17 14M25 25 86 2l71 11"/>
 <path stroke="#ffd04a" stroke-width="6" fill="none" d="M24 108V16h151M45 16v89"/><path stroke="#37254f" stroke-width="3" d="M119 18v12L88 49m31-19 29 18"/>
 <path stroke="#ffe84a" fill="#63537f" stroke-width="3" stroke-dasharray="8 3" d="M68 100 118 85l52 11-50 20z"/>
 <path stroke="#421e49" stroke-width="3" fill="#ff4648" d="M83 47 127 36l31 12v34L113 95 83 81Z"/><path fill="#ffb022" d="M84 49 112 60v32L84 80z"/><path fill="#fff5c3" d="M86 47 126 38l28 10-41 10z"/>
 ${[0, 1, 2].map((n) => `<path fill="#8cf9ff" stroke="#3a3763" stroke-width="2" d="M${119 + n * 13} ${65 - 3 * n}l9-3v16l-9 3z"/>`).join('')}
 <path fill="#72dfff" stroke="#413967" stroke-width="2" d="M89 57l16 7v15l-16-7z"/>
 <path stroke="#231947" stroke-width="3" fill="#ff7740" d="M172 109l11-35h7l12 35z"/><path stroke="#fff" stroke-width="6" d="M180 94h14"/><path stroke="#231947" stroke-width="5" d="M167 111h39"/>`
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

function buildBench(base, kit, x, z) {
  const { box } = kit
  for (const sx of [-0.62, 0.62]) {
    box(base, '#2c324a', x + sx, 0.19, z, 0.1, 0.38, 0.42)
    box(base, '#2c324a', x + sx, 0.44, z - 0.19, 0.09, 0.48, 0.09)
  }
  box(base, '#b56c3d', x, 0.34, z + 0.04, 1.56, 0.08, 0.46)
  box(base, '#cf854e', x, 0.6, z - 0.18, 1.56, 0.16, 0.07)
  box(base, '#b56c3d', x, 0.44, z - 0.18, 1.56, 0.12, 0.07)
}

function buildLamp(base, kit, x, z) {
  const { box, ball, shape, T } = kit
  box(base, '#262f46', x, 0.1, z, 0.32, 0.2, 0.32)
  box(base, '#2e3852', x, 1.25, z, 0.11, 2.3, 0.11)
  box(base, '#262f46', x, 2.52, z, 0.36, 0.08, 0.36)
  ball(base, '!#ffe893', x, 2.34, z, 0.34, 0.36, 0.34)
  shape(base, new T.CircleGeometry(1.15, 24), '!#ffe89f', x, 0.015, z).rotation.x = -Math.PI / 2
}

const king = {
  art: parkArt,
  build(g, kit) {
    const { group, T, shape, box, ball, soft, batch, palette } = kit
    const base = floor(g, kit, '#1d9a74')
    for (let i = -3; i <= 3; i++) box(base, '#2cb078', i * 2, 0.005, 0, 1, 0.01, 8.94)

    // Winding gravel footpaths connecting the park edges to the center plaza.
    const gravel = '#e4c796',
      edging = '#c7a472'
    const paths = [
      [-6.3, 2.3, 1.4, 0.9, 0.26],
      [-5, 1.9, 1.6, 0.88, 0.3],
      [-3.5, 1.35, 1.8, 0.88, 0.34],
      [-1.9, 0.72, 1.8, 0.88, 0.28],
      [6.3, -2.3, 1.4, 0.9, 0.26],
      [5, -1.9, 1.6, 0.88, 0.3],
      [3.5, -1.35, 1.8, 0.88, 0.34],
      [1.9, -0.72, 1.8, 0.88, 0.28],
      [-4.2, -2.5, 1.5, 0.76, -0.52],
      [-2.8, -1.65, 1.7, 0.76, -0.45],
      [4.2, 2.5, 1.5, 0.76, -0.52],
      [2.8, 1.65, 1.7, 0.76, -0.45],
    ]
    for (const [x, z, w, d, rot] of paths) {
      box(base, edging, x, 0.008, z, w + 0.14, 0.012, d + 0.14).rotation.y = rot
      box(base, gravel, x, 0.013, z, w, 0.012, d).rotation.y = rot
    }
    shape(base, new T.RingGeometry(1.75, 2.15, 40), gravel, 0, 0.014, 0).rotation.x = -Math.PI / 2

    // Wooden perimeter fence posts and horizontal rails.
    for (let x = -7; x <= 7; x += 2) {
      box(base, '#8a5035', x, 0.26, -4.54, 0.16, 0.52, 0.16)
      box(base, '#8a5035', x, 0.18, 4.54, 0.14, 0.36, 0.14)
    }
    for (const y of [0.16, 0.38]) box(base, '#b97b4c', 0, y, -4.54, 14.2, 0.08, 0.08)
    for (const sx of [-1, 1]) {
      for (let z = -3; z <= 3; z += 2) box(base, '#8a5035', sx * 7.52, 0.24, z, 0.15, 0.48, 0.15)
      box(base, '#b97b4c', sx * 7.52, 0.3, 0, 0.08, 0.08, 9.1)
    }

    // Park benches and warm streetlamps.
    buildBench(base, kit, -3.5, -4.02)
    buildBench(base, kit, 3.5, -4.02)
    for (const [x, z] of [
      [-6.25, -4.15],
      [6.25, -4.15],
      [-6.25, 4.15],
      [6.25, 4.15],
    ])
      buildLamp(base, kit, x, z)

    // Colorful flowerbeds framing the park corners and back lawn.
    const flowerCols = ['#ff5d8f', '#ffdd44', '#b48bff', '#ff8a3d']
    const beds = [
      [-1.5, -3.98],
      [1.5, -3.98],
      [-5.6, -3.4],
      [5.6, -3.4],
      [-5.2, 3.7],
      [5.2, 3.7],
    ]
    beds.forEach(([bx, bz], i) => {
      soft(base, '#1b8059', bx, 0.12, bz, 1.32, 0.22, 0.62)
      for (let k = -1; k <= 1; k++) {
        ball(base, flowerCols[(i + k + 4) % 4], bx + k * 0.34, 0.26, bz + (k % 2) * 0.1, 0.2, 0.18, 0.2)
      }
    })

    // Tree trunks stay static inside base; canopies sway in update().
    const treePositions = []
    for (const z of [-5.05, 5.05]) {
      for (let x = -7; x <= 7; x += 2.8) {
        box(base, '#934b42', x, 0.38, z, 0.26, 0.76, 0.26)
        treePositions.push({ x, z, phase: x * 0.6 + z * 0.3 })
      }
    }
    batch(base)

    const trees = treePositions.map(({ x, z, phase }) => {
      const canopy = group(g, x, 0.72, z)
      ball(canopy, '#3ec46e', 0, 0.34, 0, 1.24, 1.46, 1.24)
      ball(canopy, '#9ae663', -0.14, 0.66, 0.08, 0.76, 0.88, 0.76)
      ball(canopy, '#25a75f', 0.24, 0.22, -0.1, 0.62, 0.68, 0.62)
      return { canopy, phase }
    })

    const zone = group(g)
    shape(zone, new T.RingGeometry(0.86, 1, 48), '!#ffde41', 0, 0.034, 0).rotation.x = -Math.PI / 2
    shape(zone, new T.CircleGeometry(0.86, 48), '#126954', 0, 0.03, 0).rotation.x = -Math.PI / 2
    const leaderRings = palette.map((col) => {
      const ring = shape(zone, new T.RingGeometry(1.0, 1.15, 48), '!' + col, 0, 0.038, 0)
      ring.rotation.x = -Math.PI / 2
      ring.visible = false
      return ring
    })
    for (const x of [-0.36, 0, 0.36]) {
      box(zone, '!#ffc328', x, 0.052, 0, 0.18, 0.02, 0.56).rotation.y = -x
      ball(zone, '!#fff69c', x * 1.22, 0.062, -0.34, 0.12, 0.03, 0.12)
    }
    box(zone, '!#ffce32', 0, 0.062, 0.24, 0.87, 0.02, 0.19)

    // Floating 3D golden crown kept outside zone XZ scaling so it never distorts in overtime.
    const crown = group(g, 0, 1.78, 0)
    shape(crown, new T.CylinderGeometry(0.46, 0.4, 0.24, 16), '!#ffca28', 0, 0, 0)
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2
      const sx = Math.cos(angle) * 0.38
      const sz = Math.sin(angle) * 0.38
      const spike = shape(crown, new T.ConeGeometry(0.15, 0.34, 4), '!#ffe45e', sx, 0.26, sz)
      spike.rotation.y = -angle
      ball(crown, '!#fff9b0', sx, 0.45, sz, 0.12, 0.12, 0.12)
    }
    shape(crown, new T.OctahedronGeometry(0.13), '!#ff3e6c', 0, 0.02, 0.43)

    // Pulsing preview ring marking the next relocation spot.
    const preview = group(g)
    shape(preview, new T.RingGeometry(0.84, 1.02, 48), '!#fff59d', 0, 0.042, 0).rotation.x = -Math.PI / 2
    shape(preview, new T.RingGeometry(0.48, 0.58, 36), '!#ffaa22', 0, 0.044, 0).rotation.x = -Math.PI / 2
    const previewArrow = shape(preview, new T.ConeGeometry(0.28, 0.55, 6), '!#ffe047', 0, 1.1, 0)
    previewArrow.rotation.x = Math.PI
    preview.visible = false

    return { zone, leaderRings, crown, preview, previewArrow, trees }
  },
  update(model, s, t) {
    const a = s.arena
    const zPos = a.zone || { x: 0, z: 0 }
    model.zone.position.set(zPos.x, 0, zPos.z)
    model.zone.scale.set(a.radius, 1, a.radius)

    const leader = leaderColor(s)
    model.leaderRings.forEach((ring, i) => {
      ring.visible = i === leader
      if (ring.visible) {
        const pulse = 1 + Math.sin(t * 7) * 0.05
        ring.scale.set(pulse, pulse, 1)
      }
    })

    model.crown.position.set(zPos.x, 1.72 + Math.sin(t * 3.1) * 0.16, zPos.z)
    model.crown.rotation.y = t * 1.6

    if (a.nextZone) {
      model.preview.visible = true
      model.preview.position.set(a.nextZone.x, 0, a.nextZone.z)
      const pulse = a.radius * (0.94 + Math.sin(t * 12) * 0.08)
      model.preview.scale.set(pulse, 1, pulse)
      model.previewArrow.position.y = 1.05 + Math.abs(Math.sin(t * 6)) * 0.35
      model.previewArrow.rotation.y = t * 2.5
    } else {
      model.preview.visible = false
    }

    for (const { canopy, phase } of model.trees) {
      canopy.rotation.z = Math.sin(t * 1.4 + phase) * 0.055
      canopy.rotation.x = Math.cos(t * 1.1 + phase) * 0.03
    }
  },
  hud(s, id) {
    const base =
      scores(s, id) == null
        ? 'Rey del parque'
        : 'En el círculo · ' + (scores(s, id) / 1000).toFixed(1) + ' s'
    return s.arena.nextZone ? base + ' · ¡Zona en movimiento!' : base
  },
}

const pitches = [262, 330, 392, 523]
const music = {
  art: musicArt,
  build(g, kit) {
    const { T, box, soft, ball, shape, group, batch, palette } = kit
    const base = floor(g, kit, '#241759')
    for (let i = -7; i <= 7; i++) box(base, '#5e46aa', i, 0.006, 0, 0.024, 0.01, 9)
    for (let i = -4; i <= 4; i++) box(base, '#5e46aa', 0, 0.006, i, 15, 0.01, 0.024)
    shape(base, new T.RingGeometry(3.85, 4.02, 48), '!#6c56cf', 0, 0.012, 0).rotation.x = -Math.PI / 2

    // Open-air concert stage back riser, speaker stacks and DJ/synth booth.
    box(base, '#1b1442', 0, 0.25, -4.65, 14.8, 0.5, 0.7)
    for (const sx of [-6.45, 6.45]) {
      box(base, '#1a1a35', sx, 1.05, -4.3, 1.3, 2.1, 1.1)
      for (const wy of [0.62, 1.48]) {
        shape(base, new T.RingGeometry(0.24, 0.38, 20), '!#43d8ff', sx, wy, -3.73)
        ball(base, '#2c2b4f', sx, wy, -3.75, 0.44, 0.44, 0.1)
      }
    }
    // DJ/synth booth at center-back.
    box(base, '#1f1648', 0, 0.6, -4.25, 3.2, 1.2, 0.9)
    box(base, '!#49e6ff', 0, 0.95, -3.78, 2.9, 0.09, 0.05)
    box(base, '!#ff4791', 0, 0.34, -3.78, 2.9, 0.09, 0.05)
    box(base, '#2e255f', 0, 1.24, -4.18, 2.7, 0.1, 0.65)
    for (let k = -5; k <= 5; k++) {
      box(base, k % 2 ? '#1a1830' : '!#f5f7ff', k * 0.18, 1.31, -4.02, 0.15, 0.06, 0.3)
    }
    for (const tx of [-1.08, 1.08]) {
      shape(base, new T.CylinderGeometry(0.24, 0.24, 0.06, 16), '#141126', tx, 1.31, -4.2)
      shape(base, new T.RingGeometry(0.18, 0.23, 16), '!#ffcf32', tx, 1.35, -4.2).rotation.x =
        -Math.PI / 2
    }

    // Overhead light truss spanning across the stage.
    for (const sx of [-6.8, 6.8]) {
      box(base, '#2f3554', sx, 2.55, -4.55, 0.3, 5.1, 0.3)
    }
    box(base, '#3b4269', 0, 5.1, -4.55, 13.9, 0.26, 0.26)
    box(base, '#282e4d', 0, 4.78, -4.55, 13.9, 0.16, 0.2)
    for (let x = -6; x <= 6; x += 1.5) {
      box(base, '#4c5480', x, 4.94, -4.55, 0.08, 0.34, 0.08)
    }
    batch(base)

    // Animated bouncing equalizer bars along the back wall.
    const eqBars = []
    for (let i = 0; i < 24; i++) {
      const bar = box(g, '!' + palette[i % 4], i * 0.56 - 6.44, 0.5, -4.82, 0.38, 1, 0.18)
      eqBars.push(bar)
    }

    // Sweeping colorful spotlights hanging from the overhead truss.
    const spotlights = [-4.5, -1.5, 1.5, 4.5].map((x, i) => {
      const rig = group(g, x, 4.75, -4.45)
      box(rig, '#1a1e35', 0, -0.1, 0, 0.36, 0.28, 0.36)
      ball(rig, '!' + palette[i], 0, -0.24, 0.05, 0.26, 0.2, 0.26)
      const beam = new T.Mesh(
        new T.ConeGeometry(1.5, 5.8, 16, 1, true),
        new T.MeshBasicMaterial({
          color: palette[i],
          transparent: true,
          opacity: 0.12,
          depthWrite: false,
          side: T.DoubleSide,
        }),
      )
      beam.position.set(0, -3.1, 0.65)
      beam.rotation.x = 0.22
      rig.add(beam)
      return { rig, phase: i * 1.4 }
    })

    // Four colored pads with distinct floating 3D emblems (colorblind readability) and ripple rings.
    const pads = pitches.map((_, i) => {
      const pad = group(g)
      soft(pad, '!' + palette[i], 0, 0.04, 0, 2.1, 0.13, 2.1)
      soft(pad, '#272257', 0, 0.11, 0, 1.78, 0.08, 1.78)
      for (let n = 0; n <= i; n++)
        ball(pad, '!' + palette[i], (n - i * 0.5) * 0.39, 0.16, 0, 0.32, 0.045, 0.36)
      const lamp = soft(pad, '!#fff7a1', 0, 0.17, 0, 1.75, 0.08, 1.75)
      const missLamp = soft(pad, '!#ff224c', 0, 0.19, 0, 1.88, 0.08, 1.88)
      missLamp.visible = false

      const emblem = group(pad, 0, 0.8, 0)
      if (i === 0) {
        // Ring / Circle emblem
        shape(emblem, new T.TorusGeometry(0.28, 0.075, 10, 24), '!' + palette[i], 0, 0, 0)
      } else if (i === 1) {
        // Triangle / Pyramid emblem
        shape(emblem, new T.ConeGeometry(0.32, 0.54, 3), '!' + palette[i], 0, 0, 0)
      } else if (i === 2) {
        // Diamond / Octahedron emblem
        shape(emblem, new T.OctahedronGeometry(0.3), '!' + palette[i], 0, 0, 0)
      } else {
        // Double eighth-note emblem
        ball(emblem, '!' + palette[i], -0.18, -0.14, 0, 0.24, 0.19, 0.18)
        ball(emblem, '!' + palette[i], 0.18, -0.1, 0, 0.24, 0.19, 0.18)
        box(emblem, '!' + palette[i], -0.09, 0.1, 0, 0.06, 0.44, 0.06)
        box(emblem, '!' + palette[i], 0.27, 0.14, 0, 0.06, 0.44, 0.06)
        box(emblem, '!' + palette[i], 0.09, 0.34, 0, 0.42, 0.08, 0.07).rotation.z = 0.11
      }

      const ripple = shape(pad, new T.RingGeometry(0.86, 1.04, 36), '!' + palette[i], 0, 0.21, 0)
      ripple.rotation.x = -Math.PI / 2
      ripple.visible = false

      return { pad, lamp, missLamp, emblem, ripple }
    })

    return { pads, eqBars, spotlights, lastKey: null, lastMissAt: -1 }
  },
  update(model, s, t, { beep }) {
    const a = s.arena
    const missPad = a.lastMissPad && a.elapsed - a.lastMissPad.at < 0.45 ? a.lastMissPad.pad : -1
    const missAge = missPad >= 0 ? a.elapsed - a.lastMissPad.at : 1

    model.pads.forEach(({ pad, lamp, missLamp, emblem, ripple }, i) => {
      const shakeX = i === missPad ? Math.sin(t * 58) * 0.14 * (1 - missAge / 0.45) : 0
      pad.position.set(a.pads[i].x + shakeX, 0, a.pads[i].z)

      const flashing = i === a.flash
      lamp.visible = flashing
      missLamp.visible = i === missPad
      pad.scale.setScalar(flashing ? 1.18 : i === missPad ? 1.06 : 1)

      emblem.position.y = (flashing ? 1.08 : 0.78) + Math.sin(t * 2.8 + i) * 0.09
      emblem.rotation.y = t * (flashing ? 3.2 : 1.1) + i * 0.8

      const hitAt = a.padHits?.[i] ?? -1
      const hitAge = hitAt >= 0 ? a.elapsed - hitAt : 1
      const showRipple = flashing || hitAge < 0.55
      ripple.visible = showRipple
      if (showRipple) {
        const progress = flashing ? (t * 2.4) % 1 : Math.min(1, hitAge / 0.55)
        const scale = 0.9 + progress * 1.1
        ripple.scale.set(scale, scale, 1)
      }
    })

    const boost = a.flash >= 0 ? 1.65 : 1
    model.eqBars.forEach((bar, i) => {
      const h = (0.4 + Math.abs(Math.sin(t * (3 + (i % 5) * 0.45) + i * 0.65)) * 1.55) * boost
      bar.scale.y = h
      bar.position.y = 0.5 + h * 0.5
    })

    for (const { rig, phase } of model.spotlights) {
      rig.rotation.z = Math.sin(t * 0.9 + phase) * 0.34
      rig.rotation.x = Math.cos(t * 0.65 + phase) * 0.12
    }

    const key = a.bar + '-' + a.notes.length
    if (a.flash >= 0 && key !== model.lastKey) beep(pitches[a.flash])
    model.lastKey = key

    if (a.lastMissPad && a.lastMissPad.at !== model.lastMissAt) {
      beep(140)
      model.lastMissAt = a.lastMissPad.at
    }
  },
  hud(s, id) {
    const a = s.arena
    if (a.flash >= 0) return 'Escucha · ' + ['Do', 'Mi', 'Sol', 'Do ↑'][a.flash]
    if (scores(s, id) == null) return 'Memoria musical'
    if (a.miss?.[id] > a.elapsed) return '¡Nota incorrecta! Reinicia'
    const done = a.progress[id] === a.notes.length
    return (
      (done ? '¡Completa!' : 'Repite ' + a.progress[id] + '/' + a.notes.length) +
      ' · ' +
      scores(s, id) +
      ' pts'
    )
  },
}

function buildCone(base, kit, x, z) {
  const { T, box, shape } = kit
  box(base, '#262339', x, 0.04, z, 0.46, 0.08, 0.46)
  shape(base, new T.ConeGeometry(0.18, 0.58, 12), '#ff6c2c', x, 0.34, z)
  shape(base, new T.CylinderGeometry(0.085, 0.13, 0.12, 12), '!#fff8ee', x, 0.36, z)
}

function buildGirderStack(base, kit, x, z) {
  const { box } = kit
  for (const dx of [-0.55, 0.55]) box(base, '#a8643a', x + dx, 0.08, z, 0.16, 0.16, 0.9)
  for (let row = 0; row < 2; row++) {
    for (let k = -1; k <= 1; k += 2) {
      const gz = z + k * 0.22
      const gy = 0.22 + row * 0.26
      box(base, '#8e98b3', x, gy, gz, 1.75, 0.08, 0.24)
      box(base, '#5d6680', x, gy + 0.09, gz, 1.75, 0.1, 0.1)
      box(base, '#8e98b3', x, gy + 0.18, gz, 1.75, 0.08, 0.24)
    }
  }
}

const works = {
  art: worksArt,
  build(g, kit) {
    const { T, box, soft, ball, shape, group, batch, palette } = kit
    const base = floor(g, kit, '#4b4d6b')
    for (let i = -7; i <= 7; i++) box(base, '#6d7498', i, 0.006, 0, 0.02, 0.01, 9)
    for (let i = -4; i <= 4; i++) box(base, '#6d7498', 0, 0.006, i, 15, 0.01, 0.02)

    // Striped hazard curbs along left, right and back edges.
    for (const side of [-1, 1]) {
      for (let i = -4; i <= 4; i++)
        box(base, i % 2 ? '#ffcd32' : '#272438', side * 7.42, 0.16, i, 0.16, 0.32, 1)
    }
    for (let i = -7; i <= 7; i++) box(base, i % 2 ? '#ffcd32' : '#272438', i, 0.12, -4.5, 1, 0.24, 0.2)

    // Stacked steel girders and orange traffic cones.
    buildGirderStack(base, kit, -6.25, -4.02)
    buildGirderStack(base, kit, 6.25, -4.02)
    for (const [cx, cz] of [
      [-6.8, 3.85],
      [6.8, 3.85],
      [-6.8, -3.1],
      [6.8, -3.1],
    ])
      buildCone(base, kit, cx, cz)

    // Towering yellow toy crane behind the rails.
    const craneX = -5.6,
      craneZ = -5.75
    box(base, '#3f4259', craneX, 0.24, craneZ, 1.8, 0.48, 1.8)
    for (const sx of [-0.42, 0.42]) {
      for (const sz of [-0.42, 0.42]) {
        box(base, '#ffcd32', craneX + sx, 3.2, craneZ + sz, 0.14, 6.2, 0.14)
      }
    }
    for (let y = 1.0; y <= 5.8; y += 0.95) {
      box(base, '#38314b', craneX, y, craneZ - 0.42, 0.9, 0.09, 0.09)
      box(base, '#38314b', craneX, y, craneZ + 0.42, 0.9, 0.09, 0.09)
      box(base, '#38314b', craneX - 0.42, y, craneZ, 0.09, 0.09, 0.9)
      box(base, '#38314b', craneX + 0.42, y, craneZ, 0.09, 0.09, 0.9)
    }
    // Operator cab and jib boom stretching over the lanes.
    box(base, '#ffba22', craneX + 0.45, 5.45, craneZ + 0.65, 0.9, 0.85, 0.9)
    box(base, '!#86feff', craneX + 0.45, 5.55, craneZ + 1.12, 0.66, 0.48, 0.06)
    box(base, '#ffcd32', craneX + 3.8, 6.2, craneZ, 12.6, 0.28, 0.56)
    box(base, '#e0aa22', craneX - 1.9, 6.08, craneZ, 2.6, 0.24, 0.56)
    box(base, '#6e738c', craneX - 2.6, 5.75, craneZ, 1.1, 0.72, 0.84)
    shape(base, new T.ConeGeometry(0.48, 1.1, 4), '#ffcd32', craneX, 6.95, craneZ)
    batch(base)

    // Gently swaying crane hook hanging from the boom.
    const hook = group(g, craneX + 7.2, 6.1, craneZ)
    box(hook, '#2b2d42', 0, -1.65, 0, 0.06, 3.3, 0.06)
    box(hook, '#ffcd32', 0, -3.32, 0, 0.42, 0.34, 0.28)
    box(hook, '#262436', 0, -3.56, 0, 0.16, 0.26, 0.16)

    const lanes = palette.map((col) => {
      const lane = group(g),
        load = group(lane),
        goal = group(lane),
        chevrons = group(lane),
        tower = group(lane, 0, 0, -3.65)
      for (const sign of [-1, 1]) {
        box(lane, '#212541', sign * 0.68, 0.03, 0, 0.12, 0.055, 5.9)
        box(goal, '!#fff391', sign * 0.71, 0.08, 0, 0.1, 0.06, 1.4)
        box(goal, '!#fff391', 0, 0.08, sign * 0.71, 1.4, 0.06, 0.1)
        box(goal, '!#fff391', sign * 0.17, 0.1, 0, 0.14, 0.05, 0.53).rotation.y = sign * 0.76
      }
      for (let z = -2.4; z <= 2.4; z += 0.8) box(lane, '#3a3752', 0, 0.014, z, 1.24, 0.02, 0.14)

      // Glowing floor speed-chevron boost pad at z = 0.
      const boostPad = group(lane, 0, 0.028, 0)
      box(boostPad, '#1f2847', 0, 0, 0, 1.12, 0.022, 0.9)
      const boostStrips = []
      for (const bz of [-0.22, 0.06, 0.34]) {
        for (const sign of [-1, 1]) {
          const strip = box(boostPad, '!#49f6ff', sign * 0.18, 0.022, bz, 0.11, 0.02, 0.42)
          strip.rotation.y = sign * 0.72
          boostStrips.push(strip)
        }
      }

      // Animated directional chevrons pointing toward current goal.
      const arrowRows = [-1.45, -0.75, 0.95].map((cz) => {
        const row = group(chevrons, 0, 0.026, cz)
        for (const sign of [-1, 1]) {
          box(row, '!#ffe866', sign * 0.16, 0, 0, 0.1, 0.02, 0.36).rotation.y = sign * 0.72
        }
        return row
      })

      // Flashing construction beacons at the active goal corners.
      box(goal, col, 0, 0.052, 0, 1.42, 0.05, 1.42)
      const beacons = [-0.72, 0.72].map((bx) => {
        box(goal, '#262438', bx, 0.18, -0.72, 0.18, 0.24, 0.18)
        const dome = ball(goal, '!#ffe84a', bx, 0.34, -0.72, 0.22, 0.22, 0.22)
        return dome
      })

      // Modular toy building block pushed by the player.
      soft(load, col, 0, 0.42, 0, 1, 0.83, 1)
      box(load, '#faf4da', 0, 0.84, 0, 1.05, 0.08, 1.05)
      box(load, col, 0, 0.92, 0, 0.6, 0.1, 0.6)
      for (const z of [-0.51, 0.51])
        for (const x of [-0.29, 0, 0.29]) box(load, '!#86feff', x, 0.53, z, 0.18, 0.24, 0.04)

      // Stackable delivered building floors rising behind each lane as points grow.
      const floors = Array.from({ length: 8 }, (_, f) => {
        const unit = group(tower, 0, f * 0.54, 0)
        soft(unit, col, 0, 0.25, 0, 1.08, 0.48, 0.9)
        box(unit, '#faf4da', 0, 0.51, 0, 1.14, 0.06, 0.96)
        for (const x of [-0.3, 0, 0.3]) box(unit, '!#86feff', x, 0.27, 0.46, 0.18, 0.22, 0.04)
        unit.visible = false
        return unit
      })

      return { lane, load, goal, chevrons, arrowRows, boostPad, boostStrips, beacons, floors }
    })

    return { hook, lanes }
  },
  update(model, s, t) {
    model.hook.rotation.z = Math.sin(t * 1.15) * 0.14
    model.hook.rotation.x = Math.cos(t * 0.85) * 0.05

    const entries = Object.entries(s.arena.loads || {})
    model.lanes.forEach(({ lane, load, goal, chevrons, arrowRows, boostPad, beacons, floors }, i) => {
      const entry = entries.find(([, q]) => q.color === i)
      lane.visible = !!entry
      if (!entry) return
      const [ownerId, item] = entry
      lane.position.x = item.x
      goal.position.z = item.goal
      goal.rotation.y = item.goal > 0 ? Math.PI : 0
      chevrons.rotation.y = item.goal > 0 ? Math.PI : 0

      arrowRows.forEach((row, idx) => {
        const pulse = Math.sin(t * 6.5 - idx * 1.4)
        row.visible = pulse > -0.35
        row.scale.setScalar(0.95 + Math.max(0, pulse) * 0.18)
      })

      const boosted = item.boostAt != null && s.arena.elapsed - item.boostAt < 0.35
      boostPad.scale.set(boosted ? 1.12 : 1, 1, boosted ? 1.18 : 1)

      const shoved = item.shoveAt != null && s.arena.elapsed - item.shoveAt < 0.25
      load.position.z = item.z
      load.scale.set(shoved ? 0.94 : 1, shoved ? 1.08 : 1, shoved ? 1.14 : 1)

      const blink = Math.floor(t * 4.5 + i) % 2
      beacons.forEach((dome, bi) => {
        dome.visible = bi === blink
      })

      const delivered = scores(s, ownerId) || 0
      floors.forEach((unit, f) => {
        unit.visible = f < delivered
      })
    })
  },
  hud(s, id) {
    return scores(s, id) == null ? 'Obra exprés' : 'Edificios entregados · ' + scores(s, id)
  },
}

export const park = { 5: king, 6: music, 7: works }
