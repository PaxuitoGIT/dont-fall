import test from 'node:test'
import assert from 'node:assert/strict'
import {
  wheelIndex,
  wheelStep,
  wheelPos,
  reelSequence,
  DRAW_MS,
  DRAW_LOCK_MS,
  DRAW_SPIN_MS,
  DISTRICTS,
  districtArt,
  REEL_START,
  REEL_LAND,
  REEL_LENGTH,
  drawCards,
  line,
} from '../client/broadcast.js'
test('S3 3-quadrant reel rotates all districts, decelerates monotonically and lands on the server choice', () => {
  for (const game of [0, 1, 2, 3, 4]) {
    const states = Array.from({ length: DRAW_MS + 1 }, (_, i) => wheelIndex(DRAW_MS - i, game, 5))
    assert.equal(new Set(states).size, 5)
    assert.ok(states.slice(-DRAW_LOCK_MS).every((x) => x === game))
    assert.equal(wheelIndex(-100, game, 5), game)
    const seq = reelSequence([4, 0, 2, 1, 3], game)
    assert.equal(seq.length, REEL_LENGTH)
    assert.equal(seq[REEL_LAND], game)
    assert.deepEqual([...new Set(seq)].sort(), [0, 1, 2, 3, 4])
  }
  assert.equal(wheelPos(DRAW_MS), REEL_START)
  assert.equal(wheelPos(DRAW_LOCK_MS), REEL_LAND)
  assert.equal(wheelPos(0), REEL_LAND)
  assert.equal(wheelStep(DRAW_LOCK_MS), -1)
  assert.equal(wheelStep(0), -1)
  const steps = Array.from({ length: DRAW_SPIN_MS }, (_, i) => wheelStep(DRAW_MS - i))
  assert.ok(steps.every((s) => s >= 0))
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i] <= steps[i - 1])
  const html = drawCards(['A', 'B', 'C', 'D', 'E'], [4, 0, 2, 1, 3], 2)
  assert.match(html, /data-slots="3"/)
  assert.equal(html.match(/<svg/g).length, REEL_LENGTH)
  assert.match(
    html,
    new RegExp(`id="wheel${REEL_LAND}"[^>]*data-game="2"[^>]*>[\\s\\S]*?<strong>C</strong>`),
  )
  assert.equal(DISTRICTS.length, 5)
  const arts = DISTRICTS.map((d) => {
    const svg = districtArt(d.id)
    assert.match(svg, /^<svg aria-hidden="true" viewBox="0 0 220 122">[\s\S]*<\/svg>$/)
    assert.doesNotMatch(svg, /\bid=/)
    return svg
  })
  assert.equal(new Set(arts).size, 5)
  for (let n = 0; n <= 4; n++) assert.equal(new Set([1, 2, 3].map((round) => line(round, n))).size, 3)
})
