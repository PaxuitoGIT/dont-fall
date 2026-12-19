const gold = '!#ffdc55'
const ice = '!#63efff'
const ink = '#15204c'
function center(i, w, h) {
  return [(((i % w) + 0.5) * 15) / w - 7.5, ((Math.floor(i / w) + 0.5) * 9) / h - 4.5]
}
// Keep per-cell effects in one draw call. A hidden tile has a zero scale.
function tileLayer(g, { T }, w, h, y, depth) {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshStandardMaterial(), w * h)
  const transform = new T.Object3D()
  mesh.frustumCulled = false
  g.add(mesh)
  const cells = Array.from({ length: w * h }, (_, i) => center(i, w, h))
  const tint = new T.Color()
  return (i, color, shake = 0) => {
    const [x, z] = cells[i]
    transform.position.set(x, y + shake, z)
    transform.scale.set(15 / w - 0.055, color ? depth : 0, 9 / h - 0.055)
    if (!color) transform.scale.setScalar(0)
    transform.updateMatrix()
    mesh.setMatrixAt(i, transform.matrix)
    mesh.setColorAt(i, tint.set(color || ink))
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
  }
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
  const { group, box, ball, soft, batch } = kit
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
  const gifts = Array.from({ length: 4 }, () => {
    const wrap = group(g)
    const body = soft(wrap, '#eb276d', 0, 0.38, 0, 0.84, 0.71, 0.84)
    body.material = body.material.clone()
    box(wrap, gold, 0, 0.38, 0, 0.15, 0.79, 0.87)
    box(wrap, gold, 0, 0.38, 0, 0.87, 0.79, 0.15)
    for (const sign of [-1, 1])
      ball(wrap, gold, sign * 0.15, 0.83, 0, 0.37, 0.22, 0.21).rotation.z = sign * 0.5
    return { wrap, body }
  })
  return { layer, gifts }
}
function updateGifts({ layer, gifts }, s, t, { palette }) {
  const a = s.arena
  const warn = new Set(a.presents.flatMap((g) => g.line))
  const hit = new Set(a.bursts.map((f) => f.cell))
  for (let i = 0; i < 45; i++) {
    const flash = Math.sin(t * 14 + i) > 0
    layer(
      i,
      hit.has(i)
        ? flash
          ? '#fffce6'
          : '#ffb300'
        : warn.has(i)
          ? Math.sin(t * 13) > 0
            ? '#ff477a'
            : '#d11a5b'
          : i % 2
            ? '#3f4188'
            : '#5057ad',
      hit.has(i) ? 0.13 : 0,
    )
  }
  gifts.forEach(({ wrap, body }, i) => {
    const gift = a.presents[i]
    wrap.visible = !!gift
    if (!gift) return
    const [x, z] = center(gift.cell, 9, 5)
    wrap.position.set(x, 0, z)
    wrap.scale.setScalar(1 + Math.sin(t * 14) * 0.09)
    body.material.color.set(palette[gift.color])
  })
}
function buildClimb(g, kit) {
  const { group, box, batch, ball } = kit
  const blocks = group(g)
  const roofs = []
  for (let i = 0; i < 5; i++) {
    const x = i * 3 - 6,
      z = [0, -1.25, 1.25, -1.25, 0][i]
    const top = i === 4 ? gold : ice
    box(blocks, ink, x, -3.15, z, 2.38, 6, 4.24)
    box(blocks, top, x, -0.13, z, 2.4, 0.12, 4.24)
    box(blocks, i === 4 ? '#d35443' : '#355dc2', x, -0.05, z, 2.34, 0.1, 4.17)
    for (let j = 0; j < 4; j++)
      for (const d of [-0.7, 0, 0.7]) {
        box(blocks, j % 2 ? ice : gold, x + d, -0.65 - j, z + 2.13, 0.37, 0.42, 0.02)
      }
    for (const side of [-1, 1]) {
      box(blocks, top, x + side * 1.1, 0.015, z, 0.08, 0.035, 4.1)
      if (i === 4) {
        box(blocks, '#f9fcff', x + 0.6, 0.75, z + side * 1.95, 0.07, 1.5, 0.07)
        ball(blocks, gold, x + 0.6, 1.6, z + side * 1.95, 0.23, 0.23, 0.23)
      }
    }
    if (i === 4) {
      for (let n = 0; n < 12; n++)
        for (let m = 0; m < 2; m++)
          box(
            blocks,
            (n + m) % 2 ? ink : '!#ffffff',
            x - 0.75 + m * 0.33,
            0.019,
            z - 1.82 + n * 0.33,
            0.33,
            0.04,
            0.33,
          )
    } else {
      const pad = group(g, x, 0.024, z)
      for (const sign of [-1, 1])
        box(pad, gold, 0, 0, sign * 0.26, 0.85, 0.05, 0.18).rotation.y = sign * 0.7
      pad.rotation.y = -Math.atan2([0, -1.25, 1.25, -1.25, 0][i + 1] - z, 3)
      roofs.push(pad)
    }
  }
  batch(blocks)
  return roofs
}
function buildFloor(g, kit) {
  scaffold(g, kit, gold)
  const { group, box, batch } = kit
  const beams = group(g)
  for (const z of [-3.6, 0, 3.6]) box(beams, '#c16436', 0, -2.5, z, 15, 0.36, 0.15)
  for (const x of [-6, -3, 0, 3, 6]) box(beams, ink, x, -2.3, 0, 0.18, 0.44, 9)
  batch(beams)
  return tileLayer(g, kit, 11, 7, -0.14, 0.28)
}
function floorTick(layer, s, t) {
  const a = s.arena
  a.collapse.forEach((when, i) => {
    const fallen = when && when <= a.elapsed
    const hue = when ? (Math.sin(13 * t) > 0 ? '#ff3056' : '#ffbf3d') : i % 2 ? '#4178b5' : '#3aa9b6'
    layer(i, fallen ? null : hue, when ? 0.055 * Math.sin(t * 44 + i) : 0)
  })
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
        : 'E · Deja un regalo y esquiva las franjas rosas'
    },
    art: chainArt,
  },
  9: {
    build: buildClimb,
    update: (pads, s, t) =>
      pads.forEach((pad, i) => (pad.position.y = 0.044 + 0.022 * Math.sin(t * 5 - i))),
    hud: (s, id) => 'Espacio + dirección · Azoteas ' + (s.arena.climb[id]?.step ?? 0) + '/4 →',
    art: climbArt,
  },
  10: {
    build: buildFloor,
    update: floorTick,
    hud: () => '¡No pares! · Espacio para saltar los huecos',
    art: floorArt,
  },
}
