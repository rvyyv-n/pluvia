export type Effect = 'boot' | 'fold' | 'splash' | 'flutter' | 'latch' | 'carton' | 'peel' | 'step'
type Cue = readonly [number, Effect, number]

// Indexed by the selected weather. The music track carries the rest of the duet.
export const effects: readonly (readonly Cue[])[] = [
  [
    [2.93, 'splash', 0.48],
    [4.94, 'splash', 0.45],
  ],
  [
    [0.32, 'boot', -0.42],
    [0.56, 'boot', -0.16],
    [0.9, 'fold', 0.29],
    [1.31, 'fold', -0.12],
    [1.64, 'splash', -0.3],
    [2.21, 'splash', 0.3],
    [2.61, 'flutter', -0.14],
    [3.59, 'flutter', 0.04],
    [4.19, 'flutter', 0.28],
    [4.61, 'fold', -0.19],
    [5.42, 'latch', 0.32],
    [5.72, 'fold', -0.18],
    [5.83, 'splash', 0.37],
  ],
  [
    [0.23, 'carton', -0.4],
    [0.42, 'peel', 0.14],
    [1.22, 'step', -0.5],
    [1.4, 'step', -0.24],
    [2.49, 'fold', 0.21],
    [3.23, 'peel', 0.21],
    [3.5, 'carton', -0.08],
    [3.76, 'fold', 0.11],
    [3.92, 'fold', -0.17],
    [4.12, 'fold', 0.18],
    [4.53, 'step', 0.32],
    [4.7, 'step', -0.05],
    [5.1, 'splash', -0.21],
    [5.49, 'fold', 0.48],
    [5.74, 'splash', 0.57],
  ],
]

export function crossed(previous: number, position: number, at: number) {
  return position > previous
    ? previous < at && position >= at
    : position < previous && previous > at && position <= at
}

// Never catch up a whole phrase on a seek or after returning from a hidden tab.
export function audibleTravel(previous: number, position: number, dt: number) {
  return (
    previous >= 0 &&
    position !== previous &&
    Math.abs(position - previous) <= Math.min(0.04, dt * 0.55)
  )
}
