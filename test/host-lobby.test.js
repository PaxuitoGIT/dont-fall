import test from 'node:test'
import assert from 'node:assert/strict'
import { Room } from '../server/room.js'

const sampleBank = [
  {
    id: 'Q001',
    topic: 'Cultura general',
    difficulty: 'Fácil',
    options: ['Canberra', 'Sídney'],
    answer: 'Canberra',
  },
]

test('pushing near the lobby host robot triggers sad 360 reaction without moving it or adding match pushes', () => {
  const r = new Room('HOST1', sampleBank, () => 0.9)
  r.add('a', 'Marcos')
  const p = r.players[0]

  p.x = 5
  p.z = 2.8
  r.handle('a', { type: 'action', value: 'use', round: 0, phase: 'lobby' }, 10)
  assert.equal(r.lobbyHost.pushCount, 0)
  assert.equal(r.lobbyHost.pushed, 0)

  p.cool = 0
  p.x = 0.4
  p.z = -3.1
  r.lobbyHost.dance = 2.5
  r.handle('a', { type: 'action', value: 'use', round: 0, phase: 'lobby' }, 50)
  assert.equal(r.lobbyHost.pushCount, 1)
  assert.equal(r.lobbyHost.pushed, 1.6)
  assert.equal(r.lobbyHost.dance, 0)
  assert.equal(p.pushes, 0)
  assert.ok(r.view(50).lobbyHost)

  for (let i = 1; i <= 35; i++) r.tick(50 + i * 50, 0.05)
  assert.equal(r.lobbyHost.pushed, 0)
})

test('lobby host robot occasionally starts a short dance and hides lobbyHost outside lobby', () => {
  const quiet = new Room('HOST2', sampleBank, () => 0.9)
  quiet.add('a', 'Marcos')
  for (let i = 1; i <= 160; i++) quiet.tick(i * 50, 0.05)
  assert.equal(quiet.lobbyHost.dance, 0)

  const lively = new Room('HOST3', sampleBank, () => 0.1)
  lively.add('a', 'Marcos')
  lively.add('b', 'Ada')
  for (let i = 1; i <= 125; i++) lively.tick(i * 50, 0.05)
  assert.ok(lively.lobbyHost.dance > 2.5)

  lively.handle('a', { type: 'start' }, 7000)
  assert.equal(lively.view(7000).lobbyHost, undefined)
})
