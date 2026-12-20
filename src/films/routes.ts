import { lockerEntrance, smooth } from './timeline.ts'

// Position, x, y, z, size and heading. Heights are relative to the pool.
type Mark = readonly [number, number, number, number, number, number]
const start: Mark = [0, 0, 0, 0, 1, -0.38]
const home: Mark = [6, 0, 0, 0, 1, -0.38 - 2 * Math.PI]
const routes: Mark[][] = [
  [
    start,
    [0.62, 1.14, 0, 0.78, 0.52, -0.85],
    [1, 0.74, 1.27, 0.69, 0.32, -2.77],
    [1.18, -0.12, 2.18, -0.3, 0.16, -3.46],
    [1.32, -0.12, 1.45, -0.3, 0.12, -3.68],
    [1.65, 0, 1.36, 0, 0.44, -5.8],
    [4.72, 0, 0, 0, 0.21, -6.44],
    [5.22, 0.02, 0.95, -0.51, 0.12, -6.44],
    [5.6, 0.34, 0.95, -0.51, 0.12, -6.44],
    [5.72, 0.48, 0.99, 0.63, 0.27, -6.44],
    [5.87, 0.4, 0.04, 1.12, 0.52, -6.48],
    home,
  ],
  [
    start,
    [0.55, 0.92, 0, 1.54, 0.48, -0.84],
    [1.25, 1.36, 0, 1.61, 0.34, -0.66],
    [2.31, 1.13, 0, 1.32, 0.36, -2.94],
    [2.81, -1.32, 0, 1.42, 0.35, -3.6],
    [3.04, -1.1, 0, 1.53, 0.32, -3.16],
    [3.48, 1.08, 0, 1.48, 0.34, -3.22],
    [4.21, 1.23, 0, 1.28, 0.38, -3.68],
    [4.76, 0, 0, 1.32, 0.44, -5.94],
    [5.26, -0.91, 0, 1.28, 0.42, -6.61],
    [5.63, -0.7, 0, 1.1, 0.58, -6.83],
    home,
  ],
  [
    start,
    [0.42, 1.77, 0, 0.28, 0.32, -0.5],
    [1.03, 1.95, 0, 0.11, 0.3, -1.04],
    [1.32, 1.98, 0, 0.08, 0.01, -1.25],
    [2.42, 0.59, 0.71, -2.08, 0.01, -0.21],
    [2.73, 0.59, 0.71, -2.08, 0.4, -0.21],
    [3.01, 0.59, 0.71, -2.08, 0.4, -0.21],
    [3.16, 0.59, 0.71, -2.08, 0.01, -0.21],
    [3.44, 0.08, 1.41, -0.26, 0.01, 0.13],
    [3.67, 0.12, 1.96, 0.32, 0.43, 0.13],
    [3.89, 0.15, 1.27, 0.94, 0.61, -0.13],
    [4.12, 0.23, 0.76, 0.64, 0.63, -0.38],
    [4.52, 0.59, 0.71, -2.08, 0.4, -0.21],
    [4.68, 0.59, 0.71, -2.08, 0.4, -0.21],
    [4.86, 0.53, 0.86, -0.76, 0.39, -0.49],
    [5.1, -0.62, 0, 0.51, 0.48, -0.64],
    [5.67, -0.8, 0, 0.94, 0.53, -0.4],
    home,
  ],
]

export function route(film: number, p: number, out: number[]) {
  const path = routes[film]
  let i = 1
  while (i < path.length - 1 && path[i][0] < p) i++
  const a = path[i - 1],
    b = path[i]
  const f = (p - a[0]) / (b[0] - a[0])
  const t = f * f * (3 - 2 * f)
  for (let j = 1; j <= 5; j++) out[j - 1] = a[j] + (b[j] - a[j]) * t
}

const span = (p: number, a: number, b: number, c: number, d: number) =>
  smooth(a, b, p) * (1 - smooth(c, d, p))

type Footprint = readonly [cx: number, cz: number, rx: number, rz: number, presence: number]

export function sceneryFootprints(film: number, p: number): Footprint[] {
  if (film === 0) {
    const open = smooth(5.42, 5.76, p)
    return [
      [-0.62, -0.35, 1.25, 1.05, span(p, 0.16, 0.62, 1.31, 1.61)],
      [0.2 * open, -0.35, 1.65, 1.45, span(p, lockerEntrance, 5, 5.77, 5.99)],
    ]
  }
  if (film === 1) {
    return [[0, -1.65, 2.75, 1.45, span(p, 0.09, 0.39, 5.7, 5.97)]]
  }
  const first = span(p, 0.34, 0.63, 1.09, 1.39)
  const unpack = span(p, 3.12, 3.37, 3.65, 3.99)
  const steps = Math.min(1, span(p, 1.14, 1.42, 3.02, 3.2) + span(p, 4.11, 4.36, 5.02, 5.3))
  return [
    [-0.45 - 0.2 * unpack, -0.42, 2.05, 1.75, Math.min(1, first + unpack)],
    [0, -2.15, 2.55, 1.65, steps],
  ]
}

// Drift user-launched boats gently clear of rising props without altering saved links.
export function clearScenery(film: number, p: number, x: number, z: number, pad = 0.32): [number, number] {
  for (const [cx, cz, rx, rz, presence] of sceneryFootprints(film, p)) {
    if (presence <= 0) continue
    const ax = rx + pad, az = rz + pad
    const dx = (x - cx) / ax, dz = (z - cz) / az
    const d = Math.hypot(dx, dz)
    if (d < 1) {
      const ux = d > 0.001 ? dx / d : 0
      const uz = d > 0.001 ? dz / d : 1
      x += (cx + ux * ax - x) * presence
      z += (cz + uz * az - z) * presence
    }
  }
  return [x, z]
}
