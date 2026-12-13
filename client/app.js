import { wheelIndex } from './broadcast.js'
import { io } from 'socket.io-client'
import { renderAudience, shoot } from './audience.js'
import { sound, beep, audioSettings, volume } from './sound.js'
import {
  $,
  ic,
  colors,
  button,
  tool,
  menu,
  entry,
  mixer,
  instructions,
  lobby,
  filters,
  wardrobe,
  quiz,
  competition,
  symbols,
} from './ui.js'

const socket = io(),
  ui = $('#ui'),
  modal = $('#modal'),
  scene = $('#scene'),
  names = $('#names')
import { frameCounter } from './results.js'
let frames = frameCounter()
const held = new Set()
let seatId, ticket
try {
  ticket = JSON.parse(sessionStorage.getItem('seat'))
} catch {
  /* The in-memory ticket still supports short interruptions. */
}
function saveSeat(next) {
  ticket = next
  seatId = next?.id
  try {
    if (next)
      sessionStorage.setItem(
        'seat',
        JSON.stringify({ ...next, project: !!document.body.dataset.project }),
      )
    else sessionStorage.removeItem('seat')
  } catch {
    /* Storage is optional. */
  }
}
socket.on('connect', () => {
  if (!ticket) return
  joining = true
  startScene()
  socket.emit('resume', ticket)
})
socket.on('seat', (data) => {
  if (ticket?.project) document.body.dataset.project = 'yes'
  saveSeat(data)
  if (state) draw(state)
})
socket.on('expired', () => {
  saveSeat(null)
  joining = false
  reset()
  notice('Tu reserva ha caducado. Vuelve a entrar cuando la sala esté libre.')
})
let state,
  stamp,
  view = '',
  choice = -1,
  render,
  watch,
  joining = false,
  timer,
  loading
const myId = () => seatId || socket.id
const me = () => state?.players.find((p) => p.id === myId())
const send = (type, data = {}) =>
  socket.emit('input', { type, round: state?.round, phase: state?.phase, ...data })
function notice(msg) {
  const el = $('#issue') || $('#toast')
  el.textContent = msg
  el.hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => {
    el.textContent = ''
    el.hidden = true
  }, 3800)
}
function popup(body, kind = '') {
  modal.innerHTML = tool('close', 'close', 'Cerrar') + body
  modal.dataset.kind = kind
  if (!modal.open) modal.showModal()
  held.clear()
  movement()
}
modal.addEventListener('close', () => (modal.innerHTML = ''))
function tools() {
  $('#tools').innerHTML =
    (state && ['question', 'lobby'].includes(state.phase)
      ? tool('project', 'monitor', 'Ocultar selección al proyectar')
      : '') +
    tool('audio', Object.values(audioSettings()).some(Boolean) ? 'music' : 'mute', 'Sonido') +
    tool('full', 'full', 'Pantalla completa') +
    (state ? tool('leave', 'exit', 'Salir de la sala') : '')
}
function reset() {
  state = null
  watch = null
  view = ''
  document.body.className = 'menu'
  delete document.body.dataset.project
  ui.innerHTML = menu()
  names.replaceChildren()
  modal.close()
  sound()
  tools()
}
function startScene() {
  if (loading) return
  loading = import('./studio.js')
    .then(({ init }) => {
      const canvas = document.createElement('canvas')
      scene.append(canvas)
      render = init(canvas)
    })
    .catch(() => {
      scene.replaceChildren()
      scene.classList.add('simple')
      notice('Modo gráfico sencillo activo.')
    })
}
function draw(s) {
  const id = myId()
  const key = [
    s.phase,
    s.round,
    id,
    s.players.map((p) => p.id).join(','),
    s.phase === 'lobby' || s.phase === 'final' ? s.host : '',
    s.phase === 'lobby' ? JSON.stringify([s.config, s.players.map((p) => [p.id, p.name, p.color])]) : '',
    s.phase === 'final' ? s.players.length : '',
  ].join('-')
  if (key === view) return
  const changed = view.split('-')[0] !== s.phase
  view = key
  if (changed) {
    modal.close()
    $('#toast').hidden = true
    choice = -1
    held.clear()
    if (s.phase === 'lobby') frames = frameCounter()
    if (s.phase === 'question') watch = null
    sound(s.phase, s.game, s.arena?.overtime)
  }
  document.body.className = s.phase
  ui.innerHTML = s.phase === 'lobby' ? lobby(s, id) : s.question ? quiz(s, id) : competition(s, id)
  names.replaceChildren()
  tools()
  if ($('#typed')) $('#typed').focus()
}
socket.on('state', (s) => {
  const newHost = state && state.host !== s.host && s.host === myId()
  const before = me()
  const after = s.players.find((p) => p.id === before?.id)
  if (s.phase === 'play' && state?.phase === 'play' && after) {
    if (after.tomatoes > before.tomatoes) shoot($('#audience'))
    if (after.coins > before.coins) beep(990)
    else if (after.shield > before.shield) beep(100)
    else if (after.action && after.action !== before.action) beep(after.action === 'jump' ? 540 : 220)
  }
  state = s
  stamp = performance.now()
  joining = false
  draw(s)
  if (newHost) notice('Ahora eres el anfitrión.')
  if ($('#rehearsal')) {
    const enabled =
      s.config.topics.includes('Cultura general') && ['Mixta', 'Fácil'].includes(s.config.level)
    $('#rehearsal').disabled = !enabled
    if (!enabled) $('#rehearsal').checked = false
  }
  if ($('#pool'))
    $('#pool').textContent =
      s.count +
      ' preguntas' +
      (s.count < 17 ? ' · ' + (s.count ? 'Pueden repetirse' : 'Selecciona un tema') : '')
  if (s.phase === 'question') {
    for (const p of s.players) {
      const l = document.getElementById('lock-' + p.id)
      if (l) l.textContent = p.locked ? '✓' : ''
    }
    if (me()?.locked && $('#lock') && !$('#lock').classList.contains('done')) {
      $('#lock').textContent = 'Enviada ✓'
      $('#lock').classList.add('done')
      for (const el of $('#answer').elements) el.disabled = true
    }
  }
})
socket.on('notice', (msg) => {
  joining = false
  notice(msg)
})
socket.on('disconnect', () => {
  joining = !!ticket
  if (ticket) ticket.project = !!document.body.dataset.project
  held.clear()
  reset()
  notice(ticket ? 'Reconectando… Tu puesto se reserva 12 segundos.' : 'Conexión perdida.')
})
socket.on('connect_error', () => notice('No hay conexión con el servidor.'))
function select(i) {
  if (!state?.question?.options[i] || me().locked) return
  choice = i
  document.querySelectorAll('.choice').forEach((el, j) => el.classList.toggle('selected', i === j))
  $('#lock').disabled = false
}
function confirmAnswer() {
  if (me()?.locked) return
  const value = $('#typed')?.value.trim() || state.question.options[choice]
  if (value) send('answer', { value })
}
document.addEventListener('submit', (e) => {
  e.preventDefault()
  if (e.target.id === 'enter') {
    if (joining) return
    if (!socket.connected) return notice('Conectando… vuelve a intentarlo en un momento.')
    const name = $('#name').value.trim()
    if (!name) return notice('Escribe tu nombre.')
    joining = true
    localStorage.setItem('alias', name)
    startScene()
    socket.emit('enter', { name, code: $('#code')?.value })
  }
  if (e.target.id === 'answer') confirmAnswer()
})
function updateFilters() {
  const topics = [...document.querySelectorAll('.topics input:checked')].map(
    (el) => state.topics[+el.value],
  )
  send('config', { topics, level: $('#level').value, rehearsal: $('#rehearsal').checked })
}
document.addEventListener('input', (e) => {
  const el = e.target
  if (el.id === 'typed') $('#lock').disabled = !el.value.trim()
  if (el.dataset.mix) {
    volume(el.dataset.mix, +el.value)
    tools()
  }
  if (el.id === 'alias' && el.value.trim()) {
    localStorage.setItem('alias', el.value.trim())
    send('style', { name: el.value })
  }
})
document.addEventListener('change', (e) => {
  const el = e.target
  if (el.id === 'level' || el.id === 'rehearsal' || el.closest('.topics')) updateFilters()
  if (el.dataset.style) send('style', { [el.dataset.style]: +el.value })
})
document.addEventListener('click', async (e) => {
  const el = e.target.closest('button')
  if (!el) return
  beep()
  const act = el.dataset.act
  switch (act) {
    case 'close':
      modal.close()
      break
    case 'help':
      popup(instructions)
      break
    case 'project':
      if (document.body.dataset.project) {
        delete document.body.dataset.project
        notice('Vista personal')
      } else {
        document.body.dataset.project = 'yes'
        notice('Proyección · Responde con el teclado. Tu selección quedará oculta.')
      }
      if (ticket) saveSeat(ticket)
      break
    case 'audio':
      popup(mixer(audioSettings()))
      break
    case 'mute':
      for (const k in audioSettings()) volume(k, 0)
      tools()
      modal.close()
      break
    case 'full':
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch {
        notice('Pantalla completa no disponible.')
      }
      break
    case 'create':
    case 'join':
      popup(entry(act === 'join'))
      break
    case 'style':
      if (me()) popup(wardrobe(state, myId()), 'style')
      break
    case 'filters':
      popup(filters(state, myId()), 'filters')
      break
    case 'all':
      document.querySelectorAll('.topics input').forEach((el) => (el.checked = true))
      updateFilters()
      break
    case 'copy':
      try {
        await navigator.clipboard.writeText(state.code)
        notice('Código copiado')
      } catch {
        notice('Código de sala · ' + state.code)
      }
      break
    case 'leave':
      popup(
        '<h2>¿Salir de la sala?</h2><p>Perderás tu puesto en esta partida.</p>' +
          button('exit', 'Salir', 'blue') +
          button('close', 'Seguir jugando', 'primary'),
      )
      break
    case 'exit':
      saveSeat(null)
      socket.emit('exit')
      reset()
      break
    case 'report': {
      if (!state?.report) break
      const summary = {
        ...state.report,
        fpsByDistrict: frames.averages(),
        viewport: [innerWidth, innerHeight],
        graphics: render ? 'WebGL' : 'DOM',
      }
      const link = document.createElement('a')
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' }),
      )
      link.download = 'dont-fall-' + Date.now() + '.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      break
    }
    case 'rematch':
    case 'start':
    case 'bot':
      send(act)
      break
    case 'option':
      select(+el.dataset.idx)
      break
    case 'camera': {
      const ids = state.players.filter((p) => p.active).map((p) => p.id)
      watch = ids[(ids.indexOf(watch) + 1) % ids.length]
      break
    }
    case 'react':
      send('reaction', { value: el.textContent })
      break
  }
})
const down = (a, b) => Number(held.has(a) || held.has(b))
function movement() {
  if (!state) return
  send('move', {
    x: down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft'),
    z: down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp'),
  })
}
window.addEventListener('keydown', (e) => {
  if (modal.open || !state || e.target.tagName === 'INPUT') return
  if (state.phase === 'question') {
    if (e.key === 'Enter') {
      e.preventDefault()
      confirmAnswer()
    }
    if (/^[1-4]$/.test(e.key)) select(+e.key - 1)
    return
  }
  if (!['play', 'lobby'].includes(state.phase) || e.repeat) return
  const cmd = { Space: 'jump', ShiftLeft: 'dive', ShiftRight: 'dive', KeyE: 'use' }[e.code]
  if (cmd) {
    e.preventDefault()
    send('action', { value: cmd })
  }
  if (/^(Arrow|Key[WASD])/.test(e.code)) {
    held.add(e.code)
    movement()
    e.preventDefault()
  }
})
window.addEventListener('keyup', (e) => {
  if (held.delete(e.code)) movement()
})
window.addEventListener('blur', () => {
  held.clear()
  movement()
})
function simple(s) {
  // A DOM board also runs when a lab machine has WebGL disabled.
  const a = s.arena
  scene.innerHTML = s.question
    ? ''
    : s.game === 2
      ? Array.from({ length: 15 }, (_, i) =>
          a?.zones?.includes(i)
            ? '<div style="background:#ff4a5d">📦</div>'
            : '<div style="background:#26305f">·</div>',
        ).join('')
      : (a?.tiles || [])
          .map(
            (n, i) => '<div style="background:' + colors[[0, 1, 3][n]] + '">' + symbols[n][0] + '</div>',
          )
          .join('') +
        (a?.coins || [])
          .filter((c) => !c.delay)
          .map(
            (c) => '<b style="left:' + (50 + c.x * 6.66) + '%;top:' + (50 + c.z * 11.11) + '%">🪙</b>',
          )
          .join('')
  return s.players
    .filter((p) => p.active || s.question)
    .map((p) => ({
      id: p.id,
      x: scene.clientWidth * (0.5 + p.x / 15),
      y: scene.clientHeight * (0.5 + p.z / 9),
    }))
}
let previousCue = ''
function frame(t) {
  requestAnimationFrame(frame)
  const s = state
  if (!s) return
  frames.sample(t, s.phase === 'play' && !document.hidden ? s.game : null)
  const left = Math.max(0, s.end - s.now - t + stamp)
  document.body.classList.toggle('fall', s.phase === 'reveal' && left < 2300)
  if ($('#timer')) $('#timer').textContent = Math.ceil(left / 1000)
  if (s.phase === 'question' || s.phase === 'ready') {
    const second = Math.ceil(left / 1000)
    $('#timer')?.classList.toggle('urgent', second <= 3)
    const cue = s.phase + second
    if (second > 0 && second <= 3 && cue !== previousCue) beep(490 + (3 - second) * 95)
    previousCue = cue
  }
  if (s.phase === 'draw') {
    const idx = wheelIndex(left, s.game, 3)
    if (left < 480) $('#draw-title').textContent = '¡DISTRITO ELEGIDO!'
    const cue = 'wheel' + idx
    if (previousCue !== cue) beep(left < 480 ? 920 : 340 + idx * 120)
    previousCue = cue
    for (const i of [0, 1, 2]) $('#wheel' + i)?.classList.toggle('chosen', idx === i)
  }
  if (s.phase === 'play' || s.phase === 'ready') {
    const a = s.arena
    $('#target').textContent =
      s.game === 1
        ? symbols[a.target] + ' · ' + Math.max(0, a.closing / 1000).toFixed(1) + ' s'
        : s.game === 2
          ? a.closed
            ? '¡IMPACTO!'
            : '📦 Oleada ' + (a.wave + 1) + ' · ' + Math.max(0, a.closing / 1000).toFixed(1) + ' s'
          : me()?.ball
            ? '¡E para lanzar!'
            : a.overtime
              ? '¡Moneda de oro!'
              : 'Recoge monedas'
    $('#audience').hidden = me()?.active || s.phase !== 'play'
    if (!$('#audience').hidden) renderAudience($('#audience'), s.end - s.start - left, left)
    $('.keys').hidden = !me()?.active
    for (const p of s.players) {
      const el = document.getElementById('stat-' + p.id)
      if (el) el.textContent = p.active ? (s.game ? '' : '🪙 ' + p.coins) : 'Grada'
    }
  }
  const labels = render ? render(s, t / 1000, left, watch) : simple(s)
  const active = new Set(labels.map((l) => l.id))
  for (const el of [...names.children]) if (!active.has(el.dataset.id)) el.remove()
  for (const { id, x, y } of labels) {
    const p = s.players.find((p) => p.id === id)
    let el = document.getElementById('tag-' + id)
    if (!el) {
      el = document.createElement('span')
      el.id = 'tag-' + id
      el.dataset.id = id
      names.append(el)
    }
    el.style.setProperty('--player', colors[p.color])
    el.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-100%)'
    el.textContent = (p.id === myId() ? '★ ' : '') + p.name
    el.classList.toggle('watch', watch === id)
  }
  const reactions = s.players
    .filter((p) => p.reaction)
    .map((p) => p.name + ' ' + p.reaction)
    .join('   ')
  if (reactions) $('#target').dataset.reaction = reactions
  else if ($('#target')?.dataset.reaction) delete $('#target').dataset.reaction
}
reset()
requestAnimationFrame(frame)
