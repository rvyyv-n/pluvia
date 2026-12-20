import { test } from 'node:test'
import assert from 'node:assert/strict'
import { films, lineAt, readingStops } from '../src/films/scripts.ts'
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

test('each film gives every caption reading time and reversing recovers every cue', () => {
  for (const film of films) {
    const player = transport(0, film.secondsPerUnit)
    player.play(true)
    const durations = new Map()
    const order = film.lines.map((_, i) => i)
    while (player.playing) {
      const p = player.tick(1 / 60)
      if (p >= end - 0.04) break
      const line = lineAt(film, p)
      if (line >= 0) durations.set(line, (durations.get(line) ?? 0) + 1 / 60)
    }
    assert.deepEqual([...durations.keys()], order)
    for (const [i, duration] of durations) {
      if (film.lines[i][1]) assert.ok(duration >= 4.5, film.title + ' line ' + i + ' lasted ' + duration)
    }
    for (const [i, [start]] of film.lines.entries()) {
      assert.equal(lineAt(film, start), i)
      assert.equal(lineAt(film, start - 0.0001), i - 1)
    }
    player.seek(0)
    const reverse = new Set()
    for (let i = 0; i < 600; i++) {
      const p = player.tick(1 / 60)
      if (p < end - 0.04) reverse.add(lineAt(film, p))
    }
    assert.deepEqual([...reverse], order.reverse())
  }
})

test('arrows hold each caption in order, including after rapid reversal and at the bookends', () => {
  for (const film of films) {
    const stops = readingStops(film)
    const player = transport(0, film.secondsPerUnit)
    const captions = film.lines.filter(([, text]) => text)
    assert.equal(stops.length, captions.length)
    const settle = () => {
      for (let i = 0; i < 240; i++) player.tick(1 / 60)
      assert.equal(player.playing, false)
    }
    const cue = p => p === 0 ? -1 : lineAt(film, p)
    player.play(true)
    player.step(1, stops, cue)
    player.step(1, stops, cue)
    player.step(-1, stops, cue)
    settle()
    assert.equal(player.position, stops[0])
    for (const dir of [1, -1]) {
      for (let i = dir > 0 ? 0 : stops.length - 1; stops[i] !== undefined; i += dir) {
        if (dir < 0 || i > 0) player.step(dir, stops, cue)
        settle()
        assert.equal(player.position, stops[i])
        assert.ok(player.position >= 0.32 && player.position < end - 0.04)
        assert.deepEqual(film.lines[lineAt(film, player.position)], captions[i])
      }
      player.step(dir, stops, cue)
      settle()
      assert.equal(player.position, dir > 0 ? end : 0)
    }
  }
})
