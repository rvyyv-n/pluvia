import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readSky } from '../src/ui/links.ts'

test('shared skies restore ordered star positions and the selected weather', () => {
  assert.deepEqual(readSky('#sky=1esptru6gnrsm4n'), {
    mood: 1, stars: ['es', 'pt', 'ru', '6g', 'nr', 'sm', '4n'],
  })
  assert.deepEqual(readSky('#sky=0'), { mood: 0, stars: [] })
  assert.equal(readSky('#sky=2' + 'zz'.repeat(16)).stars.length, 16)
})

test('invalid or oversized fragments leave the film at its opening', () => {
  for (const hash of ['', '#sky=', '#sky=3', '#sky=1a', '#sky=0<>', '#sky=2' + '00'.repeat(17)]) {
    assert.equal(readSky(hash), undefined)
  }
})
