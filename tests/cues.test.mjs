import { test } from 'node:test'
import assert from 'node:assert/strict'
import { effects, audibleTravel, crossed } from '../src/audio/cues.ts'
import { notes, metronome } from '../src/films/score.ts'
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
