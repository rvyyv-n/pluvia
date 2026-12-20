import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route, clearScenery, sceneryFootprints } from '../src/films/routes.ts'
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

test('the boat clears the opening and waits for the locker before leaving the shelf', () => {
  const pose = []
  route(0, 1.26, pose)
  assert.ok(Math.hypot(pose[0] + 0.12, pose[2] + 0.3) + 2.28 * pose[3] < 0.37)
  for (const p of [5.42, 5.5, 5.6]) {
    route(0, p, pose)
    assert.ok(pose[2] < -0.4 && pose[1] > 0.9 && pose[1] + 1.77 * pose[3] < 1.56)
  }
  route(0, 5.72, pose)
  assert.ok(pose[2] > 0.6)
})

test('both step handoffs rest on the same tread and the sheet comes from the carton', () => {
  const pose = []
  route(2, 2.8, pose)
  const memory = [...pose]
  route(2, 4.65, pose)
  assert.deepEqual(pose, memory)
  assert.ok(Math.abs(pose[1] - 0.055 * pose[3] - 0.6855) < 0.01)
  route(2, 3.44, pose)
  assert.ok(Math.abs(pose[0] - 0.08) < 0.1 && pose[1] >= 1.4 && pose[2] < 0)
})

test('the clean bar, its answer and the lesson repeat the breath before high E', () => {
  const phrases = [4.02, 4.9, 5.52].map(at =>
    notes.filter(note => note.at >= at && note.at < at + 0.3)
      .map(note => [Math.round((note.at - at) * 10000), note.frequency]))
  assert.deepEqual(phrases[0], phrases[1])
  assert.deepEqual(phrases[1], phrases[2])
  assert.equal(phrases[0][4][1], 659.26)
  assert.ok(phrases[0][4][0] - phrases[0][3][0] > 900)
})

test('user-launched boats drift clear of rising props and return at the bookends', () => {
  for (const [film, p, x, z] of [
    [0, 0.9, -0.62, -0.35],
    [0, 5.4, 0.1, -0.35],
    [1, 2.5, 0, -1.65],
    [2, 0.8, -0.45, -0.42],
    [2, 2.2, 0, -2.15],
  ]) {
    assert.deepEqual(clearScenery(film, 0, x, z), [x, z])
    assert.deepEqual(clearScenery(film, 6, x, z), [x, z])
    const [cx, cz] = clearScenery(film, p, x, z)
    for (const [fx, fz, rx, rz, presence] of sceneryFootprints(film, p)) {
      if (presence < 0.99) continue
      const d = Math.hypot((cx - fx) / (rx + 0.32), (cz - fz) / (rz + 0.32))
      assert.ok(d >= 0.999, `film ${film} at ${p} overlapped prop (d=${d})`)
    }
  }
})
