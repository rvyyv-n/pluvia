import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SAIL_BOUNDS, sailCameraZ, sailboat } from '../src/films/sail.ts'

test('sailing accelerates, coasts smoothly, emits wake marks and stays ahead of the camera', () => {
  const boat = sailboat()
  boat.enter(0)
  let wakes = 0
  for (let i = 0; i < 65; i++) {
    const wake = boat.step(1 / 60, { forward: 1, turn: 0, target: null }, false)
    if (wake) wakes++
  }
  const cruising = boat.pose()
  assert.ok(cruising.speed > 1.2)
  assert.ok(wakes >= 3)
  assert.ok(cruising.z < 1.15)

  // Releasing input lets the boat coast gently and settle.
  for (let i = 0; i < 30; i++) boat.step(1 / 60, { forward: 0, turn: 0, target: null }, false)
  const coasting = boat.pose()
  assert.ok(coasting.speed > 0.2 && coasting.speed < cruising.speed)
  for (let i = 0; i < 240; i++) boat.step(1 / 60, { forward: 0, turn: 0, target: null }, false)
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
  boat.setTarget(1.8, -0.4, false)
  for (let i = 0; i < 240; i++) {
    boat.step(1 / 60, { forward: 0, turn: 0, target: null }, false)
  }
  const arrived = boat.pose()
  assert.ok(Math.hypot(arrived.x - 1.8, arrived.z + 0.4) < 0.35)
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
    const wake = boat.step(1 / 60, { forward: 1, turn: 1, target: null }, true)
    assert.equal(wake, null)
    const p = boat.pose()
    assert.equal(p.bank, 0)
    assert.equal(p.pitch, 0)
  }
  boat.exit(true)
  assert.equal(boat.active, false)
  assert.equal(boat.blend, 0)
})
