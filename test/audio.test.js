import test from 'node:test'
import assert from 'node:assert/strict'
test('A2 a muted presenter never lowers music even when storage is unavailable', async (t) => {
  const clips = new Map()
  const originals = ['Audio', 'localStorage'].map((k) => [
    k,
    Object.getOwnPropertyDescriptor(globalThis, k),
  ])
  t.after(() => {
    for (const [k, d] of originals) {
      if (d) Object.defineProperty(globalThis, k, d)
      else delete globalThis[k]
    }
  })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: () => '{',
      setItem() {
        throw Error('disabled')
      },
    },
  })
  globalThis.Audio = class {
    constructor(path) {
      clips.set(path, this)
    }
    pause() {
      this.paused = true
    }
    async play() {
      this.paused = false
    }
  }
  const { audioSettings, volume, sound } = await import('../client/sound.js')
  assert.equal(audioSettings().music, 0.32)
  sound('lobby')
  await Promise.resolve()
  const track = clips.get('/sala.wav')
  assert.ok(track.volume < 0.32)
  volume('voice', 0)
  assert.equal(track.volume, 0.32)
  sound('reveal')
  assert.equal(clips.has('/locutor-ironia.wav'), false)
  assert.equal(clips.get('/trampilla.wav').volume, 0.32)
})
