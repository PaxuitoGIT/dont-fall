const tracks = {}
let current, voice, seekCancel
const defaults = { music: 0.32, voice: 0.7, fx: 0.42 }
const DISTRICT_MUSIC = [
  'mercado', // 0 · Mercado a la fuga
  'neon', // 1 · Plaza Neón
  'paquetes', // 2 · Lluvia de paquetes
  'neon', // 3 · Puerto Grúa
  'mercado', // 4 · Hora punta
  'mercado', // 5 · Rey del parque
  'mercado', // 6 · Memoria musical
  'paquetes', // 7 · Obra exprés
  'neon', // 8 · Estallido en cadena
  'paquetes', // 9 · Salto de altura
  'paquetes', // 10 · Suelo en obras
  'neon', // 11 · Vuelo rasante
  'neon', // 12 · Bomba de confeti
  'paquetes', // 13 · Alarma de incendios
]
const mix = { ...defaults }
try {
  const saved = JSON.parse(localStorage.getItem('mix'))
  for (const key of Object.keys(defaults))
    if (Number.isFinite(saved?.[key])) mix[key] = Math.max(0, Math.min(1, saved[key]))
} catch {
  /* Restricted storage should not prevent joining. */
}
const clip = (n) => (tracks[n] ??= new Audio('/' + n + '.wav'))
let context
export function beep(f = 550) {
  if (!mix.fx) return
  context ??= new AudioContext()
  const o = context.createOscillator(),
    gain = context.createGain()
  o.type = 'sine'
  o.frequency.value = f
  o.frequency.exponentialRampToValueAtTime(f * 1.35, context.currentTime + 0.09)
  gain.gain.value = 0.18 * mix.fx
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.15)
  o.connect(gain)
  gain.connect(context.destination)
  o.start()
  o.stop(context.currentTime + 0.16)
}
export function audioSettings() {
  return mix
}
function refresh() {
  if (current) current.volume = mix.music * (mix.voice && voice && !voice.paused ? 0.35 : 1)
  if (voice) voice.volume = mix.voice
}
export function volume(key, value) {
  if (!Object.hasOwn(defaults, key) || !Number.isFinite(value)) return
  mix[key] = Math.max(0, Math.min(1, value))
  try {
    localStorage.setItem('mix', JSON.stringify(mix))
  } catch {
    /* Keep this session audible. */
  }
  refresh()
  if (current?.paused && mix.music) current.play().catch(() => {})
}
export function unlockAudio() {
  if (!context && mix.fx && typeof AudioContext === 'function') context = new AudioContext()
  if (context?.state === 'suspended') context.resume?.().catch(() => {})
  if (typeof Audio !== 'undefined') clip('entrada').preload = 'auto'
  if (current?.paused && mix.music > 0) current.play().catch(() => {})
}
function music(name, loop = false, rate = 1, elapsed = 0) {
  seekCancel?.()
  seekCancel = null
  current?.pause()
  current = name ? clip(name) : null
  if (!current) return
  const targetTime = Math.max(0, elapsed * rate)
  current.loop = loop
  current.playbackRate = rate
  if ('preservesPitch' in current) current.preservesPitch = true
  if (targetTime > 0 && current.readyState < 1 && typeof current.addEventListener === 'function') {
    const track = current
    const onMeta = () => {
      seekCancel = null
      if (current === track) track.currentTime = targetTime
    }
    track.addEventListener('loadedmetadata', onMeta, { once: true })
    seekCancel = () => track.removeEventListener?.('loadedmetadata', onMeta)
  } else {
    current.currentTime = targetTime
  }
  refresh()
  current.play().catch(() => {})
}
export function musicRate(rate = 1) {
  if (!current || current === tracks.entrada || !Number.isFinite(rate)) return
  const clamped = Math.max(0.5, Math.min(2, Number(rate.toFixed(3))))
  if (Math.abs((current.playbackRate || 1) - clamped) >= 0.008) current.playbackRate = clamped
}
function speak(name) {
  if (!mix.voice) return
  voice?.pause()
  voice = clip('locutor-' + name)
  voice.currentTime = 0
  voice.volume = mix.voice
  voice.onended = refresh
  voice
    .play()
    .then(refresh)
    .catch(() => {})
}
export function wheelTick(idx = 0, step = 0) {
  if (!mix.fx) return
  context ??= new AudioContext()
  const t = context.currentTime
  const o = context.createOscillator()
  const gain = context.createGain()
  const progress = 15 - Math.min(15, Math.max(0, step))
  const freq = 460 + progress * 34 + (idx % 5) * 14
  o.type = 'triangle'
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(freq * 0.65, t + 0.048)
  gain.gain.setValueAtTime((step <= 2 ? 0.2 : 0.15) * mix.fx, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.056)
  o.connect(gain)
  gain.connect(context.destination)
  o.start(t)
  o.stop(t + 0.06)
}
export function wheelLock() {
  if (!mix.fx) return
  context ??= new AudioContext()
  const t = context.currentTime
  ;[523.25, 659.25, 783.99].forEach((freq, i) => {
    const o = context.createOscillator()
    const gain = context.createGain()
    const at = t + i * 0.045
    o.type = 'triangle'
    o.frequency.setValueAtTime(freq, at)
    gain.gain.setValueAtTime(0.16 * mix.fx, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.19)
    o.connect(gain)
    gain.connect(context.destination)
    o.start(at)
    o.stop(at + 0.2)
  })
}
export function whoosh() {
  if (!mix.fx) return
  context ??= new AudioContext()
  const t = context.currentTime
  const o = context.createOscillator()
  const gain = context.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(210, t)
  o.frequency.exponentialRampToValueAtTime(640, t + 0.22)
  o.frequency.exponentialRampToValueAtTime(280, t + 0.38)
  gain.gain.setValueAtTime(0.01, t)
  gain.gain.linearRampToValueAtTime(0.15 * mix.fx, t + 0.12)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38)
  o.connect(gain)
  gain.connect(context.destination)
  o.start(t)
  o.stop(t + 0.39)
}
export function thud() {
  if (!mix.fx) return
  context ??= new AudioContext()
  const t = context.currentTime
  const o = context.createOscillator()
  const gain = context.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(140, t)
  o.frequency.exponentialRampToValueAtTime(42, t + 0.13)
  gain.gain.setValueAtTime(0.22 * mix.fx, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14)
  o.connect(gain)
  gain.connect(context.destination)
  o.start(t)
  o.stop(t + 0.15)
}
export function winJingle() {
  if (!mix.fx) return
  context ??= new AudioContext()
  const t = context.currentTime
  ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const o = context.createOscillator()
    const gain = context.createGain()
    const at = t + i * 0.085
    o.type = 'triangle'
    o.frequency.setValueAtTime(freq, at)
    gain.gain.setValueAtTime(0.18 * mix.fx, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + (i === 3 ? 0.34 : 0.18))
    o.connect(gain)
    gain.connect(context.destination)
    o.start(at)
    o.stop(at + 0.36)
  })
}
export function tieCue() {
  if (!mix.fx) return
  context ??= new AudioContext()
  const t = context.currentTime
  ;[330, 261.63].forEach((freq, i) => {
    const o = context.createOscillator()
    const gain = context.createGain()
    const at = t + i * 0.12
    o.type = 'sine'
    o.frequency.setValueAtTime(freq, at)
    gain.gain.setValueAtTime(0.16 * mix.fx, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.22)
    o.connect(gain)
    gain.connect(context.destination)
    o.start(at)
    o.stop(at + 0.24)
  })
}
export function fallWhistle() {
  if (!mix.fx) return
  context ??= new AudioContext()
  const t = context.currentTime
  const o = context.createOscillator()
  const gain = context.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(620, t)
  o.frequency.exponentialRampToValueAtTime(150, t + 0.32)
  gain.gain.setValueAtTime(0.14 * mix.fx, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34)
  o.connect(gain)
  gain.connect(context.destination)
  o.start(t)
  o.stop(t + 0.35)
}
export function bonk() {
  if (!mix.fx) return
  context ??= new AudioContext()
  const t = context.currentTime
  const o = context.createOscillator()
  const gain = context.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(260, t)
  o.frequency.exponentialRampToValueAtTime(115, t + 0.14)
  gain.gain.setValueAtTime(0.24 * mix.fx, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16)
  o.connect(gain)
  gain.connect(context.destination)
  o.start(t)
  o.stop(t + 0.17)
  const w = context.createOscillator()
  const wg = context.createGain()
  w.type = 'sine'
  w.frequency.setValueAtTime(520, t + 0.08)
  w.frequency.linearRampToValueAtTime(390, t + 0.24)
  wg.gain.setValueAtTime(0.11 * mix.fx, t + 0.08)
  wg.gain.exponentialRampToValueAtTime(0.001, t + 0.26)
  w.connect(wg)
  wg.connect(context.destination)
  w.start(t + 0.08)
  w.stop(t + 0.27)
}
export function robotSad() {
  if (!mix.fx) return
  context ??= new AudioContext()
  const t = context.currentTime
  ;[
    [410, 250, 0, 0.2],
    [275, 145, 0.17, 0.3],
  ].forEach(([from, to, offset, dur]) => {
    const o = context.createOscillator()
    const gain = context.createGain()
    const at = t + offset
    o.type = 'triangle'
    o.frequency.setValueAtTime(from, at)
    o.frequency.exponentialRampToValueAtTime(to, at + dur)
    gain.gain.setValueAtTime(0.18 * mix.fx, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + dur + 0.03)
    o.connect(gain)
    gain.connect(context.destination)
    o.start(at)
    o.stop(at + dur + 0.04)
  })
}
export function sound(phase, game, overtime, hasWinner = false, elapsed = 0) {
  voice?.pause()
  if (phase === 'lobby') {
    clip('entrada').preload = 'auto'
    music('sala', true)
    speak('saludo')
  } else if (phase === 'intro') {
    // Fit the local eight-second fanfare to the shared 6.2 s camera clock.
    music('entrada', false, 8 / 6.2, Math.max(0, Math.min(6.2, elapsed)))
  } else if (phase === 'question') music('pregunta')
  else if (phase === 'reveal') {
    music('trampilla')
    speak('ironia')
  } else if (phase === 'draw') music(null)
  else if (phase === 'travel') {
    music(null)
    whoosh()
  } else if (phase === 'ready') {
    music(null)
    beep(680)
  } else if (phase === 'result') {
    music(null)
    if (hasWinner) winJingle()
    else tieCue()
  } else if (phase === 'play') {
    music(overtime ? 'prorroga' : DISTRICT_MUSIC[game] || 'mercado', true)
    beep(850)
  } else if (phase === 'final') {
    music('final')
    speak('victoria')
  } else music(null)
}
