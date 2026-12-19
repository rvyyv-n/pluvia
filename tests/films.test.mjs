import { test } from 'node:test'
import assert from 'node:assert/strict'
import { films, lineAt } from '../src/films/scripts.ts'
import { end, transport } from '../src/films/timeline.ts'
import { filmHash, readFilm } from '../src/ui/links.ts'

test('each film opens without revealing its ending and restores world-space launches', () => {
  for (const [i] of films.entries()) {
    const boats = [{ x: -3.854, z: 4.828 }, { x: 0.81, z: -12.92 }]
    const saved = readFilm(filmHash(i, boats))
    assert.equal(saved.film, i)
    assert.equal(saved.legacy, false)
    assert.equal(saved.launches.length, boats.length)
    for (const [j, p] of saved.launches.entries()) {
      assert.ok(Math.abs(boats[j].x - p.x) <= 0.025)
      assert.ok(Math.abs(boats[j].z - p.z) <= 0.025)
      assert.ok(p.born < 0)
    }
  }
})

test('only the last sixteen launches survive and malformed film links are rejected', () => {
  const saved = readFilm(filmHash(1, Array.from({ length: 20 }, (_, i) => ({ x: i, z: 0 }))))
  assert.equal(saved.launches.length, 16)
  assert.equal(saved.launches[0].x, 4)
  for (const hash of ['#film=', '#film=3', '#film=0ab', '#film=1a!_a', '#film=2' + '0000'.repeat(17)])
    assert.equal(readFilm(hash), undefined)
})

test('legacy links open at the end with their weather and one boat per star', () => {
  for (const mood of [0, 1, 2]) {
    const saved = readFilm('#sky=' + mood + '00zz')
    assert.equal(saved.legacy, true)
    assert.equal(films[saved.film].mood, mood)
    assert.deepEqual(saved.launches, [{ x: -4, z: -4, born: -1 }, { x: 4, z: 3, born: -1 }])
  }
})

test('autoplay gives each sentence time to read and reversing recovers every cue', () => {
  const player = transport()
  player.play(true)
  const durations = new Map()
  while (player.playing) {
    const p = player.tick(1 / 60)
    if (p >= end - 0.04) break
    const line = lineAt(p)
    durations.set(line, (durations.get(line) ?? 0) + 1 / 60)
  }
  for (const film of films) {
    assert.deepEqual([...durations.keys()], film.lines.map((_, i) => i))
    for (const duration of durations.values()) assert.ok(duration >= 4.5)
  }
  assert.equal(lineAt(2), 2)
  assert.equal(lineAt(3), 4)
  assert.equal(lineAt(4), 6)
  player.seek(0)
  const reverse = new Set()
  for (let i = 0; i < 600; i++) reverse.add(lineAt(player.tick(1 / 60)))
  assert.deepEqual([...reverse], [...durations.keys()].reverse())
})
