import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DUET_KEY_FREQUENCIES, onCoverBoat, SAIL_BOUNDS, sailCameraZ, sailboat } from '../src/films/sail.ts'

function sailTo(boat, tx, tz, maxSteps = 320, reduced = false) {
  const events = []
  boat.setTarget(tx, tz, false)
  for (let i = 0; i < maxSteps; i++) {
    const res = boat.step(1 / 60, { forward: 0, turn: 0, target: null }, reduced)
    events.push(...res.events)
    const p = boat.pose()
    if (!boat.target && Math.hypot(p.x - tx, p.z - tz) < 0.35) break
  }
  return events
}

test('sailing accelerates, coasts smoothly, emits wake marks and stays ahead of the camera', () => {
  const boat = sailboat()
  boat.enter(0)
  let wakes = 0
  for (let i = 0; i < 65; i++) {
    const { wake } = boat.step(1 / 60, { forward: 1, turn: 0, target: null }, false, [])
    if (wake) wakes++
  }
  const cruising = boat.pose()
  assert.ok(cruising.speed > 1.2)
  assert.ok(wakes >= 3)
  assert.ok(cruising.z < 1.15)

  // Releasing input lets the boat coast gently and settle.
  for (let i = 0; i < 30; i++) boat.step(1 / 60, { forward: 0, turn: 0, target: null }, false, [])
  const coasting = boat.pose()
  assert.ok(coasting.speed > 0.2 && coasting.speed < cruising.speed)
  for (let i = 0; i < 240; i++) boat.step(1 / 60, { forward: 0, turn: 0, target: null }, false, [])
  assert.ok(boat.pose().speed < 0.05)

  // Driving hard toward the front edge never lets the boat approach or pass behind the camera.
  boat.enter(0)
  for (let i = 0; i < 400; i++) {
    boat.step(1 / 60, { forward: -1, turn: 0, target: null }, false)
    const p = boat.pose()
    assert.ok(p.x >= SAIL_BOUNDS.minX && p.x <= SAIL_BOUNDS.maxX)
    assert.ok(p.z >= SAIL_BOUNDS.minZ && p.z <= SAIL_BOUNDS.maxZ)
    assert.ok(sailCameraZ(p.z) - p.z > 7.5)
  }
})

test('pointer target sailing reaches its destination and stops, while obstacles deflect smoothly', () => {
  const boat = sailboat()
  boat.enter(1)
  boat.setTarget(1.8, 0.2, false)
  for (let i = 0; i < 260; i++) {
    boat.step(1 / 60, { forward: 0, turn: 0, target: null }, false)
  }
  const arrived = boat.pose()
  assert.ok(Math.hypot(arrived.x - 1.8, arrived.z - 0.2) < 0.35)
  assert.equal(boat.target, null)

  // An obstacle pushes the boat outside its footprint without getting stuck.
  const obstacle = { x: 0, z: 0, rx: 0.9, rz: 0.7 }
  boat.enter(2)
  boat.setTarget(0, 0, true)
  for (let i = 0; i < 180; i++) {
    boat.step(1 / 60, { forward: 0, turn: 0, target: null }, false, [obstacle])
    const p = boat.pose()
    const d = Math.hypot((p.x - obstacle.x) / (obstacle.rx + 0.42), (p.z - obstacle.z) / (obstacle.rz + 0.42))
    assert.ok(d >= 0.999)
  }
})

test('reduced motion removes banking, pitch and wake ripples during sailing', () => {
  const boat = sailboat()
  boat.enter(0)
  for (let i = 0; i < 90; i++) {
    const { wake } = boat.step(1 / 60, { forward: 1, turn: 1, target: null }, true)
    assert.equal(wake, null)
    const p = boat.pose()
    assert.equal(p.bank, 0)
    assert.equal(p.pitch, 0)
  }
  boat.exit(true)
  assert.equal(boat.active, false)
  assert.equal(boat.blend, 0)
})

test('Night Shift sailing delivers all three notes to the boots and opens locker 017', () => {
  const boat = sailboat()
  boat.enter(0)
  const initialNotes = boat.pose().courtyard.night.notes.map((n) => ({ x: n.x, z: n.z }))
  assert.equal(initialNotes.length, 3)
  let deliveries = 0
  for (const spot of initialNotes) {
    const pickup = sailTo(boat, spot.x, spot.z)
    assert.ok(pickup.some((e) => e.kind === 'cue' && e.effect === 'fold'))
    assert.equal(boat.pose().courtyard.night.carrying, true)
    const drop = sailTo(boat, -1.7, -0.55)
    assert.ok(drop.some((e) => e.kind === 'cue' && e.effect === 'boot'))
    deliveries++
    assert.equal(boat.pose().courtyard.night.carrying, false)
    assert.equal(boat.pose().courtyard.night.delivered, deliveries)
  }
  const visit = sailTo(boat, 1.85, -0.55)
  assert.ok(visit.some((e) => e.kind === 'cue' && e.effect === 'latch'))
  assert.equal(boat.pose().courtyard.night.lockerVisited, true)
  for (let i = 0; i < 90; i++) boat.step(1 / 60, { forward: 0, turn: 0, target: null }, false)
  assert.ok(boat.pose().courtyard.night.lockerOpen > 0.9)
})

test('The Duet sailing plays piano keys and echoes the phrase across the courtyard after a breath', () => {
  const boat = sailboat()
  boat.enter(1)
  const keys = boat.pose().courtyard.duet.keys
  assert.equal(keys.length, DUET_KEY_FREQUENCIES.length)

  const played = []
  const echoed = []
  for (const idx of [2, 3, 4]) {
    const evs = sailTo(boat, keys[idx].x, keys[idx].z)
    for (const ev of evs) {
      if (ev.kind === 'note' && ev.pan < 0) played.push(ev.frequency)
      if (ev.kind === 'note' && ev.pan > 0) echoed.push(ev.frequency)
    }
  }
  assert.deepEqual(played, [329.63, 369.99, 440])

  // Sail slightly away from the keys and wait one breath for the answering echo.
  for (const ev of sailTo(boat, 0, 1.2)) {
    if (ev.kind === 'note' && ev.pan > 0) echoed.push(ev.frequency)
  }
  for (let i = 0; i < 300; i++) {
    const { events } = boat.step(1 / 60, { forward: 0, turn: 0, target: null }, false)
    for (const ev of events) {
      if (ev.kind === 'note' && ev.pan > 0) echoed.push(ev.frequency)
    }
  }
  assert.deepEqual(echoed, played)
  assert.equal(boat.pose().courtyard.duet.echoCount, 1)
})

test('Moving Day sailing ferries the small boat to the wet steps and folds a fresh one', () => {
  const boat = sailboat()
  boat.enter(2)
  const waiting = { ...boat.pose().courtyard.moving.twin }
  assert.equal(waiting.state, 'waiting')

  const pickup = sailTo(boat, waiting.x, waiting.z)
  assert.ok(pickup.some((e) => e.kind === 'cue' && e.effect === 'fold'))
  assert.equal(boat.pose().courtyard.moving.twin.state, 'towing')

  const drop = sailTo(boat, -1.6, -0.35)
  assert.ok(drop.some((e) => e.kind === 'chime' && e.frequencies.length === 4))
  assert.equal(boat.pose().courtyard.moving.ferried, 1)
  assert.equal(boat.pose().courtyard.moving.deliveredBoats.length, 1)

  for (let i = 0; i < 120; i++) boat.step(1 / 60, { forward: 0, turn: 0, target: null }, false)
  assert.equal(boat.pose().courtyard.moving.twin.state, 'waiting')
})

test('cover boat hit-testing distinguishes the hull from open water and supports direct courtyard switching', () => {
  assert.equal(onCoverBoat(0, 0), true)
  assert.equal(onCoverBoat(1.5, 0.4), true)
  assert.equal(onCoverBoat(-1.5, -0.4), true)
  assert.equal(onCoverBoat(0, 2.2), false)
  assert.equal(onCoverBoat(3, 0), false)

  const boat = sailboat()
  boat.enter(0, true)
  const start = boat.pose()
  assert.equal(start.heading, -0.38)
  assert.equal(start.courtyardBlend, 0)
  assert.equal(start.moved, false)
  for (let i = 0; i < 45; i++) boat.step(1 / 60, { forward: 1, turn: 0, target: null }, false)
  assert.equal(boat.pose().moved, true)
  assert.ok(boat.pose().courtyardBlend > 0.8)

  // Switching courtyards while sailing resets prop rise cleanly while keeping Sail active.
  boat.enter(1, false)
  const switched = boat.pose()
  assert.equal(switched.active, true)
  assert.equal(switched.film, 1)
  assert.equal(switched.courtyardBlend, 0)
  assert.equal(switched.moved, false)
})
