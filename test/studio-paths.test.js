import test from 'node:test'
import assert from 'node:assert/strict'
import { avenue, studioFlight } from '../client/studio-paths.js'
import { Room } from '../server/room.js'
import { bank } from '../server/bank.js'

test('RF-02 opening circles once and returns to the original studio view', () => {
  let turn = 0
  let last = 0
  for (let i = 0; i <= 360; i++) {
    const pose = studioFlight(i / 360)
    const angle = Math.atan2(pose.x, pose.z)
    const step = Math.atan2(Math.sin(angle - last), Math.cos(angle - last))
    assert.ok(step >= 0 && step < 0.03)
    turn += step
    last = angle
    assert.ok(pose.y > 5)
  }
  assert.ok(Math.abs(turn - 2 * Math.PI) < 1e-8)
  for (const u of [0, 1]) {
    const { x, y, z, focus } = studioFlight(u)
    assert.ok(Math.abs(x) < 1e-8)
    assert.deepEqual([y, z, focus], [12.2, 13.8, 0.7])
  }
})

test('the six cars follow the street without cutting through buildings or the canal', () => {
  let last = avenue(0)
  for (let i = 1; i <= 2800; i++) {
    const p = avenue(i / 100)
    assert.ok(Math.abs(p.x) > 2.24 || Math.abs(p.z) > 0.94)
    assert.ok(Math.abs(p.x) < 2.4 && Math.abs(p.z) < 1.1)
    assert.ok(Math.hypot(p.x - last.x, p.z - last.z) <= 0.01001)
    last = p
  }
})

test('RF-02 the shared intro locks answers and preserves the full first question', () => {
  const room = new Room('INTRO', bank)
  room.add('a', 'Ana')
  room.add('b', 'Bea')
  const start = { type: 'start', intro: true }
  room.handle('b', start, 0)
  assert.equal(room.phase, 'lobby')
  room.handle('a', start, 100)
  assert.equal(room.phase, 'intro')
  assert.equal(room.end, 6300)
  room.handle('a', { type: 'answer', round: room.round, phase: 'intro', value: 'Canberra' }, 200)
  room.handle('a', start, 400)
  room.handle('a', { type: 'style', name: 'Changed' }, 600)
  assert.equal(room.end, 6300)
  assert.equal(room.players[0].name, 'Ana')
  room.tick(6299, 0.033)
  assert.equal(room.answers.size, 0)
  assert.equal(room.view(6299).question, undefined)
  room.tick(6315, 0.033)
  assert.equal(room.phase, 'question')
  assert.equal(room.round, 1)
  assert.equal(room.end, 16315)
})

test('RF-08 departure during the opening cancels the pending round', () => {
  const room = new Room('INTRO', bank)
  room.add('a', 'Ana')
  room.add('b', 'Bea')
  room.handle('a', { type: 'start', intro: true }, 0)
  room.leave('b', 100)
  room.tick(7000, 0.033)
  assert.equal(room.phase, 'lobby')
})

test('RF-02 solo human with bots skips the intro with a single vote', () => {
  const room = new Room('SKIP1', bank)
  room.add('a', 'Ana')
  room.add('bot-1', 'Pixel · IA', true)
  room.handle('a', { type: 'start', intro: true }, 0)
  assert.equal(room.phase, 'intro')
  assert.deepEqual(room.view(50).introSkip, { votes: [], needed: 1 })
  room.handle('bot-1', { type: 'skipIntro', round: room.round, phase: 'intro' }, 100)
  assert.equal(room.phase, 'intro')
  room.handle('a', { type: 'skipIntro', round: room.round, phase: 'intro' }, 200)
  assert.equal(room.phase, 'question')
  assert.equal(room.round, 1)
  assert.equal(room.end - room.start, 10000)
  assert.equal(room.view(200).introSkip, undefined)
})

test('RF-02 multiplayer intro requires unanimous human votes and re-evaluates on leave', () => {
  const room = new Room('SKIP2', bank)
  room.add('a', 'Ana')
  room.add('b', 'Bea')
  room.add('bot-1', 'Pixel · IA', true)
  room.handle('a', { type: 'start', intro: true }, 0)
  assert.deepEqual(room.view(10).introSkip, { votes: [], needed: 2 })
  room.handle('a', { type: 'skipIntro', round: room.round, phase: 'intro' }, 100)
  room.handle('a', { type: 'skipIntro', round: room.round, phase: 'intro' }, 120)
  assert.equal(room.phase, 'intro')
  assert.deepEqual(room.view(120).introSkip, { votes: ['a'], needed: 2 })
  room.handle('b', { type: 'skipIntro', round: room.round, phase: 'intro' }, 200)
  assert.equal(room.phase, 'question')
  assert.equal(room.end - room.start, 10000)

  const leaving = new Room('SKIP3', bank)
  leaving.add('a', 'Ana')
  leaving.add('b', 'Bea')
  leaving.add('bot-1', 'Pixel · IA', true)
  leaving.handle('a', { type: 'start', intro: true }, 0)
  leaving.handle('a', { type: 'skipIntro', round: leaving.round, phase: 'intro' }, 100)
  assert.equal(leaving.phase, 'intro')
  leaving.leave('b', 150)
  assert.equal(leaving.phase, 'question')
  assert.equal(leaving.end - leaving.start, 10000)
})
