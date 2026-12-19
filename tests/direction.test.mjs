import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route } from '../src/films/routes.ts'
import { notes, keyDepth } from '../src/films/score.ts'
import { films } from '../src/films/scripts.ts'

test('each boat follows its own reversible route back to the water', () => {
  const paths = films.map((_, film) => {
    const pose = []
    const frames = Array.from({ length: 601 }, (_, step) => {
      route(film, step / 100, pose)
      assert.ok(pose.every(Number.isFinite))
      assert.ok(pose[3] > 0)
      return [...pose]
    })
    for (let step = 600; step >= 0; step--) {
      route(film, step / 100, pose)
      assert.deepEqual(pose, frames[step])
    }
    assert.deepEqual(frames[0].slice(0, 4), frames[600].slice(0, 4))
    assert.ok(Math.abs(Math.sin(frames[0][4]) - Math.sin(frames[600][4])) < 0.001)
    return frames
  })
  assert.ok(paths[0][118][1] > 1.8)
  assert.ok(paths[0][132][1] < 1.8)
  assert.ok(paths[1].every((frame) => frame[1] === 0))
  assert.equal(paths[2][270][1], paths[2][460][1])
  assert.ok(paths[2][270][1] > 0)
})

test('the piano has a working key for each note and waits for the second player', () => {
  let last = 0
  const keys = Array.from(
    { length: 30 },
    (_, i) => Math.round(440 * 2 ** ((i - 19) / 12) * 100) / 100,
  )
  for (const note of notes) {
    assert.ok(note.at >= last && note.at < 6)
    last = note.at
    assert.ok(keys.includes(note.frequency))
    assert.ok(keyDepth(note.frequency, note.at + 0.01) > 0.9)
  }
  assert.ok(notes.some((n) => n.side === 1 && n.at > 1.53 && n.at < 2.07))
  assert.ok(!notes.some((n) => n.at > 4.32 && n.at < 4.88))
})
