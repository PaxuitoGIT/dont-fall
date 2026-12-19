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
const king = {
  art: parkArt,
  build(g, kit) {
    const { group, T, shape, box, ball, batch } = kit
    const base = floor(g, kit, '#1d9a74')
    for (let i = -3; i <= 3; i++) box(base, '#33b47c', i * 2, 0.005, 0, 1, 0.01, 8.94)
    for (const z of [-4.94, 4.94]) {
      for (let x = -7; x <= 7; x += 2) {
        box(base, '#934b42', x, 0.36, z, 0.25, 0.72, 0.25)
        ball(base, '#46c871', x, 1, z, 1.22, 1.48, 1.22)
        ball(base, '#a5e464', x - 0.15, 1.3, z, 0.72, 0.87, 0.72)
      }
    }
    batch(base)
    const zone = group(g)
    shape(zone, new T.RingGeometry(0.87, 1, 48), '!#ffde41', 0, 0.032, 0).rotation.x = -Math.PI / 2
    shape(zone, new T.CircleGeometry(0.87, 48), '#126954', 0, 0.03, 0).rotation.x = -Math.PI / 2
    for (const x of [-0.36, 0, 0.36]) {
      box(zone, '!#ffc328', x, 0.05, 0, 0.18, 0.02, 0.56).rotation.y = -x
      ball(zone, '!#fff69c', x * 1.22, 0.06, -0.34, 0.12, 0.03, 0.12)
    }
    box(zone, '!#ffce32', 0, 0.06, 0.24, 0.87, 0.02, 0.19)
    return zone
  },
  update(zone, s) {
    zone.scale.set(s.arena.radius, 1, s.arena.radius)
  },
  hud(s, id) {
    return scores(s, id) == null
      ? 'Rey del parque'
      : 'En el círculo · ' + (scores(s, id) / 1000).toFixed(1) + ' s'
  },
}

const pitches = [262, 330, 392, 523]
const music = {
  art: musicArt,
  build(g, kit) {
    const { box, soft, ball, group, batch, palette } = kit
    const base = floor(g, kit, '#291d66')
    for (let i = -7; i <= 7; i++) box(base, '#5e46aa', i, 0.006, 0, 0.024, 0.01, 9)
    for (let i = -4; i <= 4; i++) box(base, '#5e46aa', 0, 0.006, i, 15, 0.01, 0.024)
    for (let i = 0; i < 24; i++)
      box(base, '!' + palette[i % 4], i * 0.6 - 6.9, 0.05, -4.55, 0.4, 0.45 + ((i * 5) % 7) * 0.14, 0.2)
    batch(base)
    const pads = pitches.map((_, i) => {
      const pad = group(g)
      soft(pad, '!' + palette[i], 0, 0.04, 0, 2.1, 0.13, 2.1)
      soft(pad, '#272257', 0, 0.11, 0, 1.78, 0.08, 1.78)
      for (let n = 0; n <= i; n++)
        ball(pad, '!' + palette[i], (n - i * 0.5) * 0.39, 0.16, 0, 0.32, 0.045, 0.36)
      const lamp = soft(pad, '!#fff7a1', 0, 0.17, 0, 1.75, 0.08, 1.75)
      return { pad, lamp }
    })
    return { pads, last: null }
  },
  update(model, s, t, { beep }) {
    const a = s.arena
    model.pads.forEach(({ pad, lamp }, i) => {
      pad.position.set(a.pads[i].x, 0, a.pads[i].z)
      lamp.visible = i === a.flash
      pad.scale.setScalar(lamp.visible ? 1.18 : 1)
    })
    const key = a.bar + '-' + a.notes.length
    if (a.flash >= 0 && key !== model.last) beep(pitches[a.flash])
    model.last = key
  },
  hud(s, id) {
    const a = s.arena
    if (a.flash >= 0) return 'Escucha · ' + ['Do', 'Mi', 'Sol', 'Do ↑'][a.flash]
    if (scores(s, id) == null) return 'Memoria musical'
    const done = a.progress[id] === a.notes.length
    return (
      (done ? '¡Completa!' : 'Repite ' + a.progress[id] + '/' + a.notes.length) +
      ' · ' +
      scores(s, id) +
      ' pts'
    )
  },
}

const works = {
  art: worksArt,
  build(g, kit) {
    const { box, soft, group, batch, palette } = kit
    const base = floor(g, kit, '#464866')
    for (let i = -7; i <= 7; i++) box(base, '#6d7498', i, 0.006, 0, 0.02, 0.01, 9)
    for (let i = -4; i <= 4; i++) box(base, '#6d7498', 0, 0.006, i, 15, 0.01, 0.02)
    for (const side of [-1, 1]) {
      for (let i = -4; i <= 4; i++)
        box(base, i % 2 ? '#ffcd32' : '#272438', side * 7.42, 0.16, i, 0.16, 0.32, 1)
    }
    batch(base)
    return palette.map((col) => {
      const lane = group(g),
        load = group(lane),
        goal = group(lane)
      for (const sign of [-1, 1]) {
        box(lane, '#212541', sign * 0.68, 0.03, 0, 0.12, 0.055, 5.9)
        box(goal, '!#fff391', sign * 0.71, 0.08, 0, 0.1, 0.06, 1.4)
        box(goal, '!#fff391', 0, 0.08, sign * 0.71, 1.4, 0.06, 0.1)
        box(goal, '!#fff391', sign * 0.17, 0.1, 0, 0.14, 0.05, 0.53).rotation.y = sign * 0.76
      }
      box(goal, col, 0, 0.052, 0, 1.42, 0.05, 1.42)
      soft(load, col, 0, 0.42, 0, 1, 0.83, 1)
      box(load, '#faf4da', 0, 0.84, 0, 1.05, 0.08, 1.05)
      box(load, col, 0, 0.92, 0, 0.6, 0.1, 0.6)
      for (const z of [-0.51, 0.51])
        for (const x of [-0.29, 0, 0.29]) box(load, '!#86feff', x, 0.53, z, 0.18, 0.24, 0.04)
      return { lane, load, goal }
    })
  },
  update(models, s) {
    models.forEach(({ lane, load, goal }, i) => {
      const item = Object.values(s.arena.loads).find((q) => q.color === i)
      lane.visible = !!item
      if (!item) return
      lane.position.x = item.x
      goal.position.z = item.goal
      goal.rotation.y = item.goal > 0 ? Math.PI : 0
      load.position.z = item.z
    })
  },
  hud(s, id) {
    return scores(s, id) == null ? 'Obra exprés' : 'Edificios entregados · ' + scores(s, id)
  },
}

export const park = { 5: king, 6: music, 7: works }
