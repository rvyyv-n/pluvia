import { test } from 'node:test'
import assert from 'node:assert/strict'
import { effects, audibleTravel, crossed } from '../src/audio/cues.ts'
import { notes, metronome, plucks } from '../src/films/score.ts'
import { transport } from '../src/films/timeline.ts'

test('each cue fires once in each direction even on an exact boundary', () => {
  for (const [p] of effects.flat()) {
    assert.ok(crossed(p - 0.01, p, p))
    assert.ok(!crossed(p, p, p))
    assert.ok(!crossed(p, p + 0.01, p))
    assert.ok(crossed(p + 0.01, p, p))
    assert.ok(!crossed(p, p - 0.01, p))
  }
})

test('the sound follows the playhead through stalls, silence and fast seeks', () => {
  const player = transport()
  const events = [...notes.map((n) => n.at), ...effects.flat().map((cue) => cue[0])]
  let count = 0
  player.play(true)
  for (let frame = 0; frame < 4000 && player.playing; frame++) {
    const previous = player.position
    const dt = frame % 18 ? 1 / 60 : 0.12
    const position = player.tick(dt)
    if (audibleTravel(previous, position, dt)) {
      count += events.filter((p) => crossed(previous, position, p)).length
    }
  }
  assert.equal(count, events.length)
  assert.equal(metronome(4.35), metronome(4.86))
  assert.equal(audibleTravel(6, 0, 0.1), false)
  assert.equal(audibleTravel(1.2, 1.2, 0.12), false)
  assert.equal(audibleTravel(1, 1.1, 0.1), false)
  assert.equal(audibleTravel(1.1, 1.09, 0.1), true)
})

test('the remembered plucked motif returns at the handoff and gains a final answer', () => {
  const pitches = plucks.map(([, hz]) => hz)
  assert.deepEqual(pitches.slice(0, 3), pitches.slice(3, 6))
  assert.deepEqual(pitches.slice(0, 3), pitches.slice(6, 9))
  assert.ok(pitches[9] > Math.max(...pitches.slice(0, 9)))
  for (const [i, [at]] of plucks.entries()) {
    assert.ok(at < 6 && (!i || at > plucks[i - 1][0]))
  }
})

test('chapter jumps stay silent through the slow tail of a seek, unlike scrubbing', () => {
  const player = transport(1)
  player.seek(4)
  for (let i = 0; i < 300 && player.position !== 4; i++) {
    assert.ok(player.jumping)
    player.tick(1 / 60)
  }
  assert.equal(player.position, 4)
  assert.ok(!player.jumping)
  player.step(-1, [1, 2, 3, 4])
  assert.ok(player.jumping)
  player.scrub(0.1)
  assert.ok(!player.jumping)
  player.seek(2)
  player.play(true)
  assert.ok(!player.jumping)
})
