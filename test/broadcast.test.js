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
  const ids = Array.from({ length: 14 }, (_, id) => id)
  assert.deepEqual(
    DISTRICTS.map((d) => d.id),
    ids,
  )
  const order = [4, 0, 2, 1, 3, ...ids.slice(5).reverse()]
  for (const game of ids) {
    const states = Array.from({ length: DRAW_MS + 1 }, (_, i) =>
      wheelIndex(DRAW_MS - i, game, ids.length),
    )
    assert.equal(new Set(states).size, ids.length)
    assert.ok(states.slice(-DRAW_LOCK_MS).every((x) => x === game))
    assert.equal(wheelIndex(-100, game, ids.length), game)
    const seq = reelSequence(order, game)
    assert.equal(seq.length, REEL_LENGTH)
    assert.equal(seq[REEL_LAND], game)
    assert.deepEqual(new Set(seq), new Set(ids))
  }
  assert.equal(wheelPos(DRAW_MS), REEL_START)
  assert.equal(wheelPos(DRAW_LOCK_MS), REEL_LAND)
  assert.equal(wheelPos(0), REEL_LAND)
  assert.equal(wheelStep(DRAW_LOCK_MS), -1)
  assert.equal(wheelStep(0), -1)
  const steps = Array.from({ length: DRAW_SPIN_MS }, (_, i) => wheelStep(DRAW_MS - i))
  assert.ok(steps.every((s) => s >= 0))
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i] <= steps[i - 1])
  const html = drawCards(
    ids.map((id) => String.fromCharCode(65 + id)),
    order,
    2,
  )
  assert.match(html, /data-slots="3"/)
  assert.equal(html.match(/<svg/g).length, REEL_LENGTH)
  assert.match(
    html,
    new RegExp(`id="wheel${REEL_LAND}"[^>]*data-game="2"[^>]*>[\\s\\S]*?<strong>C</strong>`),
  )
  const arts = DISTRICTS.map((d) => {
    const svg = districtArt(d.id)
    assert.match(svg, /^<svg aria-hidden="true" viewBox="0 0 220 122">[\s\S]*<\/svg>$/)
    assert.doesNotMatch(svg, /\bid=/)
    return svg
  })
  assert.equal(new Set(arts).size, ids.length)
  for (let n = 0; n <= 4; n++) assert.equal(new Set([1, 2, 3].map((round) => line(round, n))).size, 3)
})
