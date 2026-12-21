export const CONTROL_PROFILES = {
  lobby: {
    left: 'stick',
    actions: [
      { id: 'jump', label: 'Saltar' },
      { id: 'use', label: 'Empujar', primary: true },
    ],
    directAim: false,
    hint: '',
  },
  0: {
    left: 'stick',
    actions: [
      { id: 'jump', label: 'Saltar' },
      { id: 'use', label: 'Lanzar', primary: true, ballOnly: true },
    ],
    directAim: false,
    hint: '',
  },
  1: {
    left: 'stick',
    actions: [
      { id: 'dive', label: 'Plancha' },
      { id: 'use', label: 'Empujar', primary: true },
    ],
    directAim: false,
    hint: '',
  },
  2: {
    left: 'stick',
    actions: [
      { id: 'dive', label: 'Plancha' },
      { id: 'use', label: 'Empujar', primary: true },
    ],
    directAim: false,
    hint: '',
  },
  3: {
    left: 'stick',
    actions: [
      { id: 'jump', label: 'Saltar', primary: true },
      { id: 'use', label: 'Empujar' },
    ],
    directAim: false,
    hint: '',
  },
  4: {
    left: 'dpad',
    actions: [],
    directAim: false,
    hint: 'Pulsa las flechas para saltar de casilla',
  },
  5: {
    left: 'stick',
    actions: [{ id: 'use', label: 'Empujar', primary: true }],
    directAim: false,
    hint: '',
  },
  6: {
    left: 'stick',
    actions: [],
    directAim: false,
    hint: '',
  },
  7: {
    left: 'stick',
    actions: [{ id: 'use', label: 'Turbo', primary: true }],
    directAim: false,
    hint: '',
  },
  8: {
    left: 'stick',
    actions: [{ id: 'use', label: 'Bomba', primary: true }],
    directAim: false,
    hint: '',
  },
  9: {
    left: 'stick',
    actions: [
      { id: 'dive', label: 'Plancha' },
      { id: 'jump', label: 'Saltar', primary: true },
    ],
    directAim: false,
    hint: '',
  },
  10: {
    left: 'stick',
    actions: [
      { id: 'jump', label: 'Saltar', primary: true },
      { id: 'use', label: 'Empujar' },
    ],
    directAim: false,
    hint: '',
  },
  11: {
    left: 'stick',
    actions: [],
    directAim: true,
    hint: 'Usa el joystick o arrastra el dedo para pilotar',
  },
  12: {
    left: 'stick',
    actions: [{ id: 'use', label: 'Empujar', primary: true }],
    directAim: false,
    hint: '',
  },
  13: {
    left: 'none',
    actions: [],
    directAim: true,
    hint: 'Toca las llamas para apagarlas',
  },
}

const SECTORS = [
  { x: 1, z: 0 },
  { x: 1, z: 1 },
  { x: 0, z: 1 },
  { x: -1, z: 1 },
  { x: -1, z: 0 },
  { x: -1, z: -1 },
  { x: 0, z: -1 },
  { x: 1, z: -1 },
]

export function controlProfile(phase, game) {
  if (phase === 'lobby') return CONTROL_PROFILES.lobby
  if (phase === 'play') return CONTROL_PROFILES[game] || null
  return null
}

export function stickVector(dx, dy, radius, deadzone = 0.22) {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(radius) || radius <= 0) {
    return { x: 0, z: 0, nx: 0, ny: 0 }
  }
  const dist = Math.hypot(dx, dy)
  if (dist < radius * deadzone) return { x: 0, z: 0, nx: 0, ny: 0 }
  const scale = dist > radius ? radius / dist : 1
  const nx = Number(((dx * scale) / radius).toFixed(3))
  const ny = Number(((dy * scale) / radius).toFixed(3))
  const idx = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8
  const dir = SECTORS[idx]
  return { x: dir.x, z: dir.z, nx, ny }
}

export function detectTouchCapabilities(win = typeof window !== 'undefined' ? window : null) {
  if (!win) return { coarse: false, hasTouch: false, isTouchLayout: false, width: 0, height: 0 }
  const coarse = Boolean(win.matchMedia?.('(pointer: coarse)').matches)
  const hasTouch = coarse || (win.navigator?.maxTouchPoints ?? 0) > 0
  const width = win.innerWidth || 0
  const height = win.innerHeight || 0
  const isTouchLayout = coarse || (hasTouch && Math.min(width, height) <= 920)
  return { coarse, hasTouch, isTouchLayout, width, height }
}

export function needsLandscapeLock({ coarse = false, hasTouch = false, width = 0, height = 0 }) {
  const touchDevice = coarse || (hasTouch && Math.min(width, height) <= 920)
  return Boolean(touchDevice && height > width)
}

function renderRotateLock(lockEl, onUnlockAudio, onRequestFullscreen) {
  lockEl.innerHTML = `<div class="rotate-card">
    <div class="rotate-icon" aria-hidden="true">
      <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
        <rect x="28" y="14" width="40" height="68" rx="8" fill="#131e63"/>
        <path d="M43 22h10"/>
        <circle cx="48" cy="72" r="2.6" fill="currentColor" stroke="none"/>
        <path d="M16 44a32 32 0 0 1 11-23" stroke="#ffe034"/>
        <path d="M21 18l7 3-2 7" stroke="#ffe034"/>
      </svg>
    </div>
    <h2>Gira tu móvil en horizontal</h2>
    <p>Don't Fall! se juega apaisado para ver toda la arena y usar los controles táctiles.</p>
    <button type="button" class="primary" data-touch-fullscreen>Pantalla completa y horizontal</button>
  </div>`
  lockEl.addEventListener('click', (e) => {
    if (!e.target.closest('[data-touch-fullscreen]')) return
    onUnlockAudio?.()
    onRequestFullscreen?.()
  })
}

export function initTouchControls({
  controlsEl,
  lockEl,
  onMove,
  onHop,
  onAction,
  onUnlockAudio,
  onRequestFullscreen,
}) {
  let forcedTouch = false
  let isTouchLayout = false
  let locked = false
  let activeKey = ''
  let stickPointerId = null
  let lastStick = { x: 0, z: 0 }
  let dpadTimer = null
  let dpadDelay = null
  let dpadPointerId = null
  let activeDpadBtn = null
  let lastStatusSig = ''

  if (lockEl) renderRotateLock(lockEl, onUnlockAudio, onRequestFullscreen)

  function clearDpad() {
    if (dpadDelay) {
      clearTimeout(dpadDelay)
      dpadDelay = null
    }
    if (dpadTimer) {
      clearInterval(dpadTimer)
      dpadTimer = null
    }
    dpadPointerId = null
    activeDpadBtn?.classList.remove('pressed')
    activeDpadBtn = null
  }

  function clearStick() {
    stickPointerId = null
    const knob = controlsEl?.querySelector('.touch-knob')
    if (knob) knob.style.transform = 'translate3d(0,0,0)'
    if (lastStick.x !== 0 || lastStick.z !== 0) {
      lastStick = { x: 0, z: 0 }
      onMove?.(0, 0)
    }
  }

  function reset() {
    clearDpad()
    clearStick()
  }

  function updateOrientation() {
    const caps = detectTouchCapabilities(window)
    const compact = Math.min(caps.width, caps.height) <= 920
    const coarse = caps.coarse || (forcedTouch && compact)
    const hasTouch = caps.hasTouch || forcedTouch
    isTouchLayout = caps.isTouchLayout || (forcedTouch && compact)
    locked = needsLandscapeLock({ coarse, hasTouch, width: caps.width, height: caps.height })

    if (isTouchLayout) document.body.dataset.touch = 'yes'
    else delete document.body.dataset.touch
    document.body.classList.toggle('touch-locked', locked)

    if (lockEl) lockEl.hidden = !locked
    if (locked) {
      reset()
      if (controlsEl) controlsEl.hidden = true
    }
  }

  function updateStick(stickEl, clientX, clientY) {
    const rect = stickEl.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const radius = rect.width * 0.44
    const dx = clientX - (rect.left + rect.width / 2)
    const dy = clientY - (rect.top + rect.height / 2)
    const vec = stickVector(dx, dy, radius)
    const knob = stickEl.querySelector('.touch-knob')
    if (knob) {
      const maxShift = rect.width * 0.27
      knob.style.transform = `translate3d(${(vec.nx * maxShift).toFixed(1)}px,${(vec.ny * maxShift).toFixed(1)}px,0)`
    }
    if (vec.x !== lastStick.x || vec.z !== lastStick.z) {
      lastStick = { x: vec.x, z: vec.z }
      onMove?.(vec.x, vec.z)
    }
  }

  function bindLeft(profile) {
    if (profile.left === 'stick') {
      const stickEl = controlsEl.querySelector('#touch-stick')
      if (!stickEl) return
      stickEl.addEventListener('pointerdown', (e) => {
        e.preventDefault()
        e.stopPropagation()
        onUnlockAudio?.()
        if (stickPointerId !== null) return
        stickPointerId = e.pointerId
        try {
          stickEl.setPointerCapture?.(e.pointerId)
        } catch {
          /* Synthetic pointer events may omit an active pointer capture target. */
        }
        updateStick(stickEl, e.clientX, e.clientY)
      })
      stickEl.addEventListener('pointermove', (e) => {
        if (e.pointerId !== stickPointerId) return
        e.preventDefault()
        updateStick(stickEl, e.clientX, e.clientY)
      })
      const endStick = (e) => {
        if (e.pointerId !== stickPointerId) return
        clearStick()
      }
      stickEl.addEventListener('pointerup', endStick)
      stickEl.addEventListener('pointercancel', endStick)
      stickEl.addEventListener('lostpointercapture', endStick)
    } else if (profile.left === 'dpad') {
      const dpadEl = controlsEl.querySelector('#touch-dpad')
      if (!dpadEl) return
      dpadEl.addEventListener('pointerdown', (e) => {
        const btn = e.target.closest('[data-hop]')
        if (!btn) return
        e.preventDefault()
        e.stopPropagation()
        onUnlockAudio?.()
        clearDpad()
        const [hx, hz] = btn.dataset.hop.split(',').map(Number)
        dpadPointerId = e.pointerId
        activeDpadBtn = btn
        btn.classList.add('pressed')
        try {
          dpadEl.setPointerCapture?.(e.pointerId)
        } catch {
          /* Ignore capture errors for synthetic touch tests. */
        }
        onHop?.(hx, hz)
        dpadDelay = setTimeout(() => {
          dpadDelay = null
          dpadTimer = setInterval(() => onHop?.(hx, hz), 155)
        }, 260)
      })
      const endDpad = (e) => {
        if (e.pointerId !== dpadPointerId) return
        clearDpad()
      }
      dpadEl.addEventListener('pointerup', endDpad)
      dpadEl.addEventListener('pointercancel', endDpad)
      dpadEl.addEventListener('lostpointercapture', endDpad)
    }
  }

  function bindRight() {
    for (const btn of controlsEl.querySelectorAll('.touch-btn')) {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault()
        e.stopPropagation()
        onUnlockAudio?.()
        btn.classList.add('pressed')
        onAction?.(btn.dataset.touchAct)
      })
      const release = () => btn.classList.remove('pressed')
      btn.addEventListener('pointerup', release)
      btn.addEventListener('pointercancel', release)
      btn.addEventListener('pointerleave', release)
    }
  }

  function renderProfile(key, profile) {
    activeKey = key
    lastStatusSig = ''
    let leftHtml = ''
    if (profile.left === 'stick') {
      leftHtml = `<div class="touch-left"><div id="touch-stick" role="application" aria-label="Joystick de movimiento"><i class="dir-n"></i><i class="dir-e"></i><i class="dir-s"></i><i class="dir-w"></i><div class="touch-knob"></div></div></div>`
    } else if (profile.left === 'dpad') {
      leftHtml = `<div class="touch-left"><div id="touch-dpad" role="group" aria-label="Controles de salto por casilla">
        <button type="button" class="dpad-btn dpad-up" data-hop="0,-1" aria-label="Arriba">▲</button>
        <button type="button" class="dpad-btn dpad-left" data-hop="-1,0" aria-label="Izquierda">◀</button>
        <span class="dpad-core" aria-hidden="true"></span>
        <button type="button" class="dpad-btn dpad-right" data-hop="1,0" aria-label="Derecha">▶</button>
        <button type="button" class="dpad-btn dpad-down" data-hop="0,1" aria-label="Abajo">▼</button>
      </div></div>`
    }
    const rightHtml = profile.actions.length
      ? `<div class="touch-right">${profile.actions
          .map(
            (act) =>
              `<button type="button" class="touch-btn${act.primary ? ' primary-act' : ''}" data-touch-act="${act.id}"><span class="touch-cd"></span><span class="touch-label">${act.label}</span><small class="touch-sub"></small></button>`,
          )
          .join('')}</div>`
      : ''
    const hintHtml = profile.hint ? `<div class="touch-hint">${profile.hint}</div>` : ''
    controlsEl.innerHTML = leftHtml + rightHtml + hintHtml
    bindLeft(profile)
    bindRight()
  }

  function updateButtonStates(s, me, sinceState) {
    const parts = []
    for (const btn of controlsEl.querySelectorAll('.touch-btn')) {
      const act = btn.dataset.touchAct
      let cls = btn.classList.contains('primary-act') ? 'touch-btn primary-act' : 'touch-btn'
      if (btn.classList.contains('pressed')) cls += ' pressed'
      let pct = 100
      let sub = ''
      if (act === 'use') {
        if (s.phase === 'play' && s.game === 0) {
          if (me.ball) {
            cls += ' ball-ready'
            sub = '¡Lista!'
          } else {
            cls += ' ball-empty'
            pct = 0
            sub = 'Pelota'
          }
        } else if (s.phase === 'play' && s.game === 7) {
          const wait = Math.max(0, (s.arena?.shoves?.[me.id] ?? 0) - (s.arena?.elapsed ?? 0))
          if (wait > 0.05) {
            cls += ' cooling'
            pct = Math.max(0, Math.min(100, Math.round((1 - wait / 1.8) * 100)))
            sub = wait.toFixed(1) + 's'
          }
        } else if (s.phase === 'play' && s.game === 8) {
          const activeBomb = !!s.arena?.presents?.some((g) => g.id === me.id)
          if (activeBomb) {
            cls += ' cooling'
            pct = 20
            sub = 'Activa'
          }
        } else {
          const wait = Math.max(0, (me.pushWait || 0) - sinceState / 1000)
          if (wait > 0.04) {
            cls += ' cooling'
            pct = Math.max(0, Math.min(100, Math.round((1 - Math.min(2, wait) / 2) * 100)))
            sub = wait.toFixed(1) + 's'
          }
        }
      } else if (act === 'dive' || act === 'jump') {
        const total = act === 'dive' ? 1.15 : 0.42
        const wait = Math.max(0, (me.cool || 0) - sinceState / 1000)
        if (me.action === act && wait > 0.05) {
          cls += ' cooling'
          pct = Math.max(0, Math.min(100, Math.round((1 - Math.min(total, wait) / total) * 100)))
          sub = wait.toFixed(1) + 's'
        }
      }
      parts.push(act + ':' + cls + ':' + pct + ':' + sub)
    }
    const sig = parts.join('|')
    if (sig === lastStatusSig) return
    lastStatusSig = sig
    for (const [idx, btn] of [...controlsEl.querySelectorAll('.touch-btn')].entries()) {
      const [, cls, pct, sub] = parts[idx].split(':')
      btn.className = cls
      const fill = btn.querySelector('.touch-cd')
      const subEl = btn.querySelector('.touch-sub')
      if (fill) fill.style.height = pct + '%'
      if (subEl) subEl.textContent = sub
    }
  }

  function sync(s, me, sinceState = 0, modalOpen = false) {
    if (!controlsEl) return
    const show =
      isTouchLayout &&
      !locked &&
      !modalOpen &&
      !!me?.active &&
      !!s &&
      ['lobby', 'play'].includes(s.phase)
    if (!show) {
      if (!controlsEl.hidden) controlsEl.hidden = true
      reset()
      return
    }
    const profile = controlProfile(s.phase, s.game)
    if (!profile) {
      controlsEl.hidden = true
      reset()
      return
    }
    const key = s.phase + ':' + (s.phase === 'lobby' ? 'lobby' : s.game)
    if (key !== activeKey) {
      reset()
      renderProfile(key, profile)
    }
    controlsEl.hidden = false
    updateButtonStates(s, me, sinceState)
  }

  const pointerQuery = window.matchMedia?.('(pointer: coarse)')
  pointerQuery?.addEventListener?.('change', updateOrientation)
  window.addEventListener('resize', updateOrientation)
  window.addEventListener('orientationchange', updateOrientation)
  window.addEventListener('blur', reset)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset()
  })
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch' && !forcedTouch) {
        forcedTouch = true
        updateOrientation()
      }
    },
    { passive: true },
  )

  updateOrientation()

  return {
    sync,
    reset,
    updateOrientation,
    isTouch: () => isTouchLayout,
    isLocked: () => locked,
  }
}
