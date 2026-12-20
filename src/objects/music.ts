import type { Stage } from '../scene/stage'
import { duetSeconds, keyDepth, notes, pendulumAngle } from '../films/score'
import type { SailPose } from '../films/sail'
import { smooth } from '../films/timeline'
import { group, rise, interval, type Workshop } from './props'

export function musicProps(world: Stage, { box, oval, label }: Workshop) {
  const board = group(world.scene)
  const walnut = 0x663829,
    gold = 0xd59d47,
    ebony = 0x171526
  const keys = group(board, 0, 0.35, 0.42)
  keys.rotation.x = 0.33
  box(keys, walnut, 0, -0.15, 0, 4.82, 0.29, 1.85, 0.067)
  box(keys, gold, 0, -0.13, 0.926, 4.76, 0.037, 0.025)
  box(keys, 0x922635, 0, 0.06, -0.63, 4.58, 0.082, 0.19)
  for (const side of [-1, 1]) box(keys, walnut, side * 2.34, 0.04, 0, 0.16, 0.26, 1.82, 0.04)
  // Each key pivots at its back edge. The lowest note is D3.
  const pivots: { frequency: number; pivot: typeof keys; light: ReturnType<typeof box> }[] = []
  let white = 0
  for (let i = 0; i <= 29; i++) {
    const black = [1, 3, 6, 8, 10].includes((i + 2) % 12)
    const frequency = Math.round(440 * 2 ** ((i - 19) / 12) * 100) / 100
    const x = (white - 8.5 - (black ? 0.5 : 0)) * 0.25
    const pivot = group(keys, x, black ? 0.208 : 0.076, -0.58)
    if (!black) white++
    const length = black ? 0.83 : 1.46
    box(
      pivot,
      black ? ebony : 0xe1c797,
      0,
      0,
      length / 2,
      black ? 0.144 : 0.237,
      black ? 0.16 : 0.14,
      length,
    )
    const light = box(pivot, gold, 0, 0.089, length - 0.12, 0.1, 0.018, 0.1)
    pivots.push({ frequency, pivot, light })
  }
  const clock = group(board, 0, 0, -0.8)
  const tower = group(clock)
  box(tower, walnut, 0, 0.13, 0, 1.28, 0.22, 1, 0.045)
  for (const side of [-1, 1]) {
    const rail = group(tower, side * 0.36, 1.18, 0)
    rail.rotation.z = side * 0.19
    box(rail, walnut, 0, 0, 0, 0.17, 2.02, 0.72)
    box(rail, gold, 0, 0, 0.371, 0.032, 1.98, 0.02)
  }
  box(tower, 0x41251f, 0, 1.1, 0, 0.53, 1.95, 0.69)
  box(tower, walnut, 0, 2.175, 0, 0.58, 0.16, 0.85)
  box(tower, gold, 0, 2.27, 0, 0.54, 0.043, 0.8)
  box(tower, 0xe4c18c, 0, 1.42, 0.354, 0.23, 1.22, 0.025)
  for (let i = 0; i < 13; i++)
    box(tower, walnut, 0, 0.91 + i * 0.086, 0.371, i % 3 === 0 ? 0.195 : 0.109, 0.021, 0.012, 0)
  const pendulum = group(tower, 0, 0.66, 0.402)
  box(pendulum, gold, 0, 0.77, 0, 0.05, 1.51, 0.04)
  box(pendulum, 0xe8bb75, 0, 1.08, 0.015, 0.23, 0.29, 0.106, 0.023)
  oval(pendulum, gold, 0, 0, 0.04, 0.128, 0.128, 0.065)
  const measure = label(tower, '14', 0, 0.36, 0.45, 0.49)
  const tempo = label(tower, '68', 0, 0.36, 0.45, 0.49)
  const chimes = Array.from({ length: 12 }, (_, i) => {
    const note = group(board)
    const tint = i < 6 ? 0xffc454 : 0x94e1db
    oval(note, tint, 0, 0, 0, 0.112, 0.076, 0.064).rotation.z = 0.41
    box(note, tint, 0.087, 0.19, 0, 0.034, 0.4, 0.035)
    oval(note, tint, 0.146, 0.317, 0, 0.046, 0.121, 0.031).rotation.z = 0.72
    return note
  })
  return (p: number, cruise?: SailPose, t = 0) => {
    const s = cruise?.courtyardBlend ?? 0
    if (cruise && s > 0.001) {
      rise(board, s, 3)
      if (!board.visible) return
      board.position.x = 0
      board.position.z = -2.18
      board.rotation.y = 0
      board.scale.setScalar(1)
      keys.position.y = 0.38
      tempo.visible = false
      measure.visible = true
      clock.position.x = -2.65
      clock.rotation.y = 0.24
      pendulum.rotation.z = 0.28 * Math.sin(t * 2.2)
      const sailKeys = cruise.courtyard.duet.keys
      for (const { frequency, pivot, light } of pivots) {
        const hit = sailKeys.find((k) => k.frequency === frequency)
        const depth = hit ? hit.depth : 0
        pivot.rotation.x = depth * 0.11
        light.visible = depth > 0.01
        light.scale.setScalar(depth)
      }
      let left = 0,
        right = 6
      for (const chime of chimes) chime.visible = false
      for (const key of sailKeys) {
        if (key.chimeAge >= 1 || (key.side < 0 ? left >= 6 : right >= 12)) continue
        const chime = chimes[key.side < 0 ? left++ : right++]
        chime.visible = true
        const age = key.chimeAge
        const idx = Math.round(12 * Math.log2(key.frequency / 440)) + 19
        const x = pivots[idx]?.pivot.position.x ?? key.x
        chime.position.set(
          x * (1 - age * 0.4) + key.side * 1.1 * age,
          0.75 + 1.15 * age + 0.48 * Math.sin(age * Math.PI),
          0.9 - 0.25 * age,
        )
        chime.rotation.z = key.side * 0.34 * Math.cos(age * 5)
        chime.scale.setScalar(Math.sin(age * Math.PI))
      }
      return
    }
    board.position.x = 0
    board.scale.setScalar(1)
    const visible = interval(p, 0.09, 0.39, 5.7, 5.97)
    rise(board, visible, 3)
    if (!board.visible) return
    const solo = interval(p, 1.2, 1.78, 2.42, 2.92)
    tempo.visible = p >= 2.31 && p < 3.3
    measure.visible = !tempo.visible
    board.rotation.y = 0.32 * Math.cos(p * 2.8)
    board.position.z = -1.78 - 0.22 * solo - 0.32 * interval(p, 2.74, 3, 3.47, 3.71)
    keys.position.y = 0.61 + 0.13 * solo
    pendulum.rotation.z = pendulumAngle(p) * (1 - smooth(3.26, 3.3, p))
    clock.position.x = -0.96 + 1.94 * solo + 0.99 * smooth(2.72, 3.67, p)
    clock.rotation.y = -0.25 * board.rotation.y
    for (const { frequency, pivot, light } of pivots) {
      const depth = keyDepth(frequency, p)
      pivot.rotation.x = depth * 0.096
      light.visible = depth > 0.01
      light.scale.setScalar(depth)
    }
    let left = 0,
      right = 6
    for (const chime of chimes) chime.visible = false
    for (const { at, side, frequency } of notes) {
      const age = ((p - at) * duetSeconds) / 1.68
      if (age < 0 || age >= 1 || (side < 0 ? left >= 6 : right >= 12)) continue
      const chime = chimes[side < 0 ? left++ : right++]
      chime.visible = true
      const key = Math.round(12 * Math.log2(frequency / 440)) + 19
      const x = pivots[key].pivot.position.x
      chime.position.set(
        x * (1 - age) + side * 1.9 * age,
        0.85 + 1.22 * age + 0.53 * Math.sin(age * Math.PI),
        0.81 - 0.35 * age,
      )
      chime.rotation.z = side * 0.36 * Math.cos(age * 5)
      chime.scale.setScalar(Math.sin(age * Math.PI))
    }
  }
}
