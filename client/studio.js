import { pushReach } from './push-pose.js'
import { extras } from './extras.js'
import { beep } from './sound.js'
import { podiumLayout } from './podium.js'
import * as T from 'three'
import { avenue, studioFlight } from './studio-paths.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const palette = ['#ff3556', '#287aff', '#00e29a', '#ffbb1b']
const cube = new T.BoxGeometry(),
  round = new RoundedBoxGeometry(1, 1, 1, 2, 0.22)
const globe = new T.SphereGeometry(0.5, 16, 12),
  gem = new T.DodecahedronGeometry(0.52),
  coin = new T.CylinderGeometry(0.32, 0.32, 0.13, 20)
const mats = new Map()
function matOf(color) {
  const id = String(color)
  if (!mats.has(id))
    mats.set(
      id,
      id.startsWith('!')
        ? new T.MeshBasicMaterial({ color: id.slice(1) })
        : new T.MeshStandardMaterial({ color, roughness: 0.65 }),
    )
  return mats.get(id)
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
function shape(parent, geo, color, x, y, z, w = 1, h = 1, d = 1) {
  const m = new T.Mesh(geo, matOf(color))
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  parent.add(m)
  return m
}
const box = (g, c, ...spec) => shape(g, cube, c, ...spec)
const soft = (g, c, ...spec) => shape(g, round, c, ...spec)
const ball = (g, c, ...spec) => shape(g, globe, c, ...spec)
const dark = '#18132b',
  white = '#fffafa',
  skin = '#ffad83'
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

function character(p) {
  const root = new T.Group(),
    body = group(root),
    head = group(body, 0, 1.52, 0),
    color = palette[p.color]
  const hair = ['#342039', '#141734', '#813122', '#421d27'][p.hair]
  soft(body, color, 0, 0.78, 0, 0.76, 0.76, 0.55)
  soft(body, '#22203e', 0, 0.43, 0, 0.68, 0.26, 0.48)
  const legs = [],
    arms = []
  for (const side of [-1, 1]) {
    const leg = group(body, 0.181 * side, 0.44, 0),
      arm = group(body, 0.4 * side, 1, 0)
    legs.push(leg)
    arms.push(arm)
    soft(leg, dark, 0, -0.17, 0, 0.29, 0.36, 0.33)
    soft(leg, white, 0, -0.34, 0.045, 0.36, 0.21, 0.53)
    soft(leg, color, 0, -0.33, 0.27, 0.25, 0.04, 0.05)
    soft(arm, color, 0, -0.12, 0, 0.28, 0.4, 0.34)
    ball(arm, skin, 0, -0.39, 0.025, 0.29, 0.35, 0.33)
    ball(head, skin, 0.59 * side, 0, 0, 0.19, 0.31, 0.23)
  }
  soft(head, skin, 0, 0, 0, 1.17, 1.04, 0.98)
  soft(head, hair, 0, 0.42, -0.07, 1.27, 0.46, 1.05)
  for (let i = -2; i <= 2; i++) {
    const h = shape(
      head,
      gem,
      hair,
      i * 0.236,
      0.52 + (p.hair === 2 ? i * 0.08 : 0.03 * Math.cos(i * 3)),
      0.325,
      0.43,
      p.hair === 0 ? 0.424 : 0.34,
      0.46,
    )
    h.rotation.z = 0.27 + i * 0.32
  }
  if (p.hair === 1 || p.hair === 2) {
    soft(head, hair, -0.075, 0.52, 0.345, 1.15, 0.36, 0.41).rotation.z = 0.22
  }
  const eyes = group(head),
    pupils = group(eyes),
    happyEyes = group(head),
    dizzyEyes = group(head)
  const brows = [],
    blush = []
  for (const side of [-1, 1]) {
    soft(head, hair, 0.535 * side, 0.25, 0.095, 0.2, 0.4, 0.65)
    if (p.hair === 3)
      for (let i = 0; i < 3; i++)
        shape(head, gem, hair, 0.55 * side, 0.1 - i * 0.25, -0.2, 0.39, 0.45, 0.6)
    ball(eyes, white, side * 0.206, 0.015, 0.48, 0.288, 0.308, 0.112)
    ball(pupils, dark, side * 0.195, 0.008, 0.535, 0.129, 0.19, 0.056)
    ball(pupils, '!#ffffff', side * 0.195 + 0.024, 0.049, 0.563, 0.043, 0.048, 0.016)
    box(happyEyes, dark, side * 0.205 - 0.055, 0.03, 0.515, 0.145, 0.05, 0.05).rotation.z = 0.52
    box(happyEyes, dark, side * 0.205 + 0.055, 0.03, 0.515, 0.145, 0.05, 0.05).rotation.z = -0.52
    box(dizzyEyes, dark, side * 0.205, 0.02, 0.52, 0.22, 0.048, 0.05).rotation.z = Math.PI / 4
    box(dizzyEyes, dark, side * 0.205, 0.02, 0.52, 0.22, 0.048, 0.05).rotation.z = -Math.PI / 4
    const baseRot = side * [0.14, -0.27, 0.38, -0.1][p.face]
    const brow = soft(head, hair, side * 0.22, 0.224, 0.505, 0.29, 0.072, 0.076)
    brow.rotation.z = baseRot
    brow.userData = { side, baseY: 0.224, baseRot }
    brows.push(brow)
    const blushBall = ball(head, '#ff836e', side * 0.39, -0.138, 0.466, 0.135, 0.066, 0.049)
    blushBall.userData.baseScale = blushBall.scale.clone()
    blush.push(blushBall)
    if (p.accessory === 1) {
      const ring = shape(head, new T.TorusGeometry(0.193, 0.03, 6, 26), dark, side * 0.228, 0.007, 0.574)
      ring.userData.disposable = true
    }
    if (p.accessory === 2)
      ball(head, hair, side * 0.085, -0.196, 0.545, 0.23, 0.089, 0.08).rotation.z = -side * 0.22
  }
  happyEyes.visible = false
  dizzyEyes.visible = false
  if (p.accessory === 1) soft(head, dark, 0, 0, 0.564, 0.1, 0.036, 0.055)
  if (p.accessory === 3) {
    soft(head, color, 0, 0.665, -0.01, 1.29, 0.34, 1.12)
    soft(head, color, 0, 0.556, 0.614, 0.96, 0.08, 0.51)
  }
  ball(head, '#fa8962', 0, -0.084, 0.536, 0.163, 0.15, 0.142)
  const mouthBase = group(head)
  soft(
    mouthBase,
    '#4d1d39',
    0,
    -0.255,
    0.493,
    p.face === 1 ? 0.146 : 0.393,
    p.face === 2 ? 0.06 : 0.16,
    0.04,
  )
  if (p.face !== 1 && p.face !== 2) soft(mouthBase, white, 0, -0.223, 0.516, 0.328, 0.074, 0.022)
  if (p.face === 3) ball(mouthBase, '#fd5262', 0, -0.302, 0.516, 0.21, 0.056, 0.031)

  const mouthSmile = group(head)
  soft(mouthSmile, '#4d1d39', 0, -0.255, 0.495, 0.44, 0.18, 0.04)
  soft(mouthSmile, white, 0, -0.218, 0.518, 0.38, 0.078, 0.024)
  ball(mouthSmile, '#fd5262', 0, -0.305, 0.516, 0.21, 0.06, 0.03)
  mouthSmile.visible = false

  const mouthOpen = group(head)
  ball(mouthOpen, '#4d1d39', 0, -0.26, 0.5, 0.22, 0.23, 0.07)
  mouthOpen.visible = false

  const mouthTense = group(head)
  soft(mouthTense, '#4d1d39', 0, -0.255, 0.495, 0.38, 0.12, 0.04)
  soft(mouthTense, white, 0, -0.255, 0.518, 0.33, 0.065, 0.024)
  mouthTense.visible = false

  const mouthSad = group(head)
  soft(mouthSad, '#4d1d39', 0, -0.275, 0.495, 0.28, 0.068, 0.04)
  mouthSad.rotation.z = 0.08
  mouthSad.visible = false

  const sweat = group(head, 0.56, 0.24, 0.44)
  ball(sweat, '!#59f1ff', 0, 0, 0, 0.14, 0.21, 0.12)
  sweat.rotation.z = -0.25
  sweat.visible = false

  const stunStars = group(head, 0, 0.86, 0)
  for (let sIdx = 0; sIdx < 3; sIdx++) {
    const a = (sIdx * Math.PI * 2) / 3
    shape(stunStars, gem, '!#ffe44d', Math.cos(a) * 0.58, 0, Math.sin(a) * 0.58, 0.22, 0.22, 0.22)
  }
  stunStars.visible = false

  const aimArrow = group(root, 0, 0.06, 0.92)
  box(aimArrow, '!#ff4264', -0.13, 0, 0, 0.09, 0.04, 0.36).rotation.y = 0.52
  box(aimArrow, '!#ff4264', 0.13, 0, 0, 0.09, 0.04, 0.36).rotation.y = -0.52
  box(aimArrow, '!#ffe34a', 0, 0.01, -0.22, 0.1, 0.04, 0.36)
  aimArrow.visible = false

  const shade = ball(root, '#171749', 0, 0.012, 0, 1.09, 0.025, 0.81)
  const carried = ball(body, '#ff1757', 0.56, 1.3, 0.33, 0.57, 0.57, 0.57)
  return {
    root,
    body,
    head,
    legs,
    arms,
    shade,
    eyes,
    pupils,
    happyEyes,
    dizzyEyes,
    brows,
    blush,
    mouths: { base: mouthBase, smile: mouthSmile, open: mouthOpen, tense: mouthTense, sad: mouthSad },
    sweat,
    stunStars,
    aimArrow,
    carried,
  }
}

function expressionFor(p, s, left, rank) {
  if (s.phase === 'question') {
    if (p.locked) return 'locked'
    if (left <= 3500) return 'panic'
    return 'think'
  }
  if (s.phase === 'reveal') return p.active ? 'win' : 'shock'
  if (s.phase === 'result') return s.winner === p.id ? 'win' : 'sad'
  if (s.phase === 'final') return rank === 0 ? 'win' : 'sad'
  if (s.phase === 'play') {
    if ((p.stun || 0) > 0 || (s.game !== 0 && p.shield > 0.35)) return 'stun'
    if (p.moving || p.action === 'dive' || p.action === 'use') return 'effort'
  }
  return 'idle'
}

function applyExpression(m, expr, t, i, dropped) {
  const blink = (t + i * 0.69) % (3.15 + i * 0.23)
  const blinkY = blink < 0.16 ? 0.08 + (0.92 * Math.abs(blink - 0.08)) / 0.08 : 1
  const happy = expr === 'win'
  const dizzy = expr === 'stun' || (expr === 'shock' && dropped > 0.05)

  m.eyes.visible = !happy && !dizzy
  m.happyEyes.visible = happy
  m.dizzyEyes.visible = dizzy
  m.eyes.scale.set(
    expr === 'panic' || expr === 'shock' ? 1.15 : 1,
    (expr === 'panic' || expr === 'shock' ? 1.22 : 1) * blinkY,
    1,
  )

  const glanceX =
    expr === 'panic'
      ? Math.sin(t * 11 + i) * 0.036
      : expr === 'think'
        ? Math.sin(t * 2.4 + i * 1.7) * 0.032
        : 0
  const glanceY = expr === 'think' ? 0.015 : 0
  m.pupils.position.set(glanceX, glanceY, 0)

  for (const brow of m.brows) {
    const { side, baseY, baseRot } = brow.userData
    let y = baseY
    let rot = baseRot
    if (expr === 'panic') {
      y = baseY + 0.055 + Math.sin(t * 14 + i) * 0.015
      rot = side * -0.42
    } else if (expr === 'shock') {
      y = baseY + 0.08
      rot = side * -0.35
    } else if (expr === 'win') {
      y = baseY + 0.05
      rot = side * 0.28
    } else if (expr === 'sad') {
      y = baseY - 0.025
      rot = side * -0.32
    } else if (expr === 'effort' || expr === 'locked') {
      y = baseY - 0.01
      rot = side * 0.34
    }
    brow.position.y = y
    brow.rotation.z = rot
  }

  for (const b of m.blush) b.scale.copy(b.userData.baseScale).multiplyScalar(happy ? 1.38 : 1)

  const activeMouth =
    expr === 'win' || expr === 'locked'
      ? 'smile'
      : expr === 'shock'
        ? 'open'
        : expr === 'panic' || expr === 'stun'
          ? 'tense'
          : expr === 'sad'
            ? 'sad'
            : 'base'
  for (const [k, node] of Object.entries(m.mouths)) node.visible = k === activeMouth

  m.sweat.visible = expr === 'panic'
  if (m.sweat.visible) {
    m.sweat.position.y = 0.26 - ((t * 1.6 + i * 0.3) % 0.45) * 0.35
  }
}

function scene() {
  const s = new T.Scene()
  const light = new T.DirectionalLight('#fff0de', 2.45)
  light.position.set(-5, 9, 6)
  const rim = new T.DirectionalLight('#aaccff', 2)
  rim.position.set(6, 5, -4)
  s.add(new T.HemisphereLight('#fffaff', '#e9c5ff', 1.72), light, rim)
  return s
}

// Merge static scenery into one instanced draw per material.
function batch(g) {
  const batches = new Map()
  for (const m of [...g.children]) {
    const key = m.geometry.uuid + m.material.uuid
    if (!batches.has(key)) batches.set(key, [])
    batches.get(key).push(m)
    g.remove(m)
  }
  for (const rows of batches.values()) {
    const mesh = new T.InstancedMesh(rows[0].geometry, rows[0].material, rows.length)
    rows.forEach((m, i) => {
      m.updateMatrix()
      mesh.setMatrixAt(i, m.matrix)
    })
    g.add(mesh)
  }
}

// Detailed miniature toy-city centerpiece resting directly on top of the studio center table.
function tableCity(parent) {
  const root = group(parent, 0, 0.905, 0)
  const fixed = group(root)

  // Outer avenue and quays. The canal passes under both road decks.
  soft(fixed, '#20285a', 0, 0.04, 0, 5.56, 0.09, 3.04)
  box(fixed, '#6375ab', 0, 0.084, 0, 5.36, 0.018, 2.86)
  box(fixed, '#139fc8', 1.29, 0.095, 0, 0.68, 0.012, 2.86)
  box(fixed, '#202441', 0, 0.104, 0, 5.08, 0.016, 2.48)
  box(fixed, '#536896', -0.6, 0.12, 0, 3.1, 0.018, 1.76)
  box(fixed, '#2cbad1', 1.29, 0.115, 0, 0.68, 0.012, 1.76)
  box(fixed, '#7287bb', 1.89, 0.12, 0, 0.52, 0.018, 1.76)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      if (i === 4) continue // Leave clear space for the crosswalk at x = -0.39.
      box(fixed, '!#fff0ac', (i - 5) * 0.39, 0.115, 1.07 * side, 0.18, 0.005, 0.028)
    }
    for (let i = -2; i <= 2; i++)
      box(fixed, '!#fff0ac', 2.37 * side, 0.115, i * 0.32, 0.028, 0.005, 0.14)
    // Properly aligned zebra stripes running parallel to traffic across the road lane.
    for (let j = -2; j <= 2; j++)
      box(fixed, '!#eaf6ff', -0.39, 0.116, side * 1.07 + j * 0.068, 0.24, 0.006, 0.036)
    for (const z of [0.86, 1.27]) box(fixed, '#edf6ff', 1.29, 0.15, z * side, 0.81, 0.07, 0.035)
    for (let i = 0; i < 4; i++)
      box(fixed, '!#82f8ff', 1.11 + (i % 2) * 0.26, 0.124, side * (0.35 + 0.125 * i), 0.12, 0.004, 0.021)
    box(fixed, '#f2dea0', 1.29 + side * 0.35, 0.138, 0, 0.05, 0.03, 1.74)
    // Street-works cones framing the bridge approach (Hora punta cue).
    for (const cx of [0.82, 1.76]) {
      box(fixed, '#ff6d1f', cx, 0.148, side * 0.84, 0.045, 0.055, 0.045)
      box(fixed, '!#fff4cf', cx, 0.152, side * 0.84, 0.036, 0.012, 0.048)
    }
  }
  // Twin suspension cables share anchors with the red towers.
  box(fixed, '#343c66', 1.29, 0.212, 0, 1.12, 0.07, 0.34)
  for (const side of [-1, 1]) {
    // Stairs take pedestrians from each quay to the raised footbridge.
    for (let i = 0; i < 4; i++) {
      const height = 0.12 - i * 0.029
      box(fixed, '#a4bae6', 1.29 + side * (0.58 + i * 0.044), 0.129 + height / 2, 0, 0.044, height, 0.34)
    }
    const x = 1.29 + side * 0.33
    box(fixed, '#ef4359', x, 0.635, 0, 0.062, 0.06, 0.36)
    for (const z of [-0.15, 0.15]) {
      box(fixed, '#ef4359', x, 0.42, z, 0.065, 0.58, 0.065)
      ball(fixed, '!#ffe585', x, 0.72, z, 0.07, 0.07, 0.07)
    }
    const z = side * 0.15
    for (let i = 0; i < 12; i++) {
      const u = (i - 6) * 0.055
      const start = 0.38 + 2.55 * u * u,
        end = 0.38 + 2.55 * (u + 0.055) ** 2
      box(
        fixed,
        '!#ffd474',
        1.29 + u + 0.0275,
        (start + end) / 2,
        z,
        Math.hypot(0.055, end - start),
        0.018,
        0.018,
      ).rotation.z = Math.atan2(end - start, 0.055)
      if (i % 2 === 1) box(fixed, '#fff6dd', 1.29 + u, (start + 0.24) / 2, z, 0.012, start - 0.24, 0.012)
    }
  }
  // Central roundabout fountain & broadcast spire tower.
  ball(fixed, '#181c4a', 0.06, 0.12, -0.02, 0.78, 0.08, 0.78)
  ball(fixed, '!#56f4ff', 0.06, 0.15, -0.02, 0.58, 0.05, 0.58)
  soft(fixed, '#29409e', 0.06, 0.48, -0.02, 0.32, 0.74, 0.32)
  soft(fixed, '#4570df', 0.06, 0.9, -0.02, 0.24, 0.32, 0.24)
  box(fixed, '!#59f1ff', 0.06, 0.82, -0.02, 0.4, 0.05, 0.4)
  box(fixed, '!#ffcb2f', 0.06, 1.1, -0.02, 0.27, 0.05, 0.27)
  box(fixed, '#d6e3ff', 0.06, 1.3, -0.02, 0.05, 0.46, 0.05)
  ball(fixed, '!#ff579a', 0.06, 1.54, -0.02, 0.11, 0.11, 0.11)

  // NW: Vuelo rasante — Helipad tower with landing beacons & mini helicopter below.
  const heliTowerH = 0.78
  box(fixed, '#e69b24', -1.78, 0.13 + heliTowerH / 2, -0.48, 0.48, heliTowerH, 0.5)
  box(fixed, '#b6c7fa', -1.78, 0.135 + heliTowerH, -0.48, 0.52, 0.045, 0.54)
  for (let y = 0.25; y < 0.1 + heliTowerH - 0.06; y += 0.17) {
    for (const ox of [-0.13, 0, 0.13]) {
      box(fixed, '!#a9eeff', -1.78 + ox, y, -0.48 + 0.255, 0.08, 0.09, 0.015)
      box(fixed, '!#a9eeff', -1.78 + ox, y, -0.48 - 0.255, 0.08, 0.09, 0.015)
    }
  }
  const padY = 0.165 + heliTowerH
  box(fixed, '#1b2248', -1.78, padY, -0.48, 0.4, 0.024, 0.4)
  box(fixed, '!#ffe869', -1.78, padY + 0.015, -0.48, 0.15, 0.012, 0.042)
  for (const side of [-1, 1]) {
    box(fixed, '!#ffe869', -1.78 + side * 0.075, padY + 0.015, -0.48, 0.036, 0.012, 0.18)
    for (const sz of [-1, 1])
      ball(fixed, '!#59f1ff', -1.78 + side * 0.19, padY + 0.02, -0.48 + sz * 0.19, 0.04, 0.04, 0.04)
  }

  // N-West: Lluvia de paquetes — Logistics depot, stacked crates & drop target ring.
  box(fixed, '#3b70d8', -1.12, 0.13 + 0.26, -0.5, 0.56, 0.52, 0.46)
  box(fixed, '#9fb6ed', -1.12, 0.13 + 0.535, -0.5, 0.6, 0.04, 0.5)
  box(fixed, '#1b254f', -1.12, 0.25, -0.26, 0.32, 0.24, 0.025)
  for (let y = 0.42; y <= 0.56; y += 0.14)
    for (const ox of [-0.14, 0.06]) box(fixed, '!#ffe997', -1.12 + ox, y, -0.265, 0.09, 0.08, 0.015)
  // Roof target ring + mini stacked cardboard parcels with red tape.
  ball(fixed, '!#ff3b5c', -1.24, 0.688, -0.5, 0.18, 0.012, 0.18)
  ball(fixed, '#1b254f', -1.24, 0.692, -0.5, 0.11, 0.012, 0.11)
  for (const [cx, cy, cz] of [
    [-1.0, 0.72, -0.56],
    [-0.96, 0.72, -0.42],
    [-0.99, 0.81, -0.49],
  ]) {
    box(fixed, '#e69b4e', cx, cy, cz, 0.1, 0.09, 0.1)
    box(fixed, '#ff3556', cx, cy, cz, 0.105, 0.026, 0.028)
  }

  // N-Center: Alarma de incendios — Red firehouse with arched bay, roof beacon & mini fire truck.
  box(fixed, '#d93848', -0.42, 0.13 + 0.22, -0.52, 0.52, 0.44, 0.44)
  box(fixed, '#f2e8dc', -0.42, 0.13 + 0.455, -0.52, 0.56, 0.04, 0.48)
  box(fixed, '!#ffe37a', -0.42, 0.605, -0.52, 0.34, 0.04, 0.08)
  box(fixed, '#1a2042', -0.42, 0.24, -0.295, 0.24, 0.22, 0.02)
  box(fixed, '#ff2d4f', -0.42, 0.18, -0.17, 0.22, 0.09, 0.11)
  box(fixed, '#8deeff', -0.35, 0.225, -0.17, 0.07, 0.05, 0.095)
  ball(fixed, '!#ff6078', -0.39, 0.265, -0.17, 0.04, 0.04, 0.04)

  // N-East of center: Tall apartment tower (for Alarma de incendios windows & skyline balance).
  const aptSpecs = [
    [0.56, -0.52, 0.44, 0.96, 0.44, '#24a38f', true],
    [0.14, -0.62, 0.36, 0.64, 0.34, '#9444ac', false],
  ]
  for (const [bx, bz, bw, bh, bd, col, tall] of aptSpecs) {
    box(fixed, col, bx, 0.13 + bh / 2, bz, bw, bh, bd)
    box(fixed, '#b6c7fa', bx, 0.135 + bh, bz, bw + 0.04, 0.045, bd + 0.04)
    for (let y = 0.24; y < 0.1 + bh - 0.08; y += 0.16) {
      for (const ox of [-bw * 0.26, 0, bw * 0.26]) {
        const winCol = tall && Math.abs(ox) < 0.02 && y > 0.68 && y < 0.9 ? '!#ff7b3a' : '!#ffe997'
        box(fixed, winCol, bx + ox, y, bz + bd / 2 + 0.01, 0.075, 0.085, 0.015)
        box(fixed, '!#a9eeff', bx + ox, y, bz - bd / 2 - 0.01, 0.075, 0.085, 0.015)
      }
    }
    if (tall) {
      box(fixed, '#dae6ff', bx + 0.06, 0.22 + bh, bz, 0.03, 0.22, 0.03)
      ball(fixed, '!#ff6ad5', bx + 0.06, 0.34 + bh, bz, 0.06, 0.06, 0.06)
      box(fixed, '!#59f1ff', bx, 0.06 + bh, bz + bd / 2 + 0.02, bw * 0.72, 0.04, 0.02)
    }
  }

  // SW: Mercado a la fuga — Striped market stalls, counter & golden coin medallion.
  soft(fixed, '#2b2459', -1.78, 0.136, 0.5, 0.72, 0.03, 0.56)
  for (const ox of [-0.18, 0.18]) {
    box(fixed, '#e65f52', -1.78 + ox, 0.21, 0.5, 0.28, 0.12, 0.38)
    for (let s = 0; s < 3; s++)
      box(
        fixed,
        s % 2 ? '#fff4cf' : '#ff3c55',
        -1.78 + ox + (s - 1) * 0.095,
        0.37,
        0.5,
        0.092,
        0.045,
        0.4,
      )
    for (const pz of [-0.16, 0.16]) box(fixed, '#7c2848', -1.78 + ox, 0.29, 0.5 + pz, 0.035, 0.14, 0.035)
  }
  ball(fixed, '!#ffd233', -1.78, 0.45, 0.5, 0.18, 0.18, 0.05)

  // S-Center: Plaza Neón — Glowing neon checkerboard aligned with the fixed south crosswalk.
  soft(fixed, '#181048', -0.52, 0.14, 0.5, 0.82, 0.04, 0.56)
  const neonCols = ['#ff3862', '#1fa8ff', '#ffc31e', '#a94cff']
  for (let gx = 0; gx < 4; gx++)
    for (let gz = 0; gz < 2; gz++)
      box(
        fixed,
        '!' + neonCols[(gx + gz * 2) % 4],
        -0.52 + (gx - 1.5) * 0.18,
        0.166,
        0.5 + (gz - 0.5) * 0.22,
        0.155,
        0.018,
        0.19,
      )

  // S-East of center: Suelo en obras (TNT Run) / Obra exprés — Scaffold & mini crane mast.
  soft(fixed, '#20264c', 0.62, 0.14, 0.5, 0.58, 0.04, 0.52)
  box(fixed, '#ffb81e', 0.62, 0.165, 0.74, 0.58, 0.025, 0.04)
  for (let gx = 0; gx < 3; gx++)
    for (let gz = 0; gz < 2; gz++)
      box(
        fixed,
        (gx + gz) % 2 ? '#e05564' : '#f5d24e',
        0.62 + (gx - 1) * 0.16,
        0.172,
        0.48 + (gz - 0.5) * 0.17,
        0.135,
        0.02,
        0.145,
      )
  box(fixed, '#ffb81e', 0.83, 0.36, 0.34, 0.055, 0.44, 0.055)
  box(fixed, '#ffb81e', 0.67, 0.56, 0.34, 0.36, 0.045, 0.045)

  // NE Pier: Puerto Grúa circular deck.
  ball(fixed, '#182458', 1.86, 0.14, -0.45, 0.54, 0.05, 0.54)
  ball(fixed, '!#4fffe0', 1.86, 0.152, -0.45, 0.5, 0.036, 0.5)
  ball(fixed, '#21448c', 1.86, 0.166, -0.45, 0.44, 0.028, 0.44)
  ball(fixed, '#ffb824', 1.86, 0.21, -0.45, 0.1, 0.08, 0.1)

  // Mini waterfront park with trees and streetlamps (Rey del parque cue).
  soft(fixed, '#18b885', -1.16, 0.137, 0.14, 0.66, 0.03, 0.36)
  for (const [tx, tz] of [
    [-1.34, 0.08],
    [-1.08, 0.19],
    [-0.9, 0.08],
    [-1.16, 0.48],
    [0.14, 0.56],
    [-2.5, -1.25],
    [2.48, -1.25],
  ]) {
    box(fixed, '#9f4e37', tx, 0.18, tz, 0.045, 0.14, 0.045)
    shape(fixed, gem, '#19cf9b', tx, 0.28, tz, 0.19, 0.23, 0.19)
  }
  for (const lx of [-1.85, -0.9, 0.52, 1.95]) {
    for (const lz of [-1.32, 1.32]) {
      box(fixed, '#21295c', lx, 0.24, lz, 0.03, 0.28, 0.03)
      ball(fixed, '!#fff1a8', lx, 0.39, lz, 0.07, 0.07, 0.07)
    }
  }
  box(fixed, '#168c87', 1.87, 0.143, 0.54, 0.56, 0.03, 0.55)
  for (const z of [-0.55, 0.55]) {
    const x = z < 0 ? 1.17 : 1.42
    soft(fixed, '#f8f2d8', x, 0.154, z, 0.135, 0.062, 0.27)
    box(fixed, z < 0 ? '#ff5369' : '#ffb825', x, 0.204, z, 0.1, 0.049, 0.12)
    box(fixed, '#37468c', x, 0.21, z + 0.062, 0.088, 0.03, 0.01)
  }
  batch(fixed)

  // Miniature toy helicopter hovering slightly above the NW helipad (Vuelo rasante).
  const heli = group(root, -1.78, padY + 0.12, -0.48)
  box(heli, '#ff4d6d', 0, 0, 0, 0.15, 0.08, 0.22)
  box(heli, '#8be8ff', 0, 0.01, 0.065, 0.12, 0.055, 0.11)
  box(heli, '#ff4d6d', 0, 0.01, -0.15, 0.04, 0.035, 0.14)
  const rotor = group(heli, 0, 0.055, 0)
  box(rotor, '#e8f1ff', 0, 0, 0, 0.34, 0.01, 0.03)
  box(rotor, '#e8f1ff', 0, 0, 0, 0.03, 0.01, 0.34)

  // Miniature rotating sweeper arm on the NE circular pier (Puerto Grúa).
  const miniArm = group(root, 1.86, 0.215, -0.45)
  box(miniArm, '#ff5a1f', 0, 0, 0, 0.42, 0.035, 0.05)
  for (const side of [-1, 1]) box(miniArm, '!#fff4bd', side * 0.12, 0, 0, 0.07, 0.038, 0.053)

  // Rotating Ferris wheel on the southeast plaza.
  const ferrisBase = group(root, 1.87, 0.16, 0.51)
  box(ferrisBase, '#d4e2ff', -0.14, 0.28, 0, 0.04, 0.62, 0.04).rotation.z = -0.26
  box(ferrisBase, '#d4e2ff', 0.14, 0.28, 0, 0.04, 0.62, 0.04).rotation.z = 0.26
  const wheel = group(ferrisBase, 0, 0.52, 0.05)
  const rim = shape(wheel, new T.TorusGeometry(0.32, 0.024, 6, 18), '!#5ff2ff', 0, 0, 0)
  rim.userData.disposable = false
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6
    box(wheel, '#ffe26f', Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0, 0.32, 0.02, 0.02).rotation.z = a
    box(wheel, palette[i % 4], Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0, 0.08, 0.08, 0.08)
  }

  // Spinning radar dish on the broadcast spire.
  const radar = group(root, 0.06, 1.23, -0.02)
  box(radar, '!#67faff', 0.12, 0, 0, 0.22, 0.06, 0.06)

  // 6 mini vehicles cruising the outer studio-table ring avenue.
  const loopCars = ['#ffb900', '#4cd3ff', '#ff5f7e', '#1ce6a0', '#ffb900', '#9e7aff'].map((col, idx) => {
    const car = group(root, 0, 0.145, 0)
    box(car, col, 0, 0, 0, 0.24, 0.08, 0.12)
    box(car, '#8be4ff', 0, 0.05, 0, 0.13, 0.05, 0.1)
    for (const side of [-1, 1]) {
      box(car, '!#fff3b1', 0.121, 0, 0.038 * side, 0.012, 0.034, 0.028)
      box(car, '!#ff4567', -0.121, 0, 0.038 * side, 0.01, 0.03, 0.03)
    }
    car.userData = { phase: idx * 2.2 }
    return car
  })

  return { root, wheel, radar, rotor, miniArm, loopCars }
}

// Surrounding city skyline & moving boulevards framing whichever minigame arena is active at (0, 0, 0).
function backdrop(parent) {
  const wrap = group(parent)
  const g = group(wrap)
  box(g, '#252f59', 0, -1.06, 0, 44, 0.36, 30)
  for (let i = -20; i <= 20; i++) {
    for (const z of [-6.8, 6.8]) box(g, '!#fff0bf', i * 1.05, -0.86, z, 0.55, 0.03, 0.084)
    if (Math.abs(i) % 3 !== 1) continue
    for (const sign of [-1, 1]) {
      const z = sign * 9.3,
        h = sign > 0 ? 1.1 : 2.3 + 2.6 * (1 + Math.sin(i * 799))
      box(
        g,
        ['#4b65be', '#e05564', '#9444ac', '#2280bd'][Math.abs(i) % 4],
        i * 1.05,
        h / 2 - 0.85,
        z,
        1.85,
        h,
        2,
      )
      box(g, '#adbff9', i * 1.05, h - 0.85, z, 1.98, 0.18, 2.1)
      if (sign < 0 && h > 4.2) {
        box(g, '#cad8ff', i * 1.05, h - 0.26, z, 0.1, 1.05, 0.1)
        ball(g, '!#ff6ad5', i * 1.05, h + 0.3, z, 0.22, 0.22, 0.22)
      } else if (sign < 0 && Math.abs(i) % 2 === 1) {
        box(g, '!#59f1ff', i * 1.05, h - 0.68, z + 1.04, 1.35, 0.12, 0.06)
      }
      for (let j = 0; j < h - 0.4; j += 0.63)
        for (const x of [-0.47, 0, 0.47])
          box(g, j > 2 ? '!#ffe997' : '!#a9eeff', i * 1.05 + x, j - 0.48, z + 1.01, 0.26, 0.27, 0.035)
    }
  }
  box(g, '#394678', 0, 0.15, -12.6, 36, 0.36, 1.55)
  for (const side of [-1, 1]) {
    box(g, '#e23d4f', side * 7.8, 2.35, -12.6, 0.62, 4.9, 0.95)
    box(g, '#e23d4f', side * 7.8, 3.9, -12.6, 1.25, 0.35, 1.1)
    box(g, '!#ffd66b', side * 7.8, 4.92, -12.6, 0.24, 0.24, 0.24)
  }
  for (let i = -14; i <= 14; i += 2) {
    const arch = 1.65 + 2.2 * Math.abs(Math.sin((i / 15.6) * Math.PI))
    box(g, '!#ffe89e', i, arch, -12, 0.08, arch * 1.4, 0.08)
  }
  for (const x of [-10.5, 10.5])
    for (let z = -5; z <= 5; z += 2) {
      box(g, '#a9543b', x, -0.3, z, 0.21, 1, 0.22)
      shape(g, gem, '#18c697', x, 0.26, z, 1.12, 1.34, 1.12)
      if (Math.abs(z) === 1) {
        box(g, '#202652', x + 0.45, 0.1, z, 0.1, 1.6, 0.1)
        ball(g, '!#fff1a8', x + 0.45, 0.92, z, 0.24, 0.24, 0.24)
      }
    }
  batch(g)
  const vehicles = [
    [-16, -6.3, 2.5, '#ffb900'],
    [-4, -6.3, 2.5, '#ffb900'],
    [8, -6.3, 2.5, '#ffb900'],
    [-12, 6.3, -2.1, '#4cd3ff'],
    [2, 6.3, -2.1, '#ff7551'],
    [14, 6.3, -2.1, '#1ce6a0'],
  ].map(([x, z, speed, color]) => {
    const car = group(wrap, x, -0.54, z)
    box(car, color, 0, 0, 0, 1.74, 0.44, 0.73)
    box(car, '#52b3ed', 0, 0.3, 0, 0.92, 0.35, 0.63)
    for (const side of [-1, 1]) ball(car, dark, side * 0.54, -0.11, 0.35, 0.44, 0.44, 0.14)
    car.userData = { base: x, speed }
    return car
  })
  return { g: wrap, vehicles }
}

const tileColors = ['#fc4567', '#148cff', '#ffbd27']
function tileIcon(g, t) {
  const w = '!#ffffff'
  if (t === 0) {
    const ring = shape(g, new T.TorusGeometry(0.36, 0.087, 6, 20), w, 0, 0.074, 0)
    ring.rotation.x = Math.PI / 2
  }
  if (t === 1)
    for (const k of [-1, 1]) box(g, w, 0, 0.072, 0, 0.94, 0.045, 0.18).rotation.y = (k * Math.PI) / 4
  if (t === 2) box(g, w, 0, 0.075, 0, 0.63, 0.05, 0.63).rotation.y = Math.PI / 4
}

function buildCrossyVehicle(parent, kind, colorHex) {
  const v = group(parent)
  if (kind === 'car') {
    soft(v, colorHex, 0, 0.38, 0, 1.85, 0.52, 1.12)
    soft(v, '#7de8ff', -0.08, 0.74, 0, 0.98, 0.38, 0.96)
    box(v, colorHex, -0.08, 0.94, 0, 0.86, 0.08, 0.92)
    for (const sz of [-0.34, 0.34]) {
      box(v, '!#fff38a', 0.93, 0.42, sz, 0.08, 0.18, 0.22)
      box(v, '!#ff3656', -0.93, 0.42, sz, 0.08, 0.16, 0.22)
    }
    for (const sx of [-0.52, 0.52])
      for (const sz of [-0.54, 0.54]) ball(v, dark, sx, 0.22, sz, 0.42, 0.42, 0.18)
  } else if (kind === 'van') {
    soft(v, colorHex, 0, 0.56, 0, 2.48, 0.86, 1.2)
    box(v, '#7de8ff', 0.72, 0.7, 0, 0.68, 0.42, 1.06)
    box(v, white, -0.28, 0.62, 0, 1.45, 0.16, 1.24)
    for (const sz of [-0.38, 0.38]) {
      box(v, '!#fff38a', 1.25, 0.44, sz, 0.08, 0.18, 0.22)
      box(v, '!#ff3656', -1.25, 0.44, sz, 0.08, 0.18, 0.22)
    }
    for (const sx of [-0.74, 0.74])
      for (const sz of [-0.58, 0.58]) ball(v, dark, sx, 0.24, sz, 0.46, 0.46, 0.2)
  } else {
    soft(v, '#e8f0ff', -0.52, 0.76, 0, 2.15, 1.12, 1.26)
    box(v, colorHex, -0.52, 0.76, 0, 1.95, 0.28, 1.3)
    soft(v, colorHex, 1.02, 0.58, 0, 0.96, 0.86, 1.18)
    box(v, '#7de8ff', 1.24, 0.72, 0, 0.42, 0.38, 1.06)
    for (const sz of [-0.38, 0.38]) {
      box(v, '!#fff38a', 1.52, 0.44, sz, 0.08, 0.18, 0.22)
      box(v, '!#ff3656', -1.61, 0.44, sz, 0.08, 0.2, 0.22)
    }
    for (const sx of [-1.18, -0.25, 0.98])
      for (const sz of [-0.6, 0.6]) ball(v, dark, sx, 0.25, sz, 0.48, 0.48, 0.2)
  }
  v.visible = false
  return v
}

function buildCrossyCrane(parent) {
  const c = group(parent)
  soft(c, '#ffb91e', 0, -0.08, 0, 1, 0.26, 1.48)
  box(c, dark, 0, 0.02, 0.72, 1.02, 0.12, 0.1)
  box(c, dark, 0, 0.02, -0.72, 1.02, 0.12, 0.1)
  for (const sx of [-0.42, 0.42]) {
    for (const sz of [-0.58, 0.58]) {
      box(c, '#dce8ff', sx, 1.45, sz, 0.035, 2.9, 0.035)
    }
  }
  box(c, '#ff9914', 0, 2.92, 0, 0.94, 0.22, 1.32)
  box(c, dark, 0, 3.16, 0, 0.12, 0.6, 0.12)
  c.visible = false
  return c
}

function buildCrossyStage(parent) {
  const g = group(parent)
  const crossyLanes = []
  const vehicleColors = ['#ff4769', '#2b9aff', '#ffbe24', '#17df9b']
  for (let s = 0; s < 24; s++) {
    const slot = group(g)
    // Safe sidewalk lane.
    const safe = group(slot)
    box(safe, '#b9c9ea', 0, -0.18, 0, 22, 0.36, 1.98)
    box(safe, '#7e93c4', 0, -0.02, 0.95, 22, 0.1, 0.1)
    box(safe, '#7e93c4', 0, -0.02, -0.95, 22, 0.1, 0.1)
    for (const side of [-1, 1]) {
      box(safe, '#9a523b', side * 9.8, 0.25, 0, 0.24, 0.7, 0.24)
      shape(safe, gem, '#1cd09b', side * 9.8, 0.95, 0, 0.9, 1.1, 0.9)
    }
    const finish = group(safe)
    for (let x = -8; x <= 8; x++) box(finish, x % 2 ? white : dark, x, 0.02, 0, 1, 0.04, 1.5)
    finish.visible = false

    // Road lane + 3 vehicle pools (car/van/truck x 4 colors reused by swapping visibility).
    const road = group(slot)
    box(road, '#232a47', 0, -0.19, 0, 24, 0.34, 1.98)
    for (let x = -10; x <= 10; x += 2.5) box(road, '!#ffe885', x, -0.01, 0, 1.15, 0.03, 0.1)
    const vehicles = Array.from({ length: 3 }, () => {
      const holder = group(road)
      const variants = {
        car: vehicleColors.map((col) => buildCrossyVehicle(holder, 'car', col)),
        van: vehicleColors.map((col) => buildCrossyVehicle(holder, 'van', col)),
        truck: vehicleColors.map((col) => buildCrossyVehicle(holder, 'truck', col)),
      }
      holder.visible = false
      return { holder, variants }
    })

    // Construction pit lane + hanging crane platforms.
    const works = group(slot)
    box(works, '#0c1026', 0, -1.25, 0, 24, 0.24, 1.98)
    box(works, '#5e3c2e', 0, -0.68, 0.95, 24, 0.95, 0.12)
    box(works, '#5e3c2e', 0, -0.68, -0.95, 24, 0.95, 0.12)
    for (let x = -9; x <= 9; x++) {
      const col = x % 2 ? '#ffca21' : dark
      box(works, col, x, -0.08, 0.96, 1, 0.16, 0.14)
      box(works, col, x, -0.08, -0.96, 1, 0.16, 0.14)
    }
    for (const side of [-1, 1]) {
      box(works, '#ff6c1f', side * 9.3, 0.22, 0.65, 0.36, 0.56, 0.36)
      box(works, white, side * 9.3, 0.28, 0.65, 0.38, 0.12, 0.38)
      box(works, '#ff6c1f', side * 9.3, 0.22, -0.65, 0.36, 0.56, 0.36)
      box(works, white, side * 9.3, 0.28, -0.65, 0.38, 0.12, 0.38)
    }
    const cranes = Array.from({ length: 3 }, () => buildCrossyCrane(works))

    slot.visible = false
    crossyLanes.push({ slot, safe, finish, road, works, vehicles, cranes })
  }
  return { g, crossyLanes }
}

const arenaKit = { T, box, ball, soft, group, shape, palette, batch, beep }
const extraCtx = {
  ...arenaKit,
  myId: null,
  dt: 0.016,
  sinceSec: 0,
  aimPointer: null,
  aimSprayActive: false,
}

function harbor(fixed, root) {
  const steel = '#233254',
    safety = '#ffae21'
  // Deep bay water and sunlit surface shimmer ribbons.
  box(fixed, '#076d9a', 0, -1.04, 0, 44, 0.3, 30)
  box(fixed, '#0b8bbf', 0, -0.89, -1.5, 42, 0.04, 24)
  for (let i = 0; i < 96; i++) {
    const x = ((i * 13.77) % 28) - 14
    const z = ((i * 4.12) % 20) - 10
    box(fixed, i % 4 ? '#20c2cf' : '!#a1f5ff', x, -0.86, z, 0.38 + (i % 5) * 0.14, 0.03, 0.085)
  }
  const container = (parent, x, y, z, color) => {
    box(parent, color, x, y, z, 1.94, 0.88, 0.96)
    for (let i = -4; i <= 4; i++) {
      box(parent, color, x + i * 0.21, y, z, 0.07, 0.93, 1.03)
    }
    box(parent, white, x - 0.56, y + 0.15, z + 0.52, 0.41, 0.19, 0.025)
  }
  // Support pilings under the central circular pier deck.
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.25
    shape(
      fixed,
      new T.CylinderGeometry(0.28, 0.32, 0.82, 10),
      steel,
      Math.cos(a) * 3.1,
      -0.58,
      Math.sin(a) * 3.1,
    )
    shape(
      fixed,
      new T.TorusGeometry(0.35, 0.03, 5, 16),
      '!#7beeff',
      Math.cos(a) * 3.1,
      -0.85,
      Math.sin(a) * 3.1,
    ).rotation.x = Math.PI / 2
  }
  const beacons = []
  for (const side of [-1, 1]) {
    const x = side * 7
    box(fixed, steel, x, -0.61, 0, 3.2, 0.64, 12.5)
    box(fixed, '#667199', x, -0.25, 0, 3.25, 0.1, 12.5)
    // Quay edge hazard stripes and mooring bollards.
    for (let i = -7; i <= 7; i++) {
      box(fixed, i % 2 ? safety : '#20264c', x - side * 1.44, -0.18, i * 0.81, 0.18, 0.04, 0.41)
    }
    for (const bz of [-4.6, -1.5, 1.6, 4.7]) {
      const bx = x - side * 1.24
      shape(fixed, new T.CylinderGeometry(0.11, 0.14, 0.26, 8), '#1c2440', bx, -0.07, bz)
      box(fixed, safety, bx, 0.06, bz, 0.28, 0.06, 0.1)
      box(fixed, '#8ca0c8', bx, 0.1, bz, 0.2, 0.03, 0.08)
    }
    for (const [i, color] of ['#ff474a', '#287aff', '#00baa1'].entries())
      container(fixed, x, 0.24, 1.68 + i * 1.18, color)
    container(fixed, x, 1.17, 4.04, safety)
    // Lattice cranes, rigging cables and suspended cargo stay clear of the playable disc.
    for (const dx of [-0.46, 0.46]) {
      box(fixed, safety, x + dx, 1.36, -3, 0.18, 3.12, 0.32)
      box(fixed, steel, x + dx, 0, -3, 0.44, 0.4, 0.64)
    }
    for (let i = 0; i < 3; i++)
      box(fixed, safety, x, 0.61 + i * 0.9, -3, 1.24, 0.1, 0.14).rotation.z = i % 2 ? 0.78 : -0.78
    box(fixed, safety, x - side * 0.96, 3, -3, 4.6, 0.28, 0.47)
    box(fixed, steel, x + side * 0.85, 2.64, -3, 0.83, 0.53, 0.66)
    soft(fixed, '!#80faff', x, 3.39, -3, 0.78, 0.53, 0.58)
    box(fixed, safety, x, 3.69, -3, 0.9, 0.11, 0.66)
    // Mast cap and diagonal crane stay cables.
    box(fixed, steel, x, 3.92, -3, 0.12, 0.42, 0.12)
    box(fixed, steel, x - side * 1.35, 3.55, -3, 2.8, 0.04, 0.04).rotation.z = side * 0.33
    box(fixed, steel, x + side * 0.72, 3.34, -3, 1.65, 0.04, 0.04).rotation.z = side * -0.58
    for (const dx of [-0.68, 0.68]) box(fixed, steel, side * 4.9 + dx, 2.12, -3, 0.05, 1.52, 0.05)
    box(fixed, safety, side * 4.9, 1.4, -3, 1.5, 0.08, 0.18)
    container(fixed, side * 4.9, 0.94, -3, side < 0 ? '#00baa1' : '#ff474a')
    // Dynamic amber warning beacon atop each crane cab.
    const beacon = ball(root, '!#ffbe2e', x, 4.18, -3, 0.24, 0.24, 0.24)
    beacon.material = beacon.material.clone()
    beacons.push(beacon)
  }
  // Rear floating cargo barge with stacked containers.
  const barge = group(root, -0.6, -0.82, -7.8)
  box(barge, '#223254', 0, 0.1, 0, 6.2, 0.5, 2.3)
  box(barge, '#d94545', 0, -0.1, 0, 6.32, 0.18, 2.42)
  box(barge, '#4a6085', 0, 0.37, 0, 5.9, 0.06, 2.04)
  container(barge, -1.75, 0.84, 0, '#00baa1')
  container(barge, 0.35, 0.84, 0, '#ffae21')
  box(barge, '#e8f1ff', 2.25, 0.85, 0, 1.1, 0.95, 1.45)
  box(barge, '!#7ff6ff', 2.25, 1.04, 0.74, 0.82, 0.28, 0.04)
  ball(barge, '!#ffdd66', 2.25, 1.52, 0, 0.18, 0.18, 0.18)
  // Bobbing maritime channel buoys around the bay.
  const buoys = []
  for (const [bx, bz, col] of [
    [-4.6, 2.8, '#ff4558'],
    [4.6, 2.6, '#1fd49b'],
    [-4.9, -5.8, '#ffbe2e'],
    [4.8, -5.6, '#ff4558'],
  ]) {
    const buoy = group(root, bx, -0.8, bz)
    shape(buoy, new T.CylinderGeometry(0.18, 0.32, 0.44, 10), col, 0, 0.16, 0)
    shape(buoy, new T.TorusGeometry(0.36, 0.03, 5, 14), '!#9bf6ff', 0, -0.04, 0).rotation.x = Math.PI / 2
    box(buoy, white, 0, 0.32, 0, 0.32, 0.08, 0.32)
    ball(buoy, '!#fff18c', 0, 0.56, 0, 0.16, 0.16, 0.16)
    buoys.push(buoy)
  }
  return { barge, buoys, beacons }
}

function arenaStage(parent, game) {
  if (game === 4) return buildCrossyStage(parent)
  if (extras[game]) {
    const g = group(parent)
    return { g, model: extras[game].build(g, arenaKit) }
  }
  const g = group(parent, 0, 0, 0),
    fixed = group(g),
    tiles = [],
    coins = [],
    balls = [],
    drops = []
  if (game === 3) {
    const harborFx = harbor(fixed, g)
    const disc = (radius, y, color) =>
      shape(fixed, new T.CylinderGeometry(radius, radius, 0.16, 64), color, 0, y, 0)
    disc(4.09, -0.28, '!#ffbb1b')
    disc(4, -0.14, '#395072')
    for (const radius of [1.32, 2.55, 3.85]) {
      shape(fixed, new T.TorusGeometry(radius, 0.032, 5, 64), '!#5cecc9', 0, -0.04, 0).rotation.x =
        Math.PI / 2
    }
    for (let i = 0; i < 32; i++) {
      const angle = (i * Math.PI) / 16
      box(
        fixed,
        i % 4 ? '#a1ebff' : '!#ffb222',
        Math.cos(angle) * 3.65,
        -0.033,
        Math.sin(angle) * 3.65,
        0.27,
        0.03,
        0.095,
      ).rotation.y = -angle
    }
    disc(1.33, -0.03, '#192048')
    const arm = group(g, 0, 0.26, 0)
    box(arm, '#ff5426', 0, 0, 0, 7.92, 0.28, 0.32)
    for (let i = -9; i <= 9; i++) box(arm, '!#fff6b8', i * 0.4, 0, 0, 0.14, 0.29, 0.33)
    shape(arm, new T.CylinderGeometry(0.42, 0.52, 0.76, 12), '#fb9c22', 0, 0.12, 0)
    ball(arm, '!#fff695', 0, 0.54, 0, 0.44, 0.28, 0.44)
    for (const side of [-1, 1]) box(arm, '!#ff3056', side * 3.94, 0, 0, 0.17, 0.4, 0.44)
    batch(fixed)
    return { g, arm, ...harborFx }
  }
  let beaconMat = null
  box(fixed, '#131042', 0, -0.72, 0, 16, 0.21, 10)
  box(
    fixed,
    game === 1 ? '!#ff5fdc' : game === 2 ? '!#ffca21' : '!#50fffc',
    0,
    -0.54,
    0,
    15.78,
    0.13,
    9.78,
  )
  box(fixed, '#131042', 0, -0.41, 0, 15.64, 0.15, 9.62)
  if (game === 0) {
    for (let x = -7; x <= 7; x++)
      for (let z = -4; z <= 4; z++)
        box(fixed, (x + z) % 2 ? '#f4af72' : '#ffd083', x, -0.16, z, 0.99, 0.32, 0.99)
    for (const x of [-5, 0, 5]) {
      for (const side of [-1, 1]) box(fixed, '#863452', x + side * 1.25, 0.25, -5.1, 0.12, 2, 0.13)
      for (let i = -3; i <= 3; i++)
        box(fixed, i % 2 ? white : '#fe334b', x + i * 0.443, 1.31, -5.23, 0.448, 0.24, 1.52).rotation.x =
          0.19
      box(fixed, '#da5544', x, 0.066, -5.21, 3.04, 0.68, 1.01)
      box(fixed, '#b56e3b', x + 1.9, 0.18, -4.95, 0.56, 0.44, 0.56)
    }
    for (let i = -6; i <= 6; i++)
      ball(fixed, i % 2 ? '!#fff09b' : '!#ff6bc9', i * 1.05, 1.65, -4.2, 0.18, 0.18, 0.18)
    for (const bz of [-4, 4]) {
      ball(fixed, '#18144a', 0, 0.02, bz, 1.08, 0.04, 1.08)
      ball(fixed, '!#ff3a66', 0, 0.04, bz, 0.72, 0.03, 0.72)
    }
    const coinRingGeo = new T.TorusGeometry(0.42, 0.045, 6, 18)
    for (let i = 0; i < 15; i++) {
      const c = group(g)
      shape(c, coin, '#ffab00', 0, 0, 0).rotation.x = Math.PI / 2
      for (const dir of [-1, 1])
        box(c, '!#fff37c', 0, 0, dir * 0.074, 0.242, 0.24, 0.045).rotation.z = Math.PI / 4
      const starRing = shape(c, coinRingGeo, '!#fff8c7', 0, 0, 0)
      starRing.visible = false
      coins.push({ group: c, starRing })
    }
    for (let i = 0; i < 6; i++) balls.push(ball(g, '#ff2255', 0, 0, 0, 0.54, 0.54, 0.54))
  } else if (game === 1) {
    beaconMat = new T.MeshBasicMaterial({ color: tileColors[0] })
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        box(fixed, '#18144a', sx * 7.8, 0.5, sz * 4.8, 0.56, 1.35, 0.56)
        const cap = new T.Mesh(round, beaconMat)
        cap.position.set(sx * 7.8, 1.32, sz * 4.8)
        cap.scale.set(0.68, 0.34, 0.68)
        g.add(cap)
      }
    for (let i = 0; i < 15; i++) {
      const tile = group(g, (i % 5) * 3 - 6, 0, Math.floor(i / 5) * 3 - 3)
      tiles.push(
        tileColors.map((color, n) => {
          const v = group(tile)
          soft(v, color, 0, -0.15, 0, 2.94, 0.39, 2.94)
          tileIcon(v, n)
          return v
        }),
      )
    }
  } else {
    for (let x = -7; x <= 7; x++)
      for (let z = -4; z <= 4; z++)
        box(fixed, (x + z) % 2 ? '#343e6d' : '#404c84', x, -0.16, z, 0.99, 0.32, 0.99)
    for (let i = -7; i <= 7; i++) {
      for (const z of [-4.68, 4.68]) box(fixed, i % 2 ? '#ffca21' : dark, i, 0.01, z, 0.92, 0.14, 0.24)
    }
    for (const x of [-4.4, 0, 4.4]) {
      box(fixed, '#29325e', x, 0.85, -5.28, 3.6, 2.1, 1.1)
      box(fixed, '#ff9d2e', x, 1.95, -5.28, 3.74, 0.24, 1.2)
      box(fixed, '#191d46', x, 0.55, -4.71, 2.1, 1.32, 0.08)
      box(fixed, '!#ffe346', x, 1.48, -4.7, 1.6, 0.22, 0.06)
    }
    // Overhead logistics gantry arches framing the courtyard.
    for (const x of [-6.4, 6.4]) {
      box(fixed, '#ffae2b', x, 2.45, -5.1, 0.36, 5.1, 0.36)
      ball(fixed, '!#ff4769', x, 5.15, -5.1, 0.34, 0.34, 0.34)
    }
    box(fixed, '#ffae2b', 0, 4.95, -5.1, 13.4, 0.34, 0.42)

    const ringGeo = new T.TorusGeometry(1.12, 0.08, 6, 20)
    const shockGeo = new T.TorusGeometry(1.18, 0.1, 6, 20)
    for (let i = 0; i < 15; i++) {
      const cellGroup = group(g, (i % 5) * 3 - 6, 0, Math.floor(i / 5) * 3 - 3)
      const shadow = ball(cellGroup, '!#ff3b5c', 0, 0.03, 0, 2.1, 0.04, 2.1)
      const ring = shape(cellGroup, ringGeo, '!#ffca21', 0, 0.05, 0)
      ring.rotation.x = Math.PI / 2
      const shock = shape(cellGroup, shockGeo, '!#ffe57f', 0, 0.08, 0)
      shock.rotation.x = Math.PI / 2
      const crate = group(cellGroup)
      soft(crate, '#e29b4d', 0, 0, 0, 1.28, 1.18, 1.28)
      box(crate, '#ff3556', 0, 0, 0, 0.26, 1.22, 1.32)
      box(crate, '#ff3556', 0, 0, 0, 1.32, 0.26, 1.22)
      box(crate, '!#fff8e6', 0.28, 0.16, 0.65, 0.36, 0.24, 0.03)
      drops.push({ shadow, ring, crate, shock })
    }
  }
  batch(fixed)
  return { g, tiles, coins, balls, drops, beaconMat }
}

function buildHost(parent, x = 0, y = 0, z = 0) {
  const tv = group(parent, x, y, z)
  const glowMat = new T.MeshBasicMaterial({ color: '#58eaff' })
  const glowBar = new T.Mesh(round, glowMat)
  glowBar.position.set(0, 0, 0.4)
  glowBar.scale.set(1.52, 1.04, 0.12)

  soft(tv, dark, 0, -0.34, 0, 0.68, 0.88, 0.46)
  box(tv, '#ff3556', 0, -0.05, 0.24, 0.24, 0.11, 0.06)
  const head = group(tv, 0, 0.55, 0)
  head.add(glowBar)
  soft(head, white, 0, 0, 0, 1.6, 1.12, 0.91)
  soft(head, '#100d26', 0, 0, 0.42, 1.41, 0.94, 0.18)

  const eyesNormal = group(head),
    eyesHappy = group(head),
    eyesWide = group(head),
    eyesCross = group(head),
    eyesSad = group(head),
    antennas = []
  for (const side of [-1, 1]) {
    box(eyesNormal, '!#ffdf23', 0.32 * side, 0.08, 0.525, 0.18, 0.22, 0.04)
    for (const k of [-1, 1])
      box(eyesHappy, '!#ffdf23', 0.34 * side, 0.07 + k * 0.056, 0.525, 0.198, 0.048, 0.045).rotation.z =
        side * k * 0.53
    ball(eyesWide, '!#fff178', 0.32 * side, 0.09, 0.525, 0.27, 0.28, 0.06)
    box(eyesCross, '!#ff5f7e', 0.32 * side, 0.09, 0.525, 0.24, 0.052, 0.045).rotation.z = Math.PI / 4
    box(eyesCross, '!#ff5f7e', 0.32 * side, 0.09, 0.525, 0.24, 0.052, 0.045).rotation.z = -Math.PI / 4
    box(eyesSad, '!#73c8ff', 0.32 * side, 0.05, 0.525, 0.23, 0.058, 0.045).rotation.z = side * 0.36
    ball(eyesSad, '!#73c8ff', 0.32 * side, -0.02, 0.524, 0.13, 0.14, 0.04)

    ball(head, '#ffb10b', 0.81 * side, 0.01, 0, 0.28, 0.59, 0.56)
    const ant = group(head, side * 0.195, 0.56, 0)
    box(ant, white, 0, 0.18, 0, 0.046, 0.44, 0.046).rotation.z = -side * 0.55
    ball(ant, '#ffc500', side * 0.14, 0.36, 0, 0.195, 0.195, 0.195)
    antennas.push(ant)
  }

  const mouthSmile = group(head)
  for (let i = -3; i <= 3; i++)
    box(mouthSmile, '!#ffda17', i * 0.053, -0.25 + 0.012 * i * i, 0.529, 0.056, 0.046, 0.028)
  const mouthOpen = ball(head, '!#ff647f', 0, -0.22, 0.528, 0.22, 0.21, 0.05)
  const mouthWry = box(head, '!#ffda17', 0.03, -0.22, 0.529, 0.34, 0.052, 0.03)
  mouthWry.rotation.z = -0.18
  const mouthSad = group(head)
  for (let i = -2; i <= 2; i++)
    box(mouthSad, '!#73c8ff', i * 0.075, -0.22 - 0.018 * i * i, 0.529, 0.064, 0.046, 0.028)
  mouthOpen.visible = false
  mouthWry.visible = false
  mouthSad.visible = false
  eyesNormal.visible = false
  eyesWide.visible = false
  eyesCross.visible = false
  eyesSad.visible = false

  const sweat = ball(head, '!#59f1ff', 0.65, 0.32, 0.46, 0.15, 0.22, 0.11)
  sweat.rotation.z = -0.25
  sweat.visible = false

  const leftArm = group(tv, -0.49, 0.05, 0)
  soft(leftArm, dark, -0.12, -0.22, 0.05, 0.22, 0.56, 0.25).rotation.z = 0.4
  ball(leftArm, white, -0.24, -0.48, 0.08, 0.29, 0.29, 0.29)

  const rightArm = group(tv, 0.49, 0.05, 0)
  soft(rightArm, dark, 0.12, -0.22, 0.05, 0.22, 0.56, 0.25).rotation.z = -0.4
  ball(rightArm, white, 0.24, -0.48, 0.08, 0.29, 0.29, 0.29)

  return {
    tv,
    head,
    glowMat,
    eyesNormal,
    eyesHappy,
    eyesWide,
    eyesCross,
    eyesSad,
    mouthSmile,
    mouthOpen,
    mouthWry,
    mouthSad,
    sweat,
    antennas,
    leftArm,
    rightArm,
  }
}

function animateHost(rig, mood, t) {
  rig.tv.position.y = 0.35 + Math.sin(t * 3.4) * 0.045
  rig.head.rotation.z = 0
  rig.head.rotation.y = 0
  rig.eyesNormal.visible = mood === 'present'
  rig.eyesHappy.visible = mood === 'waiting' || mood === 'celebrate'
  rig.eyesWide.visible = mood === 'urgent'
  rig.eyesCross.visible = mood === 'tease'
  rig.eyesSad.visible = false
  rig.mouthSmile.visible = mood === 'present' || mood === 'waiting' || mood === 'celebrate'
  rig.mouthOpen.visible = mood === 'urgent'
  rig.mouthWry.visible = mood === 'tease'
  rig.mouthSad.visible = false
  rig.sweat.visible = mood === 'urgent'

  if (mood === 'present') {
    rig.glowMat.color.set('#58eaff')
    rig.tv.rotation.y = 0.34 + Math.sin(t * 1.9) * 0.07
    rig.head.rotation.x = Math.sin(t * 2.5) * 0.05
    rig.rightArm.rotation.set(-0.55, 0, 1.38 + Math.sin(t * 4.2) * 0.14)
    rig.leftArm.rotation.set(0.15, 0, -0.25 + Math.sin(t * 2.4) * 0.06)
  } else if (mood === 'urgent') {
    rig.glowMat.color.set('#ff4769')
    rig.tv.position.y += Math.abs(Math.sin(t * 12)) * 0.07
    rig.tv.rotation.y = 0.26 + Math.sin(t * 9) * 0.12
    rig.head.rotation.z = Math.sin(t * 13) * 0.09
    rig.rightArm.rotation.set(-0.4, 0, 1.8 + Math.sin(t * 14) * 0.45)
    rig.leftArm.rotation.set(-0.35, 0, -1.7 - Math.sin(t * 14) * 0.45)
    rig.sweat.position.y = 0.34 - ((t * 2.1) % 0.35) * 0.45
  } else if (mood === 'waiting') {
    rig.glowMat.color.set('#ffd646')
    rig.tv.rotation.y = 0.2 + Math.sin(t * 1.6) * 0.1
    rig.head.rotation.x = Math.sin(t * 3.8) * 0.09
    rig.rightArm.rotation.set(-0.4, 0, 1.05)
    rig.leftArm.rotation.set(0.2, 0, -0.35)
  } else if (mood === 'celebrate') {
    rig.glowMat.color.set('#1de99a')
    rig.tv.position.y += Math.abs(Math.sin(t * 7)) * 0.14
    rig.tv.rotation.y = Math.sin(t * 3.2) * 0.18
    rig.rightArm.rotation.set(0, 0, 2.35 + Math.sin(t * 11) * 0.22)
    rig.leftArm.rotation.set(0, 0, -2.35 - Math.sin(t * 11) * 0.22)
  } else {
    rig.glowMat.color.set('#ff5fdc')
    rig.tv.rotation.y = -0.15 + Math.sin(t * 2.1) * 0.12
    rig.head.rotation.z = -0.18
    rig.rightArm.rotation.set(0.3, 0, 0.72 + Math.sin(t * 5) * 0.15)
    rig.leftArm.rotation.set(-0.2, 0, -0.45)
  }
  rig.antennas.forEach((a, i) => (a.rotation.z = Math.sin(t * 5 + i * 1.5) * 0.1))
}

function stage(parent) {
  const g = group(parent)
  box(g, '#152257', 0, -0.4, 0, 15.8, 0.55, 9.8)
  box(g, '!#42e4ff', 0, -0.12, 0, 15.74, 0.09, 9.74)
  for (let x = -7; x <= 7; x++)
    for (let z = -4; z <= 4; z++)
      box(g, (x + z) % 2 ? '#2644a3' : '#203a93', x, -0.07, z, 0.99, 0.14, 0.99)
  for (const x of [-7, -5, -3, -1, 1, 3, 5, 7]) {
    box(g, '#0c1046', x, 0.6, -5.2, 1.88, 2, 1)
    for (let j = 0; j < 4; j++) box(g, '!#ff65d8', x, 0.05 + j * 0.38, -4.68, 1.65, 0.094, 0.1)
  }
  for (const side of [-1, 1]) {
    box(g, '#0e1142', side * 7.5, 1.15, -4.55, 0.65, 3, 0.6)
    for (let j = 0; j < 5; j++) ball(g, '!#ffedcd', side * 7.5, j * 0.53 + 0.25, -4.19, 0.33, 0.33, 0.33)
    for (const x of [2.4, 3.8, 5.25])
      for (const z of [-4.6, 4.5]) box(g, '!#3cafff', x * side, 0.02, z, 1.12, 0.022, 0.066)
  }
  for (const side of [-1, 1]) box(g, '#151952', side * 8.1, 2.3, -6.9, 0.55, 4.4, 0.55)
  box(g, '#151952', 0, 4.45, -6.9, 16.8, 0.45, 0.6)
  box(g, '!#5ce9ff', 0, 4.22, -6.62, 15.6, 0.12, 0.1)
  box(g, '!#ff5db9', 0, 4.66, -6.62, 14.4, 0.1, 0.1)
  soft(g, '#111548', 0, 0.35, 0, 6, 0.83, 3.5)
  soft(g, '!#5ce9ff', 0, 0.72, 0, 5.87, 0.18, 3.37)
  soft(g, '#39215a', 0, 0.84, 0, 5.75, 0.12, 3.21)

  const crowd = group(parent)
  const sections = Array.from({ length: 6 }, () => group(crowd))
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 24; i++) {
      const x = (i - 11.5) * 0.64 + (row % 2) * 0.24
      const y = 1.87 + row * 0.43
      const z = -5.4 - row * 0.56
      const section = sections[Math.floor(i / 4)]
      soft(section, palette[(row * 3 + i * 7) % 4], x, y, z, 0.48, 0.44, 0.44)
      ball(section, [skin, '#b56345', '#ffce94'][(row + i) % 3], x, y + 0.32, z, 0.43, 0.46, 0.43)
      for (const side of [-1, 1])
        ball(section, dark, x + side * 0.083, y + 0.315, z + 0.201, 0.045, 0.066, 0.03)
      ball(section, dark, x, y + 0.44, z - 0.05, 0.45, 0.32, 0.43)
    }
  }
  sections.forEach((section) => batch(section))
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 7; i++)
      box(g, '!#67faff', sign * (1.9 + i * 0.73), 3.49, -7.12, 0.52, 0.085, 0.12)
  }
  const hatches = []
  for (let i = 0; i < 4; i++) {
    const x = i % 2 ? 5 : -5,
      z = i < 2 ? -2.8 : 2.8
    box(g, '!' + palette[i], x, 0.018, z, 2.26, 0.04, 1.82)
    box(g, '!#fa1746', x, 0.04, z, 2.12, 0.04, 1.68)
    box(g, '#070314', x, 0.055, z, 1.98, 0.03, 1.54)
    const lx = i % 2 ? 6.48 : -6.48
    soft(g, '#141955', lx, 0.46, z, 0.66, 0.92, 0.94)
    box(g, '!' + palette[i], lx, 0.94, z, 0.52, 0.08, 0.78)
    const hatch = group(parent, x, 0.09, z)
    const leftPivot = group(hatch, -1.04, 0, 0)
    const rightPivot = group(hatch, 1.04, 0, 0)
    box(leftPivot, '#141339', 0.515, 0, 0, 1.03, 0.05, 1.62)
    box(leftPivot, '!' + palette[i], 0.515, 0.032, 0.68, 0.76, 0.014, 0.08)
    box(rightPivot, '#141339', -0.515, 0, 0, 1.03, 0.05, 1.62)
    box(rightPivot, '!' + palette[i], -0.515, 0.032, 0.68, 0.76, 0.014, 0.08)
    hatches.push({ group: hatch, left: leftPivot, right: rightPivot })
  }
  // Fill the service aisles between the stage and the seating.
  box(g, '#0e174a', 0, -0.8, 0, 23, 0.18, 18)
  for (const sign of [-1, 1]) {
    box(g, '!#455bdc', sign * 8.15, -0.68, 0, 0.06, 0.03, 9.5)
    box(g, '!#455bdc', 0, -0.68, sign * 5.45, 16, 0.03, 0.06)
  }
  // Low side stands and a continuous LED fascia close the reverse camera angles.
  for (const [x, z, yaw, count] of [
    [-8.85, 0, Math.PI / 2, 10],
    [8.85, 0, -Math.PI / 2, 10],
    [0, 6.6, Math.PI, 19],
  ]) {
    const stand = group(g, x, 0, z)
    stand.rotation.y = yaw
    const width = count * 0.75
    for (let row = 0; row < 2; row++) {
      const y = 0.42 + row * 0.53
      box(stand, '#11194d', 0, y / 2, -row * 0.75, width, y, 0.76)
      box(stand, row ? '!#ff55b9' : '!#36dcff', 0, y - 0.09, 0.39 - row * 0.75, width, 0.07, 0.045)
      for (let j = 0; j < count; j++) {
        const px = (j - (count - 1) / 2) * 0.75
        const hue = palette[(j + row * 3) % 4]
        soft(stand, hue, px, y + 0.19, -row * 0.75, 0.47, 0.42, 0.42)
        ball(
          stand,
          [skin, '#a8563b', '#ffce94'][(j + row) % 3],
          px,
          y + 0.5,
          -row * 0.75,
          0.44,
          0.47,
          0.43,
        )
        ball(stand, dark, px, y + 0.61, -row * 0.75 - 0.04, 0.47, 0.32, 0.45)
        for (const side of [-1, 1])
          ball(stand, dark, px + side * 0.086, y + 0.5, 0.2 - row * 0.75, 0.046, 0.069, 0.03)
      }
    }
    for (const mesh of [...stand.children]) g.attach(mesh)
    g.remove(stand)
  }
  for (const side of [-1, 1]) {
    for (const z of [-5.25, 5.25]) {
      const x = side * 8.9
      box(g, '#0e144d', x, 1.35, z, 0.52, 3.4, 0.52)
      for (let k = 0; k < 6; k++)
        box(g, k % 2 ? '!#ff59c9' : '!#5ce9ff', x, 0.3 + k * 0.48, z, 0.57, 0.13, 0.57)
      ball(g, '!#fff0ab', x, 3.16, z, 0.5, 0.5, 0.5)
    }
  }
  // The skyline sits beyond the audience so the opening orbit never crosses it.
  for (let i = 0; i < 42; i++) {
    const a = (2 * Math.PI * i) / 42
    const tower = group(g, 16 * Math.sin(a), -1, 16 * Math.cos(a))
    tower.rotation.y = a + Math.PI
    const height = 2.8 + ((i * 17) % 11) * 0.39
    box(tower, i % 2 ? '#151c60' : '#242576', 0, height / 2, 0, 2.1, height, 1.5)
    box(tower, '#161d56', 0, height, 0, 2.14, 0.08, 1.54)
    box(tower, i % 3 ? '!#3e7be0' : '!#c949a8', 0, height + 0.04, 0.72, 2.12, 0.05, 0.08)
    for (let level = 1; level < height - 0.4; level += 0.58) {
      for (const col of [-0.65, 0, 0.65])
        if ((i + Math.round(level * 4) + Math.round(col * 3)) % 3)
          box(tower, i % 4 ? '!#547bdd' : '!#ffbf6a', col, level, 0.76, 0.35, 0.21, 0.03)
    }
    for (const mesh of [...tower.children]) g.attach(mesh)
    g.remove(tower)
  }
  batch(g)
  const beamGeo = new T.ConeGeometry(1.45, 8.2, 14, 1, true)
  const beamMat = new T.MeshBasicMaterial({
    color: '#8be9ff',
    transparent: true,
    opacity: 0.085,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const beams = [
    [-5.1, -3.5],
    [5.1, -3.5],
    [-4.4, 2.6],
    [4.4, 2.6],
  ].map(([bx, bz]) => {
    const pivot = group(g, bx, 7.6, bz)
    const cone = new T.Mesh(beamGeo, beamMat)
    cone.position.y = -4.1
    pivot.add(cone)
    return pivot
  })
  const resultSpot = group(parent, 0, 0.05, 2.55)
  const resultRingMat = new T.MeshBasicMaterial({ color: '#ffbb1b' })
  const resultRing = new T.Mesh(new T.TorusGeometry(1.42, 0.11, 8, 28), resultRingMat)
  resultRing.rotation.x = Math.PI / 2
  resultRing.position.y = 0.06
  resultSpot.add(resultRing)
  ball(resultSpot, '#151c5e', 0, 0, 0, 2.75, 0.12, 2.75)
  const resultBeam = new T.Mesh(
    new T.ConeGeometry(1.7, 7.4, 16, 1, true),
    new T.MeshBasicMaterial({
      color: '#ffe570',
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  resultBeam.position.y = 3.7
  resultSpot.add(resultBeam)
  resultSpot.visible = false
  const tv = buildHost(parent, 0, 1.35, -3.95)
  tv.tv.rotation.x = -0.35
  return { g, hatches, tv, crowd, sections, beams, diorama: tableCity(g), resultSpot, resultRingMat }
}

function ceremony(world) {
  const set = group(world)
  const fixed = group(set)
  soft(fixed, '#131449', 0, -0.26, 0, 8.8, 0.52, 3.8)
  box(fixed, '!#37deff', 0, -0.19, 1.88, 8.2, 0.065, 0.09)
  for (let row = 0; row < 3; row++) {
    for (const side of [-1, 1]) {
      const x = (4.6 - row * 0.28) * side
      box(fixed, '#201453', x, 2.38, -2.8, 0.22, 5.1, 0.24).rotation.z = side * -0.22
      box(fixed, row === 1 ? '!#ff5db9' : '!#58c2ff', x, 2.38, -2.65, 0.085, 5.08, 0.06).rotation.z =
        side * -0.22
    }
  }
  for (let i = -8; i <= 8; i++) ball(fixed, '!#fff59b', i * 0.45, 0.08, -1.7, 0.15, 0.15, 0.15)
  batch(fixed)
  const eq = []
  for (let i = -8; i <= 8; i++)
    eq.push(box(set, '!#9f68ff', i * 0.45, 0.93, -3, 0.18, 1.25 + 0.5 * Math.cos(i), 0.18))
  const galaBeamGeo = new T.ConeGeometry(1.45, 7.4, 14, 1, true)
  const beams = ['#ffe36b', '#ff6bd6'].map((c, idx) => {
    const pivot = group(set, idx ? 3.5 : -3.5, 6.2, -1.6)
    const cone = new T.Mesh(
      galaBeamGeo,
      new T.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity: 0.11,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
    cone.position.y = -3.7
    pivot.add(cone)
    return pivot
  })
  const crown = group(set, 0, 4.3, 0)
  const crownBand = shape(crown, new T.TorusGeometry(0.42, 0.065, 8, 22), '!#ffe751', 0, 0, 0)
  crownBand.rotation.x = Math.PI / 2
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    box(crown, '!#ffd22b', Math.cos(a) * 0.36, 0.16, Math.sin(a) * 0.36, 0.14, 0.24, 0.14)
    ball(crown, '!#ff4778', Math.cos(a) * 0.36, 0.3, Math.sin(a) * 0.36, 0.12, 0.12, 0.12)
  }
  const confetti = Array.from({ length: 34 }, (_, i) => {
    const c = box(
      set,
      '!' + palette[i % 4],
      ((i * 1.73) % 8.4) - 4.2,
      (i * 0.57) % 5.4,
      ((i * 1.19) % 3.2) - 1.6,
      0.13,
      0.03,
      0.2,
    )
    c.userData = { speed: 0.75 + (i % 5) * 0.22, sway: i * 0.9, spin: 2.2 + (i % 4) }
    return c
  })
  const blocks = Array.from({ length: 4 }, (_, i) => {
    const stand = group(set)
    const pillar = soft(stand, '#292297', 0, 0.5, 0, 1.98, 1, 1.9)
    const cap = soft(stand, i ? '#6a8ce9' : '#ffb215', 0, 0.9, 0, 2.08, 0.18, 2.02)
    const trim = box(stand, i ? '!#68f3ff' : '!#fff07a', 0, 0.74, 0.98, 1.88, 0.055, 0.04)
    const emblem = group(stand, 0, 0.4, 0.98)
    if (!i) {
      for (const dx of [-0.36, 0, 0.36])
        box(emblem, '!#ffe751', dx, 0, 0, 0.18, 0.18, 0.04).rotation.z = Math.PI / 4
    } else {
      box(emblem, '!#8ee8ff', 0, 0, 0, 0.78, 0.06, 0.04)
    }
    return { stand, pillar, cap, trim, emblem }
  })
  return { set, blocks, eq, beams, crown, confetti }
}

function ghostAvatar(p) {
  const m = character(p)
  const ghostTint = new T.Color('#aef7ff')
  const ghostMats = []
  m.root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return
    const mat = obj.material.clone()
    mat.transparent = true
    mat.opacity = 0.58
    mat.depthWrite = true
    if (mat.color) mat.color.lerp(ghostTint, 0.28)
    if ('emissive' in mat) {
      mat.emissive.set(palette[p.color])
      mat.emissiveIntensity = 0.32
    }
    obj.material = mat
    ghostMats.push(mat)
  })
  m.shade.visible = false
  m.carried.visible = false
  m.aimArrow.visible = false
  m.stunStars.visible = false
  const ringMat = new T.MeshBasicMaterial({
    color: palette[p.color],
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  })
  const ringGeo = new T.TorusGeometry(0.62, 0.06, 6, 22)
  const groundRing = new T.Mesh(ringGeo, ringMat)
  groundRing.rotation.x = Math.PI / 2
  groundRing.position.y = 0.05
  groundRing.userData.disposable = true
  m.root.add(groundRing)
  m.root.visible = false
  return { ...m, ghostMats, ringMat, groundRing }
}

export function init(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio))
  const world = scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 120)
  const hostWorld = scene(),
    hostCam = new T.PerspectiveCamera(32, 1, 0.1, 20),
    quizHost = buildHost(hostWorld, 0, 0.2, 0)
  const gala = ceremony(world)
  const lobby = stage(world),
    town = group(world),
    cityRing = backdrop(town),
    arenas = [
      arenaStage(town, 0),
      arenaStage(town, 1),
      arenaStage(town, 2),
      arenaStage(town, 3),
      arenaStage(town, 4),
    ]
  const people = new Map(),
    ghosts = new Map(),
    dropMap = new Map(),
    point = new T.Vector3(),
    raycaster = new T.Raycaster(),
    groundPlane = new T.Plane(new T.Vector3(0, 1, 0), 0),
    facadePlane = new T.Plane(new T.Vector3(0, 0, 1), -0.25),
    ndc = new T.Vector2(),
    pickHit = new T.Vector3(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20),
    camPos = new T.Vector3(0, 12.2, 13.8),
    camLook = new T.Vector3(0, 0.7, 0),
    targetPos = new T.Vector3(),
    targetLook = new T.Vector3()
  const fxRingGeo = new T.TorusGeometry(0.95, 0.085, 6, 24)
  const ghostFxPool = Array.from({ length: 6 }, () => {
    const mat = new T.MeshBasicMaterial({ color: '#6ff7ff', transparent: true, opacity: 0.85 })
    const mesh = new T.Mesh(fxRingGeo, mat)
    mesh.rotation.x = Math.PI / 2
    mesh.visible = false
    world.add(mesh)
    return { mesh, mat }
  })
  let w = 0,
    h = 0,
    lastTime = 0,
    lastCamPhase = '',
    lastGame = null,
    camFov = 36,
    lobbyFrame = { ox: 0, oy: 0, zoom: 1 }

  function render(s, t, left, watch, meta = {}) {
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth
      h = canvas.clientHeight
      if (!w || !h) return []
      renderer.setSize(w, h, false)
    }
    const dt = lastTime ? clamp(t - lastTime, 0.001, 0.05) : 0.016
    lastTime = t
    const sinceSec = (meta.sinceState ?? 0) / 1000
    const smoothAlpha = clamp(1 - Math.exp(-18 * dt), 0, 1)

    const fall = s.phase === 'reveal' && left < 2300
    const portrait = s.phase === 'question' || (s.phase === 'reveal' && !fall)
    const travelRatio = s.phase === 'travel' ? clamp(1 - left / 2000, 0, 1) : 1
    const inStudio =
      s.phase === 'lobby' ||
      s.phase === 'intro' ||
      s.phase === 'draw' ||
      s.phase === 'result' ||
      fall ||
      (s.phase === 'travel' && travelRatio < 0.5) ||
      s.game == null
    const final = s.phase === 'final'
    const layout = final ? podiumLayout(s.players) : []

    gala.set.visible = final
    if (final) {
      gala.blocks.forEach((b, index) => {
        const seat = layout[index]
        b.stand.visible = !!seat
        if (!seat) return
        b.stand.position.x = seat.x
        const ph = Math.max(0.24, seat.height - 0.18)
        b.pillar.scale.set(1.98, ph, 1.9)
        b.pillar.position.y = ph / 2
        b.cap.position.y = seat.height - 0.09
        b.trim.position.y = seat.height - 0.25
        b.emblem.position.y = Math.min(ph * 0.52, Math.max(0.28, seat.height - 0.52))
      })
      gala.eq.forEach((bar, i) => (bar.scale.y = 0.8 + 0.42 * Math.sin(t * 5 + i * 0.55)))
      gala.beams.forEach((b, i) => (b.rotation.z = Math.sin(t * 1.3 + i * 1.9) * 0.34))
      if (layout[0]) {
        gala.crown.visible = true
        gala.crown.position.set(layout[0].x, layout[0].height + 2.54 + Math.sin(t * 3.2) * 0.06, 0)
        gala.crown.rotation.y = t * 1.4
      } else gala.crown.visible = false
      gala.confetti.forEach((c, i) => {
        const fallY = 5.4 - ((t * c.userData.speed + i * 0.45) % 5.6)
        c.position.y = fallY
        c.position.x += Math.sin(t * 2 + c.userData.sway) * 0.004
        c.rotation.set(t * c.userData.spin, t * 1.8, Math.sin(t * 3 + i) * 0.8)
      })
    }

    lobby.g.visible = lobby.tv.tv.visible = lobby.crowd.visible = !final && inStudio
    lobby.resultSpot.visible = lobby.g.visible && s.phase === 'result' && !!s.winner
    if (lobby.resultSpot.visible) {
      const winnerPlayer = s.players.find((p) => p.id === s.winner)
      if (winnerPlayer) lobby.resultRingMat.color.set(palette[winnerPlayer.color])
    }
    town.visible = !final && !inStudio
    const pointerGame = town.visible && (s.game === 11 || s.game === 13)
    const sweeper = s.game === 3
    if (town.visible) {
      lastGame = s.game
      arenas[s.game] ??= arenaStage(town, s.game)
      cityRing.g.visible = s.game !== 4 && s.game !== 3 && !pointerGame
      arenas.forEach((a, idx) => (a.g.visible = s.game === idx))
      if (cityRing.g.visible) {
        cityRing.vehicles.forEach((car) => {
          car.position.x = ((((car.userData.base + car.userData.speed * t + 20) % 40) + 40) % 40) - 20
        })
      }
    }

    if (lobby.g.visible) {
      lobby.sections.forEach((section, i) => {
        const cheering = s.phase === 'reveal' || s.phase === 'draw' || s.phase === 'result'
        section.position.y = cheering
          ? 0.22 * Math.max(0, Math.sin(t * 6 - i * 0.85))
          : 0.028 * Math.sin(t * 2 + i)
      })
      lobby.beams.forEach((b, i) => {
        b.rotation.z = Math.sin(t * 1.15 + i * 1.4) * 0.28
        b.rotation.x = Math.cos(t * 0.9 + i) * 0.12
      })
      lobby.diorama.wheel.rotation.z = t * 0.52
      lobby.diorama.radar.rotation.y = t * 2.1
      lobby.diorama.rotor.rotation.y = t * 9.5
      lobby.diorama.miniArm.rotation.y = t * 1.4
      lobby.diorama.loopCars.forEach((car) => {
        const pos = avenue(t * 0.96 + car.userData.phase)
        car.position.set(pos.x, 0.158, pos.z)
        car.rotation.y = pos.yaw
      })
      const lh = s.phase === 'lobby' ? s.lobbyHost : null
      const rig = lobby.tv
      const pushed = lh?.pushed > 0 ? Math.max(0, lh.pushed - sinceSec) : 0
      const dancing = !pushed && lh?.dance > 0 ? Math.max(0, lh.dance - sinceSec) : 0
      rig.eyesNormal.visible = false
      rig.eyesWide.visible = false
      rig.eyesCross.visible = false
      rig.mouthOpen.visible = false
      rig.mouthWry.visible = false
      if (pushed > 0) {
        const u = clamp(1 - pushed / 1.6, 0, 1)
        const spin = 1 - Math.pow(1 - u, 3)
        rig.glowMat.color.set('#6688ff')
        rig.eyesHappy.visible = false
        rig.eyesSad.visible = true
        rig.mouthSmile.visible = false
        rig.mouthSad.visible = true
        rig.sweat.visible = true
        rig.sweat.position.y = 0.32 - ((t * 2) % 0.35) * 0.45
        rig.tv.position.y = 1.48 + Math.sin(u * Math.PI) * 0.16
        rig.tv.rotation.y = Math.sin(t * 10) * 0.08
        rig.tv.rotation.z = Math.sin(t * 20) * 0.06
        rig.head.rotation.set(0.08, spin * Math.PI * 2, 0)
        rig.leftArm.rotation.set(-0.35, 0, -1.85 - Math.sin(t * 14) * 0.15)
        rig.rightArm.rotation.set(-0.35, 0, 1.85 + Math.sin(t * 14) * 0.15)
        rig.antennas.forEach((a, i) => (a.rotation.z = Math.sin(t * 18 + i) * 0.22))
      } else if (dancing > 0) {
        rig.glowMat.color.set('#22f2a8')
        rig.eyesHappy.visible = true
        rig.eyesSad.visible = false
        rig.mouthSmile.visible = true
        rig.mouthSad.visible = false
        rig.sweat.visible = false
        rig.tv.position.y = 1.48 + Math.abs(Math.sin(t * 9)) * 0.24
        rig.tv.rotation.y = Math.sin(t * 4.5) * 0.42
        rig.tv.rotation.z = Math.sin(t * 4.5) * 0.16
        rig.head.rotation.set(0, 0, -Math.sin(t * 4.5) * 0.14)
        rig.leftArm.rotation.set(Math.sin(t * 9) * 0.35, 0, -1.25 + Math.sin(t * 4.5) * 0.55)
        rig.rightArm.rotation.set(-Math.sin(t * 9) * 0.35, 0, 1.25 + Math.sin(t * 4.5) * 0.55)
        rig.antennas.forEach((a, i) => (a.rotation.z = Math.sin(t * 11 + i * 2) * 0.25))
      } else {
        rig.glowMat.color.set('#58eaff')
        rig.eyesHappy.visible = true
        rig.eyesSad.visible = false
        rig.mouthSmile.visible = true
        rig.mouthSad.visible = false
        rig.sweat.visible = false
        rig.tv.position.y = 1.48 + Math.sin(t * 3) * 0.07
        rig.tv.rotation.y = Math.sin(t * 2) * 0.17
        rig.tv.rotation.z = 0
        rig.head.rotation.set(0, 0, 0)
        rig.leftArm.rotation.set(0.1, 0, -0.25 + Math.sin(t * 2.2) * 0.06)
        rig.rightArm.rotation.set(0.1, 0, 0.25 - Math.sin(t * 2.2) * 0.06)
        rig.antennas.forEach((a, i) => (a.rotation.z = Math.sin(t * 4 + i * 1.5) * 0.08))
      }
    }

    const elapsedFall = fall ? Math.max(0, (2300 - left) / 1000) : 0
    lobby.hatches.forEach((hatch, i) => {
      hatch.group.visible = lobby.g.visible && s.phase !== 'result'
      const opening = fall && s.players.some((p) => !p.active && p.color === i)
      let angle = 0
      let rattle = 0
      if (opening) {
        if (elapsedFall < 0.08) rattle = Math.sin(t * 58) * 0.045
        else {
          const swing = clamp((elapsedFall - 0.08) / 0.28, 0, 1)
          const ease = 1 - Math.pow(1 - swing, 3)
          angle = 1.52 * ease
        }
      }
      hatch.left.rotation.z = -angle + rattle
      hatch.right.rotation.z = angle - rattle
    })

    const topViewportH = fall ? Math.max(1, Math.round(h * 0.81)) : h
    const activeAspect = w / topViewportH
    const zoom = Math.max(1, 1.56 / activeAspect)
    let targetFov = 36
    const camStageKey = final
      ? 'final'
      : s.phase === 'result' && s.winner
        ? 'result-winner'
        : inStudio
          ? s.phase === 'draw' || s.phase === 'travel'
            ? 'studio-zoom'
            : 'studio'
          : 'arena'

    let ox = 0,
      oy = 0
    if (s.phase === 'lobby') {
      const ar = meta.asideRect
      if (ar && ar.left > w * 0.45) {
        const openW = ar.left
        ox = (w - openW) / 2
        oy = 0
        lobbyFrame = { ox, oy, zoom: Math.max(1.12, 1.56 / Math.max(0.5, openW / h)) }
      } else if (ar && ar.top > h * 0.35) {
        const openH = ar.top
        ox = 0
        oy = (h - openH) / 2
        lobbyFrame = { ox, oy, zoom: Math.max(1.12, 1.56 / Math.max(0.5, w / openH)) }
      } else {
        ox = w * 0.1575
        oy = 0
        lobbyFrame = { ox, oy, zoom: Math.max(1.12, 1.56 / Math.max(0.5, (w * 0.685) / h)) }
      }
    }

    let crossyFocusZ = 0
    if (s.phase === 'intro') {
      const introProgress = clamp(1 - left / Math.max(1, s.end - s.start), 0, 1)
      const u = clamp(introProgress / 0.12, 0, 1)
      const e = u * u * (3 - 2 * u)
      ox = lobbyFrame.ox * (1 - e)
      oy = lobbyFrame.oy * (1 - e)
      const introZoom = lobbyFrame.zoom + (zoom - lobbyFrame.zoom) * e
      const path = studioFlight(introProgress, introZoom)
      targetPos.set(path.x, path.y, path.z)
      targetLook.set(0, path.focus, 0)
    } else if (final) {
      targetPos.set(0, 4.45, Math.max(10.2, 14.4 / activeAspect))
      targetLook.set(0, 2.1, 0)
    } else if (s.phase === 'result' && s.winner) {
      targetPos.set(0, 4.15 * zoom, 8.2 * zoom)
      targetLook.set(0, 0.82, 2.3)
      targetFov = 35
    } else if (s.phase === 'draw') {
      targetPos.set(Math.sin(t * 0.75) * 1.15, 5.1 * zoom, 6.0 * zoom)
      targetLook.set(0, 1.32, 0)
      targetFov = 34
    } else if (s.phase === 'travel') {
      if (travelRatio < 0.5) {
        const u = travelRatio * 2
        const e = u * u * u
        targetPos.set(
          Math.sin(t * 0.75) * 1.15 * (1 - e),
          (5.1 - 3.35 * e) * zoom,
          (6.0 - 4.7 * e) * zoom,
        )
        targetLook.set(0, 1.32 - 0.15 * e, 0)
        targetFov = 34 + 14 * e
      } else {
        const u = (travelRatio - 0.5) * 2
        const e = 1 - Math.pow(1 - u, 3)
        targetPos.set((1 - e) * 4.2, (22 - 6 * e) * zoom, (21 - 11 * e) * zoom)
        targetLook.set(0, 0, 0.45)
        targetFov = 46 - 10 * e
      }
    } else if (inStudio) {
      const studioZoom = s.phase === 'lobby' ? lobbyFrame.zoom : zoom
      targetPos.set(0, 12.2 * studioZoom, 13.8 * studioZoom)
      targetLook.set(0, 0.7, 0)
    } else if (s.game === 4) {
      const local = s.players.find((p) => p.id === meta.myId)
      const followed = s.phase === 'play' && s.players.find((p) => p.id === watch && p.active)
      const leader = s.players
        .filter((p) => p.active)
        .reduce((best, p) => (!best || (p.progress || 0) > (best.progress || 0) ? p : best), null)
      const focus = followed || (local?.active ? local : leader) || local
      const fx = focus ? focus.x * 0.28 : 0
      const fz = focus ? focus.z : 0
      crossyFocusZ = fz
      targetPos.set(fx, 13.4 * zoom, fz + 10.6 * zoom)
      targetLook.set(fx, 0, fz - 3.6)
    } else if (s.game === 13) {
      targetPos.set(0, 4.4, 18.6 * zoom)
      targetLook.set(0, 4.35, 0)
    } else {
      const followed = s.phase === 'play' && s.players.find((p) => p.id === watch && p.active)
      if (followed && !pointerGame) {
        targetPos.set(followed.x, 10 * zoom, followed.z + 7 * zoom)
        targetLook.set(followed.x, 0, followed.z)
      } else {
        targetPos.set(0, 16 * zoom, 10 * zoom)
        targetLook.set(0, 0, 0.45)
      }
    }

    const snapCamera =
      s.phase === 'intro' ||
      !lastCamPhase ||
      final ||
      lastCamPhase === 'final' ||
      (lastCamPhase === 'studio-zoom' && camStageKey === 'arena') ||
      (lastCamPhase !== camStageKey && s.phase === 'lobby')
    lastCamPhase = camStageKey
    if (snapCamera) {
      camPos.copy(targetPos)
      camLook.copy(targetLook)
      camFov = targetFov
    } else {
      const camAlpha = clamp(1 - Math.exp(-10 * dt), 0, 1)
      camPos.lerp(targetPos, camAlpha)
      camLook.lerp(targetLook, camAlpha)
      camFov += (targetFov - camFov) * camAlpha
    }
    camera.fov = camFov
    camera.aspect = activeAspect
    if (Math.abs(ox) > 0.5 || Math.abs(oy) > 0.5) camera.setViewOffset(w, h, ox, oy, w, h)
    else camera.clearViewOffset()
    camera.updateProjectionMatrix()
    camera.position.copy(camPos)
    camera.lookAt(camLook)
    camera.updateMatrixWorld()
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert()

    for (const [id, p] of people)
      if (!s.players.some((q) => q.id === id && p.signature === signature(q))) {
        p.root.removeFromParent()
        p.root.traverse((m) => {
          if (m.userData.disposable) m.geometry.dispose()
        })
        people.delete(id)
      }

    const labels = []
    renderer.setScissorTest(false)
    renderer.clear()
    const facesH = meta.facesRect
      ? Math.round((meta.facesRect.height / (canvas.clientHeight || h)) * h)
      : Math.round(h * 0.52)
    const losers = s.phase === 'result' && s.winner ? s.players.filter((q) => q.id !== s.winner) : null

    for (const [i, p] of s.players.entries()) {
      if (!people.has(p.id))
        people.set(p.id, {
          ...character(p),
          portrait: scene(),
          signature: signature(p),
          yaw: 0,
          wasActive: false,
          dropTimer: 0,
        })
      const m = people.get(p.id),
        root = m.root
      if (s.phase === 'play') {
        if (p.active) {
          m.wasActive = true
          m.dropTimer = 0
        } else if (m.wasActive) {
          m.dropTimer += dt
        }
      } else {
        m.wasActive = false
        m.dropTimer = 0
      }

      const rank = layout.findIndex((row) => row.id === p.id)
      const studioDropped = s.phase === 'reveal' && !p.active ? Math.max(0, 2.3 - left / 1000) : 0
      const arenaDropped = s.phase === 'play' && !p.active && m.wasActive ? m.dropTimer : 0
      const dropped = studioDropped || arenaDropped
      const expr = arenaDropped > 0 ? 'shock' : expressionFor(p, s, left, rank)
      applyExpression(m, expr, t, i, dropped)

      m.carried.visible = !!(p.ball && s.game === 0 && s.phase === 'play' && p.active)
      m.aimArrow.visible = m.carried.visible
      m.stunStars.visible = (p.stun || 0) > 0 && s.phase === 'play' && !portrait
      if (m.stunStars.visible) m.stunStars.rotation.y = t * 7.5
      const moving = p.moving && ['lobby', 'play'].includes(s.phase) && p.active && !(p.stun > 0)
      const stride = moving ? Math.sin(t * 14) * 0.62 : 0
      // Visual spring only. The server owns jump height and hit detection.
      const liveBody = !portrait && p.active && (s.phase === 'play' || s.phase === 'lobby')
      const airborne = liveBody && p.y > 0.04
      if (airborne) m.landing = 0
      else if (liveBody && m.airborne) m.landing = t
      m.airborne = airborne
      const age = t - (m.landing ?? -1)
      const squash =
        liveBody && m.landing > 0 && age < 0.26 ? 0.19 * Math.sin((Math.PI * age) / 0.26) : 0
      const sy = 1 - squash + (airborne ? Math.min(0.1, Math.abs(p.vy || 0) * 0.02) : 0)
      m.body.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy))
      const tuck = airborne ? Math.min(1, p.y * 1.6) : 0
      m.legs[0].rotation.x = stride + 0.95 * tuck
      m.legs[1].rotation.x = -stride - 0.55 * tuck
      const reach = liveBody ? pushReach(p, sinceSec) : 0
      m.arms.forEach((arm, j) => {
        const sign = j ? 1 : -1
        // The hands rest below their shoulders. Negative pitch extends them along local +Z.
        arm.rotation.x = sign * stride * (1 - reach) - reach * 1.7
        arm.position.z = reach * 0.19
        arm.rotation.z =
          sign *
          (1 - reach) *
          (dropped || s.winner === p.id || (final && rank === 0)
            ? 2.45
            : expr === 'panic'
              ? 1.85 + Math.sin(t * 14 + j) * 0.2
              : portrait && s.phase === 'reveal'
                ? p.active
                  ? 2.45 + Math.sin(10 * t) * 0.15
                  : 1.04
                : 0.2)
        if (portrait && s.phase === 'question') {
          arm.rotation.x = p.locked
            ? -1.24
            : expr === 'panic'
              ? -1.6 + Math.sin(t * 16 + j) * 0.18
              : -0.42 + Math.sin(7 * t + i + j) * 0.11
        }
        if (m.carried.visible && j === 1) arm.rotation.x = -2.3
      })
      if (s.phase === 'play' && s.game === 4) {
        if (p.hopAt != null && p.hopAt >= 0 && p.hopAt !== m.lastHop) {
          m.lastHop = p.hopAt
          m.hopTimer = 0.13
        }
        m.hopTimer = Math.max(0, (m.hopTimer || 0) - dt)
      } else {
        m.lastHop = -1
        m.hopTimer = 0
      }
      const hopArc = m.hopTimer > 0 ? Math.sin((1 - m.hopTimer / 0.13) * Math.PI) * 0.68 : 0
      m.body.position.y =
        0.025 * Math.sin(t * 3 + i) +
        Math.abs(stride) * 0.115 +
        hopArc +
        (expr === 'panic' ? Math.abs(Math.sin(t * 12 + i)) * 0.045 : 0)
      m.body.rotation.z = dropped
        ? Math.sin(dropped * 11) * 0.45
        : (p.stun || 0) > 0
          ? Math.sin(t * 14) * 0.16
          : p.shield > 0.65 && s.game !== 0
            ? Math.sin(t * 26) * 0.22
            : expr === 'panic'
              ? Math.sin(t * 18 + i) * 0.06
              : 0
      if (s.winner === p.id || (final && rank === 0))
        m.body.position.y += Math.abs(Math.sin(t * (5.5 + i * 0.32))) * 0.28
      m.body.rotation.x =
        arenaDropped > 0
          ? arenaDropped * (s.game === 1 || sweeper ? 2.4 : -1.8)
          : p.action === 'dive' && p.cool > 0.72
            ? 1.08
            : expr === 'sad'
              ? 0.1
              : 0
      m.body.rotation.x += 0.13 * reach
      m.head.rotation.z =
        Math.sin(t * 2 + i) * 0.047 +
        ((p.stun || 0) > 0 && !portrait
          ? Math.sin(t * 10) * 0.22
          : expr === 'shock' && portrait
            ? 0.24
            : expr === 'think'
              ? Math.sin(t * 1.5 + i) * 0.09
              : 0)
      m.head.rotation.x =
        expr === 'shock' && portrait
          ? 0.17
          : expr === 'sad'
            ? 0.2
            : expr === 'locked'
              ? Math.sin(t * 4) * 0.06
              : 0
      m.head.rotation.y = portrait ? Math.sin(t * (expr === 'panic' ? 6 : 1.8) + i) * 0.135 : 0

      if (portrait) {
        if (root.parent !== m.portrait) m.portrait.add(root)
        m.last = 'portrait'
        root.visible = true
        root.position.set(0, -studioDropped * studioDropped * 3, 0)
        root.rotation.y = 0
        root.scale.setScalar(1)
        const width = w / s.players.length,
          ratio = width / Math.max(1, facesH),
          scale = Math.max(0.94, 0.82 / ratio)
        cam.top = scale
        cam.bottom = -scale
        cam.left = -scale * ratio
        cam.right = scale * ratio
        cam.updateProjectionMatrix()
        cam.position.set(0, 1.39, 5)
        renderer.setScissorTest(true)
        const sy = Math.max(0, h - facesH)
        renderer.setScissor(i * width, sy, width, facesH)
        renderer.setViewport(i * width, sy, width, facesH)
        renderer.render(m.portrait, cam)
      } else {
        if (root.parent !== world) world.add(root)
        const fallVisible =
          s.phase === 'play'
            ? s.game === 1 || sweeper || s.game === 4
              ? arenaDropped < 0.85
              : arenaDropped < 0.5
            : studioDropped < 0.92
        root.visible =
          !pointerGame &&
          (final || inStudio || p.active || m.wasActive) &&
          fallVisible &&
          s.phase !== 'draw' &&
          !(s.phase === 'travel' && inStudio)
        const parade = ['final', 'result'].includes(s.phase)
        const seat = layout.find((row) => row.id === p.id)
        const predX =
          s.phase === 'play' && s.game === 4
            ? p.x
            : (s.phase === 'play' && p.active) || s.phase === 'lobby'
              ? clamp(p.x + ((p.moving ? p.dx * 5 : 0) + (p.vx || 0)) * sinceSec * 0.45, -7.13, 7.13)
              : p.x
        const predZ =
          s.phase === 'play' && s.game === 4
            ? p.z
            : (s.phase === 'play' && p.active) || s.phase === 'lobby'
              ? clamp(p.z + ((p.moving ? p.dz * 5 : 0) + (p.vz || 0)) * sinceSec * 0.45, -4.14, 4.14)
              : p.z
        const isResultWinner = s.phase === 'result' && s.winner === p.id
        const resultOther = s.phase === 'result' && !!s.winner && !isResultWinner
        const loserIdx = resultOther ? losers.findIndex((q) => q.id === p.id) : -1
        const x = seat
          ? seat.x
          : isResultWinner
            ? 0
            : resultOther
              ? (loserIdx % 2 ? 1 : -1) * (4.4 + Math.floor(loserIdx / 2) * 1.4)
              : parade
                ? (i - (s.players.length - 1) / 2) * 2.65
                : predX
        const z = seat ? 0 : isResultWinner ? 2.55 : resultOther ? -2.7 : parade ? 1.55 : predZ
        const y = seat ? seat.height : isResultWinner ? 0.14 : parade ? 0 : p.y
        const targetYaw = parade ? 0 : Math.atan2(p.dx, p.dz)

        if (!m.last || m.last !== s.phase || parade || final) {
          root.position.set(x, y, z)
          m.yaw = targetYaw
          m.last = s.phase
        } else if (p.active || s.phase === 'lobby') {
          const moveAlpha = s.game === 4 ? clamp(1 - Math.exp(-28 * dt), 0, 1) : smoothAlpha
          root.position.lerp(point.set(x, y, z), moveAlpha)
          const diff = Math.atan2(Math.sin(targetYaw - m.yaw), Math.cos(targetYaw - m.yaw))
          m.yaw += diff * moveAlpha
        }
        if (studioDropped > 0.12) {
          const ft = studioDropped - 0.12
          root.position.y = -11 * ft * ft
        } else if (arenaDropped > 0) {
          if (s.game === 4 && p.fallType === 'car') {
            root.position.x += (p.vx || 8) * dt * 0.7
            root.position.y = Math.max(0, 3.2 * arenaDropped - 9 * arenaDropped * arenaDropped)
          } else {
            root.position.y =
              s.game === 1 || sweeper || s.game === 4
                ? -12.5 * arenaDropped * arenaDropped
                : Math.max(0, 1.5 * arenaDropped - 5.5 * arenaDropped * arenaDropped)
          }
        }
        root.scale.setScalar(final ? 1 : inStudio ? 1.17 : 0.86)
        root.rotation.y = m.yaw
        m.shade.visible = p.y < 0.14 && !dropped
        if (
          root.visible &&
          studioDropped < 0.25 &&
          arenaDropped < 0.25 &&
          s.phase !== 'draw' &&
          !(s.phase === 'travel' && inStudio)
        ) {
          point.copy(root.position)
          point.y += final ? (rank === 0 ? 3.04 : 2.68) : inStudio ? 2.94 : 2.16
          point.project(camera)
          labels.push({
            id: p.id,
            x: ((point.x + 1) * w) / 2,
            y: ((1 - point.y) * topViewportH) / 2,
          })
        }
      }
    }

    for (const [id, g] of ghosts)
      if (!s.players.some((q) => q.id === id && g.signature === signature(q))) {
        g.root.removeFromParent()
        g.root.traverse((obj) => {
          if (obj.userData?.disposable && obj.geometry) obj.geometry.dispose()
        })
        for (const mat of g.ghostMats) mat.dispose()
        g.ringMat.dispose()
        ghosts.delete(id)
      }

    for (const [i, p] of s.players.entries()) {
      if (p.bot) continue
      if (!ghosts.has(p.id)) {
        const gRig = {
          ...ghostAvatar(p),
          signature: signature(p),
          yaw: 0,
          placed: false,
          followId: null,
        }
        world.add(gRig.root)
        ghosts.set(p.id, gRig)
      }
      const gRig = ghosts.get(p.id)
      const gData = p.ghost
      const isMine = p.id === meta.myId
      const reveal = gData?.reveal || 0
      const showGhost =
        !pointerGame &&
        !portrait &&
        !inStudio &&
        !final &&
        s.phase === 'play' &&
        !p.active &&
        !!gData &&
        (isMine || reveal > 0)
      gRig.root.visible = showGhost
      if (!showGhost) {
        gRig.placed = false
        gRig.followId = null
        continue
      }
      const followed = gData.follow ? s.players.find((q) => q.id === gData.follow && q.active) : null
      const limitX = s.game === 4 ? 8 : 7.13
      const followSide = followed ? (followed.x > limitX - 1.7 ? -1.35 : 1.35) : 0
      const followX = followed ? clamp(followed.x + followSide, -limitX, limitX) : gData.x
      const followZ = followed
        ? s.game === 4
          ? clamp(followed.z, -96, 2)
          : clamp(followed.z - 0.25, -4.14, 4.14)
        : gData.z
      const targetX = followed ? followX : isMine && meta.ghostPointer ? meta.ghostPointer.x : gData.x
      const targetZ = followed ? followZ : isMine && meta.ghostPointer ? meta.ghostPointer.z : gData.z
      let speedFrac = 0
      if (!gRig.placed || (gData.follow && gRig.followId !== gData.follow)) {
        gRig.root.position.set(followed ? followX : gData.x, 0, followed ? followZ : gData.z)
        gRig.placed = true
      } else {
        const dx = targetX - gRig.root.position.x
        const dz = targetZ - gRig.root.position.z
        const distToTarget = Math.hypot(dx, dz)
        if (distToTarget > 0.03) {
          const step = Math.min(distToTarget, (followed ? 14 : isMine ? 10.5 : 16) * dt)
          gRig.root.position.x += (dx / distToTarget) * step
          gRig.root.position.z += (dz / distToTarget) * step
          const targetYaw = Math.atan2(dx, dz)
          const diff = Math.atan2(Math.sin(targetYaw - gRig.yaw), Math.cos(targetYaw - gRig.yaw))
          gRig.yaw += diff * clamp(1 - Math.exp(-14 * dt), 0, 1)
          speedFrac = clamp(distToTarget / 1.4, 0, 1)
        }
      }
      gRig.followId = gData.follow || null
      gRig.root.scale.setScalar(0.86)
      gRig.body.position.y = 0.42 + Math.sin(t * 4.4 + i) * 0.14
      gRig.body.rotation.y = gRig.yaw
      gRig.body.rotation.x = speedFrac * 0.24
      gRig.body.rotation.z = reveal > 0 ? Math.sin(t * 28) * 0.16 : Math.sin(t * 3 + i) * 0.05
      gRig.legs[0].rotation.x = 0.28 + Math.sin(t * 5 + i) * 0.12
      gRig.legs[1].rotation.x = 0.28 - Math.sin(t * 5 + i) * 0.12
      gRig.arms.forEach((arm, j) => {
        const sign = j ? 1 : -1
        arm.rotation.z = sign * (reveal > 0 ? 1.85 : 0.72 + Math.sin(t * 4 + j) * 0.12)
        arm.rotation.x = -0.35 - speedFrac * 0.35
      })
      applyExpression(gRig, reveal > 0 ? 'win' : 'effort', t, i, 0)
      if (p.reaction && p.reaction !== '🍅') {
        point.set(gRig.root.position.x, gRig.body.position.y + 2.05, gRig.root.position.z)
        point.project(camera)
        labels.push({
          id: 'ghost-react-' + p.id,
          x: ((point.x + 1) * w) / 2,
          y: ((1 - point.y) * topViewportH) / 2,
          kind: 'ghost-react',
          reaction: p.reaction,
          color: p.color,
        })
      }
      const ready = gData.cool <= 0 && (gData.charges === null || gData.charges > 0)
      const alphaScale = isMine ? (reveal > 0 ? 0.85 : 0.56) : clamp(reveal / 0.35, 0, 1) * 0.78
      for (const mat of gRig.ghostMats) mat.opacity = alphaScale
      gRig.groundRing.visible = isMine || reveal > 0
      gRig.ringMat.color.set(isMine ? (ready ? '#55f3ff' : '#96a0d1') : '#ffe252')
      gRig.ringMat.opacity = isMine ? (ready ? 0.72 : 0.32) : 0.65 * alphaScale
      const ringPulse = ready && isMine ? 1 + Math.sin(t * 6) * 0.08 : 1
      gRig.groundRing.scale.setScalar(ringPulse)
    }

    const activeFx =
      !pointerGame && !portrait && !inStudio && !final && s.phase === 'play'
        ? s.arena?.ghostFx || []
        : []
    ghostFxPool.forEach(({ mesh, mat }, idx) => {
      const fx = activeFx[idx]
      mesh.visible = !!fx
      if (!fx) return
      const frac = clamp(1 - (fx.ttl - sinceSec) / Math.max(0.01, fx.maxTtl || 0.65), 0, 1)
      mesh.position.set(fx.x, 0.09, fx.z)
      mesh.scale.setScalar(0.45 + frac * 2.15)
      mat.color.set(fx.mode === 'coin' ? '#ffd940' : '#6cf5ff')
      mat.opacity = (1 - frac) * 0.85
    })

    if (!portrait) {
      if (!final && town.visible && s.arena) {
        const a = s.arena,
          d = arenas[s.game]
        if (extras[s.game]) {
          extraCtx.myId = meta.myId
          extraCtx.dt = dt
          extraCtx.sinceSec = sinceSec
          extraCtx.aimPointer = meta.aimPointer || null
          extraCtx.aimSprayActive = Boolean(meta.aimSprayActive)
          extras[s.game].update(d.model, s, t, extraCtx)
        } else if (s.game === 4) {
          const lanes = a.lanes || []
          const camRow = Math.max(0, Math.round(-crossyFocusZ / 2))
          const startRow = Math.max(0, camRow - 5)
          d.crossyLanes.forEach((slotObj, idx) => {
            const lane = lanes[startRow + idx]
            slotObj.slot.visible = !!lane
            if (!lane) return
            slotObj.slot.position.set(0, 0, -lane.row * 2)
            slotObj.safe.visible = lane.type === 'safe'
            slotObj.road.visible = lane.type === 'road'
            slotObj.works.visible = lane.type === 'works'
            if (lane.type === 'safe') {
              slotObj.finish.visible = lane.row === a.maxRow
            } else if (lane.type === 'road') {
              slotObj.vehicles.forEach((vSlot, vIdx) => {
                const item = lane.items[vIdx]
                vSlot.holder.visible = !!item
                if (!item) return
                let px = item.x + (s.phase === 'play' ? lane.dir * lane.speed * sinceSec : 0)
                if (px > 12) px -= 24
                if (px < -12) px += 24
                vSlot.holder.position.set(px, 0, 0)
                vSlot.holder.rotation.y = lane.dir > 0 ? 0 : Math.PI
                for (const kind of ['car', 'van', 'truck']) {
                  vSlot.variants[kind].forEach((mesh, cIdx) => {
                    mesh.visible = kind === item.kind && cIdx === (item.color || 0) % 4
                  })
                }
              })
            } else if (lane.type === 'works') {
              slotObj.cranes.forEach((craneMesh, cIdx) => {
                const item = lane.items[cIdx]
                craneMesh.visible = !!item
                if (!item) return
                let px = item.x + (s.phase === 'play' ? lane.dir * lane.speed * sinceSec : 0)
                if (px > 12) px -= 24
                if (px < -12) px += 24
                craneMesh.position.set(px, 0.04 * Math.sin(t * 3 + lane.row + cIdx), 0)
                craneMesh.scale.set(item.len, 1, 1)
              })
            }
          })
        } else if (sweeper) {
          d.arm.position.y += ((a.turning ? -0.6 : 0.26) - d.arm.position.y) * smoothAlpha
          d.arm.rotation.y = -(a.angle + (s.phase === 'play' ? a.speed * sinceSec : 0))
          if (d.barge) {
            d.barge.position.y = -0.82 + Math.sin(t * 1.1) * 0.055
            d.barge.rotation.z = Math.sin(t * 0.85) * 0.022
            d.barge.rotation.x = Math.cos(t * 0.7) * 0.015
          }
          if (d.buoys) {
            d.buoys.forEach((b, idx) => {
              b.position.y = -0.8 + Math.sin(t * 2.1 + idx * 1.7) * 0.06
              b.rotation.z = Math.sin(t * 1.6 + idx * 1.3) * 0.09
            })
          }
          if (d.beacons) {
            const pulse = a.warning
              ? Math.sin(t * 18) > 0
                ? '#ff304d'
                : '#ffbe2e'
              : Math.sin(t * 3.2) > 0.25
                ? '#ffdd55'
                : '#c76818'
            d.beacons.forEach((b) => b.material.color.set(pulse))
          }
        } else if (s.game === 1) {
          d.beaconMat.color.set(s.phase === 'play' ? tileColors[a.target] : '#ff5fdc')
          const liveClosing = a.closing - sinceSec * 1000
          d.tiles.forEach((variants, i) =>
            variants.forEach((v, n) => {
              const danger = n !== a.target && s.phase === 'play'
              v.visible = n === a.tiles[i] && (!danger || !a.closed || liveClosing > -760)
              if (danger && a.closed) {
                const dropSec = Math.max(0, -liveClosing / 1000)
                v.position.y = -13 * dropSec * dropSec
                const tilt = Math.min(1, dropSec / 0.24)
                v.rotation.x = tilt * 1.15
                v.rotation.z = (i % 2 ? 1 : -1) * tilt * 0.42
              } else {
                v.position.y = 0
                v.rotation.x = 0
                v.rotation.z =
                  danger && !a.closed && liveClosing < 680 ? Math.sin(38 * t + i) * 0.046 : 0
              }
            }),
          )
        } else if (s.game === 0) {
          d.coins.forEach(({ group: c, starRing }, i) => {
            const item = a.coins[i]
            c.visible = !!item && !item.delay
            if (c.visible) {
              const age = Math.max(0, (a.elapsed || 0) - (item.born || 0) + sinceSec)
              const pop = age < 0.26 ? 1 - Math.pow(1 - age / 0.26, 3) : 1
              const bonus = item.value === 3 || a.overtime
              starRing.visible = bonus
              c.position.set(item.x, 0.44 + Math.sin(4 * t + i) * 0.08, item.z)
              c.rotation.y = t * (item.value === 3 ? 4.2 : 3) + i * 0.4
              const mult = a.overtime
                ? 1.55 + Math.sin(t * 6) * 0.15
                : item.value === 3
                  ? 1.38 + Math.sin(t * 7) * 0.1
                  : 1
              c.scale.setScalar(pop * mult)
            }
          })
          const idleCount = a.balls.length
          d.balls.forEach((c, i) => {
            const shot = i >= idleCount
            const b = shot ? a.shots[i - idleCount] : a.balls[i]
            c.visible = !!b && !(b.delay > 0)
            if (b) {
              c.position.set(
                shot ? b.x + b.vx * sinceSec : b.x,
                shot ? 0.44 : 0.42 + Math.sin(t * 5 + i) * 0.06,
                shot ? b.z + b.vz * sinceSec : b.z,
              )
              c.scale.setScalar(shot ? 1.18 : 1)
            }
          })
        } else {
          const active = s.phase === 'play'
          dropMap.clear()
          if (active && a.drops) {
            for (const drop of a.drops) dropMap.set(drop.cell, drop)
          }
          d.drops.forEach((dr, i) => {
            const drop = active ? dropMap.get(i) : null
            if (!drop) {
              dr.shadow.visible = dr.ring.visible = dr.shock.visible = dr.crate.visible = false
              return
            }
            const rem = drop.remaining - sinceSec * 1000
            const frac = clamp(rem / Math.max(1, drop.warnMs), 0, 1)
            const impact = rem <= 0 ? clamp(-rem / 550, 0, 1) : 0
            dr.shadow.visible = dr.ring.visible = rem > 0
            dr.crate.visible = rem > 0 || impact < 0.78
            dr.shock.visible = rem <= 0 && impact < 0.85
            if (rem > 0) {
              dr.shadow.scale.setScalar(0.65 + 0.45 * (1 - frac))
              dr.ring.scale.setScalar(0.84 + 0.16 * Math.sin(t * (12 + (1 - frac) * 14) + i))
              dr.crate.position.y = 0.62 + 7.0 * frac ** 1.55
              dr.crate.rotation.y = frac * 1.3 + i * 0.4
              dr.crate.scale.set(1, 1, 1)
            } else {
              const bounce = Math.max(0, 1 - impact * 2.8)
              dr.crate.position.y = 0.62 - 0.12 * bounce
              dr.crate.scale.set(1 + 0.25 * bounce, 1 - 0.28 * bounce, 1 + 0.25 * bounce)
              dr.shock.scale.setScalar(0.75 + impact * 1.75)
            }
          })
        }
      }
      renderer.setScissorTest(fall)
      if (fall) renderer.setScissor(0, h - topViewportH, w, topViewportH)
      renderer.setViewport(0, h - topViewportH, w, topViewportH)
      renderer.render(world, camera)
    }

    if (meta.hostRect && (s.phase === 'question' || s.phase === 'reveal')) {
      const local = s.players.find((p) => p.id === meta.myId)
      const mood =
        s.phase === 'reveal'
          ? local?.active
            ? 'celebrate'
            : 'tease'
          : local?.locked
            ? 'waiting'
            : left <= 3500
              ? 'urgent'
              : 'present'
      animateHost(quizHost, mood, t)
      const canvasRect = canvas.getBoundingClientRect()
      const sxScale = w / (canvasRect.width || w)
      const syScale = h / (canvasRect.height || h)
      const sx = Math.max(0, Math.round((meta.hostRect.left - canvasRect.left) * sxScale))
      const sy = Math.max(0, Math.round((canvasRect.bottom - meta.hostRect.bottom) * syScale))
      const sw = Math.min(w - sx, Math.max(1, Math.round(meta.hostRect.width * sxScale)))
      const sh = Math.min(h - sy, Math.max(1, Math.round(meta.hostRect.height * syScale)))
      if (sw > 4 && sh > 4) {
        hostCam.aspect = sw / sh
        hostCam.updateProjectionMatrix()
        hostCam.position.set(0, 0.72, 4.15)
        hostCam.lookAt(0.08, 0.62, 0)
        renderer.setScissorTest(true)
        renderer.setScissor(sx, sy, sw, sh)
        renderer.setViewport(sx, sy, sw, sh)
        renderer.render(hostWorld, hostCam)
      }
    }

    return labels
  }
  render.pick = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
    raycaster.setFromCamera(ndc, camera)
    if (lastGame === 13) {
      if (!raycaster.ray.intersectPlane(facadePlane, pickHit)) return null
      return {
        x: clamp(pickHit.x, -7, 7),
        z: clamp((4.2 - pickHit.y) * (2.55 / 2.15), -4, 4),
      }
    }
    if (!raycaster.ray.intersectPlane(groundPlane, pickHit)) return null
    if (lastGame === 4) {
      return { x: clamp(pickHit.x, -8, 8), z: clamp(pickHit.z, -96, 4) }
    }
    if (lastGame === 11) {
      return { x: clamp(pickHit.x, -7, 7), z: clamp(pickHit.z, -4, 4) }
    }
    return { x: clamp(pickHit.x, -7.13, 7.13), z: clamp(pickHit.z, -4.14, 4.14) }
  }
  return render
}

function signature(p) {
  return [p.color, p.hair, p.accessory, p.face].join('-')
}
