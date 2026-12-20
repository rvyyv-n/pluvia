import { films } from './scripts.ts'

export const duetSeconds = films[1].secondsPerUnit
const D3 = 146.83, A3 = 220, D4 = 293.66, E4 = 329.63, Fs4 = 369.99,
  A4 = 440, B4 = 493.88, D5 = 587.33, E5 = 659.26

// The same bar returns behind the lesson door. Only the wait before high E changes.
type Side = -1 | 1
const breath = 1.08
function bar(at: number, side: Side, wait = breath, finish = true) {
  const beat = at >= 2.31 && at < 3.3 ? 60 / 68 : 0.44
  const leap = beat * 2 + wait
  const steps = [
    [0, D3, 0.18, 2.8],
    [0, E4, 0.27, 1.6],
    [beat, Fs4, 0.3, 1.4],
    [beat * 2, A4, 0.32, 1.5],
    [leap, E5, 0.31, 1.6],
  ]
  if (finish) steps.push(
    [leap + beat, D5, 0.25, 1.7],
    [leap + beat * 2, B4, 0.28, 1.9],
    [leap + beat * 3, A3, 0.19, 2.4],
    [leap + beat * 3, A4, 0.26, 2.2],
  )
  return steps.map(([offset, frequency, velocity, duration]) => ({
    at: at + offset / duetSeconds, frequency, velocity, duration, side,
  }))
}

export const notes = [
  ...bar(0.32, -1, 0.18, false),
  ...bar(0.72, -1, 0.21, false),
  ...bar(1.12, -1, 0.2, false),
  ...bar(1.56, 1, 2.15, false),
  ...bar(2.03, 1, 1.98, false),
  ...bar(2.4, -1, 60 / 68),
  ...bar(2.92, 1, breath, false),
  ...bar(3.35, -1),
  ...bar(3.72, 1),
  ...bar(4.02, -1),
  ...bar(4.9, 1),
  ...bar(5.52, 1),
]

export function keyDepth(frequency: number, p: number) {
  let depth = 0
  for (const note of notes) {
    const age = (p - note.at) * duetSeconds
    if (note.frequency === frequency && age >= 0 && age < 0.42)
      depth = Math.max(depth, Math.min(1, age * 31, (0.42 - age) * 4))
  }
  return depth
}

export function metronome(p: number) {
  const fast = (Math.min(2.31, p) - 0.32) / 0.44
  const slow = Math.max(0, Math.min(p, 3.3) - 2.31) * 68 / 60
  return (fast + slow) * duetSeconds
}
export function pendulumAngle(p: number) {
  return 0.39 * Math.sin(metronome(p) * Math.PI)
}

// The child repeats the first boat's three notes and adds a fourth.
export const plucks = [
  [2.53, D4], [2.63, A4], [2.78, Fs4],
  [4.43, D4], [4.53, A4], [4.68, Fs4],
  [5.36, D4], [5.46, A4], [5.61, Fs4], [5.8, D5],
] as const
