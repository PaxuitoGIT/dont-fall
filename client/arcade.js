const cyan = '!#80faff'
const amber = '!#ffe86c'
const white = '!#fffbd9'
const red = '!#ff2d4f'
const blue = '!#38a3ff'
const navy = '#1b2053'
const roadDark = '#243154'
const treeGreen = '#31b36b'
const parkGreen = '#2f8f5b'
const toyPalette = ['#ff6b6b', '#4ecdc4', '#ffd166', '#5aa9e6', '#b388eb', '#ffe5d9']
const confettiColors = ['!#ff3556', '!#ffe86c', '!#80faff', '!#00e29a', '!#ff6ec7', '!#ffbb1b']
const pennantColors = ['#ff595e', '#ffca3a', '#00e29a', '#4ea8de', '#ff6ec7']

function deck(g, { box, soft }, color) {
  soft(g, navy, 0, -0.35, 0, 15.7, 0.55, 9.7)
  box(g, cyan, 0, -0.12, 0, 15.5, 0.1, 9.5)
  box(g, color, 0, -0.045, 0, 15.4, 0.09, 9.4)
}

function aircraft(g, { group, soft, box, ball, shape, T }, color) {
  const root = group(g)
  const body = group(root)
  soft(body, color, 0, 0.03, 0, 0.82, 0.59, 1.08)
  ball(body, '#254686', 0, 0.1, 0.32, 0.79, 0.53, 0.73)
  ball(body, cyan, 0.12, 0.24, 0.52, 0.33, 0.15, 0.25)
  box(body, color, 0, 0.12, -0.75, 0.16, 0.13, 0.86)
  box(body, color, 0, 0.24, -1.09, 0.1, 0.37, 0.22)
  box(body, white, 0, 0.3, -1.09, 0.12, 0.07, 0.23)
  const tailBlades = group(body, 0.08, 0.29, -1.16)
  box(tailBlades, white, 0, 0, 0, 0.04, 0.42, 0.07)
  box(tailBlades, navy, 0, 0, 0, 0.045, 0.07, 0.42)
  for (const x of [-0.29, 0.29]) {
    box(body, navy, x, -0.32, 0, 0.06, 0.22, 0.07)
    box(body, navy, x, -0.43, 0, 0.07, 0.07, 0.84)
  }
  const blades = group(body, 0, 0.45, 0)
  box(body, navy, 0, 0.35, 0, 0.09, 0.19, 0.09)
  box(blades, navy, 0, 0, 0, 1.85, 0.04, 0.1)
  box(blades, navy, 0, 0, 0, 0.1, 0.04, 1.85)
  for (const x of [-0.85, 0.85]) box(blades, white, x, 0, 0, 0.16, 0.05, 0.11)
  ball(blades, amber, 0, 0.03, 0, 0.18, 0.13, 0.18)
  const halo = shape(body, new T.TorusGeometry(0.95, 0.04, 6, 22), '!' + color, 0, 0.44, 0)
  halo.rotation.x = Math.PI / 2
  return { root, body, blades, tailBlades, bank: 0, pitch: 0, yaw: 0, lastX: null, lastZ: null }
}

const flight = {
  build(g, kit) {
    const { group, box, ball, soft, shape, T, batch, palette } = kit
    const base = group(g)
    // Deep twilight-city stage tray & crisp glowing flight perimeter rail
    soft(base, navy, 0, -0.68, 0, 15.9, 0.42, 9.9)
    box(base, roadDark, 0, -0.45, 0, 15.4, 0.08, 9.4)
    for (const z of [-4.72, 4.72]) box(base, cyan, 0, -0.06, z, 15.6, 0.08, 0.1)
    for (const x of [-7.75, 7.75]) box(base, cyan, x, -0.06, 0, 0.1, 0.08, 9.54)
    // Vertical roads underneath the city grid
    for (const rx of [-5.2, -1.7, 1.7, 5.2]) box(base, '#1c2642', rx, -0.4, 0, 0.72, 0.03, 9.2)
    // Central helipad with glowing H circle ring
    const padRing = shape(base, new T.TorusGeometry(1.18, 0.08, 6, 28), cyan, 0, 0.01, 0)
    padRing.rotation.x = Math.PI / 2
    box(base, '#274d80', 0, -0.02, 0, 2.35, 0.04, 2.35)
    for (const x of [-0.36, 0.36]) box(base, white, x, 0.02, 0, 0.16, 0.02, 0.92)
    box(base, white, 0, 0.02, 0, 0.72, 0.02, 0.16)
    batch(base)

    // Scrolling miniature toy city strips below flight altitude
    const cityStrips = []
    for (let row = 0; row < 4; row++) {
      const strip = group(g)
      // Horizontal street & lane dashes across strip
      box(strip, '#1c2642', 0, -0.39, 0, 15.2, 0.03, 0.62)
      for (let d = -6.5; d <= 6.5; d += 2.2) box(strip, amber, d, -0.37, 0, 0.55, 0.015, 0.06)
      // City blocks & miniature parks between vertical roads
      const cols = [-6.6, -3.45, 0, 3.45, 6.6]
      cols.forEach((cx, col) => {
        if (col === 2 && row % 2 === 1) {
          // Miniature green park block with toy trees
          box(strip, parkGreen, cx, -0.37, -0.95, 2.2, 0.04, 1.15)
          for (const tx of [-0.65, 0.05, 0.68]) {
            box(strip, '#6e472b', cx + tx, -0.28, -0.95 + (tx > 0 ? 0.2 : -0.15), 0.1, 0.14, 0.1)
            ball(strip, treeGreen, cx + tx, -0.16, -0.95 + (tx > 0 ? 0.2 : -0.15), 0.38, 0.28, 0.38)
          }
          return
        }
        const seed = row * 7 + col * 3
        const c1 = toyPalette[seed % toyPalette.length]
        const c2 = toyPalette[(seed + 2) % toyPalette.length]
        const h1 = 0.18 + ((seed * 13) % 5) * 0.07
        const h2 = 0.14 + ((seed * 19) % 4) * 0.065
        box(strip, c1, cx - 0.52, -0.39 + h1 / 2, -0.95, 0.92, h1, 0.98)
        box(strip, white, cx - 0.52, -0.39 + h1 + 0.02, -0.95, 0.42, 0.04, 0.42)
        box(strip, c2, cx + 0.52, -0.39 + h2 / 2, -0.95, 0.88, h2, 0.88)
        box(strip, '#dbe9ff', cx + 0.52, -0.39 + h2 + 0.02, -0.95, 0.34, 0.04, 0.34)
      })
      batch(strip)
      cityStrips.push({ strip, baseZ: (row - 1.5) * 2.3 })
    }

    const pilots = palette.map((color) => aircraft(g, kit, color))
    const flameCone = new T.ConeGeometry(0.19, 0.52, 7)
    const missiles = Array.from({ length: 36 }, () => {
      const m = group(g)
      ball(m, red, 0, 0, 0, 0.45, 0.45, 0.62)
      box(m, amber, 0, 0, -0.38, 0.28, 0.2, 0.36)
      ball(m, white, 0, 0, 0.15, 0.27, 0.25, 0.32)
      const exhaust = group(m, 0, 0, -0.58)
      const outer = shape(exhaust, flameCone, '!#ff6a1a', 0, 0, -0.1, 1.05, 1.15, 1.05)
      outer.rotation.x = -Math.PI / 2
      const core = shape(exhaust, flameCone, amber, 0, 0, -0.02, 0.62, 0.72, 0.62)
      core.rotation.x = -Math.PI / 2
      return { m, exhaust }
    })

    const warnRing = new T.TorusGeometry(0.46, 0.075, 6, 18)
    const beacons = Array.from({ length: 24 }, () => {
      const root = group(g)
      const rGlow = group(root)
      ball(rGlow, red, 0, 0, 0, 0.44, 0.44, 0.44)
      shape(rGlow, warnRing, red, 0, 0, 0).rotation.x = Math.PI / 2
      const aGlow = group(root)
      ball(aGlow, amber, 0, 0, 0, 0.48, 0.48, 0.48)
      shape(aGlow, warnRing, amber, 0, 0, 0).rotation.x = Math.PI / 2
      box(root, amber, 0, -0.12, 1.05, 0.12, 0.05, 1.3)
      root.visible = false
      return { root, rGlow, aGlow }
    })

    return { cityStrips, pilots, missiles, beacons }
  },
  update({ cityStrips, pilots, missiles, beacons }, s, t) {
    const scroll = s.arena.overtime ? 2.4 : 1.35
    for (const row of cityStrips) {
      const z = ((((row.baseZ + t * scroll + 4.6) % 9.2) + 9.2) % 9.2) - 4.6
      row.strip.position.set(0, 0, z)
      row.strip.scale.z = Math.max(0.05, Math.min(1, (4.6 - Math.abs(z)) / 1.1))
    }
    for (const m of pilots) m.root.visible = false
    for (const p of s.players.filter((p) => p.active)) {
      const m = pilots[p.color]
      if (!m) continue
      m.root.visible = true
      m.root.position.set(p.x, 0.61 + 0.045 * Math.sin(t * 7 + p.color), p.z)
      const vx = m.lastX == null ? 0 : p.x - m.lastX
      const vz = m.lastZ == null ? 0 : p.z - m.lastZ
      m.lastX = p.x
      m.lastZ = p.z
      const targetYaw = Math.atan2(p.dx, p.dz)
      const speed = Math.hypot(vx, vz)
      const targetPitch = Math.min(0.32, (speed > 0.004 ? 0.24 : 0) + (p.moving ? 0.08 : 0))
      const cross = p.dx * vz - p.dz * vx
      const targetBank = Math.max(-0.42, Math.min(0.42, cross * 6))
      m.yaw = targetYaw
      m.pitch += (targetPitch - m.pitch) * 0.25
      m.bank += (targetBank - m.bank) * 0.22
      m.body.rotation.y = m.yaw
      m.body.rotation.x = m.pitch
      m.body.rotation.z = m.bank
      m.blades.rotation.y = t * 29
      m.tailBlades.rotation.x = t * 38
    }
    missiles.forEach(({ m, exhaust }, i) => {
      const b = s.arena.air[i]
      m.visible = !!b
      if (!b) return
      m.position.set(b.x, 0.65, b.z)
      m.rotation.y = Math.atan2(b.vx, b.vz)
      const flicker = 0.85 + 0.3 * Math.sin(t * 42 + i * 2.1)
      exhaust.scale.set(0.95, 0.95, flicker)
    })
    const warns = s.arena.warn || []
    beacons.forEach(({ root, rGlow, aGlow }, i) => {
      const w = warns[i]
      root.visible = !!w
      if (!w) return
      root.position.set(w.edgeX ?? w.x, 0.56, w.edgeZ ?? w.z)
      root.rotation.y = Math.atan2(w.vx, w.vz)
      const flash = Math.sin(t * 28 + i * 1.7) > 0
      rGlow.visible = flash
      aGlow.visible = !flash
      const pulse = 0.92 + 0.22 * Math.abs(Math.sin(t * 18 + i))
      root.scale.setScalar(pulse)
    })
  },
  hud() {
    return 'Mueve el ratón · Esquiva los proyectiles'
  },
  art() {
    return badge(
      '#2375c7',
      '#60d8fc',
      `
 <path fill="#fff" d="M0 49q14-18 25-8 9-25 31-4 14-7 21 12M150 28q8-10 14-7 18-21 27 0 12-4 20 7"/>
 <g transform="rotate(-10 100 62)" stroke="#192044" stroke-width="4" stroke-linejoin="round">
 <path fill="#ffb02e" d="M94 61L31 49 23 32H12L18 60 93 79Z"/>
 <path stroke-linecap="round" d="M101 86V99M143 86V99M85 99H153L163 93M117 25V41M57 25H176"/>
 <path fill="#ffb125" d="M95 38H135Q163 40 170 69Q174 89 148 90H101Q74 89 74 66Q74 43 95 38Z"/>
 <path fill="#243f7a" d="M118 40V69H169Q160 36 118 40Z"/>
 <path stroke="#78e6ff" d="M128 48L140 61M139 48L149 59"/>
 <circle fill="#ff5465" cx="96" cy="61" r="10"/>
 <path stroke="#fff" d="M7 39L32 62M9 62L31 37"/>
 </g>
 <path stroke="#ffe05e" stroke-width="6" d="M183 70L222 62M40 89L0 95"/>
 <g fill="#ff354e" stroke="#57213e" stroke-width="3"><circle cx="185" cy="69" r="9"/><circle cx="42" cy="89" r="8"/></g>`,
    )
  },
}

const bomb = {
  build(g, kit) {
    const { group, box, soft, ball, shape, T, batch } = kit
    const floor = group(g)
    deck(floor, kit, '#6b387f')
    for (let x = -7; x <= 7; x++)
      for (let z = -4; z <= 4; z++)
        box(floor, (x + z) % 2 ? '#8f52b0' : '#7b419b', x, 0.014, z, 0.96, 0.02, 0.96)
    // Central decorative festive plaza mosaic
    const outerRing = shape(floor, new T.TorusGeometry(2.85, 0.11, 6, 32), amber, 0, 0.04, 0)
    outerRing.rotation.x = Math.PI / 2
    const innerRing = shape(floor, new T.TorusGeometry(1.72, 0.09, 6, 28), cyan, 0, 0.045, 0)
    innerRing.rotation.x = Math.PI / 2
    box(floor, '#fff0c2', 0, 0.032, 0, 1.85, 0.022, 1.85).rotation.y = Math.PI / 4
    box(floor, '#ff5c8a', 0, 0.04, 0, 1.25, 0.025, 1.25)
    box(floor, amber, 0, 0.046, 0, 0.65, 0.026, 0.65).rotation.y = Math.PI / 4
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      box(
        floor,
        i % 2 ? cyan : '#fff0c2',
        Math.cos(a) * 2.28,
        0.04,
        Math.sin(a) * 2.28,
        0.34,
        0.025,
        0.34,
      ).rotation.y = -a
    }
    // Corner party arches & hanging lantern posts
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const ax = sx * 7.15
        const az = sz * 4.15
        box(floor, '#ffe6a3', ax, 0.95, az, 0.22, 1.9, 0.22)
        box(floor, '#ff5c8a', ax - sx * 0.72, 1.9, az, 1.65, 0.18, 0.22)
        box(floor, '#ff5c8a', ax, 1.9, az - sz * 0.65, 0.22, 0.18, 1.5)
        ball(floor, amber, ax - sx * 1.1, 1.58, az, 0.34, 0.42, 0.34)
        ball(floor, '#ff6ec7', ax, 1.58, az - sz * 1.0, 0.32, 0.4, 0.32)
      }
    }
    batch(floor)

    // Fluttering perimeter pennant garlands
    const pennants = []
    const tri = new T.ConeGeometry(0.24, 0.48, 3)
    const addGarland = (count, x0, z0, x1, z1) => {
      for (let i = 0; i < count; i++) {
        const f = (i + 0.5) / count
        const px = x0 + (x1 - x0) * f
        const pz = z0 + (z1 - z0) * f
        const sag = 0.24 * Math.sin(f * Math.PI)
        const flag = shape(
          g,
          tri,
          pennantColors[i % pennantColors.length],
          px,
          1.62 - sag,
          pz,
          0.9,
          1,
          0.25,
        )
        flag.rotation.x = Math.PI
        pennants.push({ flag, phase: i * 0.7 + px * 0.3 })
      }
    }
    addGarland(14, -5.8, -4.15, 5.8, -4.15)
    addGarland(14, -5.8, 4.15, 5.8, 4.15)
    addGarland(7, -7.15, -2.9, -7.15, 2.9)
    addGarland(7, 7.15, -2.9, 7.15, 2.9)

    // 4 plaza speed-boost pads with glowing cyan chevrons
    const padRing = new T.TorusGeometry(0.68, 0.06, 6, 20)
    const boostPads = Array.from({ length: 4 }, () => {
      const root = group(g)
      shape(root, padRing, cyan, 0, 0.06, 0).rotation.x = Math.PI / 2
      box(root, '#1b3668', 0, 0.03, 0, 1.05, 0.04, 1.05).rotation.y = Math.PI / 4
      const chevrons = group(root)
      for (const off of [-0.22, 0.2]) {
        box(chevrons, cyan, -0.18, 0.09, off, 0.42, 0.04, 0.12).rotation.y = 0.65
        box(chevrons, cyan, 0.18, 0.09, off, 0.42, 0.04, 0.12).rotation.y = -0.65
      }
      return { root, chevrons }
    })

    const gift = group(g)
    soft(gift, '#fb2655', 0, 0, 0, 0.74, 0.69, 0.74)
    box(gift, amber, 0, 0, 0, 0.14, 0.72, 0.76)
    box(gift, amber, 0, 0, 0, 0.76, 0.72, 0.14)
    box(gift, navy, 0, 0.45, 0, 0.1, 0.26, 0.1)
    const spark = ball(gift, white, 0, 0.62, 0, 0.24, 0.24, 0.24)
    const bin = shape(g, new T.TorusGeometry(0.92, 0.12, 6, 24), cyan, 0, 0.12, 0)
    bin.rotation.x = Math.PI / 2
    const marker = group(g)
    const amberHalo = shape(marker, bin.geometry, amber, 0, 0, 0, 0.78, 0.78, 0.78)
    amberHalo.rotation.x = Math.PI / 2
    const redHalo = shape(marker, bin.geometry, red, 0, 0, 0, 0.92, 0.92, 0.92)
    redHalo.rotation.x = Math.PI / 2
    redHalo.visible = false

    // 3D exploding confetti-cube burst pool
    const confetti = Array.from({ length: 24 }, (_, i) => {
      const m = box(g, confettiColors[i % confettiColors.length], 0, -5, 0, 0.2, 0.14, 0.2)
      m.visible = false
      const ang = (i * Math.PI * 2) / 24 + (i % 3) * 0.17
      const spd = 2.6 + (i % 5) * 0.85
      return { m, vx: Math.cos(ang) * spd, vy: 3.4 + (i % 4) * 1.05, vz: Math.sin(ang) * spd }
    })

    return { gift, spark, bin, marker, amberHalo, redHalo, boostPads, pennants, confetti }
  },
  update({ gift, spark, bin, marker, amberHalo, redHalo, boostPads, pennants, confetti }, s, t) {
    const a = s.arena
    const urgent = a.burstAt - a.elapsed < 2
    const p = s.players.find((p) => p.id === a.carrier && p.active)
    gift.visible = marker.visible = !!p
    if (p) {
      gift.position.set(p.x, 2.38 + p.y + 0.1 * Math.sin(t * (urgent ? 18 : 7)), p.z)
      marker.position.set(p.x, 0.12, p.z)
      gift.rotation.y = t * (urgent ? 6.5 : 2)
      const pulse = 1 + (urgent ? 0.22 : 0.08) * Math.sin(t * (urgent ? 28 : 10))
      marker.scale.setScalar(pulse)
      const flashRed = urgent && Math.sin(t * 32) > 0
      amberHalo.visible = !flashRed
      redHalo.visible = flashRed
      spark.scale.setScalar(0.32 + 0.18 * Math.sin(t * (urgent ? 36 : 14)))
    }
    bin.visible = !!a.bin
    if (a.bin) bin.position.set(a.bin.x, 0.12, a.bin.z)
    const pads = a.boosts || []
    boostPads.forEach(({ root, chevrons }, i) => {
      const pad = pads[i]
      root.visible = !!pad
      if (!pad) return
      root.position.set(pad.x, 0, pad.z)
      const ready = a.elapsed >= pad.readyAt
      chevrons.visible = ready
      chevrons.position.y = ready ? 0.04 + 0.05 * Math.sin(t * 8 + i) : 0
    })
    for (const pen of pennants) {
      pen.flag.rotation.z = 0.16 * Math.sin(t * 4.5 + pen.phase)
    }
    const pop = a.pop
    const age = pop ? a.elapsed - pop.at : -1
    const showBurst = pop && age >= 0 && age <= 0.85
    const mult = pop?.kind === 'boom' ? 1.45 : 0.9
    confetti.forEach(({ m, vx, vy, vz }, i) => {
      m.visible = !!showBurst
      if (!showBurst) return
      const y = 0.65 + vy * mult * age - 4.8 * age * age
      m.position.set(pop.x + vx * mult * age, Math.max(0.08, y), pop.z + vz * mult * age)
      m.rotation.set(t * 9 + i, t * 11 + i, t * 7)
      m.scale.setScalar(Math.max(0.15, (1 - age / 0.85) * (pop.kind === 'boom' ? 1.35 : 0.95)))
    })
  },
  hud(s, id) {
    const a = s.arena
    const cue = a.bin
      ? 'Corre al aro azul'
      : a.carrier === id
        ? '¡Pásala! Choca o clic izq.'
        : 'Evita el regalo'
    return cue + ' · ' + Math.max(0, a.burstAt - a.elapsed).toFixed(1) + ' s'
  },
  art() {
    return badge(
      '#6a33ad',
      '#ee6baf',
      `
 <path fill="#ffd746" d="M104 15L124 37 162 11 151 42 204 40 166 62 206 96 148 85 146 117 115 93 72 114 81 86 13 95 57 65 17 42 77 44Z"/>
 <g transform="rotate(-12 105 74)" stroke="#45204b" stroke-linejoin="round" stroke-width="4">
 <path fill="#e52b66" d="M72 55H152V103H72Z"/>
 <path fill="#ff668c" d="M66 44H158V62H66Z"/>
 <path fill="#ffe661" d="M102 44H121V103H102Z"/>
 <path fill="none" d="M112 44Q98 25 120 29T143 15"/>
 <path fill="#fffdea" d="M143 2L147 10 162 6 153 17 165 26 146 24 141 35 138 24 122 22 136 15Z"/>
 </g>
 <path stroke="#74ffe4" stroke-width="5" d="M24 13L38 26M179 86L190 103M45 79L32 65M198 16L185 25"/>`,
    )
  },
}

function fireTruck(parent, { group, box, ball, soft }, x, z) {
  const truck = group(parent, x, 0.25, z)
  // Chassis & body
  soft(truck, '#e62e3d', -0.45, 0.24, 0, 1.55, 0.56, 0.72)
  soft(truck, '#ff354e', 0.55, 0.28, 0, 0.68, 0.66, 0.72)
  box(truck, white, -0.1, 0.16, 0.37, 2.08, 0.1, 0.04)
  box(truck, cyan, 0.7, 0.36, 0, 0.42, 0.28, 0.62)
  // Wheels
  for (const wx of [-0.95, 0.62]) {
    for (const wz of [-0.34, 0.34]) ball(truck, '#1a1a2e', wx, -0.05, wz, 0.28, 0.28, 0.14)
  }
  // Silver roof extension ladder
  for (const lz of [-0.14, 0.14]) box(truck, '#d7e3fc', -0.35, 0.58, lz, 1.65, 0.06, 0.06)
  for (let lx = -1.05; lx <= 0.35; lx += 0.28) box(truck, '#d7e3fc', lx, 0.58, 0, 0.05, 0.05, 0.3)
  // Emergency cab light bar
  const redLight = ball(truck, red, 0.56, 0.72, -0.14, 0.2, 0.18, 0.2)
  const blueLight = ball(truck, blue, 0.56, 0.72, 0.14, 0.2, 0.18, 0.2)
  return { truck, redLight, blueLight }
}

const alarm = {
  build(g, kit) {
    const { group, box, soft, ball, T, shape, palette, batch } = kit
    const wall = group(g)
    deck(wall, kit, '#ad4259')
    // Rooftop cornice along top edge
    box(wall, '#f5d7a8', 0, 0.34, -4.35, 15.6, 0.32, 0.46)
    box(wall, '#fff6d6', 0, 0.52, -4.38, 15.8, 0.16, 0.58)
    // Rooftop water tank along top-right
    const tankGeo = new T.CylinderGeometry(0.55, 0.55, 0.88, 12)
    const capGeo = new T.ConeGeometry(0.64, 0.36, 12)
    for (const sx of [-0.32, 0.32])
      for (const sz of [-0.28, 0.28]) box(wall, '#6c4936', 5.8 + sx, 0.72, -4.15 + sz, 0.1, 0.65, 0.1)
    shape(wall, tankGeo, '#c99363', 5.8, 1.32, -4.15)
    shape(wall, capGeo, '#5c6b82', 5.8, 1.92, -4.15)
    // Street curb along bottom edge
    box(wall, '#2a3048', 0, 0.04, 4.95, 16.0, 0.18, 1.45)
    box(wall, '#d6dbe8', 0, 0.13, 4.24, 15.8, 0.09, 0.18)

    for (let i = 0; i < 15; i++) {
      const col = i % 5
      const row = Math.floor(i / 5)
      const x = (col - 2) * 2.65,
        z = (row - 1) * 2.55
      soft(wall, '#ffc07c', x, 0.04, z, 2.32, 0.13, 2.22)
      box(wall, navy, x, 0.12, z, 2.02, 0.08, 1.91)
      box(wall, '#597bbf', x, 0.18, z, 0.09, 0.05, 1.91)
      box(wall, '#597bbf', x, 0.18, z, 2.02, 0.05, 0.09)
      box(wall, '#fff6b8', x, 0.19, z + 1, 2.47, 0.19, 0.23)
      // Striped awning above each window
      const awningColor = (col + row) % 2 ? '#e63946' : '#2a9d8f'
      for (let s = 0; s < 5; s++) {
        box(
          wall,
          s % 2 ? white : awningColor,
          x - 0.84 + s * 0.42,
          0.32,
          z - 1.0,
          0.41,
          0.14,
          0.34,
        ).rotation.x = 0.35
      }
      // Flower box under each window
      box(wall, '#9c4a3b', x, 0.28, z + 1.08, 1.38, 0.16, 0.24)
      for (let f = -2; f <= 2; f++) {
        ball(wall, '#3cb371', x + f * 0.24, 0.39, z + 1.08, 0.22, 0.16, 0.2)
        if (f % 2 === 0)
          ball(wall, col % 2 ? '#ff69b4' : '#ffe066', x + f * 0.24, 0.46, z + 1.1, 0.12, 0.1, 0.12)
      }
    }
    batch(wall)

    // Rotating rooftop emergency beacon along top edge
    const roofBeacon = group(g, -5.6, 0.78, -4.3)
    box(roofBeacon, navy, 0, -0.14, 0, 0.46, 0.16, 0.46)
    const beaconSpin = group(roofBeacon, 0, 0.06, 0)
    ball(beaconSpin, red, -0.22, 0, 0, 0.26, 0.22, 0.26)
    ball(beaconSpin, amber, 0.22, 0, 0, 0.26, 0.22, 0.26)

    // Two mini red fire trucks parked along the bottom street curb
    const trucks = [fireTruck(g, kit, -4.6, 4.9), fireTruck(g, kit, 4.6, 4.9)]

    const cone = new T.ConeGeometry(0.54, 1.64, 8)
    const bigRing = new T.TorusGeometry(0.76, 0.09, 6, 18)
    const flames = Array.from({ length: 15 }, () => {
      const m = group(g)
      for (const x of [-0.39, 0, 0.39]) {
        const f = shape(m, cone, '!#ff5425', x, 0, 0, 0.93, x ? 0.71 : 1, 1)
        f.rotation.x = -0.98
        f.rotation.z = -x * 0.55
      }
      ball(m, amber, 0, 0.3, 0.2, 1.05, 0.77, 0.91)
      const crown = group(m)
      const tall = shape(crown, cone, amber, 0, 0.42, -0.12, 0.95, 1.42, 0.95)
      tall.rotation.x = -0.82
      for (const sx of [-0.46, 0.46]) {
        const side = shape(crown, cone, white, sx, 0.26, -0.05, 0.48, 1.02, 0.48)
        side.rotation.x = -0.9
        side.rotation.z = -sx * 0.4
      }
      shape(crown, bigRing, amber, 0, -0.12, 0.06).rotation.x = Math.PI / 2
      crown.visible = false
      return { m, crown }
    })

    // Rising white steam puff pool
    const puffs = Array.from({ length: 12 }, () => {
      const p = group(g)
      ball(p, white, -0.26, 0.05, 0.05, 0.56, 0.48, 0.52)
      ball(p, '#eef8ff', 0.28, 0.14, -0.06, 0.5, 0.44, 0.48)
      ball(p, white, 0, 0.32, 0, 0.62, 0.54, 0.58)
      p.visible = false
      return p
    })

    const ring = new T.TorusGeometry(0.4, 0.055, 6, 18)
    const sights = palette.map((color) => {
      const m = group(g)
      shape(m, ring, '!' + color, 0, 0, 0).rotation.x = Math.PI / 2
      ball(m, white, 0, 0, 0, 0.125, 0.125, 0.125)
      const arcDrops = Array.from({ length: 10 }, () => {
        const d = ball(g, cyan, 0, -5, 0, 0.19, 0.19, 0.24)
        d.visible = false
        return d
      })
      return { m, arcDrops }
    })
    return { flames, sights, trucks, beaconSpin, puffs }
  },
  update({ flames, sights, trucks, beaconSpin, puffs }, s, t) {
    const a = s.arena
    beaconSpin.rotation.y = t * 7.5
    trucks.forEach((tr, i) => {
      const flash = Math.sin(t * 22 + i * Math.PI) > 0
      tr.redLight.visible = flash
      tr.blueLight.visible = !flash
    })
    flames.forEach(({ m, crown }, i) => {
      const w = a.windows[i]
      m.visible = w.until > a.elapsed
      if (!m.visible) return
      const isBig = !!w.big
      crown.visible = isBig
      m.position.set(w.x, isBig ? 0.58 : 0.48, w.z)
      const baseScale = isBig ? 1.24 : 0.91
      m.scale.setScalar(baseScale + (isBig ? 0.14 : 0.1) * Math.sin(t * 14 + i))
    })
    const activePuffs = a.puffs || []
    puffs.forEach((p, i) => {
      const pf = activePuffs[i]
      const show = pf && pf.until > a.elapsed
      p.visible = !!show
      if (!show) return
      const progress = Math.max(0, Math.min(1, 1 - (pf.until - a.elapsed) / 0.75))
      p.position.set(pf.x, 0.52 + progress * 1.35, pf.z - progress * 0.35)
      const sc =
        progress < 0.3 ? 0.6 + progress * 2.2 : Math.max(0.15, 1.26 * (1 - (progress - 0.3) / 0.7))
      p.scale.setScalar(sc)
    })
    sights.forEach(({ m, arcDrops }, i) => {
      const c = a.aim[i]
      m.visible = !!c && s.players.some((p) => p.active && p.color === i)
      const spraying = m.visible && c.next > a.elapsed + 0.03
      if (m.visible) m.position.set(c.x, 0.91, c.z + 0.41)
      const originX = i % 2 === 0 ? -4.2 : 4.2
      const originZ = 4.65
      arcDrops.forEach((d, idx) => {
        d.visible = spraying
        if (!spraying) return
        const u = (idx / arcDrops.length + t * 4.2) % 1
        const px = originX + (c.x - originX) * u
        const pz = originZ + (c.z - originZ) * u
        const py = 0.72 + Math.sin(u * Math.PI) * 1.85
        d.position.set(px, py, pz)
        d.scale.setScalar(0.8 + 0.5 * u)
      })
    })
  },
  hud(s, id) {
    const c = s.players.find((p) => p.id === id)?.color
    const score = s.arena.aim[c]?.points
    return 'Clic en las llamas' + (score == null ? '' : ' · Apagadas ' + score)
  },
  art() {
    return badge(
      '#b63d54',
      '#ffa35c',
      `
 <path fill="#7b2c47" d="M28 0H190V122H28Z"/>
 ${[38, 88, 138].map((x) => [9, 63].map((y) => '<rect x="' + x + '" y="' + y + '" width="41" height="44" rx="4" stroke="#ffd28c" stroke-width="5" fill="#263662"/>').join('')).join('')}
 <path fill="#ff6327" stroke="#722240" stroke-width="3" d="M96 99Q59 80 82 40L93 59Q109 42 100 10 136 29 128 56L141 38Q166 100 96 99Z"/>
 <path fill="#ffe332" d="M103 99Q85 84 100 68L109 78 117 53Q144 99 103 99Z"/>
 <path fill="none" stroke="#44cdfc" stroke-width="14" d="M4 123Q33 41 92 74"/>
 <path fill="none" stroke="#aeffff" stroke-width="4" d="M4 120Q33 38 92 71M81 59L72 45M93 60L98 44"/>
 <path stroke="#fff" stroke-width="3" d="M144 86H187M165 65V107"/><circle cx="165" cy="86" r="14" fill="none" stroke="#fff" stroke-width="3"/>`,
    )
  },
}

function badge(sky, ground, content) {
  return (
    '<rect width="220" height="122" fill="' +
    sky +
    '"/><path fill="' +
    ground +
    '" d="M0 103L28 80 65 101 99 87 125 100 179 78 220 96V122H0Z"/>' +
    content
  )
}

export const arcade = { 11: flight, 12: bomb, 13: alarm }
