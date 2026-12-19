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
  const halo = shape(body, new T.TorusGeometry(0.55, 0.032, 6, 20), '!' + color, 0, -0.38, 0)
  halo.rotation.x = Math.PI / 2
  return { root, body, blades, tailBlades, bank: 0, pitch: 0, yaw: 0, lastX: null, lastZ: null }
}

const flight = {
  build(g, kit) {
    const { group, box, ball, shape, T, batch, palette } = kit
    const base = group(g)
    // Wide twilight city base plane far below helicopter altitude
    box(base, '#121a36', 0, -1.75, 0, 46, 0.14, 34)
    // Vertical avenues running beneath the scrolling city blocks
    for (const rx of [-8.625, -5.175, -1.725, 1.725, 5.175, 8.625]) {
      box(base, '#1c2747', rx, -1.67, 0, 0.68, 0.02, 34)
      for (let dz = -14; dz <= 14; dz += 2.6) box(base, amber, rx, -1.655, dz, 0.06, 0.012, 0.62)
    }
    // Crisp glowing flight perimeter rail & slender corner guide posts
    for (const z of [-4.72, 4.72]) box(base, cyan, 0, 0.02, z, 15.6, 0.06, 0.08)
    for (const x of [-7.75, 7.75]) box(base, cyan, x, 0.02, 0, 0.08, 0.06, 9.52)
    for (const sx of [-7.75, 7.75])
      for (const sz of [-4.72, 4.72]) {
        box(base, '#2c4178', sx, -0.82, sz, 0.11, 1.72, 0.11)
        ball(base, cyan, sx, 0.06, sz, 0.2, 0.16, 0.2)
      }
    batch(base)

    // Scrolling miniature toy city strips at y = -1.65 with embedded rooftop H helipads
    const cols = [-10.35, -6.9, -3.45, 0, 3.45, 6.9, 10.35]
    const helipadSpots = new Set(['0:3', '2:2', '4:4'])
    const padRingGeo = new T.TorusGeometry(0.56, 0.045, 6, 24)
    const cityStrips = []
    for (let row = 0; row < 6; row++) {
      const strip = group(g, 0, -1.65, (row - 2.5) * 3.0)
      let hasHelipad = false
      // Horizontal avenue & lane dashes across the full viewport width
      box(strip, '#1c2642', 0, 0, 0, 36, 0.04, 0.68)
      for (let d = -15.4; d <= 15.4; d += 2.2) box(strip, amber, d, 0.026, 0, 0.58, 0.015, 0.06)
      cols.forEach((cx, col) => {
        if (helipadSpots.has(row + ':' + col)) {
          hasHelipad = true
          const h = 0.88 + (row % 3) * 0.06
          const topY = 0.02 + h
          const towerColor = ['#364d82', '#2c5885', '#474a7d'][Math.floor(row / 2) % 3]
          box(strip, towerColor, cx, 0.02 + h / 2, -1.5, 2.08, h, 1.88)
          box(strip, '#5874ad', cx, topY - 0.08, -1.5, 2.16, 0.07, 1.96)
          // Lit skyscraper window rows on north and south facades
          for (let wy = 0.24; wy < h - 0.14; wy += 0.22) {
            for (const ox of [-0.62, -0.21, 0.21, 0.62]) {
              const winCol = (row + Math.round(wy * 10) + col) % 3 === 0 ? amber : '!#8ee9ff'
              box(strip, winCol, cx + ox, wy, -0.555, 0.24, 0.11, 0.02)
              box(strip, winCol, cx + ox, wy, -2.445, 0.24, 0.11, 0.02)
            }
          }
          // Embedded rooftop H helipad moving with this skyscraper
          box(strip, '#274d80', cx, topY + 0.022, -1.5, 1.82, 0.045, 1.62)
          shape(strip, padRingGeo, cyan, cx, topY + 0.052, -1.5).rotation.x = Math.PI / 2
          for (const hx of [-0.22, 0.22]) box(strip, white, cx + hx, topY + 0.056, -1.5, 0.1, 0.02, 0.56)
          box(strip, white, cx, topY + 0.056, -1.5, 0.44, 0.02, 0.1)
          for (const lx of [-0.78, 0.78])
            for (const lz of [-0.68, 0.68])
              ball(strip, amber, cx + lx, topY + 0.06, -1.5 + lz, 0.12, 0.08, 0.12)
          return
        }
        if ((row + col) % 5 === 2) {
          // Miniature green park block with toy trees
          box(strip, parkGreen, cx, 0.02, -1.5, 2.35, 0.05, 1.88)
          for (const [tx, tz] of [
            [-0.68, -0.35],
            [0.12, 0.32],
            [0.72, -0.25],
            [-0.25, -0.52],
          ]) {
            box(strip, '#6e472b', cx + tx, 0.12, -1.5 + tz, 0.1, 0.18, 0.1)
            ball(strip, treeGreen, cx + tx, 0.28, -1.5 + tz, 0.44, 0.34, 0.44)
          }
          return
        }
        const seed = row * 11 + col * 5
        const c1 = toyPalette[seed % toyPalette.length]
        const c2 = toyPalette[(seed + 2) % toyPalette.length]
        const h1 = 0.3 + ((seed * 13) % 5) * 0.085
        const h2 = 0.24 + ((seed * 19) % 4) * 0.08
        box(strip, c1, cx - 0.56, 0.02 + h1 / 2, -1.52, 0.98, h1, 1.42)
        box(strip, white, cx - 0.56, 0.02 + h1 + 0.025, -1.52, 0.48, 0.05, 0.52)
        box(strip, c2, cx + 0.56, 0.02 + h2 / 2, -1.48, 0.94, h2, 1.28)
        box(strip, '#dbe9ff', cx + 0.56, 0.02 + h2 + 0.025, -1.48, 0.38, 0.05, 0.42)
        for (const ox of [-0.82, -0.3])
          box(strip, '!#ffe997', cx + ox, 0.02 + h1 * 0.58, -0.8, 0.16, 0.1, 0.02)
        for (const ox of [0.34, 0.78])
          box(strip, '!#9beeff', cx + ox, 0.02 + h2 * 0.62, -0.83, 0.16, 0.1, 0.02)
      })
      batch(strip)
      cityStrips.push({ strip, baseZ: (row - 2.5) * 3.0, hasHelipad })
    }

    // Soft translucent low-poly clouds drifting between rooftops and helicopters
    const cloudMat = new T.MeshStandardMaterial({
      color: '#f2f8ff',
      roughness: 0.92,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
    const cloudGeo = new T.IcosahedronGeometry(0.5, 1)
    const cloudSpecs = [
      [-10.2, -4.1, 1.25, 0.58],
      [-5.6, 1.4, 1.05, 0.72],
      [-2.1, -2.5, 1.15, 0.46],
      [1.8, 3.6, 0.95, 0.84],
      [4.6, -4.8, 1.3, 0.52],
      [7.4, 0.2, 1.1, 0.64],
      [-8.4, 4.3, 0.9, 0.76],
      [10.8, -1.6, 1.2, 0.48],
    ]
    const puffOffsets = [
      [0, 0, 0, 1.45, 0.76, 1.05],
      [-0.58, -0.08, 0.06, 0.98, 0.62, 0.84],
      [0.58, -0.06, -0.08, 1.06, 0.64, 0.88],
      [0.18, 0.2, -0.05, 0.92, 0.58, 0.78],
    ]
    const clouds = cloudSpecs.map(([bx, bz, scale, speed], i) => {
      const root = group(g, bx, -0.35, bz)
      for (const [ox, oy, oz, sx, sy, sz] of puffOffsets) {
        const puff = new T.Mesh(cloudGeo, cloudMat)
        puff.position.set(ox, oy, oz)
        puff.scale.set(sx, sy, sz)
        root.add(puff)
      }
      root.scale.setScalar(scale)
      return { root, baseX: bx, baseZ: bz, speed, phase: i * 1.1 }
    })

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

    return { base, cityStrips, clouds, pilots, missiles, beacons }
  },
  update({ cityStrips, clouds, pilots, missiles, beacons }, s, t) {
    const scroll = s.arena.overtime ? 2.4 : 1.35
    for (const row of cityStrips) {
      const z = ((((row.baseZ + t * scroll + 9.0) % 18.0) + 18.0) % 18.0) - 9.0
      row.strip.position.set(0, -1.65, z)
      row.strip.scale.z = Math.max(0.05, Math.min(1, (9.0 - Math.abs(z)) / 1.1))
    }
    for (const cloud of clouds) {
      const x = ((((cloud.baseX + t * cloud.speed + 14.0) % 28.0) + 28.0) % 28.0) - 14.0
      cloud.root.position.set(x, -0.35 + 0.04 * Math.sin(t * 0.9 + cloud.phase), cloud.baseZ)
    }
    for (const m of pilots) m.root.visible = false
    for (const p of s.players.filter((p) => p.active)) {
      const m = pilots[p.color]
      if (!m) continue
      m.root.visible = true
      m.root.position.set(p.x, 0.78 + 0.045 * Math.sin(t * 7 + p.color), p.z)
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
      m.position.set(b.x, 0.78, b.z)
      m.rotation.y = Math.atan2(b.vx, b.vz)
      const flicker = 0.85 + 0.3 * Math.sin(t * 42 + i * 2.1)
      exhaust.scale.set(0.95, 0.95, flicker)
    })
    const warns = s.arena.warn || []
    beacons.forEach(({ root, rGlow, aGlow }, i) => {
      const w = warns[i]
      root.visible = !!w
      if (!w) return
      root.position.set(w.edgeX ?? w.x, 0.74, w.edgeZ ?? w.z)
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

const facadeY = (sz) => 4.2 - sz * (2.15 / 2.55)

function fireTruck(parent, { group, box, ball, soft }, x, z, facing = 1) {
  const truck = group(parent, x, 0.45, z)
  // Chassis & cab oriented symmetrically toward the street center
  soft(truck, '#d92838', facing * -0.45, 0.22, 0, 1.56, 0.56, 0.74)
  soft(truck, '#ff354e', facing * 0.55, 0.28, 0, 0.68, 0.68, 0.74)
  box(truck, white, facing * -0.1, 0.14, 0.38, 2.08, 0.1, 0.04)
  box(truck, cyan, facing * 0.7, 0.38, 0, 0.42, 0.28, 0.76)
  box(truck, amber, facing * 0.9, 0.12, 0.24, 0.06, 0.1, 0.12)
  box(truck, amber, facing * 0.9, 0.12, -0.24, 0.06, 0.1, 0.12)
  // Round wheels resting squarely on the asphalt (world y = 0)
  for (const wx of [-0.95, 0.62]) {
    for (const wz of [-0.36, 0.36]) ball(truck, '#1a1a2e', facing * wx, -0.2, wz, 0.5, 0.5, 0.18)
  }
  // Roof water monitor nozzle matching water-jet origin (x, 1.15, 2.55)
  box(truck, '#394666', 0, 0.6, -0.2, 0.24, 0.18, 0.24)
  box(truck, '#98b4e6', 0, 0.7, -0.2, 0.12, 0.12, 0.22)
  // Extended white/grey rescue ladder angled upward toward the building (-Z)
  const ladder = group(truck, facing * -0.28, 0.58, -0.1)
  ladder.rotation.x = -0.78
  for (const lx of [-0.15, 0.15]) box(ladder, '#e8eef8', lx, 1.675, 0, 0.06, 3.35, 0.06)
  for (let ly = 0.25; ly <= 3.1; ly += 0.32) box(ladder, '#c9d6ea', 0, ly, 0, 0.3, 0.045, 0.05)
  // Flashing blue/red cab lightbars
  const redLight = ball(truck, red, facing * 0.56, 0.7, -0.14, 0.2, 0.18, 0.2)
  const blueLight = ball(truck, blue, facing * 0.56, 0.7, 0.14, 0.2, 0.18, 0.2)
  return { truck, redLight, blueLight }
}

const alarm = {
  build(g, kit) {
    const { group, box, ball, T, shape, palette, batch } = kit
    const wall = group(g)

    // Wide city street ground, asphalt road (z = 0.8..6.2), and raised sidewalk curb (z = 0..1.35)
    box(wall, '#26314a', 0, -0.14, 1.5, 36, 0.2, 22)
    box(wall, roadDark, 0, -0.06, 3.5, 26, 0.12, 5.4)
    for (let dx = -11.5; dx <= 11.5; dx += 2.1) box(wall, amber, dx, 0.008, 3.5, 0.95, 0.015, 0.14)
    box(wall, '#9aa4b8', 0, 0.07, 0.675, 26, 0.14, 1.35)
    box(wall, '#d6dbe8', 0, 0.09, 1.32, 26, 0.12, 0.1)

    // Flanking side alley grass, trees, and lower neighboring city buildings
    for (const side of [-1, 1]) {
      box(wall, parkGreen, side * 8.85, 0.02, -0.8, 2.9, 0.1, 1.6)
      box(wall, '#6e472b', side * 8.6, 0.55, -0.75, 0.18, 1.0, 0.18)
      ball(wall, treeGreen, side * 8.6, 1.35, -0.75, 1.15, 1.1, 1.15)
      const neighborH = side < 0 ? 6.2 : 5.4
      box(wall, side < 0 ? '#44598c' : '#5e4c78', side * 10.6, neighborH / 2, -0.95, 3.2, neighborH, 2.1)
      box(wall, '#cbd7f0', side * 10.6, neighborH + 0.1, -0.95, 3.4, 0.2, 2.25)
      for (let ny = 1.4; ny < neighborH - 0.6; ny += 1.65) {
        for (const ox of [-0.65, 0.65])
          box(wall, '!#ffe6a0', side * 10.6 + ox, ny, 0.12, 0.58, 0.72, 0.03)
      }
      // Red fire hydrant resting on sidewalk
      const hx = side * 6.8
      box(wall, '#2a3048', hx, 0.17, 1.04, 0.34, 0.06, 0.34)
      shape(wall, new T.CylinderGeometry(0.13, 0.15, 0.44, 10), '#e02d40', hx, 0.4, 1.04)
      ball(wall, '#ff3d52', hx, 0.62, 1.04, 0.28, 0.2, 0.28)
      box(wall, '#cbd5e8', hx, 0.72, 1.04, 0.09, 0.08, 0.09)
      box(wall, '#cbd5e8', hx, 0.44, 1.04, 0.4, 0.09, 0.09)
      // Upright iron streetlamp with warm glowing globe
      const lx = side * 8.1
      box(wall, '#1f2842', lx, 0.22, 1.12, 0.28, 0.18, 0.28)
      box(wall, '#2b3656', lx, 1.72, 1.12, 0.1, 3.0, 0.1)
      box(wall, '#2b3656', lx - side * 0.26, 3.16, 1.12, 0.62, 0.08, 0.08)
      ball(wall, '!#fff2a6', lx - side * 0.52, 3.02, 1.12, 0.34, 0.3, 0.34)
    }

    // Upright 3-story terracotta/brick apartment facade (z = -1.6..0, y = 0..7.75)
    box(wall, '#b94857', 0, 3.875, -0.8, 14.8, 7.75, 1.6)
    box(wall, '#873140', 0, 0.275, -0.8, 14.92, 0.55, 1.66)
    for (const sx of [-7.22, 7.22]) box(wall, '#9a3948', sx, 3.875, -0.8, 0.42, 7.75, 1.68)
    for (const by of [3.22, 5.37]) box(wall, '#e8cda8', 0, by, -0.78, 15.05, 0.14, 1.68)

    // Ground-floor entrance door, trim, wall sconces & striped canopy below middle window
    box(wall, '#f2d9b1', 0, 0.68, 0.03, 1.88, 1.14, 0.12)
    box(wall, '#4a2826', 0, 0.62, 0.08, 1.38, 0.96, 0.08)
    box(wall, '#2b1716', 0, 0.62, 0.125, 0.05, 0.96, 0.02)
    for (const kx of [-0.14, 0.14]) ball(wall, amber, kx, 0.6, 0.15, 0.08, 0.08, 0.08)
    for (const lx of [-1.14, 1.14]) ball(wall, '!#ffe89a', lx, 0.92, 0.12, 0.18, 0.2, 0.16)
    for (let s = 0; s < 5; s++) {
      box(wall, s % 2 ? white : '#2a9d8f', -0.84 + s * 0.42, 1.12, 0.28, 0.41, 0.08, 0.46).rotation.x =
        0.36
    }

    // 15 upright recessed vertical windows at (wx, facadeY(wz), 0.05)
    for (let i = 0; i < 15; i++) {
      const col = i % 5
      const row = Math.floor(i / 5)
      const wx = (col - 2) * 2.65
      const wz = (row - 1) * 2.55
      const wy = facadeY(wz)
      box(wall, '#f8dfb6', wx, wy, 0.02, 2.2, 1.5, 0.08)
      box(wall, '#1a2448', wx, wy, 0.05, 1.94, 1.28, 0.06)
      box(wall, '#2f467a', wx - 0.34, wy + 0.26, 0.082, 0.65, 0.42, 0.012)
      box(wall, '#6486c9', wx, wy, 0.09, 0.08, 1.28, 0.04)
      box(wall, '#6486c9', wx, wy, 0.09, 1.94, 0.08, 0.04)
      // Projecting cream stone sill (+Z) & flower box with colorful blossoms
      box(wall, '#fff2c6', wx, wy - 0.72, 0.18, 2.38, 0.14, 0.34)
      box(wall, '#9c4a3b', wx, wy - 0.58, 0.23, 1.28, 0.14, 0.2)
      for (let f = -2; f <= 2; f++) {
        ball(wall, '#3cb371', wx + f * 0.22, wy - 0.46, 0.23, 0.2, 0.16, 0.18)
        if (f % 2 === 0)
          ball(
            wall,
            (col + Math.abs(f)) % 2 ? '#ff69b4' : '#ffe066',
            wx + f * 0.22,
            wy - 0.38,
            0.27,
            0.12,
            0.1,
            0.12,
          )
      }
      // Angled striped cloth awning projecting outward (+Z) above window
      const awningColor = (col + row) % 2 ? '#e63946' : '#2a9d8f'
      for (let s = 0; s < 5; s++) {
        box(
          wall,
          s % 2 ? white : awningColor,
          wx - 0.8 + s * 0.4,
          wy + 0.8,
          0.22,
          0.39,
          0.07,
          0.44,
        ).rotation.x = 0.42
      }
    }

    // Rooftop cornice, parapet wall & upright wooden water tank at (5.4, 8.3, -0.35)
    box(wall, '#f5d7a8', 0, 7.66, -0.78, 15.2, 0.24, 1.92)
    box(wall, '#fff6d6', 0, 7.82, -0.76, 15.4, 0.12, 2.04)
    box(wall, '#6b2c3b', 0, 8.05, -1.52, 14.8, 0.42, 0.16)
    for (const sx of [-7.32, 7.32]) box(wall, '#6b2c3b', sx, 8.02, -0.8, 0.16, 0.36, 1.56)
    for (const sx of [-0.32, 0.32])
      for (const sz of [-0.28, 0.28]) box(wall, '#6c4936', 5.4 + sx, 8.0, -0.35 + sz, 0.1, 0.56, 0.1)
    shape(wall, new T.CylinderGeometry(0.55, 0.55, 0.82, 12), '#c99363', 5.4, 8.62, -0.35)
    shape(wall, new T.CylinderGeometry(0.57, 0.57, 0.06, 12), '#3d3028', 5.4, 8.42, -0.35)
    shape(wall, new T.CylinderGeometry(0.57, 0.57, 0.06, 12), '#3d3028', 5.4, 8.82, -0.35)
    shape(wall, new T.ConeGeometry(0.66, 0.38, 12), '#5c6b82', 5.4, 9.22, -0.35)
    batch(wall)

    // Rotating red/amber rooftop emergency beacon at (-5.2, 8.15, -0.25)
    const roofBeacon = group(g, -5.2, 8.15, -0.25)
    box(roofBeacon, navy, 0, -0.2, 0, 0.46, 0.22, 0.46)
    const beaconSpin = group(roofBeacon, 0, 0, 0)
    ball(beaconSpin, red, -0.22, 0, 0, 0.28, 0.24, 0.28)
    ball(beaconSpin, amber, 0.22, 0, 0, 0.28, 0.24, 0.28)

    // Two upright 3D red fire trucks parked symmetrically on the street
    const trucks = [fireTruck(g, kit, -4.2, 2.75, 1), fireTruck(g, kit, 4.2, 2.75, -1)]

    // Upright 3D flickering flame cones roaring upward (+Y) out of lit windows
    const cone = new T.ConeGeometry(0.46, 1.42, 8)
    const bigRing = new T.TorusGeometry(0.76, 0.09, 6, 18)
    const flames = Array.from({ length: 15 }, () => {
      const m = group(g)
      for (const x of [-0.36, 0, 0.36]) {
        const f = shape(m, cone, '!#ff5425', x, 0.38, 0, 0.9, x ? 0.68 : 1, 0.82)
        f.rotation.x = 0.08
        f.rotation.z = -x * 0.45
      }
      ball(m, amber, 0, 0.08, 0.1, 1.02, 0.72, 0.62)
      const crown = group(m)
      const tall = shape(crown, cone, amber, 0, 0.78, 0.04, 0.92, 1.38, 0.85)
      tall.rotation.x = 0.08
      for (const sx of [-0.42, 0.42]) {
        const side = shape(crown, cone, white, sx, 0.56, 0.06, 0.46, 0.95, 0.46)
        side.rotation.x = 0.1
        side.rotation.z = -sx * 0.4
      }
      shape(crown, bigRing, amber, 0, 0.24, -0.02)
      crown.visible = false
      return { m, crown }
    })

    // Rising white 3D steam puff pool
    const puffs = Array.from({ length: 12 }, () => {
      const p = group(g)
      ball(p, white, -0.26, 0.05, 0.05, 0.56, 0.48, 0.52)
      ball(p, '#eef8ff', 0.28, 0.14, -0.04, 0.5, 0.44, 0.48)
      ball(p, white, 0, 0.32, 0, 0.62, 0.54, 0.58)
      p.visible = false
      return p
    })

    // Camera-facing vertical crosshairs & curved parabolic cyan water-stream droplets
    const ring = new T.TorusGeometry(0.42, 0.055, 6, 18)
    const sights = palette.map((color) => {
      const m = group(g)
      shape(m, ring, '!' + color, 0, 0, 0)
      box(m, white, 0, 0.56, 0, 0.06, 0.22, 0.04)
      box(m, white, 0, -0.56, 0, 0.06, 0.22, 0.04)
      box(m, white, 0.56, 0, 0, 0.22, 0.06, 0.04)
      box(m, white, -0.56, 0, 0, 0.22, 0.06, 0.04)
      ball(m, white, 0, 0, 0, 0.13, 0.13, 0.13)
      const arcDrops = Array.from({ length: 12 }, () => {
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
      m.position.set(w.x, facadeY(w.z) - 0.15, 0.28)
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
      p.position.set(pf.x, facadeY(pf.z) + progress * 1.45, 0.38 + progress * 0.16)
      const sc =
        progress < 0.3 ? 0.6 + progress * 2.2 : Math.max(0.15, 1.26 * (1 - (progress - 0.3) / 0.7))
      p.scale.setScalar(sc)
    })
    sights.forEach(({ m, arcDrops }, i) => {
      const c = a.aim[i]
      m.visible = !!c && s.players.some((p) => p.active && p.color === i)
      const spraying = m.visible && c.next > a.elapsed + 0.03
      const targetY = c ? facadeY(c.z) : 4.2
      if (m.visible) m.position.set(c.x, targetY, 0.42)
      const truckX = c && Math.abs(c.x + 4.2) <= Math.abs(c.x - 4.2) ? -4.2 : 4.2
      const originY = 1.15
      const originZ = 2.55
      const destZ = 0.32
      arcDrops.forEach((d, idx) => {
        d.visible = spraying
        if (!spraying) return
        const u = (idx / arcDrops.length + t * 4.2) % 1
        const px = truckX + (c.x - truckX) * u
        const pz = originZ + (destZ - originZ) * u
        const py = originY + (targetY - originY) * u + Math.sin(u * Math.PI) * 1.45
        d.position.set(px, py, pz)
        d.scale.setScalar(0.78 + 0.55 * u)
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
