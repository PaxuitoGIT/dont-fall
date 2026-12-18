const LINE = '#14163a'
const INK = '#18132b'
const WHITE = '#fffafa'
const SKIN = '#ffad83'
const SKIN_HI = '#ffc9a6'
const SKIN_SH = '#e68c65'
const NOSE = '#f8865e'
const BLUSH = '#ff836e'
const MOUTH = '#4d1d39'
const TONGUE = '#fd5262'

const SHIRTS = [
  { base: '#ff3556', hi: '#ff7188', sh: '#c71940', rim: '#ff9eb0', spec: '#ffe0e6' },
  { base: '#287aff', hi: '#64a8ff', sh: '#1550bd', rim: '#9ac6ff', spec: '#d9ecff' },
  { base: '#00e29a', hi: '#5bf5c3', sh: '#009e74', rim: '#9effdf', spec: '#dbfff3' },
  { base: '#ffbb1b', hi: '#ffe061', sh: '#cf8006', rim: '#fff09e', spec: '#fff9d6' },
]

const HAIRS = [
  { base: '#342039', hi: '#5d3b69', sh: '#211229', spec: '#a884bf' },
  { base: '#141734', hi: '#313b75', sh: '#0a0c21', spec: '#7d96e8' },
  { base: '#813122', hi: '#b84e39', sh: '#541c13', spec: '#f09c80' },
  { base: '#421d27', hi: '#733548', sh: '#280e17', spec: '#c47a90' },
]

function wrapSvg(body) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 64" fill="none" ' +
    'aria-hidden="true" focusable="false">' +
    body +
    '</svg>'
  )
}

function shirtIcon(index) {
  const c = SHIRTS[index]
  const body =
    '25,14 31,12 40,19 49,12 55,14 68,24 61,35 54,30 55,53 52,55 28,55 25,53 26,30 19,35 12,24'
  return wrapSvg(
    `<ellipse cx="40" cy="57.5" rx="19" ry="3.2" fill="${LINE}" opacity="0.24"/>` +
      `<polygon points="30,12 40,10 50,12 48,18 40,20 32,18" fill="#1e1c42" ` +
      `stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>` +
      `<polygon points="${body}" fill="${c.base}"/>` +
      `<polygon points="25,14 31,12 37,24 26,30 15,28 12,24" fill="${c.hi}"/>` +
      `<polygon points="31,12 40,19 42,36 26,30" fill="${c.hi}" opacity="0.72"/>` +
      `<polygon points="46,19 54,30 55,53 52,55 43,55 45,35" fill="${c.sh}"/>` +
      `<polygon points="54,30 68,24 61,35" fill="${c.sh}"/>` +
      `<polygon points="15,28 26,30 19,35" fill="${c.sh}" opacity="0.7"/>` +
      `<polygon points="25,50 55,50 52,55 28,55" fill="${c.sh}" opacity="0.48"/>` +
      `<polyline points="40,19 43,35 41,54" stroke="${c.sh}" stroke-width="1.2" opacity="0.35"/>` +
      `<polygon points="29,21 35,19 32,34 27,32" fill="${c.spec}" opacity="0.72"/>` +
      `<polygon points="16,23 24,16 26,18 18,25" fill="#ffffff" opacity="0.78"/>` +
      `<polygon points="30,37 32.5,36 31.5,40.5 29,39.5" fill="#ffffff" opacity="0.65"/>` +
      `<polygon points="30,12 34,17 40,19.5 46,17 50,12 48,15.5 40,18 32,15.5" fill="${c.rim}"/>` +
      `<polyline points="30,12 34,17 40,19.5 46,17 50,12" stroke="${LINE}" stroke-width="2" ` +
      `stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="M26,30 L28,25 M54,30 L52,25" stroke="${LINE}" stroke-width="1.8" stroke-linecap="round"/>` +
      `<polygon points="${body}" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/>`,
  )
}

function miniHead({ yShift = 0, lowerMouth = false, hideBrows = false } = {}) {
  const y = (v) => +(v + yShift).toFixed(1)
  const headPoly =
    `28,${y(22)} 52,${y(22)} 56,${y(27)} 56,${y(45)} ` +
    `51,${y(50)} 29,${y(50)} 24,${y(45)} 24,${y(27)}`
  const mouthY = lowerMouth ? y(47) : y(44.5)
  const mouthPeak = lowerMouth ? y(48.6) : y(46.8)
  return (
    `<ellipse cx="40" cy="${y(55.5)}" rx="15" ry="2.7" fill="${LINE}" opacity="0.22"/>` +
    `<polygon points="24,${y(31)} 19,${y(32)} 18,${y(37)} 20,${y(41)} 24,${y(41)}" ` +
    `fill="${SKIN}" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>` +
    `<polygon points="56,${y(31)} 61,${y(32)} 62,${y(37)} 60,${y(41)} 56,${y(41)}" ` +
    `fill="${SKIN_SH}" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>` +
    `<polygon points="${headPoly}" fill="${SKIN}"/>` +
    `<polygon points="28,${y(22)} 44,${y(22)} 38,${y(34)} 24,${y(35)} 24,${y(27)}" fill="${SKIN_HI}"/>` +
    `<polygon points="49,${y(22)} 52,${y(22)} 56,${y(27)} 56,${y(45)} ` +
    `51,${y(50)} 32,${y(50)} 38,${y(46)} 49,${y(44)} 51,${y(32)}" fill="${SKIN_SH}" opacity="0.82"/>` +
    `<polygon points="27,${y(26)} 32,${y(24)} 31,${y(27)} 26,${y(29)}" fill="#fff4ed" opacity="0.7"/>` +
    `<polygon points="${headPoly}" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>` +
    (hideBrows
      ? ''
      : `<path d="M29.5,${y(31)} L35.5,${y(30.4)} M44.5,${y(30.4)} L50.5,${y(31)}" ` +
        `stroke="#342039" stroke-width="1.8" stroke-linecap="round"/>`) +
    `<ellipse cx="33" cy="${y(36)}" rx="3.1" ry="3.4" fill="${WHITE}" stroke="${LINE}" stroke-width="1.5"/>` +
    `<ellipse cx="47" cy="${y(36)}" rx="3.1" ry="3.4" fill="${WHITE}" stroke="${LINE}" stroke-width="1.5"/>` +
    `<ellipse cx="33.2" cy="${y(36.2)}" rx="1.6" ry="2.1" fill="${INK}"/>` +
    `<ellipse cx="47.2" cy="${y(36.2)}" rx="1.6" ry="2.1" fill="${INK}"/>` +
    `<circle cx="34.1" cy="${y(35)}" r="0.8" fill="#ffffff"/>` +
    `<circle cx="48.1" cy="${y(35)}" r="0.8" fill="#ffffff"/>` +
    `<ellipse cx="28.8" cy="${y(41.5)}" rx="2.5" ry="1.2" fill="${BLUSH}" opacity="0.72"/>` +
    `<ellipse cx="51.2" cy="${y(41.5)}" rx="2.5" ry="1.2" fill="${BLUSH}" opacity="0.72"/>` +
    `<polygon points="40,${y(36)} 42.6,${y(39.4)} 40,${y(41)} 37.4,${y(39.4)}" ` +
    `fill="${NOSE}" stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M36,${mouthY} Q40,${mouthPeak} 44,${mouthY}" stroke="${MOUTH}" ` +
    `stroke-width="1.9" stroke-linecap="round"/>`
  )
}

function curlGem(cx, cy, r, h, lit = true) {
  const pts = [
    [cx - r * 0.92, cy - r * 0.25],
    [cx - r * 0.35, cy - r * 0.95],
    [cx + r * 0.45, cy - r * 0.9],
    [cx + r * 0.95, cy - r * 0.15],
    [cx + r * 0.6, cy + r * 0.85],
    [cx - r * 0.55, cy + r * 0.85],
  ]
  const p = (a) => a.map(([x, y]) => `${+x.toFixed(1)},${+y.toFixed(1)}`).join(' ')
  const hi = p([pts[0], pts[1], pts[2], [cx + r * 0.05, cy + r * 0.05]])
  const sh = p([[cx + r * 0.05, cy + r * 0.05], pts[3], pts[4], pts[5]])
  return (
    `<polygon points="${p(pts)}" fill="${h.base}"/>` +
    `<polygon points="${hi}" fill="${h.hi}" opacity="${lit ? '0.92' : '0.55'}"/>` +
    `<polygon points="${sh}" fill="${h.sh}" opacity="0.78"/>` +
    (lit
      ? `<polygon points="${+(cx - r * 0.52).toFixed(1)},${+(cy - r * 0.42).toFixed(1)} ` +
        `${+(cx - r * 0.1).toFixed(1)},${+(cy - r * 0.68).toFixed(1)} ` +
        `${+(cx + r * 0.05).toFixed(1)},${+(cy - r * 0.42).toFixed(1)} ` +
        `${+(cx - r * 0.38).toFixed(1)},${+(cy - r * 0.18).toFixed(1)}" ` +
        `fill="${h.spec}" opacity="0.78"/>`
      : '') +
    `<polygon points="${p(pts)}" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>`
  )
}

function hairIcon(index) {
  const h = HAIRS[index]
  if (index === 0) {
    return wrapSvg(
      `<polygon points="20,25 26,15 54,15 60,25 58,34 22,34" fill="${h.sh}" ` +
        `stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>` +
        miniHead() +
        `<polygon points="22,25 27,25 27,33 23,33" fill="${h.base}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>` +
        `<polygon points="53,25 58,25 57,33 53,33" fill="${h.sh}" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>` +
        curlGem(23, 22, 7.2, h, true) +
        curlGem(57, 22, 7.2, h, false) +
        curlGem(31, 15.5, 8.1, h, true) +
        curlGem(49, 15.5, 8.1, h, false) +
        curlGem(40, 12.5, 8.8, h, true),
    )
  }
  if (index === 1) {
    const cap = '22,33 22,22 29,13 51,13 58,22 58,33 53.5,33 53,26 42,24 28,28 26.5,33'
    return wrapSvg(
      miniHead() +
        `<polygon points="${cap}" fill="${h.base}"/>` +
        `<polygon points="22,22 29,13 43,13 38,24 28,28 22,26" fill="${h.hi}"/>` +
        `<polygon points="46,13 51,13 58,22 58,33 53.5,33 53,26 45,24" fill="${h.sh}"/>` +
        `<polygon points="26,20 33,15.5 42,15.5 36,21" fill="${h.spec}" opacity="0.72"/>` +
        `<polygon points="45,16.5 49,17 47,20 43.5,19.5" fill="${h.spec}" opacity="0.58"/>` +
        `<polygon points="28,24.5 38,21.5 37,23.5 27.5,26.5" fill="#ffffff" opacity="0.45"/>` +
        `<polygon points="${cap}" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>`,
    )
  }
  if (index === 2) {
    const quiff = '22,32 22,23 27,15 39,9 53,6 62,13 59,23 56,25 57,32 53,32 52,25 41,23 28,27 26.5,32'
    return wrapSvg(
      miniHead() +
        `<polygon points="${quiff}" fill="${h.base}"/>` +
        `<polygon points="22,23 27,15 39,9 53,6 50,15 35,20 26,25" fill="${h.hi}"/>` +
        `<polygon points="53,6 62,13 59,23 56,25 57,32 53,32 52,25 43,22 51,16" fill="${h.sh}"/>` +
        `<polygon points="29,17 41,11 50,9 46,14 33,19" fill="${h.spec}" opacity="0.82"/>` +
        `<polygon points="52,10.5 57,13.5 54,16 49.5,13" fill="#ffd9cc" opacity="0.65"/>` +
        `<polyline points="28,25 39,20 53,19" stroke="${h.sh}" stroke-width="1.6" stroke-linecap="round"/>` +
        `<polygon points="${quiff}" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>`,
    )
  }
  const back = '19,24 25,13 55,13 61,24 66,51 59,56 21,56 14,51'
  const leftLock = '22,24 28,13 38,13 36,22 27,27 26,46 21,55 15,50 18,33'
  const rightLock = '38,13 52,13 58,24 62,33 65,50 59,55 54,46 53,27 42,23'
  return wrapSvg(
    `<polygon points="${back}" fill="${h.sh}" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>` +
      miniHead() +
      `<polygon points="${leftLock}" fill="${h.base}"/>` +
      `<polygon points="22,24 28,13 38,13 35,21 26,26 21,36 18,33" fill="${h.hi}"/>` +
      `<polygon points="22,21 28,16 33,16 28,22 23,29 20,28" fill="${h.spec}" opacity="0.72"/>` +
      `<polygon points="18,41 21,39 20.5,47 17.5,48" fill="${h.spec}" opacity="0.45"/>` +
      `<polygon points="${leftLock}" stroke="${LINE}" stroke-width="2.1" stroke-linejoin="round"/>` +
      `<polygon points="${rightLock}" fill="${h.base}"/>` +
      `<polygon points="48,15 58,24 62,33 65,50 59,55 55,46 55,27 46,21" fill="${h.sh}" opacity="0.82"/>` +
      `<polygon points="43,16 50,17 52,21 45,20" fill="${h.spec}" opacity="0.52"/>` +
      `<polygon points="${rightLock}" stroke="${LINE}" stroke-width="2.1" stroke-linejoin="round"/>`,
  )
}

function faceIcon(index) {
  const head = '24,7 56,7 64,16 64,48 56,57 24,57 16,48 16,16'
  const base =
    `<ellipse cx="40" cy="60" rx="20" ry="2.6" fill="${LINE}" opacity="0.22"/>` +
    `<polygon points="16,25 11,27 10,33 12,39 16,39" fill="${SKIN}" stroke="${LINE}" ` +
    `stroke-width="2.2" stroke-linejoin="round"/>` +
    `<polygon points="64,25 69,27 70,33 68,39 64,39" fill="${SKIN_SH}" stroke="${LINE}" ` +
    `stroke-width="2.2" stroke-linejoin="round"/>` +
    `<polygon points="${head}" fill="${SKIN}"/>` +
    `<polygon points="24,7 45,7 36,23 16,28 16,16" fill="${SKIN_HI}"/>` +
    `<polygon points="54,7 56,7 64,16 64,48 56,57 26,57 36,51 54,48 57,26" fill="${SKIN_SH}" opacity="0.82"/>` +
    `<polygon points="22,14 29,10 31,13 24,17" fill="#fff4ed" opacity="0.72"/>` +
    `<polygon points="${head}" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round"/>`

  const nose =
    `<polygon points="40,30.5 43.8,35.4 40,37.8 36.2,35.4" fill="${NOSE}" ` +
    `stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<circle cx="39.3" cy="33.8" r="0.9" fill="#ffd8c2"/>`

  if (index === 0) {
    return wrapSvg(
      base +
        `<polygon points="22,18.5 34,16.5 34.5,19.8 22.5,21.5" fill="#342039" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/>` +
        `<polygon points="58,18.5 46,16.5 45.5,19.8 57.5,21.5" fill="#342039" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/>` +
        `<ellipse cx="29" cy="28" rx="5.2" ry="5.8" fill="${WHITE}" stroke="${LINE}" stroke-width="2"/>` +
        `<ellipse cx="51" cy="28" rx="5.2" ry="5.8" fill="${WHITE}" stroke="${LINE}" stroke-width="2"/>` +
        `<ellipse cx="29.4" cy="28.3" rx="2.8" ry="3.6" fill="${INK}"/>` +
        `<ellipse cx="51.4" cy="28.3" rx="2.8" ry="3.6" fill="${INK}"/>` +
        `<circle cx="30.8" cy="26.4" r="1.3" fill="#ffffff"/>` +
        `<circle cx="52.8" cy="26.4" r="1.3" fill="#ffffff"/>` +
        `<circle cx="28" cy="30.2" r="0.65" fill="#ffffff" opacity="0.8"/>` +
        `<circle cx="50" cy="30.2" r="0.65" fill="#ffffff" opacity="0.8"/>` +
        `<ellipse cx="23.5" cy="39.2" rx="4.2" ry="2.1" fill="${BLUSH}" opacity="0.78"/>` +
        `<ellipse cx="56.5" cy="39.2" rx="4.2" ry="2.1" fill="${BLUSH}" opacity="0.78"/>` +
        nose +
        `<polygon points="29,42 51,42 49,49 40,51.6 31,49" fill="${MOUTH}"/>` +
        `<polygon points="31,42.5 49,42.5 48,46.4 32,46.4" fill="${WHITE}"/>` +
        `<polygon points="29,42 51,42 49,49 40,51.6 31,49" stroke="${LINE}" stroke-width="2.1" stroke-linejoin="round"/>`,
    )
  }

  if (index === 1) {
    return wrapSvg(
      base +
        `<polygon points="21,16.5 29,12.5 35,14.5 34,17.5 28.5,16 22,19" fill="#342039" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/>` +
        `<polygon points="59,16.5 51,12.5 45,14.5 46,17.5 51.5,16 58,19" fill="#342039" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/>` +
        `<ellipse cx="29" cy="28" rx="5.8" ry="6.4" fill="${WHITE}" stroke="${LINE}" stroke-width="2"/>` +
        `<ellipse cx="51" cy="28" rx="5.8" ry="6.4" fill="${WHITE}" stroke="${LINE}" stroke-width="2"/>` +
        `<circle cx="29.3" cy="28.2" r="2.5" fill="${INK}"/>` +
        `<circle cx="51.3" cy="28.2" r="2.5" fill="${INK}"/>` +
        `<circle cx="30.6" cy="26.5" r="1.2" fill="#ffffff"/>` +
        `<circle cx="52.6" cy="26.5" r="1.2" fill="#ffffff"/>` +
        `<ellipse cx="23.5" cy="39.5" rx="3.5" ry="1.7" fill="${BLUSH}" opacity="0.55"/>` +
        `<ellipse cx="56.5" cy="39.5" rx="3.5" ry="1.7" fill="${BLUSH}" opacity="0.55"/>` +
        nose +
        `<polygon points="36.2,41.5 43.8,41.5 46,45.8 43.8,50.8 36.2,50.8 34,45.8" fill="${MOUTH}"/>` +
        `<polygon points="37,47.2 43,47.2 42,49.8 38,49.8" fill="#7a2c56"/>` +
        `<polygon points="36.2,41.5 43.8,41.5 46,45.8 43.8,50.8 36.2,50.8 34,45.8" ` +
        `stroke="${LINE}" stroke-width="2.1" stroke-linejoin="round"/>`,
    )
  }

  if (index === 2) {
    return wrapSvg(
      base +
        `<polygon points="23.5,24 35,24.8 34.5,31.5 29.5,33.5 24,31.5" fill="${WHITE}" stroke="${LINE}" stroke-width="1.9" stroke-linejoin="round"/>` +
        `<polygon points="56.5,24 45,24.8 45.5,31.5 50.5,33.5 56,31.5" fill="${WHITE}" stroke="${LINE}" stroke-width="1.9" stroke-linejoin="round"/>` +
        `<ellipse cx="29.5" cy="28.6" rx="2.5" ry="2.8" fill="${INK}"/>` +
        `<ellipse cx="50.5" cy="28.6" rx="2.5" ry="2.8" fill="${INK}"/>` +
        `<circle cx="30.6" cy="27.4" r="1" fill="#ffffff"/>` +
        `<circle cx="51.6" cy="27.4" r="1" fill="#ffffff"/>` +
        `<polygon points="21.5,16.5 36,21.2 35,24.8 20.5,20.2" fill="#342039" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>` +
        `<polygon points="58.5,16.5 44,21.2 45,24.8 59.5,20.2" fill="#342039" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/>` +
        `<ellipse cx="23.5" cy="39.5" rx="3.4" ry="1.5" fill="${BLUSH}" opacity="0.35"/>` +
        `<ellipse cx="56.5" cy="39.5" rx="3.4" ry="1.5" fill="${BLUSH}" opacity="0.35"/>` +
        nose +
        `<polygon points="30.5,44.8 49.5,44.8 48.5,48.3 31.5,48.3" fill="${MOUTH}" ` +
        `stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>` +
        `<line x1="36" y1="51.8" x2="44" y2="51.8" stroke="${SKIN_SH}" stroke-width="1.6" stroke-linecap="round"/>`,
    )
  }

  return wrapSvg(
    base +
      `<polygon points="21.5,17 29,14 35,16 34,19 29,17.2 22.5,19.8" fill="#342039" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<polygon points="58.5,17 51,14 45,16 46,19 51,17.2 57.5,19.8" fill="#342039" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<polyline points="23.2,29.5 29,24.2 34.8,29.5" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<polyline points="45.2,29.5 51,24.2 56.8,29.5" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<ellipse cx="23.5" cy="37.8" rx="4.9" ry="2.5" fill="${BLUSH}" opacity="0.88"/>` +
      `<ellipse cx="56.5" cy="37.8" rx="4.9" ry="2.5" fill="${BLUSH}" opacity="0.88"/>` +
      nose +
      `<polygon points="27,40.5 53,40.5 51,49.8 40,53.6 29,49.8" fill="${MOUTH}"/>` +
      `<polygon points="29,41 51,41 50,45 30,45" fill="${WHITE}"/>` +
      `<polygon points="33.5,48.2 40,46.2 46.5,48.2 44.5,52 40,53.2 35.5,52" fill="${TONGUE}"/>` +
      `<polygon points="36.5,48.2 40,47 42.5,48.2 39.5,49.6" fill="#ff949e" opacity="0.8"/>` +
      `<polygon points="27,40.5 53,40.5 51,49.8 40,53.6 29,49.8" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>`,
  )
}

function accessoryIcon(index) {
  if (index === 0) {
    return wrapSvg(
      miniHead({ yShift: 1 }) +
        `<circle cx="60" cy="49" r="8.2" fill="#1d2859" stroke="${LINE}" stroke-width="2"/>` +
        `<circle cx="60" cy="49" r="5" stroke="#9eb8ff" stroke-width="2"/>` +
        `<line x1="56.4" y1="52.6" x2="63.6" y2="45.4" stroke="#9eb8ff" stroke-width="2" stroke-linecap="round"/>`,
    )
  }

  if (index === 1) {
    const leftLens = '26.5,33.2 30.2,31.2 35.4,31.2 38.2,33.8 38.2,39.6 35,41.8 29.8,41.8 26.5,39.2'
    const rightLens = '41.8,33.8 44.6,31.2 49.8,31.2 53.5,33.2 53.5,39.2 50.2,41.8 45,41.8 41.8,39.6'
    return wrapSvg(
      miniHead({ yShift: 1, hideBrows: true }) +
        `<polygon points="${leftLens}" fill="#5deeff" opacity="0.28"/>` +
        `<polygon points="${rightLens}" fill="#5deeff" opacity="0.28"/>` +
        `<polygon points="28.5,34 32,32.2 30,38.8 27.6,37.8" fill="#ffffff" opacity="0.82"/>` +
        `<polygon points="43.8,34 47.3,32.2 45.3,38.8 42.9,37.8" fill="#ffffff" opacity="0.82"/>` +
        `<polygon points="33.5,32.5 35.2,32.5 33.4,37 32,36.4" fill="#ffffff" opacity="0.5"/>` +
        `<polygon points="48.8,32.5 50.5,32.5 48.7,37 47.3,36.4" fill="#ffffff" opacity="0.5"/>` +
        `<line x1="23.5" y1="35" x2="26.5" y2="35" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<line x1="53.5" y1="35" x2="56.5" y2="35" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<line x1="38.2" y1="35.8" x2="41.8" y2="35.8" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>` +
        `<polygon points="${leftLens}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<polygon points="${rightLens}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<path d="M29.5,31.2 L35,31.2 M45,31.2 L50.5,31.2" stroke="#5365a8" stroke-width="1" stroke-linecap="round"/>`,
    )
  }

  if (index === 2) {
    const stache =
      '40,41.6 34.5,39.6 27.5,41.2 22.5,43.8 25.8,47 34,46.4 40,44.4 46,46.4 54.2,47 57.5,43.8 52.5,41.2 45.5,39.6'
    return wrapSvg(
      miniHead({ yShift: 1, lowerMouth: true }) +
        `<polygon points="${stache}" fill="#342039"/>` +
        `<polygon points="40,41.6 34.5,39.6 27.5,41.2 22.5,43.8 33.5,43.4 40,43.2" fill="#613e6e"/>` +
        `<polygon points="40,41.6 45.5,39.6 52.5,41.2 46.5,43.2 40,43.2" fill="#4f315c"/>` +
        `<polygon points="40,43.2 57.5,43.8 54.2,47 46,46.4 40,44.4" fill="#201126" opacity="0.8"/>` +
        `<polygon points="28.5,41.8 34,40.8 33.2,42.3 27.8,43" fill="#c199d9" opacity="0.72"/>` +
        `<polygon points="45.5,41 50.5,41.8 49.5,42.9 45,42.2" fill="#c199d9" opacity="0.52"/>` +
        `<polygon points="${stache}" stroke="${LINE}" stroke-width="2.1" stroke-linejoin="round"/>`,
    )
  }

  const dome = '22,26 24,14.5 33,9.5 47,9.5 56,14.5 58,26'
  const brim = '20,25.8 32,22.2 53,22.2 65,25.5 62.2,29.6 45,27.5 22.5,28.2'
  return wrapSvg(
    miniHead({ yShift: 1 }) +
      `<polygon points="37.5,9.5 40,7 42.5,9.5" fill="#ffbb1b" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<polygon points="${dome}" fill="#287aff"/>` +
      `<polygon points="22,26 24,14.5 33,9.5 40,9.5 40,24 22,26" fill="#64a8ff"/>` +
      `<polygon points="47,9.5 56,14.5 58,26 46,24 47,9.5" fill="#1550bd"/>` +
      `<polygon points="27,16 33,12 36,13.5 30,18" fill="#d9ecff" opacity="0.82"/>` +
      `<line x1="40" y1="9.5" x2="40" y2="23" stroke="${LINE}" stroke-width="1.4" opacity="0.45"/>` +
      `<polygon points="40,14 43.2,17.2 40,20.4 36.8,17.2" fill="#ffbb1b" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<polygon points="40,15 41.8,17 40,17.8 38.2,17" fill="#fff2a6"/>` +
      `<polygon points="${dome}" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<polygon points="${brim}" fill="#287aff"/>` +
      `<polygon points="20,25.8 32,22.2 53,22.2 59,24.8 43,25 22,26.8" fill="#64a8ff"/>` +
      `<polygon points="45,25.2 65,25.5 62.2,29.6 45,27.5" fill="#1550bd"/>` +
      `<polygon points="46,23.6 58,24.6 56.5,26.1 45,25.2" fill="#ffffff" opacity="0.72"/>` +
      `<polygon points="${brim}" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round"/>`,
  )
}

const builders = {
  color: shirtIcon,
  hair: hairIcon,
  face: faceIcon,
  accessory: accessoryIcon,
}

export function wardrobeIcon(part, index) {
  const build = builders[part]
  if (!build) return ''
  const raw = Number(index)
  const i = Number.isFinite(raw) ? Math.max(0, Math.min(3, Math.trunc(raw))) : 0
  return build(i)
}
