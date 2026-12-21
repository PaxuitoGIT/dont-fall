import { wardrobeIcon } from './wardrobe-icons.js'
import { awards } from './results.js'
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
export const games = DISTRICTS.map((d) => d.name)
export const symbols = ['● Círculo', '× Cruz', '◆ Rombo']
export const botLevels = [
  { id: 'easy', label: 'Fácil', hint: 'Acierta pocas y comete fallos en pruebas', color: '#2fe5a1' },
  { id: 'normal', label: 'Normal', hint: 'Rival equilibrado en preguntas y pruebas', color: '#5deeff' },
  { id: 'hard', label: 'Difícil', hint: 'Responde rápido y juega con precisión', color: '#ffbe34' },
  {
    id: 'very-hard',
    label: 'Muy difícil',
    hint: 'Casi infalible en preguntas y pruebas',
    color: '#ff5266',
  },
]
export function botLevelInfo(id) {
  const index = Math.max(
    0,
    botLevels.findIndex((item) => item.id === (id || 'normal')),
  )
  return { index, ...botLevels[index] }
}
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
 <h3>1 · Reúne al equipo</h3><p>Crea una sala y comparte su código. Podéis jugar de 2 a 4 personas, cada una desde su navegador. Para practicar, añade hasta tres rivales de IA y ajusta su nivel.</p>
 <h3>2 · ¡No te caigas!</h3><p>Confirma tu respuesta en 10 segundos. Si solo aciertas tú, ganas el punto. Si fallas, caes por la trampilla y vuelves en la siguiente pregunta.</p>
 <h3>3 · Gana el duelo</h3><p>Si hay varios aciertos, la ruleta sortea entre todos los minijuegos. En Mercado recoge monedas, en Plaza quédate sobre el símbolo, en Lluvia de paquetes esquiva las zonas marcadas, en Puerto Grúa salta la barra con Espacio y en Hora punta cruza casilla a casilla evitando coches y usando grúas sobre las obras. En móvil juega siempre en horizontal usando el joystick, las flechas y los botones táctiles en pantalla.</p>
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
export function poolText(count) {
  return (
    count +
    ' preguntas' +
    (count < 17 ? ' · ' + (count ? 'Pueden repetirse' : 'Selecciona un tema') : '')
  )
}
export function canRehearse(config) {
  return config.topics.includes('Cultura general') && ['Mixta', 'Fácil'].includes(config.level)
}
export function introOverlay(s, id) {
  const votes = s.introSkip?.votes || []
  const needed = Math.max(1, s.introSkip?.needed || 1)
  const voted = votes.includes(id)
  const text = voted
    ? needed > 1
      ? '✓ Esperando… ' + votes.length + '/' + needed
      : '✓ Saltando…'
    : needed > 1
      ? 'Saltar intro · ' + votes.length + '/' + needed
      : 'Saltar intro'
  return `<div class="intro-skip"><button type="button" id="skip-intro" data-act="skip-intro" class="${voted ? 'voted' : ''}" ${voted ? 'disabled' : ''}>${text}</button></div>`
}
export function lobby(s, id) {
  const host = id === s.host,
    bots = s.players.filter((p) => p.bot).length,
    connected = s.players.filter((p) => !p.offline).length,
    ai = botLevelInfo(s.config.botDifficulty),
    aiPct = Math.round((ai.index / (botLevels.length - 1)) * 100)
  return `<div class="roomcode">SALA ${button('copy', s.code + copy, 'plain')}</div>
 <aside><h2>En el plató <em>${s.players.length}/4</em></h2>
 <div class="players">${s.players.map((p) => `<div data-seat>${dot(p)} ${esc(p.name)} ${p.id === id ? '<small>Tú</small>' : ''}${p.offline ? '<small class="offline">Reconectando…</small>' : ''}${p.id === s.host ? crown : ''}</div>`).join('')}
 ${
   host && (bots > 0 || s.players.length < 4)
     ? '<div class="bot-controls">' +
       (s.players.length < 4
         ? button(
             'bot',
             plus + (bots ? 'Añadir IA (' + bots + '/3)' : 'Añadir rival de práctica'),
             'minor',
           )
         : '') +
       (bots > 0 ? button('bot-remove', close + 'Quitar IA', 'minor') : '') +
       '</div>'
     : ''
 }</div>
 ${
   bots > 0
     ? `<div class="bot-difficulty" style="--ai-color:${ai.color};--ai-pct:${aiPct}%">
  <div class="bot-diff-head"><label for="bot-difficulty">Nivel de la IA</label><strong id="bot-diff-badge">${ai.label}</strong></div>
  <input type="range" id="bot-difficulty" min="0" max="3" step="1" value="${ai.index}" aria-label="Nivel de la IA" aria-valuetext="${ai.label}" ${host ? '' : 'disabled'}>
  <div class="bot-diff-stops">${botLevels.map((lv, idx) => `<button type="button" data-act="bot-level" data-level="${lv.id}" class="${idx === ai.index ? 'active' : ''}" ${host ? '' : 'disabled'}>${lv.label}</button>`).join('')}</div>
  <small id="bot-diff-hint">${ai.hint}</small>
 </div>`
     : ''
 }
 ${button('style', shirt + 'Vestuario', 'blue')}
 ${button('filters', filter + s.config.level + ' · ' + s.config.topics.length + ' temas', 'sub')}
 ${host ? button('sandbox', game + 'Probar minijuegos', 'sub') : ''}
 <p>${s.count} preguntas ${s.count === 0 ? '· Elige algún tema' : s.count < 17 ? '· Pueden repetirse' : ''}${s.config.rehearsal ? ' · Ensayo' : ''}</p>
 ${host ? button('start', 'Empezar ' + arrow, 'primary', s.count && connected >= 2 ? '' : 'disabled') : '<p>Esperando al anfitrión…</p>'}
 </aside><div class="keys"><span>WASD · Mover</span><span>Espacio · Saltar</span><span id="push-cd" class="push-cd ready"><span class="push-fill"></span><b class="push-text">Clic izq. · Empujar · Listo</b></span></div>`
}
export function sandboxModal(s) {
  const activeCount = s.players.filter((p) => !p.offline).length
  const cats = ['Todos', ...new Set(DISTRICTS.map((d) => d.category))]
  return `<div class="sandbox-head"><h2>Entorno de pruebas</h2><span class="sandbox-count">${DISTRICTS.length} minijuegos · ${activeCount === 1 ? 'en solitario' : activeCount + ' en sala'}</span></div>
 <div class="sandbox-toolbar">
  <div class="sandbox-filters" role="group" aria-label="Filtrar por categoría">${cats
    .map(
      (cat, i) =>
        `<button type="button" class="${i === 0 ? 'active' : ''}" data-act="sandbox-filter" data-cat="${cat}">${cat}</button>`,
    )
    .join('')}</div>
  <input type="search" id="sandbox-search" class="sandbox-search" placeholder="Buscar minijuego…" aria-label="Buscar minijuego">
  <label class="sandbox-toggle"><input type="checkbox" id="sandbox-overtime" ${s.sandbox?.overtime ? 'checked' : ''}>Prórroga</label>
 </div>
 <div class="sandbox-grid">${DISTRICTS.map(
   (d) =>
     `<button type="button" class="sandbox-card" data-act="sandbox-go" data-game="${d.id}" data-cat="${d.category}" data-search="${esc((d.name + ' ' + d.desc + ' ' + d.category).toLowerCase())}"><div class="sandbox-art" data-game="${d.id}">${districtArt(d.id)}<span class="sandbox-badge">${d.category} · ${d.duration}</span></div><div class="sandbox-info"><strong>${d.name}</strong><small>${d.desc}</small></div></button>`,
 ).join('')}</div>
 <p id="sandbox-empty" hidden>Ningún minijuego coincide con ese filtro.</p>
 <div class="sandbox-foot">${button('close', 'Cerrar', 'primary')}</div>`
}
export function sandboxBar(s, id) {
  const host = id === s.host
  if (!host)
    return '<div id="sandbox-bar" class="guest"><span>PRUEBAS</span><small>Modo pruebas · Controla el anfitrión</small></div>'
  return `<div id="sandbox-bar"><span>PRUEBAS</span><select id="sandbox-switch" aria-label="Cambiar minijuego">${DISTRICTS.map((d) => `<option value="${d.id}" ${d.id === s.game ? 'selected' : ''}>${d.name}</option>`).join('')}</select><button type="button" data-act="sandbox">Catálogo</button><button type="button" data-act="sandbox-overtime" class="${s.arena?.overtime ? 'active' : ''}">Prórroga</button><button type="button" data-act="sandbox-restart">Reiniciar</button><button type="button" data-act="sandbox-exit" class="exit">Plató</button></div>`
}
export function filters(s, id) {
  const host = s.host === id
  const rehearsalOk = canRehearse(s.config)
  return `<h2>Preguntas</h2><fieldset ${host ? '' : 'disabled'}><label>Dificultad<select id="level">${['Mixta', 'Fácil', 'Media', 'Difícil'].map((l) => '<option ' + (l === s.config.level ? 'selected' : '') + '>' + l + '</option>').join('')}</select></label>
 <div class="topic-head"><h3>Temas</h3><div>${button('all', 'Marcar todos', 'plain')}${button('none', 'Desmarcar todos', 'plain')}</div></div>
 <div class="topics">${s.topics.map((v, i) => `<label><input type="checkbox" value="${i}" ${s.config.topics.includes(v) ? 'checked' : ''}>${esc(v)}</label>`).join('')}</div>
 <label style="display:flex"><input type="checkbox" id="rehearsal" ${s.config.rehearsal ? 'checked' : ''} ${rehearsalOk ? '' : 'disabled'}>Ensayo · Empezar con Australia (Vuelo rasante)</label>
 <p id="pool">${poolText(s.count)}</p></fieldset>${button('close', 'Listo', 'primary')}`
}
export function wardrobe(s, id) {
  const p = s.players.find((p) => p.id === id)
  if (!p) return ''
  const row = (title, k, values) => {
    const step = (dir, label) =>
      '<button type="button" class="step" data-step="' +
      dir +
      '" aria-label="' +
      title +
      ' ' +
      label +
      '">' +
      arrow +
      '</button>'
    return (
      '<fieldset class="looks" data-part="' +
      k +
      '"><legend>' +
      title +
      '</legend><div>' +
      step(-1, 'anterior') +
      values
        .map((value, i) => {
          const busy = k === 'color' && s.players.some((q) => q.id !== id && q.color === i)
          return (
            '<button type="button" class="look" data-style="' +
            k +
            '" value="' +
            i +
            '" aria-pressed="' +
            (p[k] === i) +
            '" ' +
            (busy ? 'disabled title="Color ocupado"' : '') +
            '>' +
            wardrobeIcon(k, i) +
            '<span>' +
            value +
            '</span></button>'
          )
        })
        .join('') +
      step(1, 'siguiente') +
      '</div></fieldset>'
    )
  }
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
import { drawCards, line, DISTRICTS, districtArt } from './broadcast.js'
export function quiz(s, id) {
  const q = s.question,
    reveal = s.phase === 'reveal',
    n = s.players.filter((p) => p.active).length
  const comment = line(s.round, n)
  const visual =
    q.format === 'Bandera'
      ? '<img class="flag" alt="Bandera del concurso" src="' + q.visual + '">'
      : esc(q.visual)
  return `<section class="faces">${s.players.map((p) => `<div class="face" style="--player:${colors[p.color]}"><div class="tag">${p.id === id ? '★ ' : ''}<span class="alias">${esc(p.name)}</span> <b>${p.score}/5</b> <span id="lock-${p.id}">${!reveal && p.locked ? '✓' : ''}</span></div>${reveal ? '<div class="given ' + (p.active ? 'win' : 'lose') + '">' + (p.active ? '✓ ' : '✕ ') + esc(p.answer) + '</div>' : ''}</div>`).join('')}</section>
 <section class="desk"><div class="desk-bar"><i id="desk-progress"></i></div><div class="announcer"><div class="host-stage" id="host-stage" aria-hidden="true"></div><small>RONDA ${s.round}</small></div>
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
             '</div><div id="answer-status" class="answer-status" hidden>Respuesta enviada ✓</div>'
           : '<input required id="typed" maxlength="60" autocomplete="off" placeholder="' +
             (q.format === 'Completar palabra'
               ? 'Escribe la palabra completa'
               : 'Escribe tu respuesta') +
             '"><button id="lock" class="primary" disabled>Confirmar ' +
             check +
             '</button>'
       }</form>`
 }</div>
 <div class="timer" id="timer"></div></section>`
}
export function ghostHud(s, p) {
  const g = p?.ghost
  if (!g) return ''
  const meta =
    s.game === 0
      ? {
          title: 'Travesura de monedas',
          desc: s.arena?.overtime
            ? 'Persigue con el ratón y haz clic cerca de un rival para darle un leve empujón.'
            : 'Persigue con el ratón y haz clic cerca de una moneda para apartarla.',
          rule: 'Cada 4 s · Ilimitado',
        }
      : s.game === 1
        ? {
            title: 'Empujón espectral',
            desc: 'Persigue con el ratón y haz clic junto a un rival para darle un empujoncito suave.',
            rule: 'Cada 3 s · Ilimitado',
          }
        : s.game === 3
          ? {
              title: 'Susto en el círculo',
              desc: 'Persigue con el ratón y haz clic junto a un rival para descolocarlo suavemente.',
              rule: 'Cada 3 s · Ilimitado',
            }
          : s.game === 4
            ? {
                title: 'Toque de bocina',
                desc: 'Haz clic junto a un rival en la carretera para darle un pequeño susto lateral.',
                rule: 'Cada 3 s · Ilimitado',
              }
            : {
                title: 'Soplo fantasmal',
                desc: 'Mueve el ratón y haz clic para lanzar una ráfaga suave que descoloca a los rivales.',
                rule: 'Cada 3 s · Ilimitado',
              }
  const exhausted = g.charges !== null && g.charges <= 0
  const cooling = !exhausted && g.cool > 0
  const pct = cooling
    ? Math.max(0, Math.min(100, Math.round((1 - g.cool / g.maxCool) * 100)))
    : exhausted
      ? 0
      : 100
  const isTouch = typeof document !== 'undefined' && document.body?.dataset?.touch === 'yes'
  const status = exhausted
    ? '<span class="ghost-state empty">Sin usos en esta prueba</span>'
    : cooling
      ? '<span class="ghost-state wait">Recargando ' + g.cool.toFixed(1) + ' s</span>'
      : '<span class="ghost-state ready">' + (isTouch ? '¡Listo! Toca' : '¡Listo! Haz clic') + '</span>'
  const pips =
    g.maxCharges != null
      ? '<div class="ghost-charges">' +
        Array.from(
          { length: g.maxCharges },
          (_, i) => '<i class="' + (i < g.charges ? 'on' : 'off') + '"></i>',
        ).join('') +
        '<span>' +
        g.charges +
        '/' +
        g.maxCharges +
        ' usos</span></div>'
      : '<div class="ghost-charges"><span>' + meta.rule + '</span></div>'
  const followed = g.follow ? s.players.find((q) => q.id === g.follow && q.active) : null
  const hint = followed
    ? 'Siguiendo a ' + esc(followed.name) + (isTouch ? ' · Toca para actuar' : ' · Clic para actuar')
    : isTouch
      ? 'Toca la arena para actuar'
      : 'Mueve el ratón · Clic izquierdo para actuar'
  return `<div class="ghost-kicker">👻 MODO FANTASMA</div><strong>${meta.title}</strong><p>${meta.desc}</p>${pips}<div class="ghost-bar"><i style="width:${pct}%"></i></div>${status}<small>${hint}</small>`
}
export function competition(s, id) {
  const survival = s.game > 0,
    a = s.arena
  const board =
    '<div class="scores">' +
    s.players
      .map((x) => {
        const scored = !s.sandbox && s.phase === 'result' && s.winner === x.id
        return `<div class="${scored ? 'scored' : ''}">${dot(x)}${esc(x.name)}${s.sandbox ? '' : ` <b>${x.score}/5</b>`}${scored ? '<em class="plus">+1</em>' : ''}<span id="stat-${x.id}"></span></div>`
      })
      .join('') +
    '</div>'
  if (s.phase === 'final') {
    const report = s.report
    return `<div class="center gala">${trophy}<h1>¡Gana ${esc(s.winnerName)}!</h1>
   ${[...s.players]
     .sort((a, b) => b.score - a.score)
     .map((p) => '<h3>' + dot(p) + esc(p.name) + ' · ' + p.score + '/5</h3>')
     .join('')}
   <div class="medals">${awards(s.players, report.players)
     .map(([label, best]) => '<p>' + label + ' · ' + best.map((p) => esc(p.name)).join(', ') + '</p>')
     .join('')}</div>
     <small>${report.rounds} rondas · ${Math.round(report.elapsedMs / 1000)} s · ${report.gamePercent ?? 0} % en minijuegos</small>
     ${button('report', 'Descargar estadísticas', 'minor')}${s.host === id ? button('rematch', 'Revancha', 'primary') : 'Esperando al anfitrión…'}${button('exit', 'Salir', 'plain')}</div>`
  }
  if (s.phase === 'result') {
    if (s.sandbox) {
      const winPlayer = s.players.find((p) => p.id === s.winner)
      const kicker = 'MODO PRUEBAS · ' + games[s.game].toUpperCase()
      const title = s.sandbox.solo
        ? winPlayer
          ? '¡Prueba superada!'
          : 'Fin de la prueba'
        : winPlayer
          ? 'Ganador: ' + esc(winPlayer.name)
          : 'Fin de la prueba'
      return (
        board +
        sandboxBar(s, id) +
        `<div class="result-banner ${winPlayer ? 'has-winner' : 'no-winner'}" style="--winner:${winPlayer ? colors[winPlayer.color] : '#728afa'}"><small>${kicker}</small><h1>${title}</h1>${s.winReason ? '<p class="win-reason">' + esc(s.winReason) + '</p>' : ''}${
          s.host === id
            ? `<div class="sandbox-actions">${button('sandbox-restart', 'Repetir', 'primary')}${button('sandbox', 'Otro minijuego', 'sub')}${button('sandbox-exit', 'Volver al plató', 'blue')}</div>`
            : '<em class="next-cue">Esperando al anfitrión…</em>'
        }</div>`
      )
    }
    const winPlayer = s.players.find((p) => p.id === s.winner)
    const kicker = s.game != null ? '🏆 GANADOR DE ' + games[s.game].toUpperCase() : 'RONDA ' + s.round
    const title = s.winnerName
      ? '¡Punto para ' + esc(s.winnerName) + '!'
      : s.arena?.overtime
        ? 'Empate · Ronda sin punto'
        : '¡Nadie puntúa!'
    const pips = winPlayer
      ? '<div class="pips">' +
        Array.from({ length: 5 }, (_, i) => {
          const filled = i < winPlayer.score
          const fresh = i === winPlayer.score - 1
          return `<i class="pip ${filled ? 'filled' : ''} ${fresh ? 'fresh' : ''}"></i>`
        }).join('') +
        `<span>${winPlayer.score}/5 <b>+1</b></span></div>`
      : ''
    return (
      board +
      `<div class="result-banner ${winPlayer ? 'has-winner' : 'no-winner'}" style="--winner:${winPlayer ? colors[winPlayer.color] : '#728afa'}"><small>${kicker}</small><h1>${title}</h1>${s.winReason ? '<p class="win-reason">' + esc(s.winReason) + '</p>' : ''}${pips}<em class="next-cue">Volvemos al plató…</em></div>`
    )
  }
  if (s.phase === 'draw') return drawCards(games, s.drawGames, s.game)
  if (s.phase === 'travel') return '<h1 class="district">' + games[s.game] + '</h1>'
  const help = DISTRICTS[s.game]?.keys
    ? DISTRICTS[s.game].desc
    : s.game === 4
      ? 'Cruza casilla a casilla esquivando coches y subiendo a las grúas en las obras'
      : s.game === 3
        ? 'Salta la barra giratoria del puerto y evita que te empujen fuera'
        : s.game === 1
          ? 'Alcanza el símbolo antes de que caiga el suelo'
          : s.game === 2
            ? 'Esquiva los paquetes antes del impacto'
            : a.overtime
              ? 'Atrapa la moneda central'
              : 'Recoge más monedas que tus rivales'
  return (
    board +
    `${s.sandbox ? sandboxBar(s, id) : ''}<div id="target"></div><div class="timer" id="timer"></div>
 ${s.phase === 'ready' ? '<div class="center"><small>' + (a.overtime ? (a.attempt === 1 ? 'MUERTE SÚBITA · 1/2' : 'ÚLTIMO INTENTO · SI EMPATÁIS, NADIE PUNTÚA') : 'PREPÁRATE') + '</small><h1>' + games[s.game] + '</h1>' + help + '</div>' : ''}
 <div id="audience" hidden>${button('camera', 'Cambiar foco', 'sub')}${['👏', '👻'].map((v) => button('react', v, 'tool')).join('')}</div>
 <aside id="ghost-hud" hidden></aside>
 <div class="keys">${DISTRICTS[s.game]?.keys ?? (s.game === 4 ? 'WASD / Flechas · Saltar de casilla en casilla' : s.game === 3 ? '<span>WASD · Mover</span><span>Espacio · Saltar</span><span id="push-cd" class="push-cd ready"><span class="push-fill"></span><b class="push-text">Clic izq. · Empujar · Listo</b></span>' : survival ? '<span>WASD · Mover</span><span>Mayús · Plancha</span><span id="push-cd" class="push-cd ready"><span class="push-fill"></span><b class="push-text">Clic izq. · Empujar · Listo</b></span>' : '<span>WASD · Mover</span><span>Espacio · Saltar</span><span id="push-cd" class="push-cd idle"><span class="push-fill"></span><b class="push-text">Clic izq. · Lanzar pelota</b></span>')}</div>`
  )
}
