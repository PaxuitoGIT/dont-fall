const tracks = {}
let current, voice
const mix = JSON.parse(localStorage.getItem('mix') || 'null') || { music: 0.32, voice: 0.7, fx: 0.42 }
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
  if (current) current.volume = mix.music * (voice && !voice.paused ? 0.35 : 1)
  if (voice) voice.volume = mix.voice
}
export function volume(key, value) {
  mix[key] = value
  localStorage.setItem('mix', JSON.stringify(mix))
  refresh()
  if (current?.paused && mix.music) current.play().catch(() => {})
}
function music(name, loop = false) {
  current?.pause()
  current = name ? clip(name) : null
  if (!current) return
  current.currentTime = 0
  current.loop = loop
  refresh()
  current.play().catch(() => {})
}
function speak(name) {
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
export function sound(phase, game, overtime) {
  voice?.pause()
  if (phase === 'lobby') {
    music('sala', true)
    speak('saludo')
  } else if (phase === 'question') music('pregunta')
  else if (phase === 'reveal') {
    music('trampilla')
    speak('ironia')
  } else if (phase === 'draw') music('ruleta')
  else if (phase === 'ready' || phase === 'result') {
    music(null)
    beep(680)
  } else if (phase === 'play') {
    music(overtime ? 'prorroga' : ['mercado', 'neon', 'paquetes'][game] || 'mercado', true)
    beep(850)
  } else if (phase === 'final') {
    music('final')
    speak('victoria')
  } else if (phase !== 'travel') music(null)
}
