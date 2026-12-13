import test from 'node:test'
import assert from 'node:assert/strict'
import { renderLoop } from '../scripts/music.js'
import { targetPosition } from '../client/audience.js'
test('A2 PCM cues have matching duration, no clipping and silent loop boundaries', () => {
  const pcm = renderLoop(120, [62, 65, 69, 0], false)
  assert.equal(pcm.toString('ascii', 0, 4), 'RIFF')
  assert.equal(pcm.readUInt32LE(40), pcm.length - 44)
  assert.ok(Math.abs((pcm.length - 44) / 44100 - 1) < 0.001)
  assert.equal(pcm.readInt16LE(44), 0)
  assert.equal(pcm.readInt16LE(pcm.length - 2), 0)
  let peak = 0
  for (let i = 44; i < pcm.length; i += 2) peak = Math.max(peak, Math.abs(pcm.readInt16LE(i)))
  assert.ok(peak > 8000 && peak < 30000)
})
test('RF-13 a local spectator gets repeated opportunities without sending position data', () => {
  const positions = Array.from({ length: 240 }, (_, i) => targetPosition(i * 100))
  assert.ok(positions.every((x) => x >= 11 && x <= 89))
  assert.ok(positions.filter((x) => Math.abs(x - 50) <= 10).length > 20)
})
