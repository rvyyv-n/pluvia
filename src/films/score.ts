import { films } from './scripts.ts'

export const duetSeconds = films[1].secondsPerUnit
const D3 = 146.83,
  A3 = 220.0,
  B3 = 246.94,
  D4 = 293.66,
  E4 = 329.63,
  Fs4 = 369.99,
  A4 = 440.0,
  B4 = 493.88,
  D5 = 587.33,
  E5 = 659.26,
  Fs5 = 739.99

// [offsetSec, freq, velocity, duration, side (-1 left neighbor, 1 right neighbor)]
type Step = readonly [number, number, number, number, -1 | 1]

const DUET: readonly (readonly Step[])[] = [
  // 0: Opening — left neighbor tries the opening fragment, hesitates, tries again
  [
    [0.15, E4, 0.25, 1.5, -1],
    [0.68, Fs4, 0.27, 1.5, -1],
    [1.28, A4, 0.26, 1.7, -1],
    [2.35, E4, 0.28, 1.4, -1],
    [2.82, Fs4, 0.31, 1.4, -1],
    [3.32, A4, 0.32, 1.6, -1],
    [4.02, B4, 0.23, 2.3, -1],
  ],
  // 1: Boat — left neighbor completes the questioning phrase alone
  [
    [0.12, D3, 0.21, 3.3, -1],
    [0.12, E4, 0.31, 1.5, -1],
    [0.58, Fs4, 0.33, 1.5, -1],
    [1.06, A4, 0.36, 1.7, -1],
    [1.64, B4, 0.35, 2.0, -1],
    [2.32, A4, 0.3, 1.8, -1],
    [2.82, A3, 0.19, 2.7, -1],
    [2.82, Fs4, 0.28, 2.5, -1],
    [3.62, E4, 0.23, 2.8, -1],
  ],
  // 2: Koi — left neighbor asks; right neighbor offers a first quiet answer across stereo
  [
    [0.12, B3, 0.2, 3.0, -1],
    [0.12, E4, 0.31, 1.4, -1],
    [0.58, Fs4, 0.34, 1.4, -1],
    [1.04, A4, 0.36, 1.6, -1],
    [1.58, B4, 0.35, 2.1, -1],
    [2.2, A4, 0.27, 2.1, -1],
    [3.15, D5, 0.25, 1.9, 1],
    [3.72, B4, 0.26, 1.9, 1],
    [4.32, D4, 0.18, 2.8, 1],
    [4.32, A4, 0.27, 2.5, 1],
  ],
  // 3: Chrysalis — full call and response between both apartments
  [
    [0.12, D3, 0.22, 3.2, -1],
    [0.12, E4, 0.31, 1.4, -1],
    [0.56, Fs4, 0.34, 1.4, -1],
    [1.0, A4, 0.37, 1.6, -1],
    [1.5, B4, 0.36, 1.9, -1],
    [2.06, A4, 0.31, 1.7, -1],
    [2.54, Fs4, 0.29, 2.3, -1],
    [3.08, A3, 0.21, 3.2, 1],
    [3.08, D5, 0.34, 1.6, 1],
    [3.56, B4, 0.32, 1.5, 1],
    [4.04, A4, 0.32, 1.6, 1],
    [4.56, Fs4, 0.3, 1.8, 1],
    [5.08, E4, 0.27, 2.0, 1],
    [5.62, D3, 0.2, 3.4, 1],
    [5.62, D4, 0.28, 3.0, 1],
  ],
  // 4: Glasswing — closer overlapping dialogue rising into the upper register
  [
    [0.12, B3, 0.21, 3.2, -1],
    [0.12, E4, 0.3, 1.4, -1],
    [0.54, Fs4, 0.34, 1.4, -1],
    [0.96, A4, 0.37, 1.7, -1],
    [1.44, B4, 0.38, 2.1, -1],
    [1.9, D5, 0.34, 1.6, 1],
    [2.36, E5, 0.35, 1.8, 1],
    [2.88, A3, 0.21, 3.2, 1],
    [2.88, Fs5, 0.31, 2.3, 1],
    [3.38, D3, 0.21, 3.4, -1],
    [3.38, A4, 0.3, 1.8, -1],
    [3.9, Fs4, 0.29, 2.2, -1],
    [4.4, E5, 0.28, 1.9, 1],
    [4.94, D5, 0.3, 2.8, 1],
    [5.5, A4, 0.22, 3.0, 1],
    [5.5, B4, 0.25, 2.8, 1],
  ],
  // 5: Bloom — both neighbors play the completed phrase together
  [
    [0.14, D3, 0.22, 3.6, -1],
    [0.14, E4, 0.3, 1.6, -1],
    [0.6, Fs4, 0.33, 1.6, -1],
    [1.06, A4, 0.35, 1.8, -1],
    [1.58, B4, 0.34, 2.3, -1],
    [1.58, D5, 0.32, 2.2, 1],
    [2.08, E5, 0.3, 1.9, 1],
    [2.24, A4, 0.29, 2.0, -1],
    [2.62, D5, 0.29, 2.1, 1],
    [2.76, Fs4, 0.28, 2.5, -1],
    [3.16, B4, 0.27, 2.2, 1],
    [3.7, A3, 0.21, 3.2, 1],
    [3.7, A4, 0.28, 2.8, 1],
    [4.24, D3, 0.22, 3.8, -1],
    [4.24, Fs4, 0.26, 3.6, -1],
  ],
  // 6: Homecoming — quiet four-note stereo coda settling into rain
  [
    [0.18, E4, 0.25, 2.2, -1],
    [0.78, Fs4, 0.26, 2.4, -1],
    [1.38, A4, 0.26, 2.6, 1],
    [2.04, D3, 0.22, 4.2, -1],
    [2.04, A3, 0.19, 4.0, -1],
    [2.16, D5, 0.26, 4.2, 1],
    [2.28, Fs4, 0.21, 4.0, 1],
  ],
]

// Absolute cues make the keys follow the score even with sound off or in reverse.
const entrances = [0.33, 0.88, 1.69, 2.66, 3.68, 4.92, 5.65]
export const notes = DUET.flatMap((phrase, i) =>
  phrase.map(([offset, frequency, velocity, duration, side]) => ({
    at: entrances[i] + offset / duetSeconds,
    frequency,
    velocity,
    duration,
    side,
  })),
)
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
  const tempo = Math.min(4.32, p) + Math.max(0, p - 4.88)
  return ((tempo - 0.33) * duetSeconds) / 0.48
}
export function pendulumAngle(p: number) {
  return 0.39 * Math.sin(metronome(p) * Math.PI)
}
