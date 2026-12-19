const cyan = '!#80faff'
const amber = '!#ffe86c'
const white = '!#fffbd9'
const navy = '#1b2053'

function deck(g, { box, soft }, color) {
  soft(g, navy, 0, -0.35, 0, 15.7, 0.55, 9.7)
  box(g, cyan, 0, -0.12, 0, 15.5, 0.1, 9.5)
  box(g, color, 0, -0.045, 0, 15.4, 0.09, 9.4)
}

function aircraft(g, { group, soft, box, ball }, color) {
  const root = group(g)
  const body = group(root)
  soft(body, color, 0, 0.03, 0, 0.82, 0.59, 1.08)
  ball(body, '#254686', 0, 0.1, 0.32, 0.79, 0.53, 0.73)
  ball(body, cyan, 0.12, 0.24, 0.52, 0.33, 0.15, 0.25)
  box(body, color, 0, 0.12, -0.75, 0.16, 0.13, 0.86)
  box(body, color, 0, 0.24, -1.09, 0.1, 0.37, 0.22)
  box(body, white, 0, 0.3, -1.09, 0.12, 0.07, 0.23)
  for (const x of [-0.29, 0.29]) {
    box(body, navy, x, -0.32, 0, 0.06, 0.22, 0.07)
    box(body, navy, x, -0.43, 0, 0.07, 0.07, 0.84)
  }
  const blades = group(body, 0, 0.45, 0)
  box(body, navy, 0, 0.35, 0, 0.09, 0.19, 0.09)
  box(blades, navy, 0, 0, 0, 1.85, 0.04, 0.1)
  for (const x of [-0.85, 0.85]) box(blades, white, x, 0, 0, 0.16, 0.05, 0.11)
  ball(blades, amber, 0, 0.03, 0, 0.18, 0.13, 0.18)
  return { root, body, blades }
}
const flight = {
  build(g, kit) {
    const { group, box, ball, batch, palette } = kit
    const ground = group(g)
    deck(ground, kit, '#1d4173')
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 5; j++) {
        const x = (i - 3.5) * 1.89,
          z = (j - 2) * 1.84
        box(ground, '#395988', x, 0.006, z, 1.55, 0.01, 1.5)
        box(ground, '#5277a7', x, 0.02, z, 1.32, 0.014, 1.26)
        box(ground, '#75a3ba', x - 0.28, 0.06, z + 0.29, 0.53, 0.08, 0.51)
      }
    }
    for (const x of [-1, 1]) box(ground, white, -6.61 + x * 0.3, 0.12, -3.68, 0.17, 0.03, 0.91)
    box(ground, white, -6.61, 0.12, -3.68, 0.61, 0.03, 0.15)
    batch(ground)
    const pilots = palette.map((color) => aircraft(g, kit, color))
    const missiles = Array.from({ length: 28 }, () => {
      const m = group(g)
      ball(m, '!#ff314c', 0, 0, 0, 0.45, 0.45, 0.61)
      box(m, amber, 0, 0, -0.4, 0.28, 0.2, 0.4)
      ball(m, white, 0, 0, 0.14, 0.27, 0.25, 0.32)
      return m
    })
    return { pilots, missiles }
  },
  update({ pilots, missiles }, s, t) {
    for (const m of pilots) m.root.visible = false
    for (const p of s.players.filter((p) => p.active)) {
      const m = pilots[p.color]
      m.root.visible = true
      m.root.position.set(p.x, 0.61 + 0.045 * Math.sin(t * 7 + p.color), p.z)
      m.body.rotation.y = Math.atan2(p.dx, p.dz)
      m.blades.rotation.y = t * 27
    }
    missiles.forEach((m, i) => {
      const b = s.arena.air[i]
      m.visible = !!b
      if (!b) return
      m.position.set(b.x, 0.65, b.z)
      m.rotation.y = Math.atan2(b.vx, b.vz)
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
    deck(floor, kit, '#6c3786')
    for (let x = -7; x <= 7; x++)
      for (let z = -4; z <= 4; z++)
        box(floor, (x + z) % 2 ? '#8f51b4' : '#7e42a1', x, 0.014, z, 0.96, 0.02, 0.96)
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16
      box(floor, amber, Math.cos(a) * 3, 0.04, Math.sin(a) * 3, 0.08, 0.024, 0.33).rotation.y = -a
    }
    batch(floor)
    const gift = group(g)
    soft(gift, '#fb2655', 0, 0, 0, 0.74, 0.69, 0.74)
    box(gift, amber, 0, 0, 0, 0.14, 0.72, 0.76)
    box(gift, amber, 0, 0, 0, 0.76, 0.72, 0.14)
    box(gift, navy, 0, 0.45, 0, 0.1, 0.26, 0.1)
    const spark = ball(gift, white, 0, 0.62, 0, 0.24, 0.24, 0.24)
    const bin = shape(g, new T.TorusGeometry(0.92, 0.12, 6, 24), cyan, 0, 0.12, 0)
    bin.rotation.x = Math.PI / 2
    const marker = shape(g, bin.geometry, amber, 0, 0.12, 0, 0.75, 0.75, 0.75)
    marker.rotation.x = Math.PI / 2
    return { gift, spark, bin, marker }
  },
  update({ gift, spark, bin, marker }, s, t) {
    const a = s.arena
    const p = s.players.find((p) => p.id === a.carrier && p.active)
    gift.visible = marker.visible = !!p
    if (p) {
      gift.position.set(p.x, 2.38 + p.y + 0.1 * Math.sin(t * 7), p.z)
      marker.position.set(p.x, 0.12, p.z)
      gift.rotation.y = t * 2
      spark.scale.setScalar(0.32 + 0.15 * Math.sin(t * (a.burstAt - a.elapsed < 2 ? 34 : 14)))
    }
    bin.visible = !!a.bin
    if (a.bin) bin.position.set(a.bin.x, 0.12, a.bin.z)
  },
  hud(s, id) {
    const a = s.arena
    const cue = a.bin
      ? 'Corre al aro azul'
      : a.carrier === id
        ? '¡Pásala! Choca o pulsa E'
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

const alarm = {
  build(g, kit) {
    const { group, box, soft, ball, T, shape, palette, batch } = kit
    const wall = group(g)
    deck(wall, kit, '#ad4259')
    for (let i = 0; i < 15; i++) {
      const x = ((i % 5) - 2) * 2.65,
        z = (Math.floor(i / 5) - 1) * 2.55
      soft(wall, '#ffc07c', x, 0.04, z, 2.32, 0.13, 2.22)
      box(wall, navy, x, 0.12, z, 2.02, 0.08, 1.91)
      box(wall, '#597bbf', x, 0.18, z, 0.09, 0.05, 1.91)
      box(wall, '#597bbf', x, 0.18, z, 2.02, 0.05, 0.09)
      box(wall, '#fff6b8', x, 0.19, z + 1, 2.47, 0.19, 0.23)
    }
    batch(wall)
    const cone = new T.ConeGeometry(0.54, 1.64, 8)
    const flames = Array.from({ length: 15 }, () => {
      const m = group(g)
      for (const x of [-0.39, 0, 0.39]) {
        const f = shape(m, cone, '!#ff5425', x, 0, 0, 0.93, x ? 0.71 : 1, 1)
        f.rotation.x = -0.98
        f.rotation.z = -x * 0.55
      }
      ball(m, amber, 0, 0.3, 0.2, 1.05, 0.77, 0.91)
      return m
    })
    const ring = new T.TorusGeometry(0.4, 0.055, 6, 18)
    const sights = palette.map((color) => {
      const m = group(g)
      shape(m, ring, '!' + color, 0, 0, 0).rotation.x = Math.PI / 2
      ball(m, white, 0, 0, 0, 0.125, 0.125, 0.125)
      const spray = group(m)
      for (let i = 0; i < 6; i++)
        ball(spray, cyan, ((i % 2) - 0.5) * 0.11, 0.07, 0.19 * i, 0.13, 0.15, 0.23)
      return { m, spray }
    })
    return { flames, sights }
  },
  update({ flames, sights }, s, t) {
    const a = s.arena
    flames.forEach((m, i) => {
      const w = a.windows[i]
      m.visible = w.until > a.elapsed
      m.position.set(w.x, 0.48, w.z)
      m.scale.setScalar(0.91 + 0.1 * Math.sin(t * 14 + i))
    })
    sights.forEach(({ m, spray }, i) => {
      const c = a.aim[i]
      m.visible = !!c && s.players.some((p) => p.active && p.color === i)
      if (!m.visible) return
      m.position.set(c.x, 0.91, c.z + 0.41)
      spray.visible = c.next > a.elapsed + 0.07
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
