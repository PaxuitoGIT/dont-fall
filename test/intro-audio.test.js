import test from 'node:test'
import assert from 'node:assert/strict'
import { sound, musicRate, volume } from '../client/sound.js'

test('RF-24 the flight theme follows the music channel, resumes in sync and stops on skip', (t) => {
  const tracks = {}
  globalThis.Audio = class {
    constructor(url) {
      tracks[url] = this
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
    delete globalThis.Audio
  })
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
  sound()
  assert.equal(theme.paused, true)
})
