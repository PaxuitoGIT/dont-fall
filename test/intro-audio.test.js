import test from 'node:test'
import assert from 'node:assert/strict'
import { sound, musicRate, volume, unlockAudio } from '../client/sound.js'

test('RF-24 the flight theme follows the music channel, resumes in sync, unlocks cleanly and defers seek until metadata loads', async (t) => {
  const tracks = {}
  let resumed = 0
  let nextReadyState
  const listeners = new Map()
  const origAudio = globalThis.Audio
  const origAudioContext = globalThis.AudioContext

  globalThis.AudioContext = class {
    constructor() {
      this.state = 'suspended'
      this.currentTime = 0
      this.destination = {}
    }
    createOscillator() {
      return {
        type: 'sine',
        frequency: { value: 0, exponentialRampToValueAtTime() {} },
        connect() {},
        start() {},
        stop() {},
      }
    }
    createGain() {
      return {
        gain: { value: 0, exponentialRampToValueAtTime() {} },
        connect() {},
      }
    }
    resume() {
      resumed++
      this.state = 'running'
      return Promise.resolve()
    }
  }
  globalThis.Audio = class {
    constructor(url) {
      this.url = url
      this.paused = true
      this.currentTime = 0
      this.readyState = nextReadyState
      tracks[url] = this
    }
    addEventListener(type, fn, opts) {
      const key = this.url + ':' + type
      const list = listeners.get(key) || []
      const entry = opts?.once
        ? () => {
            this.removeEventListener(type, entry)
            fn()
          }
        : fn
      entry._orig = fn
      list.push(entry)
      listeners.set(key, list)
    }
    removeEventListener(type, fn) {
      const key = this.url + ':' + type
      const list = listeners.get(key)
      if (!list) return
      const idx = list.findIndex((item) => item === fn || item._orig === fn)
      if (idx >= 0) list.splice(idx, 1)
    }
    play() {
      this.paused = false
      return Promise.resolve()
    }
    pause() {
      this.paused = true
    }
  }
  t.after(() => {
    if (origAudio === undefined) delete globalThis.Audio
    else globalThis.Audio = origAudio
    if (origAudioContext === undefined) delete globalThis.AudioContext
    else globalThis.AudioContext = origAudioContext
  })

  // 1. Intro sync, pitch rate protection, mute/resume, skip/question cut
  sound('intro', null, false, false, 3.1)
  const theme = tracks['/entrada.wav']
  assert.equal(theme.paused, false)
  assert.equal(theme.loop, false)
  assert.equal(theme.currentTime, 4)
  musicRate(1)
  assert.equal(theme.playbackRate, 8 / 6.2)
  volume('music', 0)
  assert.equal(theme.volume, 0)
  volume('music', 0.5)
  assert.equal(theme.volume, 0.5)
  sound('question')
  assert.equal(theme.paused, true)
  assert.equal(tracks['/pregunta.wav'].playbackRate, 1)
  sound('intro')
  assert.equal(theme.currentTime, 0)

  // 2. unlockAudio() resumes suspended AudioContext, primes entrada preload, and retries paused track
  theme.pause()
  assert.equal(theme.paused, true)
  theme.preload = ''
  unlockAudio()
  assert.equal(resumed, 1)
  assert.equal(theme.preload, 'auto')
  assert.equal(theme.paused, false)

  // 3. Deferred seek when readyState === 0 waits for loadedmetadata
  theme.readyState = 0
  theme.currentTime = 0
  sound('intro', null, false, false, 3.1)
  assert.equal(theme.currentTime, 0)
  const pending = listeners.get('/entrada.wav:loadedmetadata') || []
  assert.equal(pending.length, 1)
  theme.readyState = 1
  pending[0]()
  assert.equal(theme.currentTime, 4)

  // 4. Stale deferred seek is ignored after switching to another phase
  theme.readyState = 0
  theme.currentTime = 0
  sound('intro', null, false, false, 3.1)
  assert.equal(theme.currentTime, 0)
  sound('question')
  assert.equal((listeners.get('/entrada.wav:loadedmetadata') || []).length, 0)
  assert.equal(theme.paused, true)

  // 5. All 14 districts map cleanly to a packaged music track during play
  for (let game = 0; game < 14; game++) {
    sound('play', game, false)
    assert.ok(
      ['/mercado.wav', '/neon.wav', '/paquetes.wav'].some((url) => tracks[url]?.paused === false),
      'district ' + game + ' should play a packaged music track',
    )
  }
  sound('play', 3, true)
  assert.equal(tracks['/prorroga.wav'].paused, false)
  sound()
  assert.equal(tracks['/prorroga.wav'].paused, true)
})
