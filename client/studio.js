import { podiumLayout } from './podium.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const palette = ['#ff3556', '#287aff', '#00e29a', '#ffbb1b']
const cube = new T.BoxGeometry(),
  round = new RoundedBoxGeometry(1, 1, 1, 2, 0.22)
const globe = new T.SphereGeometry(0.5, 16, 12),
  gem = new T.DodecahedronGeometry(0.52),
  coin = new T.CylinderGeometry(0.32, 0.32, 0.13, 20)
const mats = new Map()
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
function shape(parent, geo, color, x, y, z, w = 1, h = 1, d = 1) {
  const id = String(color)
  if (!mats.has(id))
    mats.set(
      id,
      id.startsWith('!')
        ? new T.MeshBasicMaterial({ color: id.slice(1) })
        : new T.MeshStandardMaterial({ color, roughness: 0.65 }),
    )
  const m = new T.Mesh(geo, mats.get(id))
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
  const eyes = group(head)
  for (const side of [-1, 1]) {
    soft(head, hair, 0.535 * side, 0.25, 0.095, 0.2, 0.4, 0.65)
    if (p.hair === 3)
      for (let i = 0; i < 3; i++)
        shape(head, gem, hair, 0.55 * side, 0.1 - i * 0.25, -0.2, 0.39, 0.45, 0.6)
    ball(eyes, white, side * 0.206, 0.015, 0.48, 0.288, 0.308, 0.112)
    ball(eyes, dark, side * 0.195, 0.008, 0.535, 0.129, 0.19, 0.056)
    ball(eyes, '!#ffffff', side * 0.195 + 0.024, 0.049, 0.563, 0.043, 0.048, 0.016)
    soft(head, hair, side * 0.22, 0.224, 0.505, 0.29, 0.072, 0.076).rotation.z =
      side * [0.14, -0.27, 0.38, -0.1][p.face]
    ball(head, '#ff836e', side * 0.39, -0.138, 0.466, 0.135, 0.066, 0.049)
    if (p.accessory === 1) {
      const ring = shape(head, new T.TorusGeometry(0.193, 0.03, 6, 26), dark, side * 0.228, 0.007, 0.574)
      ring.userData.disposable = true
    }
    if (p.accessory === 2)
      ball(head, hair, side * 0.085, -0.196, 0.545, 0.23, 0.089, 0.08).rotation.z = -side * 0.22
  }
  if (p.accessory === 1) soft(head, dark, 0, 0, 0.564, 0.1, 0.036, 0.055)
  if (p.accessory === 3) {
    soft(head, color, 0, 0.665, -0.01, 1.29, 0.34, 1.12)
    soft(head, color, 0, 0.556, 0.614, 0.96, 0.08, 0.51)
  }
  ball(head, '#fa8962', 0, -0.084, 0.536, 0.163, 0.15, 0.142)
  soft(head, '#4d1d39', 0, -0.255, 0.493, p.face === 1 ? 0.146 : 0.393, p.face === 2 ? 0.06 : 0.16, 0.04)
  if (p.face !== 1 && p.face !== 2) soft(head, white, 0, -0.223, 0.516, 0.328, 0.074, 0.022)
  if (p.face === 3) ball(head, '#fd5262', 0, -0.302, 0.516, 0.21, 0.056, 0.031)
  const shade = ball(root, '#171749', 0, 0.012, 0, 1.09, 0.025, 0.81)
  const carried = ball(body, '#ff1757', 0.56, 1.3, 0.33, 0.57, 0.57, 0.57)
  return { root, body, head, legs, arms, shade, eyes, carried }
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
const districtX = [-17.5, 0, 17.5]
function city(parent) {
  const g = group(parent)
  box(g, '#273159', 0, -1.05, 0, 56, 0.36, 30)
  for (let i = -26; i <= 26; i++) {
    for (const z of [-6.6, 6.6]) box(g, '!#fff0bf', i, -0.855, z, 0.55, 0.03, 0.084)
    if (Math.abs(i) % 3 !== 1) continue
    for (const sign of [-1, 1]) {
      const z = sign * 9,
        h = sign > 0 ? 1 : 2.1 + 2.6 * (1 + Math.sin(i * 799))
      box(
        g,
        ['#4b65be', '#e05564', '#9444ac', '#2280bd'][Math.abs(i) % 4],
        i,
        h / 2 - 0.84,
        z,
        1.8,
        h,
        2,
      )
      box(g, '#adbff9', i, h - 0.84, z, 1.95, 0.18, 2.1)
      if (sign < 0 && h > 4.2) {
        box(g, '#cad8ff', i, h - 0.25, z, 0.1, 1.05, 0.1)
        ball(g, '!#ff6ad5', i, h + 0.3, z, 0.22, 0.22, 0.22)
      } else if (sign < 0 && Math.abs(i) % 2 === 1) {
        box(g, '!#59f1ff', i, h - 0.68, z + 1.04, 1.35, 0.12, 0.06)
      }
      for (let j = 0; j < h - 0.4; j += 0.63)
        for (const x of [-0.47, 0, 0.47])
          box(g, j > 2 ? '!#ffe997' : '!#a9eeff', i + x, j - 0.48, z + 1.01, 0.26, 0.27, 0.035)
    }
  }
  // Red suspension bridge along the north skyline.
  box(g, '#394678', 0, 0.15, -12.3, 36, 0.36, 1.55)
  for (const side of [-1, 1]) {
    box(g, '#e23d4f', side * 7.8, 2.35, -12.3, 0.62, 4.9, 0.95)
    box(g, '#e23d4f', side * 7.8, 3.9, -12.3, 1.25, 0.35, 1.1)
    box(g, '!#ffd66b', side * 7.8, 4.92, -12.3, 0.24, 0.24, 0.24)
  }
  for (let i = -14; i <= 14; i += 2) {
    const arch = 1.65 + 2.2 * Math.abs(Math.sin((i / 15.6) * Math.PI))
    box(g, '!#ffe89e', i, arch, -11.7, 0.08, arch * 1.4, 0.08)
  }
  for (const x of [-26, -8.75, 8.75, 26])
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
    [-18, -6.2, 2.5, '#ffb900'],
    [-6, -6.2, 2.5, '#ffb900'],
    [6, -6.2, 2.5, '#ffb900'],
    [18, -6.2, 2.5, '#ffb900'],
    [-12, 6.2, -2.1, '#4cd3ff'],
    [12, 6.2, -2.1, '#ff7551'],
  ].map(([x, z, speed, color]) => {
    const car = group(parent, x, -0.54, z)
    box(car, color, 0, 0, 0, 1.74, 0.44, 0.73)
    box(car, '#52b3ed', 0, 0.3, 0, 0.92, 0.35, 0.63)
    for (const side of [-1, 1]) ball(car, dark, side * 0.54, -0.11, 0.35, 0.44, 0.44, 0.14)
    car.userData = { base: x, speed }
    return car
  })
  return { vehicles }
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
function district(parent, game) {
  const g = group(parent, districtX[game]),
    fixed = group(g),
    tiles = [],
    coins = [],
    balls = [],
    drops = []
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
    for (let i = 0; i < 15; i++) {
      const c = group(g)
      shape(c, coin, '#ffab00', 0, 0, 0).rotation.x = Math.PI / 2
      for (const dir of [-1, 1])
        box(c, '!#fff37c', 0, 0, dir * 0.074, 0.242, 0.24, 0.045).rotation.z = Math.PI / 4
      coins.push(c)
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
function host(g) {
  const tv = group(g, 0, 1.35, -3.95)
  soft(tv, dark, 0, -0.4, 0, 0.63, 1, 0.43)
  soft(tv, white, 0, 0.55, 0, 1.6, 1.12, 0.91)
  soft(tv, '#100d26', 0, 0.55, 0.42, 1.41, 0.94, 0.18)
  for (const side of [-1, 1]) {
    for (const k of [-1, 1])
      box(tv, '!#ffdf23', 0.34 * side, 0.62 + k * 0.056, 0.525, 0.198, 0.048, 0.045).rotation.z =
        side * k * 0.53
    ball(tv, '#ffb10b', 0.81 * side, 0.56, 0, 0.28, 0.59, 0.56)
    box(tv, white, side * 0.195, 1.26, 0, 0.046, 0.53, 0.046).rotation.z = -side * 0.71
    ball(tv, '#ffc500', side * 0.37, 1.46, 0, 0.195, 0.195, 0.195)
    soft(tv, '#ffb10b', side * 0.125, -0.11, 0.26, 0.23, 0.18, 0.12).rotation.z = side * 0.19
    soft(tv, dark, side * 0.51, -0.42, 0, 0.23, 0.62, 0.27).rotation.z = side * 1.1
    ball(tv, white, side * 0.81, -0.24, 0, 0.3, 0.3, 0.3)
  }
  for (let i = -3; i <= 3; i++)
    box(tv, '!#ffda17', i * 0.053, 0.29 + 0.012 * i * i, 0.529, 0.056, 0.046, 0.028)
  tv.rotation.x = -0.44
  return tv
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
  // Overhead glowing studio header arch behind the host.
  for (const side of [-1, 1]) box(g, '#151952', side * 8.1, 2.3, -6.9, 0.55, 4.4, 0.55)
  box(g, '#151952', 0, 4.45, -6.9, 16.8, 0.45, 0.6)
  box(g, '!#5ce9ff', 0, 4.22, -6.62, 15.6, 0.12, 0.1)
  box(g, '!#ff5db9', 0, 4.66, -6.62, 14.4, 0.1, 0.1)
  soft(g, '#111548', 0, 0.35, 0, 6, 0.83, 3.5)
  soft(g, '!#5ce9ff', 0, 0.72, 0, 5.87, 0.18, 3.37)
  soft(g, '#39215a', 0, 0.84, 0, 5.75, 0.12, 3.21)
  // Three tiers of spectators in a dedicated batched group so they can bounce gently.
  const crowd = group(parent)
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 24; i++) {
      const x = (i - 11.5) * 0.64 + (row % 2) * 0.24
      const y = 1.87 + row * 0.43
      const z = -5.4 - row * 0.56
      soft(crowd, palette[(row * 3 + i * 7) % 4], x, y, z, 0.48, 0.44, 0.44)
      ball(crowd, [skin, '#b56345', '#ffce94'][(row + i) % 3], x, y + 0.32, z, 0.43, 0.46, 0.43)
      ball(crowd, dark, x, y + 0.44, z - 0.05, 0.45, 0.32, 0.43)
    }
  }
  batch(crowd)
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 7; i++)
      box(g, '!#67faff', sign * (1.9 + i * 0.73), 3.49, -7.12, 0.52, 0.085, 0.12)
  }
  const hatches = []
  for (let i = 0; i < 4; i++) {
    const x = i % 2 ? 5 : -5,
      z = i < 2 ? -2.8 : 2.8
    box(g, '!' + palette[i], x, 0.018, z, 2.23, 0.04, 1.8)
    box(g, '!#fa1746', x, 0.04, z, 2.09, 0.04, 1.66)
    box(g, '#230624', x, 0.07, z, 1.92, 0.025, 1.5)
    // Individual contestant lectern beside each trapdoor bay.
    const lx = i % 2 ? 6.48 : -6.48
    soft(g, '#141955', lx, 0.46, z, 0.66, 0.92, 0.94)
    box(g, '!' + palette[i], lx, 0.94, z, 0.52, 0.08, 0.78)
    const hatch = group(parent, x, 0.09, z)
    hatches.push(hatch)
    box(hatch, '#141339', 0, 0, 0, 2.08, 0.04, 1.64)
    box(hatch, '!' + palette[i], 0, 0.04, 0.68, 1.44, 0.012, 0.08)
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
  return { g, hatches, tv: host(parent), crowd, beams }
}
function ceremony(world) {
  const set = group(world)
  const fixed = group(set)
  soft(fixed, '#131449', 0, -0.25, 0, 10, 0.5, 4)
  box(fixed, '!#37deff', 0, -0.19, 1.98, 9.3, 0.065, 0.09)
  for (let row = 0; row < 3; row++) {
    for (const side of [-1, 1]) {
      const x = (4.8 - row * 0.3) * side
      box(fixed, '#201453', x, 2.38, -2.8, 0.22, 5.1, 0.24).rotation.z = side * -0.22
      box(fixed, row === 1 ? '!#ff5db9' : '!#58c2ff', x, 2.38, -2.65, 0.085, 5.08, 0.06).rotation.z =
        side * -0.22
    }
  }
  for (let i = -9; i <= 9; i++) ball(fixed, '!#fff59b', i * 0.43, 0.08, -1.7, 0.16, 0.16, 0.16)
  batch(fixed)
  const eq = []
  for (let i = -9; i <= 9; i++)
    eq.push(box(set, '!#9f68ff', i * 0.43, 0.93, -3, 0.18, 1.25 + 0.5 * Math.cos(i), 0.18))
  const galaBeamGeo = new T.ConeGeometry(1.5, 7.4, 14, 1, true)
  const beams = ['#ffe36b', '#ff6bd6'].map((c, idx) => {
    const pivot = group(set, idx ? 3.8 : -3.8, 6.2, -1.6)
    const cone = new T.Mesh(
      galaBeamGeo,
      new T.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
    cone.position.y = -3.7
    pivot.add(cone)
    return pivot
  })
  const halo = shape(set, new T.TorusGeometry(0.68, 0.075, 8, 24), '!#ffe751', 0, 4.3, 0)
  halo.rotation.x = Math.PI / 2
  const blocks = Array.from({ length: 4 }, (_, i) => {
    const stand = group(set)
    soft(stand, '#292297', 0, 0.49, 0, 2, 0.98, 1.92)
    soft(stand, i ? '#6a8ce9' : '#ffb215', 0, 0.89, 0, 2.04, 0.18, 2)
    box(stand, i ? '!#68f3ff' : '!#fff07a', 0, 0.73, 0.96, 1.86, 0.06, 0.04)
    if (!i)
      for (const x of [-0.35, 0, 0.35])
        box(stand, '!#ffe751', x, 0.4, 0.97, 0.18, 0.18, 0.04).rotation.z = Math.PI / 4
    return stand
  })
  return { set, blocks, eq, beams, halo }
}

export function init(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio))
  const world = scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 120)
  const gala = ceremony(world)
  const lobby = stage(world),
    town = group(world)
  const metro = city(town)
  const districts = [district(town, 0), district(town, 1), district(town, 2)]
  const people = new Map(),
    point = new T.Vector3(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20)
  let w, h
  function render(s, t, left, watch) {
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth
      h = canvas.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const fall = s.phase === 'reveal' && left < 2300
    const portrait = s.phase === 'question' || (s.phase === 'reveal' && !fall)
    const home = s.phase === 'lobby' || s.phase === 'final' || s.game == null
    const final = s.phase === 'final'
    const layout = final ? podiumLayout(s.players) : []
    gala.set.visible = final
    if (final) {
      gala.blocks.forEach((b, index) => {
        const seat = layout[index]
        b.visible = !!seat
        if (!seat) return
        b.position.x = seat.x
        b.scale.y = seat.height
      })
      gala.eq.forEach((bar, i) => (bar.scale.y = 0.8 + 0.42 * Math.sin(t * 5 + i * 0.55)))
      gala.beams.forEach((b, i) => (b.rotation.z = Math.sin(t * 1.3 + i * 1.9) * 0.34))
      if (layout[0]) {
        gala.halo.visible = true
        gala.halo.position.set(layout[0].x, layout[0].height + 2.22 + Math.sin(t * 3) * 0.06, 0)
        gala.halo.rotation.z = t * 1.6
      } else gala.halo.visible = false
    }
    town.visible = !final
    lobby.g.visible = lobby.tv.visible = lobby.crowd.visible = home && !final
    if (home && !final) {
      lobby.crowd.position.y =
        s.phase === 'lobby' || s.phase === 'reveal' ? Math.abs(Math.sin(t * 4.5)) * 0.09 : 0
      lobby.beams.forEach((b, i) => {
        b.rotation.z = Math.sin(t * 1.15 + i * 1.4) * 0.28
        b.rotation.x = Math.cos(t * 0.9 + i) * 0.12
      })
    }
    metro.vehicles.forEach((car) => {
      car.position.x = ((((car.userData.base + car.userData.speed * t + 26) % 52) + 52) % 52) - 26
    })
    lobby.tv.rotation.y = Math.sin(t * 2) * 0.17
    lobby.tv.position.y = 1.48 + Math.sin(t * 3) * 0.07
    town.scale.setScalar(home ? 0.098 : 1)
    town.position.y = home ? 1.01 : 0
    lobby.hatches.forEach((h, i) => {
      h.visible = home && !final
      h.scale.x =
        fall && s.players.some((p) => !p.active && p.color === i)
          ? Math.max(0.001, 1 - (2300 - left) / 290)
          : 1
    })
    const dest = districtX[s.game] ?? 0
    const u =
      s.phase === 'draw' ? 0 : s.phase === 'travel' ? Math.max(0, Math.min(1, 1 - left / 2000)) : 1
    const ease = u * u * (3 - 2 * u)
    const progress = home ? 1 : ease
    const offset = home ? 0 : dest
    const zoom = Math.max(1, 1.56 / camera.aspect)
    camera.position.set(
      offset * progress,
      (home ? 12.4 : 30 - 14 * progress) * zoom,
      (home ? 14 : 29 - 19 * progress) * zoom,
    )
    const followed = s.phase === 'play' && s.players.find((p) => p.id === watch && p.active)
    if (followed) {
      camera.position.set(offset + followed.x, 10 * zoom, followed.z + 7 * zoom)
      camera.lookAt(offset + followed.x, 0, followed.z)
    } else camera.lookAt(offset * progress, home ? 0.7 : 0, home ? 0 : 0.45)
    if (final) {
      camera.position.set(0, 4.45, Math.max(10.2, 14.4 / camera.aspect))
      camera.lookAt(0, 2.1, 0)
    }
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
    for (const [i, p] of s.players.entries()) {
      if (!people.has(p.id))
        people.set(p.id, { ...character(p), portrait: scene(), signature: signature(p) })
      const m = people.get(p.id),
        root = m.root
      const blink = (t + i * 0.69) % (3.15 + i * 0.23)
      m.eyes.scale.y = blink < 0.16 ? 0.08 + (0.92 * Math.abs(blink - 0.08)) / 0.08 : 1
      m.carried.visible = !!(p.ball && s.game === 0 && s.phase === 'play')
      const moving = p.moving && ['lobby', 'play'].includes(s.phase)
      const stride = moving ? Math.sin(t * 14) * 0.62 : 0
      const dropped = s.phase === 'reveal' && !p.active ? Math.max(0, 2.3 - left / 1000) : 0
      m.legs[0].rotation.x = stride
      m.legs[1].rotation.x = -stride
      m.arms.forEach((arm, j) => {
        arm.rotation.x = (j ? 1 : -1) * stride
        arm.rotation.z =
          (j ? 1 : -1) *
          (p.action === 'use' && p.cool > 1.55
            ? 1.4
            : dropped || s.winner === p.id
              ? 2.45
              : portrait && s.phase === 'reveal'
                ? p.active
                  ? 2.45 + Math.sin(10 * t) * 0.15
                  : 1.04
                : 0.2)
        if (portrait && s.phase === 'question')
          arm.rotation.x = p.locked ? -1.24 : -0.42 + Math.sin(7 * t + i + j) * 0.11
        if (m.carried.visible && j === 1) arm.rotation.x = -2.3
      })
      m.body.position.y = 0.025 * Math.sin(t * 3 + i) + Math.abs(stride) * 0.115
      m.body.rotation.z = dropped
        ? Math.sin(dropped * 8) * 0.55
        : p.shield > 0.65
          ? Math.sin(t * 26) * 0.22
          : 0
      if (s.winner === p.id) m.body.position.y += Math.abs(Math.sin(t * 6)) * 0.22
      m.body.rotation.x = p.action === 'dive' && p.cool > 0.72 ? 1.08 : 0
      m.head.rotation.z =
        Math.sin(t * 2 + i) * 0.047 + (portrait && s.phase === 'reveal' && !p.active ? 0.24 : 0)
      m.head.rotation.x = portrait && s.phase === 'reveal' && !p.active ? 0.17 : 0
      m.head.rotation.y = portrait ? Math.sin(t * 1.8 + i) * 0.135 : 0
      if (portrait) {
        m.portrait.add(root)
        root.visible = true
        root.position.set(0, -dropped * dropped * 3, 0)
        root.rotation.y = 0
        root.scale.setScalar(1)
        const width = w / s.players.length,
          ratio = width / h,
          scale = Math.max(0.94, 0.82 / ratio)
        cam.top = scale
        cam.bottom = -scale
        cam.left = -scale * ratio
        cam.right = scale * ratio
        cam.updateProjectionMatrix()
        cam.position.set(0, 1.39, 5)
        renderer.setScissorTest(true)
        renderer.setScissor(i * width, 0, width, h)
        renderer.setViewport(i * width, 0, width, h)
        renderer.render(m.portrait, cam)
      } else {
        world.add(root)
        root.visible = (home || p.active) && dropped < 0.64
        const parade = ['final', 'result'].includes(s.phase) && home
        const seat = layout.find((row) => row.id === p.id)
        const x = seat ? seat.x : parade ? (i - (s.players.length - 1) / 2) * 2.65 : p.x + offset
        const z = seat ? 0 : parade ? 1 : p.z
        if (!m.last || m.last !== s.phase) {
          root.position.set(x, seat?.height ?? 0, z)
          m.last = s.phase
        }
        root.position.lerp(point.set(x, seat ? seat.height : parade ? 0 : p.y, z), 0.58)
        if (dropped > 0) root.position.y = -dropped * dropped * 9
        root.scale.setScalar(final ? 1 : home ? 1.17 : 0.86)
        root.rotation.y = parade ? 0 : Math.atan2(p.dx, p.dz)
        m.shade.visible = p.y < 0.14
        if (root.visible && dropped < 0.3) {
          point.copy(root.position)
          point.y += final ? 2.74 : home ? 2.94 : 2.16
          point.project(camera)
          labels.push({ id: p.id, x: ((point.x + 1) * w) / 2, y: ((1 - point.y) * h) / 2 })
        }
      }
    }
    if (!portrait) {
      districts[1].beaconMat.color.set(
        !home && s.phase === 'play' && s.game === 1 && s.arena ? tileColors[s.arena.target] : '#ff5fdc',
      )
      if (home) {
        for (const variants of districts[1].tiles)
          for (const v of variants) {
            v.position.y = 0
            v.rotation.z = 0
          }
        districts[0].coins.forEach((c) => (c.visible = false))
        districts[0].balls.forEach((c) => (c.visible = false))
        districts[1].tiles.forEach((vs, i) =>
          vs.forEach((v, n) => {
            v.visible = n === i % 3
          }),
        )
        districts[2].drops.forEach((dr, i) => {
          dr.shadow.visible = dr.ring.visible = dr.shock.visible = false
          dr.crate.visible = i === 2 || i === 6 || i === 12
          dr.crate.position.y = 0.68
          dr.crate.rotation.y = i * 0.6
          dr.crate.scale.set(1, 1, 1)
        })
      } else if (s.arena) {
        const a = s.arena,
          d = districts[s.game]
        if (s.game !== 2)
          districts[2].drops.forEach((dr) => {
            dr.shadow.visible = dr.ring.visible = dr.shock.visible = dr.crate.visible = false
          })
        if (s.game === 0) {
          d.coins.forEach((c, i) => {
            const item = a.coins[i]
            c.visible = !!item && !item.delay
            if (c.visible) {
              c.position.set(item.x, 0.44 + Math.sin(4 * t + i) * 0.08, item.z)
              c.rotation.y = t * 3 + i * 0.4
              c.scale.setScalar(a.overtime ? 1.55 + Math.sin(t * 6) * 0.15 : 1)
            }
          })
          const balls = [...a.balls, ...a.shots]
          d.balls.forEach((c, i) => {
            const b = balls[i]
            c.visible = !!b && !(b.delay > 0)
            if (b) c.position.set(b.x, 0.4, b.z)
          })
        } else if (s.game === 1)
          d.tiles.forEach((variants, i) =>
            variants.forEach((v, n) => {
              const danger = n !== a.target && s.phase === 'play'
              v.visible = n === a.tiles[i] && (!danger || !a.closed || a.closing > -460)
              v.position.y = danger && a.closed ? -0.000035 * a.closing * a.closing : 0
              v.rotation.z = danger && !a.closed && a.closing < 680 ? Math.sin(38 * t + i) * 0.046 : 0
            }),
          )
        else {
          const active = s.phase === 'play'
          const frac = Math.max(0, a.closing / Math.max(1, a.warnMs))
          const impact = a.closed ? Math.max(0, Math.min(1, -a.closing / 750)) : 0
          d.drops.forEach((dr, i) => {
            const hit = active && a.zones.includes(i)
            dr.shadow.visible = dr.ring.visible = hit && !a.closed
            dr.crate.visible = hit && (!a.closed || impact < 0.75)
            dr.shock.visible = hit && a.closed && impact < 0.8
            if (!hit) return
            if (!a.closed) {
              dr.shadow.scale.setScalar(0.65 + 0.45 * (1 - frac))
              dr.ring.scale.setScalar(0.84 + 0.16 * Math.sin(t * 16 + i))
              dr.crate.position.y = 0.62 + 6.4 * frac ** 1.55
              dr.crate.rotation.y = frac * 1.1 + i * 0.4
              dr.crate.scale.set(1, 1, 1)
            } else {
              const bounce = Math.max(0, 1 - impact * 3)
              dr.crate.position.y = 0.62 - 0.12 * bounce
              dr.crate.scale.set(1 + 0.25 * bounce, 1 - 0.28 * bounce, 1 + 0.25 * bounce)
              dr.shock.scale.setScalar(0.75 + impact * 1.6)
            }
          })
        }
      }
      renderer.setViewport(0, 0, w, h)
      renderer.render(world, camera)
    }
    return labels
  }
  return render
}
function signature(p) {
  return [p.color, p.hair, p.accessory, p.face].join('-')
}
