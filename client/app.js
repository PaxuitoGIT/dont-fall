import { extras } from './extras.js'
import { wheelPos, wheelStep, REEL_LAND } from './broadcast.js'
import { initTouchControls } from './touch.js'
import { io } from 'socket.io-client'
import {
  sound,
  musicRate,
  beep,
  wheelTick,
  wheelLock,
  whoosh,
  thud,
  fallWhistle,
  bonk,
  robotSad,
  audioSettings,
  volume,
  unlockAudio,
} from './sound.js'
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
  introOverlay,
  filters,
  wardrobe,
  sandboxModal,
  poolText,
  canRehearse,
  quiz,
  competition,
  ghostHud,
  symbols,
  games,
  botLevels,
  botLevelInfo,
} from './ui.js'

const socket = io(),
  ui = $('#ui'),
  modal = $('#modal'),
  scene = $('#scene'),
  names = $('#names'),
  curtain = $('#curtain')
import { frameCounter } from './results.js'
let frames = frameCounter()
const held = new Set()
let touchMove = { x: 0, z: 0 },
  lastMoveSent = ''
let seatId, ticket, curtainTimer
function triggerCurtain(cls, label = '') {
  if (!curtain) return
  clearTimeout(curtainTimer)
  curtain.className = ''
  curtain.innerHTML = label ? '<strong>' + label + '</strong>' : ''
  void curtain.offsetWidth
  curtain.className = cls
  curtainTimer = setTimeout(() => {
    curtain.className = ''
    curtain.replaceChildren()
  }, 750)
}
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
  stamp = 0,
  view = '',
  choice = -1,
  render,
  watch,
  joining = false,
  timer,
  loading,
  previousPhase = '',
  travelWarped = false,
  fallPlayed = false,
  lastTimer = '',
  lastTarget = '',
  lastReaction = '',
  lastGhostHud = '',
  lastDrawSlot = -1,
  lastPushCd = '',
  pushFlashUntil = 0,
  ghostPointer = null,
  lastGhostSend = 0,
  aimPointer = null,
  aimSprayUntil = 0,
  pendingConfig = null,
  pendingConfigUntil = 0,
  pendingBotDifficulty = null,
  pendingBotDifficultyUntil = 0
const seenImpacts = new Set()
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
  touch.reset()
  movement()
  touch.sync(state, me(), 0, true)
}
modal.addEventListener('close', () => {
  modal.innerHTML = ''
  touch.sync(state, me(), 0, false)
})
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
  lastMoveSent = ''
  touch.reset()
  document.body.className = 'menu'
  delete document.body.dataset.project
  ui.innerHTML = menu()
  names.replaceChildren()
  modal.close()
  sound()
  tools()
  touch.sync(null, null, 0, false)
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
    s.sandbox ? [s.host, s.game, !!s.arena?.overtime].join(':') : '',
    s.phase === 'lobby'
      ? JSON.stringify([
          s.config.level,
          s.config.topics,
          !!s.config.rehearsal,
          s.players.map((p) => [p.id, p.name, p.color, !!p.offline]),
        ])
      : '',
    s.phase === 'final' ? s.players.length : '',
  ].join('-')
  if (key === view) return
  const fromPhase = previousPhase
  const changed = view.split('-')[0] !== s.phase
  const roundChanged = view.split('-')[1] !== String(s.round)
  view = key
  if (changed || (s.sandbox && roundChanged)) {
    previousPhase = s.phase
    previousCue = ''
    travelWarped = false
    fallPlayed = false
    seenImpacts.clear()
    lastTimer = ''
    lastTarget = ''
    lastReaction = ''
    lastGhostHud = ''
    lastDrawSlot = -1
    lastPushCd = ''
    pushFlashUntil = 0
    ghostPointer = null
    aimPointer = null
    aimSprayUntil = 0
    document.body.classList.remove('ghost-mode')
    modal.close()
    $('#toast').hidden = true
    choice = -1
    held.clear()
    lastMoveSent = ''
    touch.reset()
    if (s.phase === 'intro') whoosh()
    if (s.phase === 'lobby') frames = frameCounter()
    if (s.phase === 'question') {
      watch = null
      if (fromPhase === 'lobby') {
        triggerCurtain('curtain-start', '¡ARRANCA EL SHOW!')
        whoosh()
      } else if (fromPhase === 'result') {
        triggerCurtain('curtain-round', 'RONDA ' + s.round)
      }
    }
    if (s.phase === 'draw' && fromPhase === 'reveal') triggerCurtain('curtain-draw')
    sound(s.phase, s.game, s.arena?.overtime, !!s.winner, (s.now - s.start) / 1000)
  }
  document.body.className = s.phase + (s.sandbox ? ' sandbox' : '')
  ui.innerHTML =
    s.phase === 'intro'
      ? introOverlay(s, id)
      : s.phase === 'lobby'
        ? lobby(s, id)
        : s.question
          ? quiz(s, id)
          : competition(s, id)
  names.replaceChildren()
  tools()
  touch.sync(s, me(), 0, modal.open)
  if ($('#typed') && !touch.isTouch()) $('#typed').focus()
}
socket.on('state', (s) => {
  const newHost = state && state.host !== s.host && s.host === myId()
  const before = me()
  const after = s.players.find((p) => p.id === before?.id)
  if (
    s.phase === 'lobby' &&
    state?.phase === 'lobby' &&
    (s.lobbyHost?.pushCount || 0) > (state.lobbyHost?.pushCount || 0)
  )
    robotSad()
  if (after && before && (after.pushWait || 0) > (before.pushWait || 0) + 0.5) {
    pushFlashUntil = performance.now() + 260
    if (s.phase === 'lobby' || after.action === before.action) beep(240)
  }
  if (s.phase === 'play' && state?.phase === 'play') {
    if (s.players.some((p) => p.stun > 0 && !(state.players.find((q) => q.id === p.id)?.stun > 0)))
      bonk()
    if (
      (s.game === 1 || s.game === 3 || s.game === 4) &&
      s.players.some((p) => !p.active && state.players.find((q) => q.id === p.id)?.active)
    )
      fallWhistle()
    if (after) {
      if (s.game === 4 && (after.row ?? 0) > (before.row ?? 0)) beep(620)
      else if (after.coins - before.coins >= 3) beep(1180)
      else if (after.coins > before.coins) beep(990)
      else if (before.ball && !after.ball && after.action === 'use') beep(340)
      else if (after.shield > before.shield) beep(100)
      else if (after.action && after.action !== before.action) beep(after.action === 'jump' ? 540 : 220)
    }
  }
  state = s
  stamp = performance.now()
  joining = false
  draw(s)
  if (newHost) notice('Ahora eres el anfitrión.')
  syncLobby(s)
  syncIntroSkip(s)
  syncModal(s)
  if (s.phase === 'question') {
    for (const p of s.players) {
      const l = document.getElementById('lock-' + p.id)
      if (l) l.textContent = p.locked ? '✓' : ''
    }
    if (me()?.locked) {
      if ($('#lock') && !$('#lock').classList.contains('done')) {
        $('#lock').textContent = 'Enviada ✓'
        $('#lock').classList.add('done')
        for (const el of $('#answer').elements) el.disabled = true
      } else if ($('#answer-status') && $('#answer-status').hidden) {
        $('#answer-status').hidden = false
        for (const el of $('#answer').elements) el.disabled = true
      }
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
  if (!state?.question?.options[i] || me()?.locked) return
  choice = i
  document.querySelectorAll('.choice').forEach((el, j) => {
    el.classList.toggle('selected', i === j)
    el.disabled = true
  })
  if ($('#answer-status')) $('#answer-status').hidden = false
  send('answer', { value: state.question.options[i] })
}
function confirmAnswer() {
  if (me()?.locked) return
  const value = $('#typed')?.value.trim()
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
function applyBotDifficultyUi(difficulty, isHost) {
  const box = $('.bot-difficulty')
  const slider = $('#bot-difficulty')
  if (!box || !slider) return
  const ai = botLevelInfo(difficulty)
  const pct = Math.round((ai.index / (botLevels.length - 1)) * 100)
  box.style.setProperty('--ai-color', ai.color)
  box.style.setProperty('--ai-pct', pct + '%')
  slider.value = String(ai.index)
  slider.disabled = !isHost
  slider.setAttribute('aria-valuetext', ai.label)
  if ($('#bot-diff-badge')) $('#bot-diff-badge').textContent = ai.label
  if ($('#bot-diff-hint')) $('#bot-diff-hint').textContent = ai.hint
  box.querySelectorAll('[data-act="bot-level"]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.level === ai.id)
    btn.disabled = !isHost
  })
}
function syncIntroSkip(s) {
  if (s.phase !== 'intro') return
  const btn = $('#skip-intro')
  if (!btn) return
  const votes = s.introSkip?.votes || []
  const needed = Math.max(1, s.introSkip?.needed || 1)
  const voted = votes.includes(myId())
  btn.disabled = voted
  btn.classList.toggle('voted', voted)
  btn.textContent = voted
    ? needed > 1
      ? '✓ Esperando… ' + votes.length + '/' + needed
      : '✓ Saltando…'
    : needed > 1
      ? 'Saltar intro · ' + votes.length + '/' + needed
      : 'Saltar intro'
}
function syncLobby(s) {
  if (s.phase !== 'lobby') {
    pendingBotDifficulty = null
    return
  }
  const serverLevel = s.config.botDifficulty || 'normal'
  if (
    pendingBotDifficulty &&
    (serverLevel === pendingBotDifficulty || performance.now() >= pendingBotDifficultyUntil)
  )
    pendingBotDifficulty = null
  if (!pendingBotDifficulty) applyBotDifficultyUi(serverLevel, s.host === myId())
}
function setBotDifficulty(levelId) {
  if (!state || state.phase !== 'lobby' || state.host !== myId()) return
  const ai = botLevelInfo(levelId)
  pendingBotDifficulty = ai.id
  pendingBotDifficultyUntil = performance.now() + 450
  applyBotDifficultyUi(ai.id, true)
  send('botDifficulty', { value: ai.id })
}
function syncModal(s) {
  if (!modal.open) return
  if (modal.dataset.kind === 'filters') {
    const fieldset = modal.querySelector('fieldset')
    if (fieldset) fieldset.disabled = s.host !== myId()
    const enabled = canRehearse(s.config)
    const serverKey = JSON.stringify({
      level: s.config.level,
      topics: s.config.topics,
      rehearsal: !!s.config.rehearsal,
    })
    if (pendingConfig && (serverKey === pendingConfig || performance.now() >= pendingConfigUntil))
      pendingConfig = null
    if (!pendingConfig) {
      if ($('#level')) $('#level').value = s.config.level
      document
        .querySelectorAll('.topics input')
        .forEach((el) => (el.checked = s.config.topics.includes(s.topics[+el.value])))
      if ($('#rehearsal')) $('#rehearsal').checked = !!s.config.rehearsal
    }
    if ($('#rehearsal')) {
      $('#rehearsal').disabled = !enabled
      if (!enabled) $('#rehearsal').checked = false
    }
    if ($('#pool')) $('#pool').textContent = poolText(s.count)
  }
  if (modal.dataset.kind === 'style') {
    const player = s.players.find((q) => q.id === myId())
    if (!player) return
    for (const option of modal.querySelectorAll('.look')) {
      const part = option.dataset.style
      if (part === 'color') {
        option.disabled = s.players.some((q) => q.id !== player.id && q.color === +option.value)
        option.title = option.disabled ? 'Color ocupado' : ''
      }
      const pressed = String(player[part] === +option.value)
      if (option.getAttribute('aria-pressed') !== pressed) option.setAttribute('aria-pressed', pressed)
    }
    for (const step of modal.querySelectorAll('[data-part="color"] .step'))
      step.disabled = modal.querySelectorAll('[data-style="color"]:enabled').length < 2
  }
}
function cycleLook(row, dir) {
  const options = Array.from(row.querySelectorAll('.look:enabled'))
  if (options.length < 2) return
  const i = options.findIndex((option) => option.getAttribute('aria-pressed') === 'true')
  const next = options[(i + dir + options.length) % options.length]
  next.focus({ preventScroll: true })
  next.click()
}
let swipe
modal.addEventListener('pointerdown', (e) => {
  const row = e.target.closest('.looks')
  swipe = row && { row, x: e.clientX, y: e.clientY }
})
modal.addEventListener('pointerup', (e) => {
  if (!swipe) return
  const { row, x, y } = swipe
  swipe = null
  const dx = e.clientX - x
  if (Math.abs(dx) < 32 || Math.abs(dx) < Math.abs(e.clientY - y)) return
  swipe = false
  cycleLook(row, dx < 0 ? 1 : -1)
})
modal.addEventListener(
  'click',
  (e) => {
    if (e.detail && swipe === false) e.stopPropagation()
  },
  true,
)
modal.addEventListener('keydown', (e) => {
  const row = e.target.closest('.looks')
  if (!row || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
  e.preventDefault()
  cycleLook(row, e.key === 'ArrowRight' ? 1 : -1)
})
function filterSandbox(category) {
  if (category) {
    for (const pill of modal.querySelectorAll('[data-act="sandbox-filter"]'))
      pill.classList.toggle('active', pill.dataset.cat === category)
  }
  const activeCat = modal.querySelector('[data-act="sandbox-filter"].active')?.dataset.cat || 'Todos'
  const query = ($('#sandbox-search')?.value || '').trim().toLowerCase()
  let shown = 0
  for (const card of modal.querySelectorAll('.sandbox-card')) {
    const matchCat = activeCat === 'Todos' || card.dataset.cat === activeCat
    const matchQuery = !query || (card.dataset.search || '').includes(query)
    const visible = matchCat && matchQuery
    card.hidden = !visible
    if (visible) shown++
  }
  if ($('#sandbox-empty')) $('#sandbox-empty').hidden = shown > 0
}
function updateFilters() {
  const topics = [...document.querySelectorAll('.topics input:checked')].map(
    (el) => state.topics[+el.value],
  )
  const level = $('#level').value
  const rehearsal = $('#rehearsal').checked && canRehearse({ topics, level })
  pendingConfig = JSON.stringify({ level, topics, rehearsal })
  pendingConfigUntil = performance.now() + 450
  send('config', { topics, level, rehearsal })
}
document.addEventListener('input', (e) => {
  const el = e.target
  if (el.id === 'typed') $('#lock').disabled = !el.value.trim()
  if (el.dataset.mix) {
    volume(el.dataset.mix, +el.value)
    tools()
  }
  if (el.id === 'bot-difficulty') {
    const picked = botLevels[+el.value]
    if (picked) setBotDifficulty(picked.id)
  }
  if (el.id === 'alias' && el.value.trim()) {
    localStorage.setItem('alias', el.value.trim())
    send('style', { name: el.value })
  }
  if (el.id === 'sandbox-search') filterSandbox()
})
document.addEventListener('change', (e) => {
  if (e.target.id === 'sandbox-switch')
    return send('sandboxStart', { game: Number(e.target.value), overtime: !!state?.arena?.overtime })
  const el = e.target
  if (el.id === 'level' || el.id === 'rehearsal' || el.closest('.topics')) updateFilters()
})
document.addEventListener('click', async (e) => {
  const el = e.target.closest('button')
  if (!el) return
  beep()
  if (el.dataset.step) return cycleLook(el.closest('.looks'), +el.dataset.step)
  if (el.dataset.style) {
    const row = el.closest('.looks')
    for (const option of row.querySelectorAll('.look'))
      option.setAttribute('aria-pressed', String(option === el))
    return send('style', { [el.dataset.style]: +el.value })
  }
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
        else {
          await document.documentElement.requestFullscreen()
          if (touch.isTouch()) await screen.orientation?.lock?.('landscape')?.catch(() => {})
        }
      } catch {
        notice('Pantalla completa no disponible.')
      }
      break
    case 'create':
    case 'join':
      popup(entry(act === 'join'))
      break
    case 'style':
      if (me()) {
        popup(wardrobe(state, myId()), 'style')
        syncModal(state)
      }
      break
    case 'filters':
      popup(filters(state, myId()), 'filters')
      break
    case 'sandbox':
      popup(sandboxModal(state), 'sandbox')
      break
    case 'sandbox-filter':
      filterSandbox(el.dataset.cat)
      break
    case 'sandbox-go': {
      const game = +el.dataset.game
      const overtime = !!$('#sandbox-overtime')?.checked
      modal.close()
      send('sandboxStart', { game, overtime })
      break
    }
    case 'sandbox-overtime':
      send('sandboxStart', { game: state?.game ?? 0, overtime: !state?.arena?.overtime })
      break
    case 'sandbox-restart':
      send('sandboxRestart')
      break
    case 'sandbox-exit':
      send('sandboxExit')
      break
    case 'all':
      document.querySelectorAll('.topics input').forEach((el) => (el.checked = true))
      updateFilters()
      break
    case 'none':
      document.querySelectorAll('.topics input').forEach((el) => (el.checked = false))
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
    case 'camera': {
      const ids = state.players.filter((p) => p.active).map((p) => p.id)
      watch = ids[ids.indexOf(watch) + 1] ?? null
      send('ghostFollow', { target: watch })
      break
    }
    case 'react':
      send('reaction', { value: el.textContent })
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
    case 'start':
      unlockAudio()
      send('start', { intro: true })
      break
    case 'skip-intro':
      send('skipIntro')
      break
    case 'rematch':
    case 'bot':
      send(act)
      break
    case 'bot-remove':
      send('bot', { value: 'remove' })
      break
    case 'bot-level':
      setBotDifficulty(el.dataset.level)
      break
    case 'option':
      select(+el.dataset.idx)
      break
  }
})
const down = (a, b) => Number(held.has(a) || held.has(b))
function movement(force = false) {
  if (!state) return
  const kx = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')
  const kz = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp')
  const x = kx || touchMove.x
  const z = kz || touchMove.z
  const sig = state.phase + ':' + state.round + ':' + x + ',' + z
  if (!force && sig === lastMoveSent) return
  lastMoveSent = sig
  send('move', { x, z })
}
const touch = initTouchControls({
  controlsEl: $('#touch-controls'),
  lockEl: $('#rotate-lock'),
  onMove: (x, z) => {
    touchMove = { x, z }
    movement()
  },
  onHop: (x, z) => {
    if (state?.phase === 'play' && state.game === 4) send('hop', { x, z })
  },
  onAction: (value) => {
    if (state && ['lobby', 'play'].includes(state.phase)) send('action', { value })
  },
  onUnlockAudio: unlockAudio,
  onRequestFullscreen: async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.()
      await screen.orientation?.lock?.('landscape')?.catch(() => {})
    } catch {
      notice('Gira el dispositivo en horizontal para jugar.')
    }
  },
})
window.addEventListener('keydown', (e) => {
  unlockAudio()
  if (modal.open || !state || e.target.tagName === 'INPUT') return
  if (state.phase === 'question') {
    if (e.key === 'Enter') {
      e.preventDefault()
      confirmAnswer()
    }
    if (/^[1-4]$/.test(e.key)) select(+e.key - 1)
    return
  }
  if (state.phase === 'intro') {
    if (!e.repeat && (e.code === 'Space' || e.key === 'Enter')) {
      e.preventDefault()
      send('skipIntro')
    }
    return
  }
  if (!['play', 'lobby'].includes(state.phase) || e.repeat) return
  if (state.phase === 'play' && state.game === 4) {
    const step = {
      KeyW: [0, -1],
      ArrowUp: [0, -1],
      KeyS: [0, 1],
      ArrowDown: [0, 1],
      KeyA: [-1, 0],
      ArrowLeft: [-1, 0],
      KeyD: [1, 0],
      ArrowRight: [1, 0],
    }[e.code]
    if (step) {
      e.preventDefault()
      send('hop', { x: step[0], z: step[1] })
    }
    return
  }
  const cmd = { KeyE: 'use', Space: 'jump', ShiftLeft: 'dive', ShiftRight: 'dive' }[e.code]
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
  touch.reset()
  movement()
})
function pickArena(clientX, clientY) {
  if (render?.pick) return render.pick(clientX, clientY)
  const rect = scene.getBoundingClientRect()
  if (!rect.width || !rect.height) return null
  const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
  return { x: (nx - 0.5) * 14.26, z: (ny - 0.5) * 8.28 }
}
function isGhostTurn() {
  const self = me()
  return !!(state?.phase === 'play' && self && !self.active && !self.bot && self.ghost && !modal.open)
}
let lastAim = -Infinity
function aim(e, kind) {
  const pos = pickArena(e.clientX, e.clientY)
  if (!pos) return
  aimPointer = pos
  send('aim', { kind, x: pos.x, z: pos.z })
}
window.addEventListener('pointermove', (e) => {
  if (touch.isLocked() || !state || !['ready', 'play'].includes(state.phase) || modal.open) return
  if (e.target.closest?.('#audience,button,#tools,#touch-controls,#rotate-lock')) return
  const self = me()
  if (self?.active && [11, 13].includes(state.game)) {
    const pos = pickArena(e.clientX, e.clientY)
    if (pos) aimPointer = pos
    if (state.phase === 'play' && pos && performance.now() - lastAim >= 25) {
      lastAim = performance.now()
      send('aim', { kind: 'move', x: pos.x, z: pos.z })
    }
  }
  if (!self || self.active || self.bot) return
  if (self.ghost?.follow) return
  const pos = pickArena(e.clientX, e.clientY)
  if (!pos) return
  ghostPointer = pos
  if (state.phase !== 'play' || !self.ghost) return
  const now = performance.now()
  if (now - lastGhostSend >= 60) {
    lastGhostSend = now
    send('ghostMove', { x: Number(pos.x.toFixed(2)), z: Number(pos.z.toFixed(2)) })
  }
})
window.addEventListener('pointerdown', (e) => {
  unlockAudio()
  if (touch.isLocked() || e.button !== 0 || !state || modal.open) return
  if (isGhostTurn()) {
    if (
      e.target.closest(
        'button, #tools, #ghost-hud, #audience, #sandbox-bar, #touch-controls, #rotate-lock, dialog',
      )
    )
      return
    const g = me().ghost
    const canAct = g.cool <= 0 && (g.charges === null || g.charges > 0)
    if (g.follow) {
      send('ghostAct')
      if (canAct) whoosh()
      return
    }
    const pos = pickArena(e.clientX, e.clientY) || ghostPointer
    if (!pos) return
    ghostPointer = pos
    send('ghostAct', { x: Number(pos.x.toFixed(2)), z: Number(pos.z.toFixed(2)) })
    if (canAct) whoosh()
    return
  }
  if (!['lobby', 'play'].includes(state.phase) || !me()?.active) return
  if (state.phase === 'play' && state.game === 4) return
  if (
    e.target.closest(
      'button, a, input, select, label, aside, dialog, nav, #tools, #audience, #ghost-hud, #sandbox-bar, #touch-controls, #rotate-lock, .roomcode, .scores, .center, .result-banner, .keys',
    )
  )
    return
  if (state.phase === 'play' && [11, 13].includes(state.game)) {
    const now = performance.now()
    if (state.game === 13 && now >= aimSprayUntil - 40) aimSprayUntil = now + 240
    return aim(e, 'click')
  }
  if (e.pointerType === 'touch' && touch.isTouch()) return
  send('action', { value: 'use' })
})
function simple(s) {
  // A DOM board also runs when a lab machine has WebGL disabled.
  const a = s.arena
  if (s.game === 4 && !s.question) {
    const focus = me()?.active
      ? me()
      : s.players.reduce(
          (best, p) => (!best || (p.progress || 0) > (best.progress || 0) ? p : best),
          null,
        )
    const minRow = Math.max(0, (focus?.row || 0) - 2)
    const lanes = (a?.lanes || []).filter((l) => l.row >= minRow && l.row < minRow + 10)
    scene.innerHTML =
      '<div style="position:absolute;inset:0;display:grid;grid-template-rows:repeat(' +
      Math.max(1, lanes.length) +
      ',1fr)">' +
      lanes
        .slice()
        .reverse()
        .map((l) => {
          const bg = l.type === 'safe' ? '#2c4a48' : l.type === 'works' ? '#2b1e16' : '#262b40'
          const items = (l.items || [])
            .map((it) => {
              const left = Math.max(0, Math.min(96, 50 + (it.x / 8) * 48))
              return `<b style="position:absolute;left:${left}%;top:18%">${l.type === 'works' ? '🏗️' : '🚗'}</b>`
            })
            .join('')
          return `<div style="position:relative;background:${bg};border-bottom:1px solid #ffffff22">${items}</div>`
        })
        .join('') +
      '</div>'
    return s.players
      .filter((p) => p.active)
      .map((p) => ({
        id: p.id,
        x: scene.clientWidth * (0.5 + p.x / 16),
        y: scene.clientHeight * Math.max(0.05, Math.min(0.95, 1 - ((p.row || 0) - minRow + 0.5) / 10)),
      }))
  }
  scene.innerHTML = s.question
    ? ''
    : s.game === 3
      ? `<svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="-7.5 -4.5 15 9" preserveAspectRatio="none"><circle r="4" fill="#20325e" stroke="#55ffcd" stroke-width=".08"/><path d="M-4 0H4" stroke="#ff592a" stroke-width=".28" transform="rotate(${((a?.angle ?? 0) * 180) / Math.PI})"/></svg>`
      : s.game === 2
        ? Array.from({ length: 15 }, (_, i) => {
            const drop = a?.drops?.find((d) => d.cell === i)
            if (drop)
              return `<div style="background:${drop.remaining <= 0 ? '#ffbd27' : '#ff4a5d'}">${drop.remaining <= 0 ? '💥' : '📦'}</div>`
            return a?.zones?.includes(i)
              ? '<div style="background:#ff4a5d">📦</div>'
              : '<div style="background:#26305f">·</div>'
          }).join('')
        : (a?.tiles || [])
            .map(
              (n) => '<div style="background:' + colors[[0, 1, 3][n]] + '">' + symbols[n][0] + '</div>',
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
  const sinceState = Math.max(0, Math.min(150, t - stamp))
  touch.sync(s, me(), sinceState, modal.open)
  const left = Math.max(0, s.end - s.now - t + stamp)
  document.body.classList.toggle('fall', s.phase === 'reveal' && left < 2300)
  if (s.phase === 'reveal' && left < 2050 && !fallPlayed && s.players.some((p) => !p.active)) {
    fallPlayed = true
    fallWhistle()
  }
  const timerEl = $('#timer')
  if (timerEl) {
    const nextTimer = String(Math.ceil(left / 1000))
    if (nextTimer !== lastTimer) {
      timerEl.textContent = nextTimer
      lastTimer = nextTimer
    }
  }
  const progressEl = $('#desk-progress')
  if (progressEl && s.phase === 'question') {
    progressEl.style.transform = 'scaleX(' + Math.max(0, Math.min(1, left / 10000)) + ')'
    progressEl.classList.toggle('urgent', left <= 3500)
  }
  if (s.phase === 'question' || s.phase === 'ready') {
    const second = Math.ceil(left / 1000)
    timerEl?.classList.toggle('urgent', second <= 3)
    const cue = s.phase + second
    if (second > 0 && second <= 3 && cue !== previousCue) beep(490 + (3 - second) * 95)
    previousCue = cue
  }
  if (s.phase === 'draw') {
    const pos = wheelPos(left)
    const step = wheelStep(left)
    const activeSlot = step < 0 ? REEL_LAND : Math.round(pos)
    $('#wheel-strip')?.style.setProperty('--pos', pos.toFixed(4))
    const win = $('.roulette-window')
    if (win) win.classList.toggle('suspense', step >= 0 && step <= 2)
    const cue = step === -1 ? 'wheel-lock' : 'wheel-step-' + step
    if (previousCue !== cue) {
      previousCue = cue
      if (step === -1) {
        wheelLock()
        const title = $('#draw-title')
        if (title) title.textContent = '¡DISTRITO ELEGIDO!'
        $('#wheel' + REEL_LAND)?.classList.add('locked')
        win?.classList.remove('suspense')
        win?.classList.add('locked')
      } else {
        wheelTick(activeSlot % 5, step)
      }
    }
    if (activeSlot !== lastDrawSlot) {
      if (lastDrawSlot >= 0) $('#wheel' + lastDrawSlot)?.classList.remove('chosen')
      $('#wheel' + activeSlot)?.classList.add('chosen')
      lastDrawSlot = activeSlot
    }
  }
  if (s.phase === 'travel' && !travelWarped && left <= 1040) {
    travelWarped = true
    triggerCurtain('curtain-warp')
  }
  if (s.phase === 'play' && s.game === 4) {
    const totalMs = s.arena?.overtime ? 9000 : 20000
    const progress = Math.max(0, Math.min(1, 1 - left / totalMs))
    musicRate(1 + progress * 0.08 + progress * progress * 0.42)
  } else {
    musicRate(1)
  }
  if (s.phase === 'play' || s.phase === 'ready') {
    const a = s.arena
    const fallingCount = (a.drops || []).filter((d) => d.remaining - sinceState > 0).length
    if (s.phase === 'play' && s.game === 2 && a.drops) {
      for (const d of a.drops) {
        if (d.remaining - sinceState <= 0 && !seenImpacts.has(d.id)) {
          seenImpacts.add(d.id)
          thud()
        }
      }
    }
    const targetText = extras[s.game]
      ? extras[s.game].hud(s, myId())
      : s.game === 4
        ? (a.overtime ? 'PRÓRROGA · ' : '') +
          (me()?.active
            ? '🏁 ' + (me().progress || 0) + ' m · ¡Esquiva coches y usa las grúas!'
            : '🏁 Carrera · Máx. ' + Math.max(0, ...s.players.map((p) => p.progress || 0)) + ' m')
        : s.game === 3
          ? (a.overtime ? 'PRÓRROGA · ' : '') +
            (a.turning
              ? 'Barra desactivada · Cambio de giro'
              : a.warning
                ? '¡Va a cambiar el giro!'
                : (a.speed < 0 ? '↶' : '↷') + ' · ¡Salta la barra!')
          : s.game === 1
            ? symbols[a.target] + ' · ' + Math.max(0, a.closing / 1000).toFixed(1) + ' s'
            : s.game === 2
              ? (a.overtime ? '¡MUERTE SÚBITA! · ' : '') +
                '📦 Nivel ' +
                (a.level || 1) +
                ' · ' +
                fallingCount +
                ' en caída'
              : me()?.stun > 0
                ? '💫 ¡Aturdido! ' + me().stun.toFixed(1) + ' s'
                : me()?.ball
                  ? '🔴 ¡Haz clic izquierdo para lanzar y aturdir!'
                  : a.overtime
                    ? '¡Moneda de oro!'
                    : 'Recoge monedas · ⭐ +3'
    const targetEl = $('#target')
    if (targetEl && targetText !== lastTarget) {
      targetEl.textContent = targetText
      lastTarget = targetText
    }
    const audience = $('#audience')
    if (audience) {
      audience.hidden = !me() || me().active || s.phase !== 'play'
    }
    const ghostEl = $('#ghost-hud')
    const ghostActive = !!(s.phase === 'play' && me() && !me().active && !me().bot && me().ghost)
    document.body.classList.toggle('ghost-mode', ghostActive)
    if (ghostEl) {
      ghostEl.hidden = !ghostActive
      if (ghostActive) {
        const nextHud = ghostHud(s, me())
        if (nextHud !== lastGhostHud) {
          ghostEl.innerHTML = nextHud
          lastGhostHud = nextHud
        }
      }
    }
    $('.keys').hidden = !me()?.active
    for (const p of s.players) {
      const el = document.getElementById('stat-' + p.id)
      const nextStat = p.active
        ? a.points?.[p.id] != null
          ? s.game === 5
            ? (a.points[p.id] / 1000).toFixed(1) + ' s'
            : String(a.points[p.id])
          : s.game === 13
            ? String(a.aim[p.color]?.points ?? 0)
            : s.game === 0
              ? '🪙 ' + p.coins
              : s.game === 4
                ? '🏁 ' + (p.progress || 0) + ' m'
                : ''
        : 'Grada'
      if (el && el.textContent !== nextStat) el.textContent = nextStat
    }
  }
  const pushCdEl = $('#push-cd')
  const selfPlayer = me()
  if (
    pushCdEl &&
    selfPlayer?.active &&
    (s.phase === 'lobby' || s.phase === 'play' || s.phase === 'ready')
  ) {
    const wait = Math.max(0, (selfPlayer.pushWait || 0) - sinceState / 1000)
    const pulsing = t < pushFlashUntil
    let cls = 'push-cd ready',
      pct = 100,
      text = 'Clic izq. · Empujar · Listo'
    if (s.phase !== 'lobby' && s.game === 0) {
      if (selfPlayer.ball) {
        cls = 'push-cd ball'
        pct = 100
        text = 'Clic izq. · ¡Lanzar pelota!'
      } else {
        cls = 'push-cd idle'
        pct = 0
        text = 'Clic izq. · Lanzar pelota'
      }
    } else if (wait > 0.04) {
      cls = 'push-cd cooling' + (pulsing ? ' pulse' : '')
      pct = Math.max(0, Math.min(100, Math.round((1 - Math.min(2, wait) / 2) * 100)))
      text = 'Empuje · ' + wait.toFixed(1) + ' s'
    }
    const sig = cls + '|' + pct + '|' + text
    if (sig !== lastPushCd) {
      lastPushCd = sig
      pushCdEl.className = cls
      const fill = pushCdEl.querySelector('.push-fill')
      const label = pushCdEl.querySelector('.push-text')
      if (fill) fill.style.width = pct + '%'
      if (label) label.textContent = text
    }
  }
  const hostBox = $('#host-stage')?.getBoundingClientRect()
  const facesBox = $('.faces')?.getBoundingClientRect()
  const asideBox = s.phase === 'lobby' ? $('aside')?.getBoundingClientRect() : null
  const labels = render
    ? render(s, t / 1000, left, watch, {
        myId: myId(),
        sinceState,
        ghostPointer,
        aimPointer,
        aimSprayActive: performance.now() < aimSprayUntil,
        hostRect: hostBox && hostBox.width > 0 && hostBox.height > 0 ? hostBox : null,
        facesRect: facesBox && facesBox.width > 0 && facesBox.height > 0 ? facesBox : null,
        asideRect: asideBox && asideBox.width > 0 && asideBox.height > 0 ? asideBox : null,
      })
    : simple(s)
  const active = new Set(labels.map((l) => l.id))
  for (const el of [...names.children]) if (!active.has(el.dataset.id)) el.remove()
  for (const item of labels) {
    const { id, x, y } = item
    let el = document.getElementById('tag-' + id)
    if (!el) {
      el = document.createElement('span')
      el.id = 'tag-' + id
      el.dataset.id = id
      names.append(el)
    }
    if (item.kind === 'ghost-react') {
      const color = colors[item.color]
      if (el._color !== color) {
        el.style.setProperty('--player', color)
        el._color = color
      }
      el.classList.add('ghost-react')
      el.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-100%)'
      if (el._label !== item.reaction) {
        el.textContent = item.reaction
        el._label = item.reaction
      }
      continue
    }
    const p = s.players.find((p) => p.id === id)
    if (!p) continue
    const color = colors[p.color]
    if (el._color !== color) {
      el.style.setProperty('--player', color)
      el._color = color
    }
    el.classList.remove('ghost-react')
    el.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-100%)'
    const nextLabel = (p.id === myId() ? '★ ' : '') + p.name
    if (el._label !== nextLabel) {
      el.textContent = nextLabel
      el._label = nextLabel
    }
    const isWatch = watch === id
    if (el._watch !== isWatch) {
      el.classList.toggle('watch', isWatch)
      el._watch = isWatch
    }
  }
  const reactions = s.players
    .filter((p) => p.reaction === '🍅')
    .map((p) => p.name + ' ' + p.reaction)
    .join('   ')
  if (reactions !== lastReaction) {
    lastReaction = reactions
    if ($('#target')) {
      if (reactions) $('#target').dataset.reaction = reactions
      else delete $('#target').dataset.reaction
    }
  }
}
reset()
requestAnimationFrame(frame)
