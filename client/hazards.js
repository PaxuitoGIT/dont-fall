const gold = '!#ffdc55'
const ice = '!#63efff'
const pink = '!#ff4d94'
const mint = '!#36f5b0'
const ink = '#15204c'
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

function center(i, w, h) {
  return [(((i % w) + 0.5) * 15) / w - 7.5, ((Math.floor(i / w) + 0.5) * 9) / h - 4.5]
}

// Keep per-cell effects in one draw call with position, tilt and color support.
function tileLayer(g, { T }, w, h, y, depth) {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshStandardMaterial(), w * h)
  const transform = new T.Object3D()
  mesh.frustumCulled = false
  g.add(mesh)
  const cells = Array.from({ length: w * h }, (_, i) => center(i, w, h))
  const tint = new T.Color()
  const baseW = 15 / w - 0.055
  const baseD = 9 / h - 0.055
  return (i, color, opts = 0) => {
    const [x, z] = cells[i]
    const shake = typeof opts === 'number' ? opts : (opts.dy ?? 0)
    const rx = typeof opts === 'object' ? (opts.rx ?? 0) : 0
    const ry = typeof opts === 'object' ? (opts.ry ?? 0) : 0
    const rz = typeof opts === 'object' ? (opts.rz ?? 0) : 0
    const dx = typeof opts === 'object' ? (opts.dx ?? 0) : 0
    const dz = typeof opts === 'object' ? (opts.dz ?? 0) : 0
    const sx = typeof opts === 'object' ? (opts.scale ?? 1) : 1
    const sy = typeof opts === 'object' ? (opts.sy ?? sx) : 1
    transform.position.set(x + dx, y + shake, z + dz)
    transform.rotation.set(rx, ry, rz)
    if (!color || sx <= 0) transform.scale.setScalar(0)
    else transform.scale.set(baseW * sx, depth * sy, baseD * sx)
    transform.updateMatrix()
    mesh.setMatrixAt(i, transform.matrix)
    mesh.setColorAt(i, tint.set(color || ink))
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
  }
}

const CLIMB_X = [-6.3, -4.2, -2.1, 0, 2.1, 4.2, 6.3]
const CLIMB_BASE_Z = [0, -1.65, 1.55, -0.2, -1.7, 1.5, 0]
const CLIMB_SPACING = 2.1
const CLIMB_WIDTH = 1.56
const CLIMB_DEPTH = 3.2
const CLIMB_MOVING = {
  1: { phase: 0, amp: 0.65, otAmp: 0.82, speed: 1.15, otSpeed: 1.8 },
  2: { phase: 2.1, amp: 0.62, otAmp: 0.82, speed: 1.05, otSpeed: 1.72 },
  4: { phase: 1.1, amp: 0.65, otAmp: 0.82, speed: 1.25, otSpeed: 1.9 },
  5: { phase: 3.8, amp: 0.62, otAmp: 0.82, speed: 1.1, otSpeed: 1.78 },
}
function roofZ(roofs, i, elapsed, overtime) {
  const base = roofs[i]
  const spec = CLIMB_MOVING[i]
  if (!spec) return base
  const amp = overtime ? spec.otAmp : spec.amp
  const speed = overtime ? spec.otSpeed : spec.speed
  return base + Math.sin(elapsed * speed + spec.phase) * amp
}
function roofSweepZ(baseZ, elapsed, overtime) {
  return baseZ + Math.sin(elapsed * (overtime ? 3.2 : 2.15)) * 1.25
}

function scaffold(g, { box, group, batch }, color) {
  const frame = group(g)
  for (const side of [-1, 1]) {
    box(frame, ink, 0, -0.17, side * 4.62, 15.4, 0.33, 0.2)
    box(frame, color, 0, 0.005, side * 4.62, 15.4, 0.03, 0.19)
    box(frame, ink, side * 7.61, -0.17, 0, 0.2, 0.34, 9.3)
    box(frame, color, side * 7.61, 0.005, 0, 0.19, 0.03, 9.3)
    for (let i = -7; i <= 7; i++)
      box(frame, ink, i, -0.01, side * 4.62, 0.28, 0.08, 0.23).rotation.y = 0.3
  }
  batch(frame)
}

function buildGifts(g, kit) {
  const { T, group, box, ball, soft, shape, batch } = kit
  scaffold(g, kit, '!#ff6994')
  const layer = tileLayer(g, kit, 9, 5, -0.1, 0.2)
  const crates = group(g)
  for (const x of [-5, -5 / 3, 5 / 3, 5])
    for (const z of [-1.8, 1.8]) {
      soft(crates, '#aa4b31', x, 0.55, z, 1.37, 1.15, 1.4)
      box(crates, '#f3a448', x, 0.62, z, 1.22, 1.1, 1.45)
      for (const sign of [-1, 1]) {
        box(crates, '#643046', x + 0.49 * sign, 0.6, z, 0.11, 1.21, 1.51)
        box(crates, '#ffde87', x, 1.19, z, 1.33, 0.06, 0.12).rotation.y = sign * 0.76
        box(crates, '#ffe388', x, 0.56, z + sign * 0.737, 0.62, 0.27, 0.05)
      }
    }
  batch(crates)

  // Glowing neon corner pillars & festive party bunting around back and side edges (clear front camera sightline).
  const border = group(g)
  const pillarTops = []
  const pillarCols = [pink, ice, gold, mint]
  let pIdx = 0
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * 7.85
      const pz = sz * 4.88
      const h = sz < 0 ? 3.2 : 2.15
      const col = pillarCols[pIdx++ % pillarCols.length]
      box(border, ink, px, h / 2 - 0.3, pz, 0.46, h + 0.3, 0.46)
      box(border, '#28316d', px, 0.15, pz, 0.68, 0.32, 0.68)
      for (let b = 0; b < 3; b++) {
        box(border, col, px, 0.45 + b * (h / 3.4), pz, 0.52, 0.11, 0.52)
      }
      const orb = shape(g, new T.OctahedronGeometry(0.28), col, px, h + 0.15, pz)
      orb.userData = { baseY: h + 0.15, idx: pIdx }
      pillarTops.push(orb)
    }
  }
  const buntingCols = [pink, gold, ice, mint]
  const pennantGeo = new T.ConeGeometry(0.22, 0.44, 3)
  // Back bunting line between rear neon pillars.
  box(border, ink, 0, 2.86, -4.88, 15.6, 0.045, 0.045)
  for (let i = -11; i <= 11; i++) {
    const x = i * 0.64
    const sag = Math.cos((x / 7.85) * (Math.PI / 2)) * 0.28
    const flag = shape(border, pennantGeo, buntingCols[Math.abs(i) % 4], x, 2.66 - sag, -4.88)
    flag.rotation.z = Math.PI
  }
  // Left & right side bunting lines sloping slightly downward toward the front pillars.
  for (const sx of [-1, 1]) {
    const x = sx * 7.85
    const cable = box(border, ink, x, 2.34, 0, 0.045, 0.045, 9.85)
    cable.rotation.x = 0.106
    for (let j = -6; j <= 6; j++) {
      const z = j * 0.72
      const frac = (z + 4.88) / 9.76
      const y = 2.68 - frac * 1.0 - Math.sin(frac * Math.PI) * 0.2
      const flag = shape(border, pennantGeo, buntingCols[Math.abs(j + (sx > 0 ? 1 : 0)) % 4], x, y, z)
      flag.rotation.z = Math.PI
      flag.rotation.y = sx * (Math.PI / 2)
    }
  }
  batch(border)

  // Smooth warm warning slab overlay on threatened blast tiles.
  const warnGeo = new T.BoxGeometry(15 / 9 - 0.14, 0.04, 9 / 5 - 0.14)
  const warnMat = new T.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  })
  const warnMesh = new T.InstancedMesh(warnGeo, warnMat, 45)
  warnMesh.frustumCulled = false
  g.add(warnMesh)

  // Smooth golden-orange expanding blast beams.
  const colGeo = new T.CylinderGeometry(0.42, 0.62, 1, 12)
  const colMat = new T.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  })
  const burstCols = new T.InstancedMesh(colGeo, colMat, 45)
  burstCols.frustumCulled = false
  g.add(burstCols)

  // Soft ground flare slabs easing out beneath blasts.
  const flareGeo = new T.BoxGeometry(15 / 9 + 0.04, 0.1, 9 / 5 + 0.04)
  const flareMat = new T.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  })
  const burstFlares = new T.InstancedMesh(flareGeo, flareMat, 45)
  burstFlares.frustumCulled = false
  g.add(burstFlares)

  // Soft rising confetti cubes (3 per cell = 135 in one draw call).
  const confettiGeo = new T.BoxGeometry(0.2, 0.2, 0.07)
  const confettiMat = new T.MeshBasicMaterial({ color: '#ffffff' })
  const confettiMesh = new T.InstancedMesh(confettiGeo, confettiMat, 45 * 3)
  confettiMesh.frustumCulled = false
  g.add(confettiMesh)

  // Pool of 16 glossy cartoon sphere-bombs (supports 4 player + 10 wild bombs).
  const capGeo = new T.CylinderGeometry(0.14, 0.17, 0.16, 12)
  const collarGeo = new T.CylinderGeometry(0.18, 0.2, 0.05, 12)
  const bandGeo = new T.CylinderGeometry(0.435, 0.435, 0.14, 18)
  const capMat = new T.MeshStandardMaterial({ color: '#91a2c8', roughness: 0.28, metalness: 0.68 })
  const collarMat = new T.MeshStandardMaterial({ color: '#1b1f42', roughness: 0.4, metalness: 0.4 })
  const sheenMat = new T.MeshBasicMaterial({ color: '#a8c2ff', transparent: true, opacity: 0.42 })
  const gifts = Array.from({ length: 16 }, () => {
    const wrap = group(g)
    const bodyMat = new T.MeshStandardMaterial({ color: '#212654', roughness: 0.22, metalness: 0.22 })
    const body = ball(wrap, '#212654', 0, 0.42, 0, 0.84, 0.84, 0.84)
    body.material = bodyMat
    const sheen = ball(wrap, '!#a8c2ff', -0.16, 0.61, 0.26, 0.17, 0.11, 0.11)
    sheen.material = sheenMat
    sheen.rotation.z = 0.45

    // Waist band tinted by player color (or bright amber/coral stripes for wild bombs).
    const band = new T.Mesh(bandGeo, new T.MeshStandardMaterial({ color: '#ff962e', roughness: 0.35 }))
    band.position.y = 0.42
    wrap.add(band)
    const wildStripes = group(wrap, 0, 0.42, 0)
    for (let s = 0; s < 6; s++) {
      const ang = (s * Math.PI * 2) / 6
      const stripe = box(
        wildStripes,
        s % 2 ? '!#ffe04a' : '!#ff4066',
        Math.sin(ang) * 0.432,
        0,
        Math.cos(ang) * 0.432,
        0.16,
        0.15,
        0.04,
      )
      stripe.rotation.y = ang
    }
    wildStripes.visible = false

    // Metallic collar & fuse cap.
    const collar = new T.Mesh(collarGeo, collarMat)
    collar.position.y = 0.78
    wrap.add(collar)
    const cap = new T.Mesh(capGeo, capMat)
    cap.position.y = 0.85
    wrap.add(cap)

    // Curved twine fuse wick leading cleanly out to a smooth glowing ember.
    const fuse = group(wrap, 0, 0.92, 0)
    box(fuse, '#ccb38e', 0.02, 0.07, 0, 0.06, 0.16, 0.06).rotation.z = -0.35
    box(fuse, '#ccb38e', 0.11, 0.145, 0, 0.06, 0.14, 0.06).rotation.z = -1.1
    box(fuse, '#ccb38e', 0.21, 0.14, 0, 0.06, 0.12, 0.06).rotation.z = -1.85
    const emberOuter = ball(fuse, '!#ff8a36', 0.27, 0.12, 0, 0.2, 0.2, 0.2)
    emberOuter.material = emberOuter.material.clone()
    const emberCore = ball(fuse, '!#ffe994', 0.27, 0.12, 0, 0.11, 0.11, 0.11)
    emberCore.material = emberCore.material.clone()
    return { wrap, body, band, wildStripes, emberOuter, emberCore }
  })

  return {
    layer,
    gifts,
    pillarTops,
    warnMesh,
    burstCols,
    burstFlares,
    confettiMesh,
    tmp: new T.Object3D(),
    tint: new T.Color(),
    colors: {
      tileEven: new T.Color('#5057ad'),
      tileOdd: new T.Color('#3f4188'),
      warnAmber: new T.Color('#f2a83b'),
      warnCoral: new T.Color('#ee4d72'),
      slabLow: new T.Color('#ffad42'),
      slabHigh: new T.Color('#ff5a7d'),
      burstGold: new T.Color('#ffdc73'),
      burstOrange: new T.Color('#ff8438'),
      wild: new T.Color('#ff8b33'),
      bombDark: new T.Color('#212654'),
      bombWarm: new T.Color('#4a2e68'),
      wildWarm: new T.Color('#5a2b3d'),
      emberLow: new T.Color('#ff8a36'),
      emberHigh: new T.Color('#ffe88f'),
      mix: new T.Color(),
      out: new T.Color(),
    },
    cells: Array.from({ length: 45 }, (_, i) => center(i, 9, 5)),
  }
}

function updateGifts(m, s, t, { palette }) {
  const {
    layer,
    gifts,
    pillarTops,
    warnMesh,
    burstCols,
    burstFlares,
    confettiMesh,
    tmp,
    tint,
    colors,
    cells,
  } = m
  const a = s.arena
  const warnUrgency = new Map()
  for (const gift of a.presents) {
    const fuse = Math.max(
      0.5,
      gift.fuse ?? gift.due - (gift.born ?? gift.due - (a.overtime ? 1.65 : 2.4)),
    )
    const urg = clamp(1 - (gift.due - a.elapsed) / fuse, 0, 1)
    for (const c of gift.line) {
      if (!warnUrgency.has(c) || urg > warnUrgency.get(c)) warnUrgency.set(c, urg)
    }
  }
  const burstMap = new Map()
  for (const f of a.bursts) burstMap.set(f.cell, f)

  const confettiPalette = ['#ff5f8a', '#ffdc64', '#63efff', '#36f5b0', '#ff8c42', '#c68aff']
  for (let i = 0; i < 45; i++) {
    const [x, z] = cells[i]
    const burst = burstMap.get(i)
    const urg = warnUrgency.get(i)
    const base = i % 2 ? colors.tileOdd : colors.tileEven
    const breath = Math.sin(t * 4.5 + i * 0.18) * 0.12

    if (burst) {
      const born = burst.born ?? burst.until - 0.45
      const frac = clamp((a.elapsed - born) / 0.45, 0, 1)
      const fade = Math.max(0, 1 - frac * frac)
      colors.mix.copy(colors.burstGold).lerp(colors.burstOrange, Math.min(1, frac * 1.15))
      colors.out.copy(base).lerp(colors.mix, fade)
      layer(i, colors.out, { dy: 0.09 * fade })
    } else if (urg !== undefined) {
      const k = clamp(urg + breath, 0, 1)
      colors.mix.copy(colors.warnAmber).lerp(colors.warnCoral, k)
      colors.out.copy(base).lerp(colors.mix, clamp(0.48 + urg * 0.5 + breath * 0.3, 0.35, 1))
      layer(i, colors.out, { dy: 0.02 + urg * 0.032 })
    } else {
      layer(i, base)
    }

    // Smoothly breathing warning slab on threatened tiles (no binary flashing).
    if (urg !== undefined && !burst) {
      const k = clamp(urg + breath, 0, 1)
      const sXZ = 0.93 + Math.sin(t * 4.5 + i * 0.18) * 0.025
      tmp.position.set(x, 0.032 + urg * 0.026, z)
      tmp.rotation.set(0, 0, 0)
      tmp.scale.set(sXZ, 0.65 + urg * 0.45, sXZ)
      tmp.updateMatrix()
      warnMesh.setMatrixAt(i, tmp.matrix)
      warnMesh.setColorAt(i, tint.copy(colors.slabLow).lerp(colors.slabHigh, k))
    } else {
      tmp.scale.setScalar(0)
      tmp.updateMatrix()
      warnMesh.setMatrixAt(i, tmp.matrix)
      warnMesh.setColorAt(i, tint.copy(colors.slabLow))
    }

    // Smooth golden-orange expanding blast beams + soft flare slabs + rising confetti.
    if (burst) {
      const born = burst.born ?? burst.until - 0.45
      const frac = clamp((a.elapsed - born) / 0.45, 0, 1)
      const ease = 1 - (1 - frac) * (1 - frac)
      const bloom = Math.sin(frac * Math.PI)
      const fade = Math.max(0, 1 - frac * frac)
      const beamH = 0.25 + 2.8 * bloom
      const radius = 0.54 + ease * 0.48
      tmp.position.set(x, beamH / 2 + 0.04, z)
      tmp.rotation.set(0, i * 0.5 + frac * 1.1, 0)
      tmp.scale.set(
        radius * Math.max(0.2, 1 - frac * 0.55),
        beamH,
        radius * Math.max(0.2, 1 - frac * 0.55),
      )
      tmp.updateMatrix()
      burstCols.setMatrixAt(i, tmp.matrix)
      const targetColor =
        burst.color != null && burst.color >= 0 && palette[burst.color]
          ? colors.mix.set(palette[burst.color])
          : colors.wild
      tint.copy(colors.burstGold).lerp(colors.burstOrange, clamp(frac * 1.3, 0, 1))
      if (frac > 0.45) tint.lerp(targetColor, ((frac - 0.45) / 0.55) * 0.45)
      burstCols.setColorAt(i, tint)

      tmp.position.set(x, 0.075, z)
      tmp.rotation.set(0, 0, 0)
      const flareScale = 0.72 + ease * 0.36
      tmp.scale.set(flareScale, Math.max(0.04, fade), flareScale)
      tmp.updateMatrix()
      burstFlares.setMatrixAt(i, tmp.matrix)
      burstFlares.setColorAt(i, tint.copy(colors.burstGold).lerp(colors.burstOrange, ease))

      for (let k = 0; k < 3; k++) {
        const ci = i * 3 + k
        const angle = (i * 2.1 + k * 2.094) % (Math.PI * 2)
        const spread = 0.18 + ease * (0.72 + k * 0.2)
        const rise = 0.35 + ease * (2.35 + k * 0.65) - frac * frac * 0.7
        tmp.position.set(x + Math.cos(angle) * spread, rise, z + Math.sin(angle) * spread)
        tmp.rotation.set(frac * 4 + ci, frac * 3 + k, ci * 0.7)
        const sc = Math.max(0, (1 - frac * frac) * (0.85 + (k % 2) * 0.25))
        tmp.scale.setScalar(sc)
        tmp.updateMatrix()
        confettiMesh.setMatrixAt(ci, tmp.matrix)
        confettiMesh.setColorAt(ci, tint.set(confettiPalette[(i + k) % confettiPalette.length]))
      }
    } else {
      tmp.scale.setScalar(0)
      tmp.updateMatrix()
      burstCols.setMatrixAt(i, tmp.matrix)
      burstFlares.setMatrixAt(i, tmp.matrix)
      for (let k = 0; k < 3; k++) confettiMesh.setMatrixAt(i * 3 + k, tmp.matrix)
    }
  }
  warnMesh.instanceMatrix.needsUpdate = true
  if (warnMesh.instanceColor) warnMesh.instanceColor.needsUpdate = true
  burstCols.instanceMatrix.needsUpdate = true
  if (burstCols.instanceColor) burstCols.instanceColor.needsUpdate = true
  burstFlares.instanceMatrix.needsUpdate = true
  if (burstFlares.instanceColor) burstFlares.instanceColor.needsUpdate = true
  confettiMesh.instanceMatrix.needsUpdate = true
  if (confettiMesh.instanceColor) confettiMesh.instanceColor.needsUpdate = true

  pillarTops.forEach((orb) => {
    orb.position.y = orb.userData.baseY + Math.sin(t * 2.2 + orb.userData.idx) * 0.12
    orb.rotation.y = t * 1.1 + orb.userData.idx
  })

  gifts.forEach(({ wrap, body, band, wildStripes, emberOuter, emberCore }, i) => {
    const gift = a.presents[i]
    wrap.visible = !!gift
    if (!gift) return
    const [x, z] = center(gift.cell, 9, 5)
    const fuse = Math.max(
      0.5,
      gift.fuse ?? gift.due - (gift.born ?? gift.due - (a.overtime ? 1.65 : 2.4)),
    )
    const urg = clamp(1 - (gift.due - a.elapsed) / fuse, 0, 1)
    const breath = Math.sin(t * 4.5 + i * 0.9) * 0.03
    const swell = 1 + urg * 0.1 + breath
    const isWild = !!gift.wild || gift.color < 0

    wrap.position.set(x, 0.02 * (1 + Math.sin(t * 4.5 + i * 0.9)), z)
    wrap.scale.set(swell, 1 + urg * 0.06 - breath * 0.6, swell)

    // Smooth dark-indigo body warming gently as detonation approaches.
    body.material.color
      .copy(colors.bombDark)
      .lerp(isWild ? colors.wildWarm : colors.bombWarm, urg * 0.45)
    if (isWild) {
      band.material.color.copy(colors.wild)
      wildStripes.visible = true
      wildStripes.rotation.y = t * 0.55 + i
    } else {
      band.material.color.set(palette[gift.color] || '#ff962e')
      wildStripes.visible = false
    }

    const emberScale = 0.78 + urg * 0.85 + Math.sin(t * 4.5 + i * 1.2) * 0.09
    emberOuter.scale.setScalar(0.2 * emberScale)
    emberCore.scale.setScalar(0.11 * emberScale * 0.92)
    emberOuter.material.color.copy(colors.emberLow).lerp(colors.emberHigh, urg * 0.65)
    emberCore.material.color.copy(colors.emberHigh)
  })
}

function addHvacFan(roof, { box, group, shape, T }, x, z) {
  box(roof, '#6e7ea8', x, 0.17, z, 0.52, 0.34, 0.52)
  box(roof, '#232c52', x, 0.35, z, 0.42, 0.03, 0.42)
  const fan = group(roof, x, 0.38, z)
  box(fan, '#dbe7ff', 0, 0, 0, 0.36, 0.035, 0.07)
  box(fan, '#dbe7ff', 0, 0, 0, 0.07, 0.035, 0.36)
  shape(fan, new T.CylinderGeometry(0.06, 0.06, 0.06, 8), '#ffbf3d', 0, 0.015, 0)
  return fan
}

function addRadioMast(roof, { box, ball }, x, z) {
  box(roof, '#9fb0d6', x, 0.78, z, 0.04, 1.56, 0.04)
  box(roof, '#7688b0', x, 1.08, z, 0.28, 0.03, 0.03)
  box(roof, '#7688b0', x, 1.34, z, 0.18, 0.025, 0.025)
  // Tiny red LED beacon (radius 0.06 -> diameter 0.12 for kit.ball SphereGeometry(0.5)).
  const beacon = ball(roof, '!#ff3558', x, 1.6, z, 0.12, 0.12, 0.12)
  beacon.material = beacon.material.clone()
  return beacon
}

function addBillboard(roof, { box, group }, x, z, glowHex, accentHex) {
  const board = group(roof, x, 0, z)
  for (const sx of [-0.38, 0.38]) box(board, ink, sx, 0.58, 0, 0.055, 1.16, 0.055)
  box(board, '#192252', 0, 1.0, 0.03, 1.14, 0.56, 0.07)
  const screen = box(board, '!' + glowHex, 0, 1.0, 0.075, 1.02, 0.42, 0.025)
  screen.material = screen.material.clone()
  box(board, '!' + accentHex, -0.18, 1.07, 0.092, 0.46, 0.09, 0.018)
  box(board, '!#ffffff', 0.16, 0.93, 0.092, 0.52, 0.075, 0.018)
  return screen
}

function buildClimb(g, kit) {
  const { T, group, box, batch } = kit

  // Distant dark-blue skyline towers below deck level for dramatic vertigo & altitude.
  const skyline = group(g)
  const towerSpecs = [
    [-11.8, -6.5, 2.8, 12, '#0f183d'],
    [-8.4, -8.5, 3.1, 14, '#13204f'],
    [-4.2, -9.2, 2.6, 11.5, '#0e1738'],
    [0.1, -8.8, 3.4, 13.5, '#152458'],
    [4.4, -9.4, 2.7, 12.2, '#0f1a42'],
    [8.6, -8.4, 3.2, 14.5, '#142254'],
    [12.0, -6.2, 2.9, 11.8, '#0c1534'],
    [-10.8, 2.5, 2.6, 10.5, '#101a40'],
    [-7.8, 7.6, 3.2, 9.8, '#0d1536'],
    [-2.5, 8.3, 2.8, 9.4, '#121f4d'],
    [2.9, 8.1, 3.0, 9.6, '#0e183c'],
    [8.1, 7.2, 2.9, 10.2, '#132252'],
    [11.4, 1.6, 2.8, 10.8, '#0f193d'],
    [-5.2, -3.2, 2.0, 8.5, '#0c1433'],
    [5.2, 3.2, 2.1, 8.5, '#0e1738'],
    [0, 4.4, 2.2, 8.2, '#10193c'],
  ]
  for (const [tx, tz, tw, th, col] of towerSpecs) {
    const topY = -4.6
    box(skyline, col, tx, topY - th / 2, tz, tw, th, tw * 0.85)
    box(skyline, '#22356d', tx, topY, tz, tw + 0.14, 0.14, tw * 0.85 + 0.14)
    for (let wy = 0; wy < 4; wy++) {
      for (const wx of [-0.65, 0, 0.65]) {
        if ((Math.round(tx + tz) + wy + Math.round(wx * 2)) % 3 !== 0) {
          box(
            skyline,
            wy % 2 ? '!#6be4ff' : '!#ffd97a',
            tx + wx,
            topY - 1.1 - wy * 1.15,
            tz + tw * 0.43,
            0.24,
            0.34,
            0.04,
          )
        }
      }
    }
  }
  batch(skyline)

  const roofGroups = []
  const pads = []
  const fans = []
  const beacons = []
  const billboards = []
  const bannerSegs = []
  let sweepBar = null
  const deckColors = ['#2d4ea8', '#344696', '#3d4594', '#2a569e', '#344696', '#3d4594', '#b84b44']
  const trimColors = [ice, pink, pink, ice, pink, pink, gold]
  const facadeColors = ['#182352', '#1d2250', '#162554', '#1a2758', '#1d2250', '#162554', '#2b1e48']

  for (let i = 0; i < 7; i++) {
    const x = CLIMB_X[i]
    const z = CLIMB_BASE_Z[i]
    const roof = group(g, x, 0, z)
    const staticPart = group(roof)
    const top = trimColors[i]

    // Tall skyscraper shaft extending down into the skyline. All playable deck tops stay at y = 0.
    box(staticPart, facadeColors[i], 0, -5.65, 0, CLIMB_WIDTH - 0.02, 11.0, CLIMB_DEPTH - 0.02)
    box(staticPart, deckColors[i], 0, -0.075, 0, CLIMB_WIDTH, 0.15, CLIMB_DEPTH)

    // Sleek glowing perimeter roof edge framing + facade accent bands.
    for (const side of [-1, 1]) {
      box(staticPart, top, side * (CLIMB_WIDTH / 2 - 0.03), 0.004, 0, 0.06, 0.036, CLIMB_DEPTH + 0.02)
      box(staticPart, top, 0, 0.004, side * (CLIMB_DEPTH / 2 - 0.03), CLIMB_WIDTH + 0.02, 0.036, 0.06)
      // Corner metallic pilasters for sleek modern skyline silhouette.
      for (const sz of [-1, 1]) {
        box(
          staticPart,
          '#2e3f78',
          side * (CLIMB_WIDTH / 2 - 0.03),
          -5.5,
          sz * (CLIMB_DEPTH / 2 - 0.03),
          0.11,
          10.8,
          0.11,
        )
      }
    }
    for (const bandY of [-1.25 - (i % 3) * 0.35, -3.4 - (i % 2) * 0.45]) {
      box(staticPart, top, 0, bandY, 0, CLIMB_WIDTH + 0.03, 0.06, CLIMB_DEPTH + 0.03)
    }
    for (let j = 0; j < 7; j++) {
      for (const d of [-0.46, 0, 0.46]) {
        const winCol = (j + i) % 2 ? ice : gold
        box(staticPart, winCol, d, -0.68 - j * 0.95, CLIMB_DEPTH / 2 + 0.005, 0.28, 0.38, 0.02)
        box(staticPart, winCol, d, -0.68 - j * 0.95, -CLIMB_DEPTH / 2 - 0.005, 0.28, 0.38, 0.02)
      }
    }

    // Compact sleek rooftop props kept behind running lanes (z < -1.05).
    if (i === 0) {
      fans.push(addHvacFan(roof, kit, 0.36, -1.24))
      beacons.push(addRadioMast(roof, kit, -0.52, -1.32))
    } else if (i === 1) {
      billboards.push(addBillboard(roof, kit, 0.0, -1.44, '#ff4d94', '#ffdc55'))
      beacons.push(addRadioMast(roof, kit, -0.6, -1.42))
    } else if (i === 2) {
      fans.push(addHvacFan(roof, kit, -0.34, -1.24))
      beacons.push(addRadioMast(roof, kit, 0.52, -1.32))
    } else if (i === 3) {
      // Central skyscraper hosts the sweeping yellow/red hazard barrier on side slide rails.
      for (const sx of [-1, 1]) {
        box(
          staticPart,
          '#2a335c',
          sx * (CLIMB_WIDTH / 2 - 0.06),
          0.03,
          0,
          0.09,
          0.06,
          CLIMB_DEPTH - 0.16,
        )
      }
      beacons.push(addRadioMast(roof, kit, -0.6, -1.42))
      sweepBar = group(roof, 0, 0.25, 0)
      for (const sx of [-1, 1]) {
        box(sweepBar, '#1b2244', sx * (CLIMB_WIDTH / 2 - 0.06), -0.11, 0, 0.13, 0.16, 0.26)
      }
      const segs = 7
      const segW = (CLIMB_WIDTH - 0.12) / segs
      for (let s = 0; s < segs; s++) {
        box(
          sweepBar,
          s % 2 ? '!#ff2e4c' : '!#ffdc36',
          -(CLIMB_WIDTH - 0.12) / 2 + (s + 0.5) * segW,
          0,
          0,
          segW + 0.005,
          0.26,
          0.22,
        )
      }
      box(sweepBar, '!#fff2a6', 0, 0.145, 0, CLIMB_WIDTH - 0.08, 0.035, 0.24)
    } else if (i === 4) {
      billboards.push(addBillboard(roof, kit, 0.0, -1.44, '#38e8ff', '#ff57a8'))
      fans.push(addHvacFan(roof, kit, 0.42, -1.2))
    } else if (i === 5) {
      fans.push(addHvacFan(roof, kit, -0.35, -1.24))
      beacons.push(addRadioMast(roof, kit, 0.54, -1.32))
    } else if (i === 6) {
      // Checkered finish line + sleek arch posts + fluttering banner (no sphere caps).
      for (let n = 0; n < 10; n++) {
        for (let m = 0; m < 2; m++) {
          box(
            staticPart,
            (n + m) % 2 ? ink : '!#ffffff',
            -0.5 + m * 0.29,
            0.014,
            -1.32 + n * 0.293,
            0.29,
            0.028,
            0.293,
          )
        }
      }
      for (const side of [-1, 1]) {
        box(staticPart, '#e9f2ff', 0.36, 1.0, side * 1.44, 0.1, 2.0, 0.1)
        box(staticPart, gold, 0.36, 2.06, side * 1.44, 0.18, 0.08, 0.18)
      }
      box(staticPart, '#1b214d', 0.36, 1.94, 0, 0.14, 0.12, 3.04)
      box(staticPart, gold, 0.36, 2.02, 0, 0.16, 0.04, 3.06)
      beacons.push(addRadioMast(roof, kit, -0.58, -1.4))
      for (let s = 0; s < 8; s++) {
        const seg = box(
          roof,
          s % 2 ? '!#ffffff' : '!#ff365e',
          0.36,
          1.68,
          -1.225 + s * 0.35,
          0.055,
          0.4,
          0.34,
        )
        seg.userData = { idx: s }
        bannerSegs.push(seg)
      }
    }

    batch(staticPart)

    if (i < 6) {
      const pad = group(roof, 0.08, 0.026, 0)
      const chevrons = []
      for (let c = 0; c < 2; c++) {
        const chev = group(pad, -0.26 + c * 0.44, 0, 0)
        for (const sign of [-1, 1]) {
          const arm = box(chev, gold, 0, 0, sign * 0.2, 0.54, 0.048, 0.14)
          arm.rotation.y = sign * 0.72
          arm.material = arm.material.clone()
          chev.userData.arms = chev.userData.arms || []
          chev.userData.arms.push(arm)
        }
        chevrons.push(chev)
      }
      pads.push({ pad, chevrons, idx: i })
    }
    roofGroups.push(roof)
  }

  return {
    roofGroups,
    pads,
    fans,
    beacons,
    billboards,
    bannerSegs,
    sweepBar,
    baseRoofs: CLIMB_BASE_Z,
    colors: {
      chevLow: new T.Color('#f0be38'),
      chevHigh: new T.Color('#fff5bf'),
      ledOn: new T.Color('#ff3558'),
      ledOff: new T.Color('#5a1a2b'),
    },
  }
}

function updateClimb(m, s, t) {
  const { roofGroups, pads, fans, beacons, billboards, bannerSegs, sweepBar, baseRoofs, colors } = m
  const a = s.arena
  const roofs = a.roofs || baseRoofs
  const live = a.liveRoofs || roofs.map((_, i) => roofZ(roofs, i, a.elapsed || 0, a.overtime))

  roofGroups.forEach((roof, i) => {
    roof.position.z = live[i]
  })
  if (sweepBar) {
    const worldSweep = a.sweepZ ?? roofSweepZ(roofs[3] ?? CLIMB_BASE_Z[3], a.elapsed || 0, a.overtime)
    sweepBar.position.z = worldSweep - live[3]
  }
  pads.forEach(({ pad, chevrons, idx }) => {
    pad.rotation.y = -Math.atan2(live[idx + 1] - live[idx], CLIMB_SPACING)
    chevrons.forEach((chev, c) => {
      const wave = 0.5 + 0.5 * Math.sin(t * 5.2 - c * 1.15 - idx * 0.6)
      chev.position.y = 0.02 + wave * 0.045
      chev.userData.arms.forEach((arm) => {
        arm.material.color.copy(colors.chevLow).lerp(colors.chevHigh, wave)
      })
    })
  })
  fans.forEach((fan, i) => {
    fan.rotation.y = t * (4.8 + i * 0.6)
  })
  beacons.forEach((b, i) => {
    const glow = 0.5 + 0.5 * Math.sin(t * 3.8 + i * 1.7)
    b.material.color.copy(colors.ledOff).lerp(colors.ledOn, glow)
    b.scale.setScalar(0.12 * (0.88 + glow * 0.35))
  })
  billboards.forEach((screen, i) => {
    const glow = 0.85 + 0.15 * Math.sin(t * 3.4 + i * 2.1)
    screen.scale.set(1.02, 0.42 * (0.96 + glow * 0.04), 0.025)
  })
  bannerSegs.forEach((seg) => {
    const idx = seg.userData.idx
    seg.position.x = 0.36 + Math.sin(t * 5.6 + idx * 0.72) * 0.08
    seg.rotation.z = Math.sin(t * 5.6 + idx * 0.72) * 0.22
  })
}

function buildFloor(g, kit) {
  const { T, group, box, ball, batch } = kit
  scaffold(g, kit, gold)

  // Illuminated steel-girder pit below with warning-striped beams.
  const pit = group(g)
  box(pit, '#0d1532', 0, -5.8, 0, 22, 0.3, 14)
  for (const z of [-3.6, 0, 3.6]) {
    box(pit, '#c16436', 0, -2.5, z, 15.2, 0.36, 0.24)
    for (let s = -7; s <= 7; s++) {
      box(pit, s % 2 ? '#ffbe1f' : ink, s, -2.3, z, 0.96, 0.08, 0.27)
    }
  }
  for (const x of [-6, -3, 0, 3, 6]) {
    box(pit, ink, x, -2.32, 0, 0.26, 0.48, 9.2)
    box(pit, '#f0a629', x, -2.06, 0, 0.18, 0.06, 9.1)
  }
  // Warm amber illumination glow strip deep inside the pit.
  for (const z of [-2.4, 2.4]) box(pit, '!#ff9d2e', 0, -5.58, z, 14.5, 0.06, 0.36)

  // 4 corner scaffolding towers with orange safety netting & blinking amber beacons.
  const netMat = new T.MeshBasicMaterial({
    color: '#ff701f',
    transparent: true,
    opacity: 0.38,
    side: T.DoubleSide,
    depthWrite: false,
  })
  const beacons = []
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const tx = sx * 8.35
      const tz = sz * 5.25
      const h = sz < 0 ? 4.8 : 2.8
      for (const ox of [-0.48, 0.48]) {
        for (const oz of [-0.48, 0.48]) {
          box(pit, '#2d375c', tx + ox, h / 2 - 2.6, tz + oz, 0.12, h + 2.6, 0.12)
        }
      }
      for (let lv = 0; lv < (sz < 0 ? 3 : 2); lv++) {
        const y = 0.2 + lv * 1.45
        box(pit, '#f5b027', tx, y, tz, 1.08, 0.09, 1.08)
        // Cross braces.
        box(pit, '#8a9bbf', tx, y - 0.7, tz + 0.48, 1.15, 0.05, 0.05).rotation.z = 0.72
        box(pit, '#8a9bbf', tx, y - 0.7, tz - 0.48, 1.15, 0.05, 0.05).rotation.z = -0.72
      }
      // Translucent orange safety netting panels wrapped around tower sides.
      const netGeo = new T.PlaneGeometry(1.0, h - 0.2)
      for (const side of [-1, 1]) {
        const n1 = new T.Mesh(netGeo, netMat)
        n1.position.set(tx, h / 2 - 0.1, tz + side * 0.5)
        g.add(n1)
        const n2 = new T.Mesh(netGeo, netMat)
        n2.position.set(tx + side * 0.5, h / 2 - 0.1, tz)
        n2.rotation.y = Math.PI / 2
        g.add(n2)
      }
      const beacon = ball(g, '!#ffae1f', tx, h + 0.22, tz, 0.28, 0.28, 0.28)
      beacon.material = beacon.material.clone()
      beacon.userData = { idx: (sx > 0 ? 1 : 0) + (sz > 0 ? 2 : 0) }
      beacons.push(beacon)
    }
  }

  // Overhead yellow crane beam & grounded cables framing the back/sides (preserving camera sightline).
  box(pit, '#ffb81c', 0, 4.95, -5.25, 17.8, 0.34, 0.34)
  for (const x of [-6.5, -2.2, 2.2, 6.5]) {
    box(pit, ink, x, 4.95, -5.25, 0.24, 0.38, 0.38)
  }
  for (const sx of [-1, 1]) {
    // Diagonal yellow suspension cables anchored from rear tower tops down toward front towers.
    const sideCable = box(pit, '#ffe066', sx * 8.35, 3.85, 0, 0.06, 0.06, 10.65)
    sideCable.rotation.x = 0.19
    // Vertical trolley cable hanging behind the arena edge.
    box(pit, '#ffe066', sx * 3.8, 3.7, -5.25, 0.05, 2.3, 0.05)
    box(pit, '#ff9d1c', sx * 3.8, 2.55, -5.25, 0.38, 0.28, 0.28)
    // Angled back cross-cable anchored into the gantry.
    const diag = box(pit, '#ffe066', sx * 6.05, 3.9, -5.25, 4.9, 0.045, 0.045)
    diag.rotation.z = sx * 0.42
  }
  batch(pit)

  const layer = tileLayer(g, kit, 11, 7, -0.14, 0.28)
  // Diagonal crack cross-mark overlay for amber/red warning readability.
  const crackGeo = new T.BoxGeometry(15 / 11 - 0.24, 0.04, 0.12)
  const crackMat = new T.MeshBasicMaterial({ color: '#24142c' })
  const crackA = new T.InstancedMesh(crackGeo, crackMat, 77)
  const crackB = new T.InstancedMesh(crackGeo, crackMat, 77)
  crackA.frustumCulled = false
  crackB.frustumCulled = false
  g.add(crackA, crackB)

  return {
    layer,
    crackA,
    crackB,
    beacons,
    tmp: new T.Object3D(),
    colors: {
      beaconOn: new T.Color('#ffc933'),
      beaconOff: new T.Color('#6b3a16'),
      warnAmber: new T.Color('#e89f2e'),
      warnHot: new T.Color('#ff7338'),
      critRed: new T.Color('#e93652'),
      out: new T.Color(),
    },
    cells: Array.from({ length: 77 }, (_, i) => center(i, 11, 7)),
  }
}

function floorTick(m, s, t) {
  const { layer, crackA, crackB, beacons, tmp, colors, cells } = m
  const a = s.arena
  const starts = a.collapseStart || []

  beacons.forEach((b) => {
    const glow = 0.5 + 0.5 * Math.sin(t * 3.8 + b.userData.idx * 1.4)
    b.material.color.copy(colors.beaconOff).lerp(colors.beaconOn, glow)
    b.scale.setScalar(0.28 * (0.92 + glow * 0.16))
  })

  a.collapse.forEach((when, i) => {
    const [x, z] = cells[i]
    if (!when) {
      layer(i, i % 2 ? '#4178b5' : '#3aa9b6')
      tmp.scale.setScalar(0)
      tmp.updateMatrix()
      crackA.setMatrixAt(i, tmp.matrix)
      crackB.setMatrixAt(i, tmp.matrix)
      return
    }
    if (when > a.elapsed) {
      const start = starts[i] || when - 0.85
      const frac = clamp((a.elapsed - start) / Math.max(0.05, when - start), 0, 1)
      const critical = frac >= 0.5
      const shake = critical ? 0.058 * Math.sin(t * 26 + i * 2) : 0.022 * Math.sin(t * 16 + i)
      const tilt = critical ? 0.072 * Math.sin(t * 22 + i) : 0.022 * Math.sin(t * 14 + i)
      const breath = 0.5 + 0.5 * Math.sin(t * 4.5 + i * 0.7)
      const heat = clamp(frac + breath * 0.16, 0, 1)
      if (heat < 0.55) colors.out.copy(colors.warnAmber).lerp(colors.warnHot, heat / 0.55)
      else colors.out.copy(colors.warnHot).lerp(colors.critRed, (heat - 0.55) / 0.45)
      layer(i, colors.out, { dy: shake, rx: tilt, rz: -tilt * 0.8 })
      tmp.position.set(x, 0.022 + shake, z)
      tmp.scale.set(0.95 + frac * 0.15, 1, 0.8 + frac * 0.8)
      tmp.rotation.set(tilt, 0.58, -tilt * 0.8)
      tmp.updateMatrix()
      crackA.setMatrixAt(i, tmp.matrix)
      tmp.rotation.set(tilt, -0.58, -tilt * 0.8)
      tmp.updateMatrix()
      crackB.setMatrixAt(i, tmp.matrix)
      return
    }
    // Collapsed: plummet downward and tilt/tumble for 0.65 s into the illuminated pit below.
    const drop = a.elapsed - when
    if (drop < 0.65) {
      const u = drop / 0.65
      const dirX = i % 2 ? 1 : -1
      const dirZ = Math.floor(i / 11) % 2 ? 1 : -1
      const fallY = -(8.6 * u * u + 1.1 * u)
      const sc = u > 0.78 ? 1 - (u - 0.78) / 0.22 : 1
      layer(i, '#c73a48', {
        dy: fallY,
        dx: dirX * u * 0.42,
        dz: dirZ * u * 0.28,
        rx: dirX * u * 3.1,
        rz: dirZ * u * 2.4,
        scale: Math.max(0.05, sc),
      })
    } else {
      layer(i, null)
    }
    tmp.scale.setScalar(0)
    tmp.updateMatrix()
    crackA.setMatrixAt(i, tmp.matrix)
    crackB.setMatrixAt(i, tmp.matrix)
  })
  crackA.instanceMatrix.needsUpdate = true
  crackB.instanceMatrix.needsUpdate = true
}

const artScene = (sky, body) =>
  '<rect width="220" height="122" rx="12" fill="' +
  sky +
  '"/><path d="M0 94L220 32V122H0" fill="#141541" opacity=".23"/>' +
  body
const chainArt = () =>
  artScene(
    '#632198',
    `
<path fill="#ff8048" d="M110 8l13 22 36-25-3 32 59-14-36 37 38 24-62-4 20 38-54-16-30 18-21-26-68 5 41-34L7 29l55 9L55 7l37 23Z"/>
<path fill="#ffe356" d="M101 15l17 22 31-20-10 33 46-9-24 19 29 14-50 2 17 26-51-17-44 21 9-27-48 5 32-19-24-20 47 7-11-26 30 18Z"/>
<g stroke="#251545" stroke-width="4" stroke-linejoin="round" transform="rotate(-9 110 64)">
<path d="M68 55v48l63 6 22-18V48Z" fill="#ec207b"/><path fill="#a90c61" d="M131 60v49l22-18V48Z"/>
<path fill="#ff5892" d="M62 43l63-14 34 8-24 18-73 4Z"/><path fill="#ff3078" d="M62 43l73 6 24-12v17l-24 13-73-7Z"/>
<path fill="#ffdb42" d="M93 45l18 2v60l-18-2Z"/>
<path fill="#ffdb42" d="M107 43C56 33 79 4 95 14q8 6 12 21C113-4 156 11 124 35Z"/>
</g>
<g fill="none" stroke-width="6"><path stroke="#79f8ff" d="M35 10l-6 15m149 70l12 15M13 68l11-6"/><path stroke="#fff" d="M180 11l-9 10M32 100l9 9M200 45l12 8"/></g>`,
  )
const climbArt = () =>
  artScene(
    '#298bc8',
    `
<path fill="#b5f6ff" d="M0 34q11-20 23-11 13-30 37 0 11-2 17 11Zm132 20q10-21 25-10 10-26 31-5 20-6 32 15Z"/>
<g stroke="#191d50" stroke-width="3" stroke-linejoin="round">
${[0, 1, 2]
  .map(
    (i) => `<g transform="translate(${6 + i * 75} ${87 - i * 25})">
<path fill="#4548ad" d="M0 0h44v90H0Z"/><path fill="#2b226c" d="M44 0l15-11v95L44 90Z"/>
<path fill="${i === 2 ? '#ffdc45' : '#59edff'}" d="M0 0l14-11h45L44 0Z"/>
<path stroke="#ffe88d" stroke-width="7" stroke-dasharray="8 5" d="M7 11h30M7 26h30M7 41h30M7 56h30M7 71h30"/></g>`,
  )
  .join('')}
<path stroke="#fff" stroke-dasharray="5 6" stroke-width="4" fill="none" d="M29 73Q54 10 101 54Q122 0 175 21"/>
<path d="M181 30V3l28 8-28 9Z" fill="#ff315e"/>
<g transform="translate(73 21) rotate(13)">
<path d="M6 17l-19 6m42-10 12-10M9 22l-5 14m16-13 11 9" stroke-width="8" stroke-linecap="round"/>
<rect width="31" height="26" rx="9" fill="#ff455d"/><rect x="11" y="6" width="23" height="12" rx="6" fill="#7cfaff"/></g></g>`,
  )
const floorArt = () =>
  artScene(
    '#202352',
    `
<path stroke="#a6603c" stroke-width="5" fill="none" d="M0 108L220 9M0 50l155 72M68 0l152 72M0 47L99 0M120 122l100-49"/>
${[
  [11, 38, 0],
  [61, 18, 0],
  [111, 38, 1],
  [161, 18, 0],
  [11, 82, 0],
  [61, 62, 1],
  [111, 95, 2],
  [161, 62, 0],
]
  .map(
    ([
      x,
      y,
      d,
    ]) => `<g transform="translate(${x} ${y}) rotate(${d === 2 ? 18 : 0} 24 20)" stroke="#151436" stroke-width="2.8" stroke-linejoin="round">
<path fill="${d ? '#bd3345' : '#116eb3'}" d="M-1 14v11l25 13 25-13V14Z"/>
<path fill="${d ? '#ff7957' : '#6ef4ed'}" d="M-1 14L24 1l25 13-25 13Z"/>
${d ? '<path fill="none" d="M18 5l8 6-7 3 12 9"/>' : '<path stroke="#ccffff" d="M5 14l17-9"/>'}</g>`,
  )
  .join('')}
<path stroke="#ffdc46" stroke-linecap="round" stroke-width="5" d="M83 11l9 13M148 12l-8 12M115 6v11"/>
<g transform="translate(95 22) rotate(-8 20 20)" stroke="#151436" stroke-width="4" stroke-linejoin="round">
<path stroke-width="10" stroke-linecap="round" d="M7 26L-8 16m40 10 18-17M14 32l-7 14m21-14 12 7"/>
<rect width="41" height="36" rx="10" fill="#ffab70"/><path fill="#ffcf32" d="M-3 13Q-1-6 21-6T43 13Z"/><path d="M10 19v4m19-4v4M16 31q4-6 9 0" fill="none"/></g>`,
  )

export const hazards = {
  8: {
    build: buildGifts,
    update: updateGifts,
    hud: (s, id) => {
      const gift = s.arena.presents.find((g) => g.id === id)
      return gift
        ? '¡Busca cobertura! ' + Math.max(0, gift.due - s.arena.elapsed).toFixed(1) + ' s'
        : 'Clic izq. · Deja una bomba y esquiva las zonas naranjas'
    },
    art: chainArt,
  },
  9: {
    build: buildClimb,
    update: updateClimb,
    hud: (s, id) =>
      'Espacio + dirección · Azoteas ' +
      (s.arena.climb[id]?.step ?? 0) +
      '/' +
      (s.arena.finishStep ?? 6) +
      ' →',
    art: climbArt,
  },
  10: {
    build: buildFloor,
    update: floorTick,
    hud: () => '¡No pares! · Espacio para saltar los huecos',
    art: floorArt,
  },
}
