// Arcade poster illustrations for the five districts (220x122 SVG fragments, no outer <svg>, no IDs).

const INK = '#140b29'

const poly = (pts, fill, stroke = '', sw = 2) =>
  `<polygon points="${pts}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"` : ''}/>`

const spark = (x, y, r, fill = '#fff7bd') =>
  `<path d="M${x} ${y - r}L${x + r * 0.28} ${y - r * 0.28}L${x + r} ${y}L${x + r * 0.28} ${y + r * 0.28}L${x} ${y + r}L${x - r * 0.28} ${y + r * 0.28}L${x - r} ${y}L${x - r * 0.28} ${y - r * 0.28}Z" fill="${fill}"/>`

const sneaker = (x, y, rot, stripe, flip = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${flip} 1)">` +
  `<path d="M-8 -4L6 -5L11 1L10 6L-9 6Z" fill="#fffaf5" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
  `<polygon points="-8,3 10,3 9,6 -9,6" fill="#2c2952"/>` +
  `<polygon points="2,-3 8,-1 6,2 1,1" fill="${stripe}"/>` +
  `</g>`

function head3Q({ x, y, s = 1, dir = 1, hair = '#2e1c38', hairHi = '#553666', expr = 'hype', rot = 0 }) {
  const browL =
    expr === 'panic' ? 'M-9 -10L-1 -14' : expr === 'fierce' ? 'M-9 -12L0 -8' : 'M-9 -11L-1 -9'
  const browR = expr === 'panic' ? 'M5 -14L13 -10' : expr === 'fierce' ? 'M5 -8L14 -12' : 'M5 -9L13 -11'
  const mouth =
    expr === 'panic'
      ? `<ellipse cx="4" cy="9" rx="5.5" ry="6.2" fill="#4a1026" stroke="${INK}" stroke-width="2"/>` +
        `<ellipse cx="4" cy="12" rx="3.2" ry="2.2" fill="#ff5c7a"/>`
      : expr === 'grit'
        ? `<path d="M-2 7L10 6L9 11L-1 11Z" fill="#ffffff" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`
        : `<path d="M-3 6Q4 5 11 6Q10 13 3 13Q-2 13 -3 6Z" fill="#5e132c" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M-1 7L9 7L8 9.2L0 9.2Z" fill="#ffffff"/>` +
          `<ellipse cx="4" cy="11.4" rx="3.2" ry="1.5" fill="#ff6680"/>`
  const eyeRy = expr === 'panic' ? 6.2 : 5.2
  const pupR = expr === 'panic' ? 2.1 : 2.9
  return (
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * dir} ${s})">` +
    `<ellipse cx="-16" cy="2" rx="4.2" ry="5.5" fill="#d97c57" stroke="${INK}" stroke-width="2.2"/>` +
    `<polygon points="-15,-14 10,-16 17,-4 15,12 4,17 -12,14 -17,0" fill="#ffad83" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<polygon points="-15,-14 10,-16 17,-4 10,-6 -8,-5 -15,-2" fill="#ffd0b3"/>` +
    `<polygon points="-17,0 -12,14 4,17 15,12 10,13 -8,11 -13,1" fill="#de7f5b" opacity="0.72"/>` +
    `<polygon points="-19,-6 -15,-18 -3,-24 9,-22 19,-14 14,-8 4,-11 -6,-8 -13,-2" fill="${hair}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<polygon points="-10,-22 3,-25 14,-18 6,-15 -6,-15" fill="${hairHi}"/>` +
    `<polygon points="-4,-15 7,-23 19,-16 11,-11" fill="${hair}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    `<polygon points="-16,-11 -22,-16 -14,-19" fill="${hair}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    `<ellipse cx="-3" cy="-1" rx="4.4" ry="${eyeRy}" fill="#ffffff" stroke="${INK}" stroke-width="1.8"/>` +
    `<ellipse cx="9" cy="-1" rx="4.1" ry="${eyeRy}" fill="#ffffff" stroke="${INK}" stroke-width="1.8"/>` +
    `<circle cx="-1.5" cy="-1" r="${pupR}" fill="${INK}"/>` +
    `<circle cx="10.2" cy="-1" r="${pupR}" fill="${INK}"/>` +
    `<circle cx="-0.4" cy="-2.6" r="1.4" fill="#ffffff"/>` +
    `<circle cx="11.3" cy="-2.6" r="1.4" fill="#ffffff"/>` +
    `<path d="${browL} ${browR}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<ellipse cx="-8" cy="5.5" rx="3" ry="1.7" fill="#ff7366" opacity="0.8"/>` +
    `<ellipse cx="13" cy="5.5" rx="2.5" ry="1.6" fill="#ff7366" opacity="0.8"/>` +
    mouth +
    `</g>`
  )
}

function rivalSilhouette(x, y, s, rot, rim = '#6ef7ff', fill = '#161036') {
  return (
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    `<path d="M-12 2L-20 12L-13 15L-6 7L4 16L13 13L7 2L17 -5L11 -11L4 -5L-8 -7L-17 -14L-21 -8Z" fill="${fill}" stroke="${rim}" stroke-width="1.7" stroke-linejoin="round"/>` +
    `<polygon points="-9,-20 7,-22 12,-12 7,-3 -7,-4 -12,-12" fill="${fill}" stroke="${rim}" stroke-width="1.7" stroke-linejoin="round"/>` +
    `</g>`
  )
}

function coin3D(x, y, r, rot = 0, star = true) {
  return (
    `<g transform="translate(${x} ${y}) rotate(${rot})">` +
    `<ellipse cx="4.5" cy="1.5" rx="${r * 0.88}" ry="${r}" fill="#b35c00" stroke="${INK}" stroke-width="2.4"/>` +
    `<ellipse cx="0" cy="0" rx="${r * 0.88}" ry="${r}" fill="#ffb81c" stroke="${INK}" stroke-width="2.4"/>` +
    `<ellipse cx="-1" cy="-1" rx="${r * 0.68}" ry="${r * 0.78}" fill="#ffe14d" stroke="#fff7bf" stroke-width="1.8"/>` +
    `<polygon points="${-r * 0.55},${-r * 0.55} ${r * 0.25},${-r * 0.72} ${-r * 0.1},${r * 0.65} ${-r * 0.62},${r * 0.25}" fill="#fff8c9" opacity="0.55"/>` +
    (star
      ? `<polygon points="0,${-r * 0.48} ${r * 0.14},${-r * 0.14} ${r * 0.48},${-r * 0.08} ${r * 0.2},${r * 0.14} ${r * 0.28},${r * 0.48} 0,${r * 0.28} ${-r * 0.28},${r * 0.48} ${-r * 0.2},${r * 0.14} ${-r * 0.48},${-r * 0.08} ${-r * 0.14},${-r * 0.14}" fill="#fffbe0" stroke="#c96e00" stroke-width="1.4" stroke-linejoin="round"/>`
      : `<polygon points="0,${-r * 0.42} ${r * 0.3},0 0,${r * 0.42} ${-r * 0.3},0" fill="#fffbe0" stroke="#c96e00" stroke-width="1.3"/>`) +
    `</g>`
  )
}

function parcel3D(x, y, s, rot) {
  return (
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    poly('-26,-10 0,-22 26,-10 0,2', '#ffcf86', INK, 2.4) +
    poly('-26,-10 0,2 0,26 -26,14', '#e8963e', INK, 2.4) +
    poly('0,2 26,-10 26,14 0,26', '#ad5b1e', INK, 2.4) +
    poly('-10,-17.5 16,-5.5 10,-2.5 -16,-14.5', '#ff5474', INK, 1.3) +
    poly('10,-2.5 16,-5.5 16,18.5 10,21.5', '#c9183c', INK, 1.3) +
    poly('10,-17.5 16,-14.5 -10,-2.5 -16,-5.5', '#ff3056', INK, 1.3) +
    poly('-16,-5.5 -10,-2.5 -10,21.5 -16,18.5', '#ff294f', INK, 1.3) +
    poly('-23,-1 -17,2 -17,9 -23,6', '#fff7e0', INK, 1.2) +
    `<path d="M-21.5 1.5L-18.2 3M-21.5 4L-18.5 5.4" stroke="#4c5778" stroke-width="1.2"/>` +
    `</g>`
  )
}

function cone3D(x, y, s = 1, rot = 0) {
  return (
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    poly('-8,7 8,7 10,10 -10,10', '#d94816', INK, 1.6) +
    poly('-6,7 0,-9 6,7', '#ff6d1f', INK, 1.8) +
    poly('-3.6,0 3.6,0 4.8,3.2 -4.8,3.2', '#fff7dc') +
    `</g>`
  )
}

// 0: Mercado a la fuga — 3/4 market chase, striped awnings, flying dodgeball & hero diving for giant gold coin
function mercadoPoster() {
  const bunting = [
    [10, 12, '#ffe047'],
    [32, 16, '#00e5a0'],
    [54, 18, '#ff355e'],
    [76, 17, '#38b6ff'],
    [138, 12, '#ffe047'],
    [160, 15, '#ff355e'],
    [182, 14, '#00e5a0'],
    [204, 11, '#38b6ff'],
  ]
    .map(
      ([bx, by, c]) =>
        `<polygon points="${bx},${by} ${bx + 14},${by + 1} ${bx + 7},${by + 11}" fill="${c}" stroke="${INK}" stroke-width="1.4"/>`,
    )
    .join('')

  return (
    // Full-bleed faceted sunset sky + radial starburst
    `<rect x="0" y="0" width="220" height="122" fill="#2c1252"/>` +
    poly('0,0 220,0 220,44 0,66', '#691b5c') +
    poly('70,0 220,0 220,66 112,56', '#bf3354') +
    poly('136,0 220,0 220,58 150,48', '#ff8a3d') +
    `<g opacity="0.38">` +
    poly('178,52 108,0 138,0', '#ffbe47') +
    poly('178,52 162,0 194,0', '#ffd85c') +
    poly('178,52 220,6 220,34', '#ffbe47') +
    `</g>` +
    // Distant market rooftops
    poly('96,56 126,34 156,42 156,64 96,64', '#401857') +
    poly('152,60 182,28 220,34 220,70 152,70', '#541b5c') +
    // Left 3/4 striped market stall
    poly('0,32 82,24 82,82 0,94', '#4a1746', INK, 2.2) +
    poly('4,44 74,38 74,74 4,84', '#260d33') +
    poly('0,10 86,2 96,26 0,38', '#ff2d52', INK, 2.4) +
    poly('12,9 29,7 34,33 16,35', '#fff4cc', INK, 1.5) +
    poly('46,6 63,4 70,29 52,31', '#fff4cc', INK, 1.5) +
    poly('80,3 88,2 96,26 86,27', '#fff4cc', INK, 1.5) +
    poly('0,72 86,62 92,76 0,88', '#e85d4a', INK, 2.2) +
    poly('0,72 86,62 88,67 0,77', '#ffa685') +
    // Bunting string
    `<path d="M0 10Q54 22 96 14M132 10Q176 19 220 9" fill="none" stroke="#fff6cf" stroke-width="1.6"/>` +
    bunting +
    // 3/4 cobblestone street plaza
    poly('0,86 106,62 220,68 220,122 0,122', '#22265e', INK, 2) +
    poly('28,122 114,64 172,66 130,122', '#313982') +
    poly('130,122 172,66 220,68 220,122', '#1a1e4d') +
    `<path d="M16 112L98 72M78 122L134 72M148 122L178 74M46 92L198 92M12 108L214 108" stroke="#4755ad" stroke-width="1.6" opacity="0.6"/>` +
    // Distant rim-lit rival silhouette in alley
    rivalSilhouette(200, 62, 0.56, 12, '#ff8aa3', '#1c103b') +
    // Mid-left rival pitching a dodgeball (blue jersey)
    `<g transform="translate(46 72) scale(0.64)">` +
    `<ellipse cx="0" cy="28" rx="18" ry="6" fill="#0d0b29" opacity="0.6"/>` +
    `<path d="M-12 6L-20 22M8 8L16 23" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
    sneaker(-21, 24, -18, '#287aff', 1) +
    sneaker(18, 25, 16, '#287aff', 1) +
    poly('-13,-10 11,-12 13,10 -11,12', '#287aff', INK, 2.8) +
    poly('-13,-10 11,-12 12,-2 -12,0', '#66a8ff') +
    poly('-10,6 12,6 10,14 -10,14', '#201d3e', INK, 2) +
    `<path d="M10 -4L28 -16" stroke="#287aff" stroke-width="8" stroke-linecap="round"/>` +
    `<circle cx="29" cy="-17" r="5.5" fill="#ffad83" stroke="${INK}" stroke-width="2.2"/>` +
    head3Q({
      x: -2,
      y: -22,
      s: 0.92,
      dir: 1,
      hair: '#161b3d',
      hairHi: '#34417a',
      expr: 'grit',
      rot: -10,
    }) +
    `</g>` +
    // Blazing dodgeball arc & impact ribbon
    `<path d="M62 56Q98 16 128 28" fill="none" stroke="#fff3a8" stroke-width="5.5" stroke-linecap="round" opacity="0.85"/>` +
    `<path d="M64 58Q98 20 124 30" fill="none" stroke="#ff3b5e" stroke-width="3" stroke-linecap="round"/>` +
    `<g transform="translate(128 28)">` +
    `<circle r="11" fill="#ff2449" stroke="${INK}" stroke-width="2.4"/>` +
    `<path d="M-8 -3Q0 -7 8 -2M-7 4Q0 1 7 5" fill="none" stroke="#ff96aa" stroke-width="1.9" stroke-linecap="round"/>` +
    `<circle cx="-3.5" cy="-4.5" r="2.8" fill="#fff6e0" opacity="0.85"/>` +
    `</g>` +
    // Speed lines & dust puff behind hero
    `<polygon points="46,96 86,86 78,104 42,108" fill="#839bff" opacity="0.36"/>` +
    `<path d="M44 82L78 76M36 92L74 88M58 106L94 98" stroke="#fff3b0" stroke-width="2.6" stroke-linecap="round"/>` +
    // Hero close-up big-headed runner diving right (red jersey)
    `<g transform="translate(106 76)">` +
    `<ellipse cx="4" cy="34" rx="34" ry="8" fill="#0c0824" opacity="0.62"/>` +
    // Back arm & trail leg
    `<path d="M-12 0L-34 -8" stroke="#b51636" stroke-width="10" stroke-linecap="round"/>` +
    `<circle cx="-35" cy="-9" r="5.5" fill="#d97c57" stroke="${INK}" stroke-width="2.2"/>` +
    `<path d="M-12 14L-32 25" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
    sneaker(-35, 25, 22, '#ff3556', 1) +
    // Chunky low-poly torso leaning forward
    poly('-16,-12 16,-8 14,17 -18,14', '#ff3556', INK, 2.8) +
    poly('-16,-12 16,-8 15,2 -17,-1', '#ff6e86') +
    poly('-17,10 14,12 12,21 -16,19', '#201d3e', INK, 2.4) +
    // Forward driving knee & sneaker
    `<path d="M6 16L24 27" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
    sneaker(28, 28, -14, '#ff3556', 1) +
    // Reaching front arm grabbing toward giant coin
    `<path d="M12 -2L39 -12" stroke="${INK}" stroke-width="12.5" stroke-linecap="round"/>` +
    `<path d="M12 -2L38 -11" stroke="#ff3556" stroke-width="8.5" stroke-linecap="round"/>` +
    `<circle cx="42" cy="-13" r="6.4" fill="#ffad83" stroke="${INK}" stroke-width="2.4"/>` +
    // Big low-poly 3/4 head
    head3Q({
      x: 4,
      y: -23,
      s: 1.18,
      dir: 1,
      hair: '#3b1c2d',
      hairHi: '#6b3251',
      expr: 'hype',
      rot: 11,
    }) +
    `</g>` +
    // Giant foreground gleaming gold star-coin + orbiting coins
    coin3D(180, 54, 24, -10, true) +
    coin3D(195, 96, 12, 16, false) +
    coin3D(156, 17, 10, -22, false) +
    spark(152, 42, 7.5, '#fff9c4') +
    spark(206, 30, 6, '#ffe566') +
    spark(164, 82, 5.5, '#ffffff') +
    // Crisp arcade frame rim
    `<rect x="1.5" y="1.5" width="217" height="119" fill="none" stroke="#ffdf52" stroke-width="3" opacity="0.45"/>`
  )
}

// 1: Plaza Neón — 3/4 beveled glowing symbol tiles, collapsing trapdoor pit & hero leaping across
function plazaPoster() {
  const tile3D = (cx, cy, w, h, d, top, lit, side, sideDark, glyph) =>
    `<g transform="translate(${cx} ${cy})">` +
    poly(`${-w},0 0,${h} 0,${h + d} ${-w},${d}`, side, INK, 2.4) +
    poly(`0,${h} ${w},0 ${w},${d} 0,${h + d}`, sideDark, INK, 2.4) +
    poly(`0,${-h} ${w},0 0,${h} ${-w},0`, top, INK, 2.5) +
    `<polygon points="0,${-h + 4.5} ${w - 7},0 0,${h - 4.5} ${-w + 7},0" fill="none" stroke="${lit}" stroke-width="2.2" opacity="0.9"/>` +
    glyph +
    `</g>`

  return (
    // Deep cyberpunk twilight sky + neon skyline + concert spotlights
    `<rect x="0" y="0" width="220" height="122" fill="#0b0524"/>` +
    poly('0,0 220,0 220,54 0,54', '#220b52') +
    poly('0,0 90,0 130,54 0,54', '#381373', '', 0) +
    poly('110,16 32,0 66,0', '#ff3ea5', '', 0) +
    poly('110,16 154,0 188,0', '#1cd4ff', '', 0) +
    `<g opacity="0.28">${poly('110,18 6,122 72,122', '#ff3ea5')}${poly('110,18 148,122 214,122', '#1cd4ff')}</g>` +
    // Low-poly neon buildings left & right
    poly('0,14 26,8 34,54 0,54', '#16093b', '#6d39c9', 1.4) +
    poly('26,22 50,18 54,54 26,54', '#1e0c4d', '#8c4cf0', 1.4) +
    poly('168,18 194,12 196,54 166,54', '#1b0b47', '#35c6ff', 1.4) +
    poly('190,6 220,12 220,54 188,54', '#140836', '#ff4794', 1.4) +
    `<path d="M8 20H20M8 28H20M32 28H44M174 26H188M198 18H212M198 26H212" stroke="#8ff8ff" stroke-width="2.2" opacity="0.75"/>` +
    // Overhead neon beacon diamond
    poly('110,4 126,18 110,32 94,18', '#14b4ff', '#d6f9ff', 2) +
    poly('110,8 120,18 110,28 100,18', '#ffffff', '', 0) +
    // Deep abyss floor grid lines
    `<path d="M0 78L220 78M0 100L220 100M55 54L18 122M110 54L110 122M165 54L202 122" stroke="#421c8a" stroke-width="1.6" opacity="0.65"/>` +
    // Falling cracked purple tile & tumbling rival in the pit (center-back)
    `<g transform="translate(86 58) rotate(-26)">` +
    poly('-22,-8 22,-8 26,6 -18,6', '#46218c', INK, 2.2) +
    poly('-18,6 26,6 22,14 -22,14', '#220f4a', INK, 2) +
    `<path d="M-6 -8L2 0L-3 6" fill="none" stroke="#ff5698" stroke-width="1.8"/>` +
    `</g>` +
    `<path d="M74 34L78 48M92 30L94 45" stroke="#ffdc54" stroke-width="2" stroke-linecap="round" opacity="0.85"/>` +
    rivalSilhouette(84, 52, 0.72, 148, '#ffd447', '#1a0c3d') +
    // Back-left Hot Pink Circle tile (3/4 diamond perspective)
    tile3D(
      42,
      78,
      44,
      21,
      14,
      '#ff2d66',
      '#ff9cb8',
      '#b81444',
      '#78092c',
      `<ellipse cx="0" cy="0" rx="16" ry="8.5" fill="none" stroke="#ffffff" stroke-width="5.2"/>`,
    ) +
    // Far-right Solar Gold Diamond tile
    tile3D(
      188,
      78,
      40,
      20,
      14,
      '#ffbb1c',
      '#fff09c',
      '#c77900',
      '#824a00',
      `<polygon points="0,-10 18,0 0,10 -18,0" fill="none" stroke="#ffffff" stroke-width="4.8" stroke-linejoin="round"/>`,
    ) +
    // Center-foreground Hero Electric Cyan Cross tile (largest, highest contrast!)
    tile3D(
      118,
      93,
      54,
      24,
      15,
      '#15a2ff',
      '#99ecff',
      '#0b66bf',
      '#063c80',
      `<path d="M-16 -8L16 8M-16 8L16 -8" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/>`,
    ) +
    // Neon motion ribbon from pink tile onto cyan cross tile
    `<path d="M48 64Q84 26 116 56" fill="none" stroke="#78f7ff" stroke-width="5" stroke-linecap="round" opacity="0.8"/>` +
    `<path d="M44 70Q84 36 110 66" fill="none" stroke="#ff66a6" stroke-width="2.5" stroke-linecap="round" opacity="0.85"/>` +
    // Foreground close-up blue-jersey hero leaping dynamically onto the cyan Cross tile
    `<g transform="translate(124 56)">` +
    `<ellipse cx="-2" cy="34" rx="22" ry="7" fill="#06214f" opacity="0.55"/>` +
    // Trailing leg
    `<path d="M-12 10L-34 14" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
    sneaker(-38, 13, 28, '#287aff', 1) +
    // Back arm
    `<path d="M-12 -4L-30 -16" stroke="#1446b0" stroke-width="9" stroke-linecap="round"/>` +
    `<circle cx="-32" cy="-18" r="5.2" fill="#d97c57" stroke="${INK}" stroke-width="2.2"/>` +
    // Low-poly blue jersey torso
    poly('-14,-11 16,-9 13,14 -16,12', '#287aff', INK, 2.8) +
    poly('-14,-11 16,-9 14,1 -15,-1', '#69b4ff') +
    poly('-15,8 13,10 11,18 -14,16', '#1e1b3d', INK, 2.4) +
    // Front landing leg reaching down to cross tile
    `<path d="M6 14L20 26" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
    sneaker(23, 28, -16, '#287aff', 1) +
    // Front arm pumping forward
    `<path d="M12 -2L34 -12" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>` +
    `<path d="M12 -2L33 -11" stroke="#287aff" stroke-width="8" stroke-linecap="round"/>` +
    `<circle cx="36" cy="-13" r="5.8" fill="#ffad83" stroke="${INK}" stroke-width="2.4"/>` +
    // Close-up expressive low-poly head
    head3Q({
      x: 4,
      y: -23,
      s: 1.12,
      dir: 1,
      hair: '#141734',
      hairHi: '#344080',
      expr: 'fierce',
      rot: 9,
    }) +
    `</g>` +
    spark(22, 46, 6.5, '#80f9ff') +
    spark(164, 34, 7, '#ff73bd') +
    spark(196, 48, 5, '#ffe566') +
    `<rect x="1.5" y="1.5" width="217" height="119" fill="none" stroke="#6ef2ff" stroke-width="3" opacity="0.42"/>`
  )
}

// 2: Lluvia de paquetes — Giant falling 3D parcels, glowing crimson target rings & panicked hero slide-dodge
function lluviaPoster() {
  return (
    // Dramatic logistics sunset sky + diagonal sunbeams
    `<rect x="0" y="0" width="220" height="122" fill="#291247"/>` +
    poly('0,0 220,0 220,62 0,74', '#6b1e54') +
    poly('0,22 220,8 220,70 0,78', '#c43e2d') +
    poly('40,34 220,24 220,76 0,80', '#ff8a2b') +
    `<g opacity="0.28">${poly('56,0 92,0 132,88 30,88', '#ffe380')}${poly('144,0 176,0 212,86 150,86', '#ffd266')}</g>` +
    // Overhead gantry crane beam & distant warehouse silhouettes
    poly('0,44 36,36 46,72 0,74', '#261742') +
    poly('176,40 220,30 220,76 172,76', '#261742') +
    `<path d="M0 10H220M0 17H220M10 10L24 17L38 10L52 17L66 10L80 17L94 10L108 17L122 10L136 17L150 10L164 17L178 10L192 17L206 10L220 17" fill="none" stroke="#181236" stroke-width="2.6"/>` +
    // Distant falling parcel silhouettes
    parcel3D(186, 26, 0.36, 14) +
    `<path d="M182 4V14M190 2V12" stroke="#ffe799" stroke-width="1.8" stroke-linecap="round"/>` +
    // 3/4 logistics depot concrete deck + hazard curb
    poly('0,74 220,66 220,122 0,122', '#263061', INK, 2.2) +
    poly('0,74 220,66 220,73 0,81', '#ffca2b', INK, 1.8) +
    `<path d="M14 75L26 80M42 74L54 79M70 73L82 78M98 72L110 77M126 71L138 76M154 70L166 75M182 69L194 74" stroke="${INK}" stroke-width="4.5"/>` +
    poly('0,88 220,80 220,122 0,122', '#1c244d') +
    // Secondary danger ring right + fleeing green rival
    `<g transform="translate(188 90)">` +
    `<ellipse rx="28" ry="10" fill="#ff214d" opacity="0.35"/>` +
    `<ellipse rx="20" ry="7" fill="none" stroke="#ff5274" stroke-width="2.2"/>` +
    `<ellipse rx="9" ry="3.2" fill="#ffd9e2"/>` +
    `</g>` +
    rivalSilhouette(196, 68, 0.62, 18, '#5cffc8', '#152047') +
    // Primary pulsing crimson target zone under hero parcel
    `<g transform="translate(76 96)">` +
    `<ellipse rx="46" ry="16" fill="#ff1e4d" opacity="0.4"/>` +
    `<ellipse rx="36" ry="12.5" fill="none" stroke="#ff4d72" stroke-width="3"/>` +
    `<ellipse rx="22" ry="7.6" fill="none" stroke="#ff9cb0" stroke-width="2.4"/>` +
    `<ellipse rx="10" ry="3.5" fill="#fff0f4"/>` +
    `</g>` +
    // Exploding landed crate on far-left with low-poly impact cloud
    poly('6,86 18,74 34,76 44,88 30,96 10,95', '#ffd8a8', INK, 1.8) +
    parcel3D(22, 68, 0.56, -24) +
    spark(44, 72, 6, '#ffe566') +
    // Fierce vertical wind streaks & air-shock cone around giant falling parcel
    `<path d="M44 4V32M58 0V24M84 0V22M98 4V34M72 68V88" stroke="#fff2b3" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M46 66L72 78L98 66" fill="none" stroke="#ff5778" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
    // HERO HAZARD: Huge close-up 3/4 cardboard parcel plummeting!
    parcel3D(72, 42, 1.32, -10) +
    // Dramatic skid & speed streaks behind diving yellow hero
    `<path d="M88 94L122 92M94 102L126 100M102 82L124 82" stroke="#fff3a8" stroke-width="2.8" stroke-linecap="round"/>` +
    // FOREGROUND CLOSE-UP HERO: Yellow-jersey cabezón doing panicked slide-dodge right!
    `<g transform="translate(144 74)">` +
    `<ellipse cx="6" cy="30" rx="32" ry="8" fill="#0d0d29" opacity="0.6"/>` +
    // Flailing back arm
    `<path d="M-12 -2L-30 -16" stroke="#c27600" stroke-width="9.5" stroke-linecap="round"/>` +
    `<circle cx="-31" cy="-18" r="5.5" fill="#ffad83" stroke="${INK}" stroke-width="2.2"/>` +
    // Sliding legs & chunky sneakers forward
    `<path d="M-10 14L-28 24M8 14L30 22" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
    sneaker(-29, 25, 18, '#ffbb1b', 1) +
    sneaker(34, 22, -26, '#ffbb1b', 1) +
    // Low-poly yellow jersey torso tilted in panic slide
    poly('-16,-10 15,-12 16,14 -14,16', '#ffbb1b', INK, 2.8) +
    poly('-16,-10 15,-12 15,-1 -15,1', '#ffe470') +
    poly('-14,10 15,8 14,17 -13,18', '#22203e', INK, 2.4) +
    // Front bracing arm
    `<path d="M14 0L32 10" stroke="${INK}" stroke-width="11.5" stroke-linecap="round"/>` +
    `<path d="M14 0L31 9" stroke="#ffbb1b" stroke-width="7.8" stroke-linecap="round"/>` +
    `<circle cx="34" cy="11" r="5.6" fill="#ffad83" stroke="${INK}" stroke-width="2.4"/>` +
    // Big low-poly head glancing back toward the giant crate in pure panic!
    head3Q({
      x: -2,
      y: -23,
      s: 1.18,
      dir: -1,
      hair: '#7d2f20',
      hairHi: '#b84c35',
      expr: 'panic',
      rot: 14,
    }) +
    // Comic panic shock spikes around head
    `<path d="M16 -38L24 -44M22 -28L31 -30M20 -18L29 -17" stroke="#fff4a8" stroke-width="2.6" stroke-linecap="round"/>` +
    `</g>` +
    spark(112, 24, 6.5, '#fff5b8') +
    `<rect x="1.5" y="1.5" width="217" height="119" fill="none" stroke="#ffae33" stroke-width="3" opacity="0.45"/>`
  )
}

// 3: Barrido municipal — Circular coastal pier, rotating striped hazard bar, knockback rival & acrobatic hero jump
function barridoPoster() {
  return (
    // Coastal arcade teal-navy sky + floodlight rays + harbor horizon
    `<rect x="0" y="0" width="220" height="122" fill="#09163a"/>` +
    poly('0,0 220,0 220,58 0,58', '#12366e') +
    poly('0,24 220,16 220,62 0,66', '#166e85') +
    poly('0,44 220,38 220,66 0,68', '#27b8ad') +
    // Harbor floodlight beams
    `<g opacity="0.25">${poly('24,0 56,0 112,72 60,72', '#7dfff2')}${poly('176,0 208,0 156,74 118,74', '#ffe266')}</g>` +
    // Silhouetted harbor bridge, crane & lighthouse on horizon
    poly('0,46 18,40 24,58 0,58', '#0d224f') +
    poly('194,20 204,20 208,58 190,58', '#0e2554', '#5fffe8', 1.2) +
    poly('196,24 202,24 202,29 196,29', '#fff6a6') +
    `<path d="M24 54Q72 34 120 54M120 54Q156 38 192 54" fill="none" stroke="#0d224f" stroke-width="3"/>` +
    // Dark faceted ocean water below pier
    poly('0,64 220,64 220,122 0,122', '#091b47') +
    poly('0,92 64,104 0,122', '#103473') +
    poly('220,86 154,106 220,122', '#103473') +
    `<path d="M6 112L36 110M184 114L214 112" stroke="#4fffe8" stroke-width="2" stroke-linecap="round" opacity="0.5"/>` +
    // 3/4 Elevated circular pier deck with thick armored rim
    `<ellipse cx="106" cy="91" rx="102" ry="35" fill="#0d1e4d" stroke="${INK}" stroke-width="3"/>` +
    `<ellipse cx="106" cy="82" rx="102" ry="34" fill="#1e468f" stroke="#52ffe6" stroke-width="4"/>` +
    `<ellipse cx="106" cy="82" rx="74" ry="24" fill="#2a5cb0" stroke="#78fff0" stroke-width="1.8" opacity="0.75"/>` +
    `<path d="M18 82H194M106 50V114M40 60L172 104M172 60L40 104" stroke="#163570" stroke-width="2" opacity="0.65"/>` +
    `<ellipse cx="106" cy="82" rx="32" ry="11" fill="#162f68" stroke="#ffcb2b" stroke-width="2.4"/>` +
    // Sweeping rotational motion-blur swoosh wedges behind the rotating arm
    `<path d="M106 76L22 50A94 31 0 0 1 68 47Z" fill="#ff942e" opacity="0.5"/>` +
    `<path d="M106 76L208 98A96 32 0 0 1 162 111Z" fill="#ff942e" opacity="0.55"/>` +
    `<path d="M28 60A82 27 0 0 1 78 49" fill="none" stroke="#6dffee" stroke-width="3.4" stroke-linecap="round"/>` +
    `<path d="M186 98A82 27 0 0 1 134 112" fill="none" stroke="#ffe159" stroke-width="3.6" stroke-linecap="round"/>` +
    // Mid-left rival (red jersey) getting knocked tumbling off the pier!
    `<g transform="translate(36 66) rotate(-32) scale(0.68)">` +
    `<path d="M-14 -4L-28 -16M12 -4L24 -18M-8 14L-20 26M10 12L24 22" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/>` +
    sneaker(-22, 26, 20, '#ff3556', 1) +
    sneaker(25, 22, -25, '#ff3556', 1) +
    poly('-12,-10 12,-10 11,12 -11,12', '#ff3556', INK, 2.6) +
    head3Q({
      x: 0,
      y: -22,
      s: 0.94,
      dir: 1,
      hair: '#3b1c2d',
      hairHi: '#6b3251',
      expr: 'panic',
      rot: -12,
    }) +
    `</g>` +
    spark(56, 56, 7.5, '#ffe552') +
    spark(22, 42, 5.5, '#78fff0') +
    // HERO HAZARD: Massive 3D striped rotating sweeper arm slashing diagonally to foreground!
    `<g transform="translate(106 78) rotate(14)">` +
    `<polygon points="-94,6 106,6 106,18 -94,18" fill="#0d0926" opacity="0.52"/>` +
    poly('-94,-9 106,-11 106,7 -94,5', '#ff521c', INK, 2.8) +
    poly('-94,-9 106,-11 106,-4 -94,-3', '#ff8c42') +
    poly('-76,-9 -60,-9 -67,5 -83,5', '#fff4c2', INK, 1.4) +
    poly('-44,-9 -28,-10 -35,5 -51,5', '#fff4c2', INK, 1.4) +
    poly('18,-10 36,-10 29,6 11,6', '#fff4c2', INK, 1.4) +
    poly('54,-10 72,-11 65,6 47,6', '#fff4c2', INK, 1.4) +
    poly('88,-11 106,-11 106,7 82,7', '#ff214d', INK, 2.4) +
    poly('-94,-9 -82,-9 -82,5 -94,5', '#ff214d', INK, 2.4) +
    `</g>` +
    // Central armored golden rotary turret hub
    `<ellipse cx="106" cy="80" rx="20" ry="12" fill="#18224f" stroke="${INK}" stroke-width="2.6"/>` +
    `<ellipse cx="106" cy="73" rx="16" ry="10" fill="#ffb81c" stroke="${INK}" stroke-width="2.4"/>` +
    `<ellipse cx="106" cy="70" rx="11" ry="6.2" fill="#ffe673"/>` +
    `<ellipse cx="106" cy="68" rx="6" ry="4" fill="#ff2e55" stroke="#ffffff" stroke-width="1.6"/>` +
    // Acrobatic jump arc underneath foreground hero
    `<path d="M114 92Q146 66 178 96" fill="none" stroke="#6effe6" stroke-width="4" stroke-linecap="round" stroke-dasharray="9 6"/>` +
    // FOREGROUND CLOSE-UP HERO: Neon-mint cabezón soaring high over the orange sweeper bar!
    `<g transform="translate(152 51)">` +
    // Spread balance arms
    `<path d="M-14 -2L-34 -14" stroke="${INK}" stroke-width="11.5" stroke-linecap="round"/>` +
    `<path d="M-14 -2L-33 -13" stroke="#00e29a" stroke-width="7.8" stroke-linecap="round"/>` +
    `<circle cx="-36" cy="-15" r="5.6" fill="#ffad83" stroke="${INK}" stroke-width="2.2"/>` +
    `<path d="M14 -2L36 -12" stroke="${INK}" stroke-width="11.5" stroke-linecap="round"/>` +
    `<path d="M14 -2L35 -11" stroke="#00e29a" stroke-width="7.8" stroke-linecap="round"/>` +
    `<circle cx="38" cy="-13" r="5.8" fill="#ffad83" stroke="${INK}" stroke-width="2.2"/>` +
    // Low-poly neon-mint jersey torso
    poly('-14,-11 15,-11 13,11 -13,11', '#00e29a', INK, 2.8) +
    poly('-14,-11 15,-11 14,0 -14,0', '#70ffd2') +
    poly('-13,7 13,7 11,15 -11,15', '#1f1d3d', INK, 2.4) +
    // Tucked hurdle knees & chunky sneakers clearing the beam!
    `<path d="M-8 13L-18 21M8 13L20 19" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/>` +
    sneaker(-18, 22, -24, '#00e29a', -1) +
    sneaker(23, 20, 22, '#00e29a', 1) +
    // Close-up expressive low-poly head
    head3Q({
      x: 1,
      y: -21,
      s: 1.08,
      dir: -1,
      hair: '#2a183b',
      hairHi: '#563375',
      expr: 'hype',
      rot: -6,
    }) +
    `</g>` +
    spark(196, 30, 6.5, '#78fff0') +
    spark(114, 24, 5.5, '#fff5a8') +
    `<rect x="1.5" y="1.5" width="217" height="119" fill="none" stroke="#54ffe6" stroke-width="3" opacity="0.45"/>`
  )
}

// 4: Hora punta — 3/4 twilight highway, racing cars, sunken pit, hanging crane platform & hero leaping over headlights
function horaPuntaPoster() {
  return (
    // Twilight rush-hour metropolis sky + neon towers
    `<rect x="0" y="0" width="220" height="122" fill="#111642"/>` +
    poly('0,0 220,0 220,46 0,54', '#243487') +
    poly('0,18 220,8 220,48 0,56', '#3d5ec9') +
    // Low-poly city towers
    poly('0,8 26,4 28,50 0,52', '#171f57', '#5deeff', 1.3) +
    poly('26,16 54,12 56,48 26,50', '#1d296e', '#7aa2ff', 1.3) +
    poly('56,22 82,18 84,46 56,48', '#151c4f') +
    poly('176,10 202,4 204,44 174,46', '#1a2463', '#5deeff', 1.3) +
    poly('200,14 220,10 220,44 198,44', '#131a4a') +
    `<path d="M6 16H20M6 24H20M32 22H48M32 30H48M182 18H196M182 26H196" stroke="#ffe57a" stroke-width="2" opacity="0.75"/>` +
    // Overhead yellow construction crane boom at top-right
    poly('116,0 220,0 220,10 124,10', '#ffb81c', INK, 2) +
    `<path d="M126 1L136 9L146 1L156 9L166 1L176 9L186 1L196 9L206 1L216 9" fill="none" stroke="${INK}" stroke-width="2"/>` +
    // Far finish sidewalk + cheering green rival silhouette
    poly('0,44 152,32 162,40 0,52', '#7084bd', INK, 1.8) +
    `<path d="M14 47L26 46M42 45L54 44M70 43L82 42" stroke="#ffffff" stroke-width="3.5"/>` +
    rivalSilhouette(44, 34, 0.44, -8, '#66ffd0', '#161b47') +
    // Far traffic lane (upper-right to mid-left)
    poly('0,52 220,36 220,62 0,78', '#161c3d', INK, 1.8) +
    `<path d="M10 64L42 62M64 60L96 58M118 56L150 54" stroke="#ffe166" stroke-width="2.4" stroke-dasharray="14 10" opacity="0.75"/>` +
    // 3/4 Blue delivery truck on far lane (upper-right)
    `<g transform="translate(178 44)">` +
    `<polygon points="-58,8 -28,1 -28,16 -58,15" fill="#fff599" opacity="0.34"/>` +
    poly('-28,-2 -12,-10 34,-12 34,8 -28,12', '#2294ff', INK, 2.2) +
    poly('-12,-10 34,-12 34,-3 -10,-1', '#69c8ff') +
    poly('-28,-2 -14,-8 -14,6 -28,8', '#8af2ff', INK, 1.8) +
    `<circle cx="-18" cy="11" r="4.5" fill="${INK}" stroke="#7aa2ff" stroke-width="1.3"/>` +
    `<circle cx="20" cy="8" r="4.5" fill="${INK}" stroke="#7aa2ff" stroke-width="1.3"/>` +
    `</g>` +
    // Middle sunken dark construction pit + yellow-black hazard edge
    poly('0,78 220,60 220,90 0,108', '#08091c', INK, 2) +
    poly('0,75 220,57 220,63 0,81', '#ffbe1c', INK, 1.8) +
    `<path d="M12 76L24 79M40 73L52 76M68 71L80 74M96 68L108 71M124 66L136 69M152 63L164 66M180 61L192 64" stroke="${INK}" stroke-width="4.2"/>` +
    // Hanging yellow crane platform & taut steel cables over pit (right-center)
    `<path d="M148 10V72M194 10V68" stroke="#e2eeff" stroke-width="2.4"/>` +
    `<path d="M148 10V72M194 10V68" stroke="${INK}" stroke-width="1" stroke-dasharray="4 4" opacity="0.45"/>` +
    poly('136,72 206,66 212,78 142,84', '#ffbe1c', INK, 2.4) +
    poly('136,72 206,66 208,71 138,77', '#fff099') +
    poly('142,84 212,78 212,86 142,92', '#b86200', INK, 2.2) +
    `<circle cx="148" cy="74" r="2.8" fill="#2d365c"/>` +
    `<circle cx="194" cy="70" r="2.8" fill="#2d365c"/>` +
    // Foreground asphalt highway lane (bottom)
    poly('0,104 220,86 220,122 0,122', '#1d244d', INK, 2) +
    `<path d="M16 116L58 112M82 110L124 106M148 104L190 100" stroke="#ffe166" stroke-width="3" opacity="0.75"/>` +
    // Knocked flying orange cone & standing cone
    cone3D(128, 78, 0.9, 34) +
    cone3D(206, 98, 1.05, 0) +
    // Blazing headlight cones & 3/4 crimson sports car barrelling from left!
    `<polygon points="76,84 152,66 146,100 74,98" fill="#fff599" opacity="0.32"/>` +
    `<polygon points="76,86 132,76 128,92 75,94" fill="#fffbe0" opacity="0.48"/>` +
    `<g transform="translate(40 88) rotate(-5)">` +
    `<path d="M-40 -6L-22 -6M-44 2L-24 2M-38 10L-22 10" stroke="#ff7a96" stroke-width="2.6" stroke-linecap="round"/>` +
    poly('-30,4 38,0 40,14 -28,18', '#ff2a50', INK, 2.6) +
    poly('-30,4 38,0 38,6 -29,10', '#ff6e89') +
    poly('-18,-10 14,-11 26,1 -24,4', '#ff2a50', INK, 2.4) +
    poly('-12,-8 12,-9 20,0 -16,2', '#82eeff', INK, 1.8) +
    poly('34,1 40,0 40,6 34,7', '#fff8ad') +
    `<circle cx="-14" cy="17" r="6.5" fill="${INK}" stroke="#87a6ff" stroke-width="1.8"/>` +
    `<circle cx="24" cy="14" r="6.5" fill="${INK}" stroke="#87a6ff" stroke-width="1.8"/>` +
    `</g>` +
    // Curved golden lane-hop trajectory arc over car toward crane platform
    `<path d="M46 84Q98 22 162 66" fill="none" stroke="#ffe45e" stroke-width="4.2" stroke-linecap="round" stroke-dasharray="10 6"/>` +
    // FOREGROUND CLOSE-UP HERO: Red-jersey cabezón mid-leap across oncoming traffic onto crane platform!
    `<g transform="translate(104 56)">` +
    // Trailing leg
    `<path d="M-12 12L-34 22" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
    sneaker(-37, 23, 24, '#ff3556', 1) +
    // Back arm
    `<path d="M-12 -4L-30 -14" stroke="#b51636" stroke-width="9" stroke-linecap="round"/>` +
    `<circle cx="-32" cy="-16" r="5.4" fill="#d97c57" stroke="${INK}" stroke-width="2.2"/>` +
    // Low-poly red jersey torso
    poly('-14,-11 16,-9 14,14 -16,12', '#ff3556', INK, 2.8) +
    poly('-14,-11 16,-9 15,1 -15,-1', '#ff6e86') +
    poly('-15,8 14,10 12,18 -14,16', '#201d3e', INK, 2.4) +
    // Front leaping knee & sneaker reaching toward yellow platform
    `<path d="M8 14L28 20" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` +
    sneaker(32, 20, -18, '#ff3556', 1) +
    // Front reaching fist
    `<path d="M14 -2L36 -10" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>` +
    `<path d="M14 -2L35 -9" stroke="#ff3556" stroke-width="8" stroke-linecap="round"/>` +
    `<circle cx="38" cy="-11" r="5.8" fill="#ffad83" stroke="${INK}" stroke-width="2.4"/>` +
    // Close-up expressive low-poly head
    head3Q({
      x: 4,
      y: -22,
      s: 1.12,
      dir: 1,
      hair: '#3b1c2d',
      hairHi: '#6b3251',
      expr: 'hype',
      rot: 10,
    }) +
    `</g>` +
    // Action speed slashes & glints
    `<path d="M62 24L84 20M54 32L76 29M138 30L160 28" stroke="#85f4ff" stroke-width="2.4" stroke-linecap="round"/>` +
    spark(164, 54, 6.5, '#fff6b0') +
    spark(76, 62, 5.5, '#85f4ff') +
    `<rect x="1.5" y="1.5" width="217" height="119" fill="none" stroke="#62ebff" stroke-width="3" opacity="0.45"/>`
  )
}

const POSTERS = [mercadoPoster, plazaPoster, lluviaPoster, barridoPoster, horaPuntaPoster]

export function posterArt(index) {
  const build = POSTERS[Number(index)] || POSTERS[0]
  return build()
}
