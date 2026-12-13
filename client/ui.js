import plus from 'lucide-static/icons/plus.svg'
import users from 'lucide-static/icons/users.svg'
import trophy from 'lucide-static/icons/trophy.svg'
import game from 'lucide-static/icons/gamepad-2.svg'
import music from 'lucide-static/icons/volume-2.svg'
import mute from 'lucide-static/icons/volume-x.svg'
import help from 'lucide-static/icons/circle-help.svg'
import full from 'lucide-static/icons/maximize.svg'
import exit from 'lucide-static/icons/door-open.svg'
import close from 'lucide-static/icons/x.svg'
import copy from 'lucide-static/icons/copy.svg'
import shirt from 'lucide-static/icons/shirt.svg'
import key from 'lucide-static/icons/key-round.svg'
import arrow from 'lucide-static/icons/arrow-right.svg'
import check from 'lucide-static/icons/check.svg'
import crown from 'lucide-static/icons/crown.svg'
import filter from 'lucide-static/icons/list-filter.svg'
import monitor from 'lucide-static/icons/monitor.svg'
export const ic = {
  plus,
  users,
  trophy,
  game,
  music,
  mute,
  help,
  full,
  exit,
  close,
  copy,
  shirt,
  key,
  arrow,
  check,
  crown,
  filter,
  monitor,
}
export const $ = (sel) => document.querySelector(sel)
export const esc = (t) =>
  String(t)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const colors = ['#ff5266', '#469fff', '#16e19f', '#ffca21']
export const games = ['Mercado a la fuga', 'Plaza Neón']
export const symbols = ['● Círculo', '× Cruz', '◆ Rombo']
export const button = (act, body, cls = '', attrs = '') =>
  '<button type="button" class="' + cls + '" data-act="' + act + '" ' + attrs + '>' + body + '</button>'
export const tool = (act, icon, label) =>
  button(act, ic[icon], 'tool', 'aria-label="' + label + '" title="' + label + '"')
export const logo = `<div class="brand" aria-label="Don't Fall!"><div class="orbit"></div><div class="plate"></div><strong>DON’T</strong><strong>FALL!</strong><i>✦</i></div>`
export function menu() {
  return `<header class="live"><i></i> EN DIRECTO</header>
 <section class="home">${logo}
 <div class="facts">${users} 2–4 jugadores <b>·</b> ${trophy} 5 puntos</div>
 ${button('create', plus + 'Crear sala', 'primary big')}
 ${button('join', key + 'Unirse a sala', 'blue big')}
 ${button('help', help + 'Cómo jugar', 'plain')}
 </section>`
}
export function entry(join) {
  return `<form id="enter"><h2>${join ? 'Unirse a sala' : 'Crear sala'}</h2>
 <label>Tu nombre<input autofocus required autocomplete="nickname" id="name" maxlength="14" placeholder="¿Cómo te llamas?" value="${esc(localStorage.getItem('alias') || '')}"></label>
 ${join ? '<label>Código de sala<input id="code" required maxlength="5" minlength="5" pattern="[a-zA-Z0-9]{5}" placeholder="ABCDE" autocomplete="off"></label>' : ''}
 <small id="issue" role="alert"></small>
 <button class="primary">${join ? 'Unirme' : 'Crear sala'}${arrow}</button></form>`
}
export const instructions = `<h2>Cómo jugar</h2>
 <h3>1 · Reúne al equipo</h3><p>Crea una sala y comparte su código. Podéis jugar de 2 a 4 personas, cada una desde su navegador. Para practicar a solas añade a Pixel.</p>
 <h3>2 · ¡No te caigas!</h3><p>Confirma tu respuesta en 10 segundos. Si solo aciertas tú, ganas el punto. Si fallas, caes por la trampilla y vuelves en la siguiente pregunta.</p>
 <h3>3 · Gana el duelo</h3><p>Si hay varios aciertos, la ruleta elige un minijuego. Muévete con WASD o las flechas. En Mercado recoge monedas. En Plaza quédate sobre el símbolo indicado.</p>
 <h3>4 · Llega a cinco puntos</h3><p>El primer concursante que lo consiga se lleva la copa.</p>${button('close', '¡Entendido!', 'primary')}`
export function mixer(mix) {
  return (
    '<h2>Sonido</h2>' +
    ['Música', 'Locutor', 'Efectos']
      .map((l, i) => {
        const k = ['music', 'voice', 'fx'][i]
        return `<label>${l}<input type="range" min="0" max="1" step=".01" data-mix="${k}" value="${mix[k]}"></label>`
      })
      .join('') +
    button('mute', 'Silenciar todo', 'blue') +
    button('close', 'Listo', 'primary')
  )
}
const dot = (p) => '<i class="dot" style="background:' + colors[p.color] + '"></i>'
export function lobby(s, id) {
  const host = id === s.host,
    bot = s.players.some((p) => p.bot)
  return `<div class="roomcode">SALA ${button('copy', s.code + copy, 'plain')}</div>
 <aside><h2>En el plató <em>${s.players.length}/4</em></h2>
 <div class="players">${s.players.map((p) => `<div>${dot(p)} ${esc(p.name)} ${p.id === id ? '<small>Tú</small>' : ''}${p.id === s.host ? crown : ''}</div>`).join('')}
 ${host && (bot || s.players.length < 4) ? button('bot', (bot ? close : plus) + (bot ? 'Quitar a Pixel' : 'Añadir rival de práctica'), 'minor') : ''}</div>
 ${button('style', shirt + 'Vestuario', 'blue')}
 ${button('filters', filter + s.config.level + ' · ' + s.config.topics.length + ' temas', 'sub')}
 <p>${s.count} preguntas ${s.count === 0 ? '· Elige algún tema' : s.count < 17 ? '· Pueden repetirse' : ''}${s.config.rehearsal ? ' · Ensayo' : ''}</p>
 ${host ? button('start', 'Empezar ' + arrow, 'primary', s.count && s.players.length >= 2 ? '' : 'disabled') : '<p>Esperando al anfitrión…</p>'}
 </aside><div class="keys">WASD · Mover &nbsp; Espacio · Saltar &nbsp; E · Empujar</div>`
}
export function filters(s, id) {
  const host = s.host === id
  return `<h2>Preguntas</h2><fieldset ${host ? '' : 'disabled'}><label>Dificultad<select id="level">${['Mixta', 'Fácil', 'Media', 'Difícil'].map((l) => '<option ' + (l === s.config.level ? 'selected' : '') + '>' + l + '</option>').join('')}</select></label>
 <h3>Temas ${button('all', 'Marcar todos', 'plain')}</h3>
 <div class="topics">${s.topics.map((v, i) => `<label><input type="checkbox" value="${i}" ${s.config.topics.includes(v) ? 'checked' : ''}>${esc(v)}</label>`).join('')}</div>
 <label style="display:flex"><input type="checkbox" id="rehearsal" ${s.config.rehearsal ? 'checked' : ''}>Ensayo · Empezar con Australia</label>
 <p id="pool"></p></fieldset>${button('close', 'Listo', 'primary')}`
}
export function wardrobe(s, id) {
  const p = s.players.find((p) => p.id === id)
  const row = (title, k, values) =>
    '<label>' +
    title +
    '<select data-style="' +
    k +
    '">' +
    values
      .map(
        (v, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === p[k] ? 'selected' : '') +
          (k === 'color' && s.players.some((q) => q.id !== id && q.color === i) ? ' disabled' : '') +
          '>' +
          v +
          '</option>',
      )
      .join('') +
    '</select></label>'
  return (
    '<h2>Vestuario</h2><label>Nombre<input maxlength="14" id="alias" value="' +
    esc(p.name) +
    '"></label>' +
    row('Color', 'color', ['Coral', 'Azul', 'Menta', 'Amarillo']) +
    row('Pelo', 'hair', ['Rizos', 'Liso', 'Tupé', 'Melena']) +
    row('Expresión', 'face', ['Sonrisa', 'Sorpresa', 'Seriedad', 'Risa']) +
    row('Accesorio', 'accessory', ['Ninguno', 'Gafas', 'Bigote', 'Gorra']) +
    button('close', 'Listo', 'primary')
  )
}
const robot = `<div class="robot"><span>› ‹<br>⌣</span></div>`
export function quiz(s, id) {
  const q = s.question,
    reveal = s.phase === 'reveal',
    n = s.players.filter((p) => p.active).length
  const comment =
    n > 1
      ? '¡Hay duelo! Que gire la ruleta.'
      : n
        ? 'Un punto sin despeinarse.'
        : '¿Habéis estudiado juntos?'
  const visual =
    q.format === 'Bandera'
      ? '<img class="flag" alt="Bandera del concurso" src="' + q.visual + '">'
      : esc(q.visual)
  return `<section class="faces">${s.players.map((p) => `<div class="face" style="--player:${colors[p.color]}"><div class="tag">${p.id === id ? '★ ' : ''}${esc(p.name)} <b>${p.score}/5</b> <span id="lock-${p.id}">${!reveal && p.locked ? '✓' : ''}</span></div>${reveal ? '<div class="given ' + (p.active ? 'win' : 'lose') + '">' + (p.active ? '✓ ' : '✕ ') + esc(p.answer) + '</div>' : ''}</div>`).join('')}</section>
 <section class="desk"><div class="announcer">${robot}<small>RONDA ${s.round}</small></div>
 <div class="quiz"><small>${esc(q.topic)} &nbsp;·&nbsp; ${q.format}</small>
 <div class="prompt">${q.visual ? '<span class="visual">' + visual + '</span>' : ''}<h2>${esc(q.prompt)}</h2></div>
 ${
   reveal
     ? `<h2 class="solution">✓ ${esc(s.solution)}</h2><strong>${comment}</strong>`
     : `<form id="answer">${
         q.options.length
           ? '<div class="options">' +
             q.options
               .map((v, i) =>
                 button('option', '<b>' + 'ABCD'[i] + '</b>' + esc(v), 'choice', 'data-idx="' + i + '"'),
               )
               .join('') +
             '</div>'
           : '<input required id="typed" maxlength="60" autocomplete="off" placeholder="' +
             (q.format === 'Completar palabra'
               ? 'Escribe la palabra o las letras que faltan'
               : 'Escribe tu respuesta') +
             '">'
       }
 <button id="lock" class="primary" disabled>Confirmar ${check}</button></form>`
 }</div>
 <div class="timer" id="timer"></div></section>`
}
export function competition(s, id) {
  const p = s.players.find((p) => p.id === id),
    winner = s.players.find((p) => p.id === s.winner)
  const neon = s.game === 1,
    a = s.arena
  const board =
    '<div class="scores">' +
    s.players
      .map(
        (x) => `<div>${dot(x)}${esc(x.name)} <b>${x.score}/5</b><span id="stat-${x.id}"></span></div>`,
      )
      .join('') +
    '</div>'
  if (s.phase === 'final') {
    const awards = [
      ['hits', 'Enciclopedia con patas'],
      ['falls', 'Cliente del sótano'],
      ['pushes', 'Manos inquietas'],
      ['tomatoes', 'Tomate de oro'],
    ]
    return `<div class="center gala">${trophy}<h1>¡Gana ${esc(s.winnerName)}!</h1>
   ${[...s.players]
     .sort((a, b) => b.score - a.score)
     .map((p) => '<h3>' + dot(p) + esc(p.name) + ' · ' + p.score + '/5</h3>')
     .join('')}
   ${awards
     .map(([key, title]) => {
       const max = Math.max(...s.players.map((p) => p[key]))
       const best = s.players.filter((p) => p[key] === max)
       return max && best.length < s.players.length
         ? '<p>' + title + ' · ' + best.map((p) => esc(p.name)).join(', ') + '</p>'
         : ''
     })
     .join(
       '',
     )}${s.host === id ? button('rematch', 'Revancha', 'primary') : 'Esperando al anfitrión…'}${button('exit', 'Salir', 'plain')}</div>`
  }
  if (s.phase === 'result')
    return (
      board +
      '<div class="center"><h1>' +
      (s.winnerName
        ? '¡Punto para ' + esc(s.winnerName) + '!'
        : s.arena?.overtime
          ? 'Empate · Ronda sin punto'
          : '¡Nadie puntúa!') +
      '</h1><p>Volvemos al plató…</p></div>'
    )
  if (s.phase === 'draw')
    return (
      '<div class="center"><h2>La ruleta decide…</h2><div class="wheel">' +
      games.map((g, i) => '<div id="wheel' + i + '">' + g + '</div>').join('') +
      '</div></div>'
    )
  if (s.phase === 'travel') return '<h1 class="district">' + games[s.game] + '</h1>'
  const help = neon
    ? 'Alcanza el símbolo antes de que caiga el suelo'
    : a.overtime
      ? 'Atrapa la moneda central'
      : 'Recoge más monedas que tus rivales'
  return (
    board +
    `<div id="target"></div><div class="timer" id="timer"></div>
 ${s.phase === 'ready' ? '<div class="center"><small>' + (a.overtime ? (a.attempt === 1 ? 'MUERTE SÚBITA · 1/2' : 'ÚLTIMO INTENTO · SI EMPATÁIS, NADIE PUNTÚA') : 'PREPÁRATE') + '</small><h1>' + games[s.game] + '</h1>' + help + '</div>' : ''}
 <div id="audience">${button('camera', 'Cambiar foco', 'sub')}${['👏', '👻', '🍅'].map((v) => button('react', v, 'tool')).join('')}</div>
 <div class="keys">${neon ? 'WASD · Mover　Mayús · Plancha　E · Empujar' : 'WASD · Mover　Espacio · Saltar　E · Lanzar pelota'}</div>`
  )
}
