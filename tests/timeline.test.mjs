import { test } from 'node:test'
import assert from 'node:assert/strict'
import { frame, chapters, wrap } from '../src/timeline.ts'
import { quality } from '../src/quality.ts'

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
