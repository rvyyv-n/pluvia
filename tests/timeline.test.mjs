import { test } from 'node:test'
import assert from 'node:assert/strict'
import { frame, chapters, wrap, transport, end, sceneAt, nightCycle, lockerEntrance } from '../src/films/timeline.ts'
import { quality, pixelRatio } from '../src/scene/quality.ts'

test('each chapter holds on both sides of its centre, including the seam', () => {
  for (let i = 0; i < chapters.length; i++) {
    for (const p of [-0.15, 0, 0.15]) assert.equal(frame(i + p).active, i)
    assert.equal(frame(i).blend, 0)
    assert.equal(frame(i - 0.1).blend, 1)
  }
  assert.equal(frame(-0.22).from, 4)
  assert.equal(frame(-0.22).to, 0)
  assert.equal(wrap(-16), 4)
})

test('travel can reverse inside every transition and cross arbitrary turns', () => {
  for (let i = 0; i < 5; i++) {
    let last = 0
    for (let j = 0; j < 100; j++) {
      const position = i + j / 100
      const f = frame(position)
      const reverse = frame(position - 10)
      assert.equal(f.active, reverse.active)
      assert.ok(Math.abs(f.blend - reverse.blend) < 1e-12)
      assert.ok(f.blend >= last && f.blend <= 1)
      last = f.blend
    }
  }
})

test('resolution stays bounded and recovers gradually after sustained load', () => {
  const q = quality()
  assert.equal(q.sample(0.7), false)
  assert.equal(q.scale(), 1)
  for (let i = 0; i < 180; i++) q.sample(0.06)
  assert.equal(q.scale(), 0.45)
  for (let i = 0; i < 240; i++) q.sample(0.016)
  assert.equal(q.scale(), 0.45)
  for (let i = 0; i < 2200; i++) q.sample(0.016)
  assert.equal(q.scale(), 1)
})

test('severe stalls lower resolution, but long pauses do not', () => {
  const q = quality()
  for (let i = 0; i < 20; i++) q.sample(0.4)
  assert.ok(q.scale() < 1)
  const idle = quality()
  for (let i = 0; i < 20; i++) idle.sample(3)
  assert.equal(idle.scale(), 1)
})

test('short wheel travel stays fractional and reversing cancels queued momentum', () => {
  const player = transport(1)
  player.scrub(0.14)
  for (let i = 0; i < 120; i++) player.tick(1 / 60)
  assert.equal(player.position, 1 + 0.14)
  for (let i = 0; i < 40; i++) player.scrub(0.24)
  for (let i = 0; i < 12; i++) player.tick(1 / 60)
  const before = player.position
  player.scrub(-0.04)
  assert.ok(player.tick(1 / 60) < before)
  for (let i = 0; i < 120; i++) player.tick(1 / 60)
  assert.equal(player.position, before - 0.04)
})

test('long seeks remain bounded even with frame stalls and stop at the ending', () => {
  const player = transport()
  player.seek(100)
  for (let i = 0; i < 100; i++) {
    const p = player.position
    const next = player.tick(0.12)
    assert.ok(next >= p && next - p < 0.16)
  }
  assert.equal(player.position, end)
  player.play(true)
  assert.equal(player.position, 0)
  for (let i = 0; i < 3600; i++) player.tick(1 / 60)
  assert.equal(player.position, end)
  assert.equal(player.playing, false)
})

test('autoplay yields to a gesture, then resumes from the scrubbed frame', () => {
  const player = transport(2)
  player.play(true)
  player.scrub(-0.3)
  for (let i = 0; i < 120; i++) player.tick(1 / 60, true)
  assert.equal(player.position, 1.7)
  for (let i = 0; i < 60; i++) player.tick(1 / 60)
  assert.equal(player.position, 1.7)
  for (let i = 0; i < 60; i++) player.tick(1 / 60)
  assert.ok(player.position > 1.7)
  player.play(false)
  const paused = player.position
  assert.equal(player.tick(0.1), paused)
})

test('an early pause keeps the first caption and the controls until the cover is reached', () => {
  assert.equal(sceneAt(0.1, false, true), 'opening')
  const player = transport()
  player.play(true)
  assert.equal(sceneAt(0, player.playing, true), 'film')
  for (let i = 0; i < 30; i++) player.tick(1 / 60)
  player.play(false)
  assert.ok(player.position > 0 && player.position < 0.32)
  assert.equal(sceneAt(player.position, player.playing, false), 'film')
  player.seek(0)
  for (let i = 0; i < 120; i++) player.tick(1 / 60)
  assert.equal(sceneAt(player.position, player.playing, false), 'opening')
  assert.equal(sceneAt(end, false, false), 'ending')
})

test('Night Shift completes the whole glass cycle before the locker rises in either direction', () => {
  const seen = new Set()
  for (let i = 0; i <= 600; i++) {
    const p = i / 100
    const { active, blend } = frame(nightCycle(p))
    if (blend === 0 || blend === 1) seen.add(active)
    if (p >= lockerEntrance) assert.deepEqual([active, blend], [0, 0])
    if (i) assert.ok(nightCycle(p) >= nightCycle(p - 0.01))
  }
  assert.deepEqual([...seen], [0, 1, 2, 3, 4])
  assert.ok(lockerEntrance < 5)
  assert.equal(nightCycle(5), 5)
  assert.ok(nightCycle(4.6) > 4 && nightCycle(4.6) < 5)
})

test('High keeps fine detail under load while adaptive presets respect their budgets', () => {
  const pixels = 1280 * 720
  assert.equal(pixelRatio('high', pixels, 1, 0.45), 1.5)
  assert.equal(pixelRatio('auto', pixels, 1, 0.45), 0.45)
  assert.ok(pixelRatio('eco', pixels, 2, 1) < 1)
  for (const [mode, cap] of [['high', 4200000], ['auto', 2100000], ['eco', 960000]]) {
    const large = 3840 * 2160
    assert.ok(large * pixelRatio(mode, large, 3, 1) ** 2 <= cap + 1)
  }
})
