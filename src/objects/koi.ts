import { sculpture, Surface, V, color, sin, cos, PI, tau } from '../scene/model'
import type { Stage } from '../scene/stage'
import { random } from '../scene/grove'
import { gold, rose, cream, blush, flower, leaf } from './flowers'

export function koi(world: Stage) {
  const fish = sculpture(world, 4)
  const shell = new Surface(),
    details = new Surface(),
    drops = new Surface()
  const r = random(76)
  const coral = color(0xff9171),
    jade = color(0xa7e9e0)
  function skin(t: number, a: number) {
    const girth =
      0.65 * Math.pow(Math.max(0.0001, sin(PI * Math.pow(t, 0.69))), 0.61) * (1 - 0.36 * t) +
      0.106 * t
    return V(t * 2.85 - 1.98, 0.1 * sin(t * 6) + sin(a) * girth, cos(a) * girth * 0.77)
  }
  shell.grid(64, 72, jade, 4, (u, v) => skin(v, u * tau))
  for (let i = 0; i < 21; i++) {
    const t = 0.12 + r() * 0.66
    const p = skin(t, r() * tau)
    p.y *= 0.6
    p.z *= 0.34
    flower(
      details,
      r,
      p,
      V(0.3 - r(), r() - 0.35, 1),
      (0.14 + r() * 0.135) * (1 - t * 0.63),
      [cream, coral, rose, blush][i % 4],
      i % 2 ? 1 : 2,
      5,
    )
    leaf(details, p, p.clone().add(V(0.17, r() - 0.5, -0.1)), 0.067)
  }
  for (let i = 0; i < 95; i++) {
    const p = skin(0.1 + r() * 0.81, r() * tau)
    p.z *= 0.88
    p.y *= 0.82
    drops.bead(p, 0.007 + r() ** 3 * 0.049, jade, 2)
  }
  for (const s of [-1, 1]) {
    const eye = V(-1.64, 0.211, s * 0.345)
    details.bead(eye, 0.088, gold, 3, 1, 16)
    details.bead(eye.clone().add(V(-0.023, 0.006, 0.031 * s)), 0.073, color(0x1e2722), 0, 1, 16)
    details.bead(eye.clone().add(V(-0.055, 0.043, 0.098 * s)), 0.017, cream, 4)
    const arc = (a: number) => (s > 0 ? a : PI - a)
    for (let j = 0; j < 2; j++) {
      const points = Array.from({ length: 16 }, (_, i) =>
        skin(0.156 + 0.051 * sin((i / 15) * PI) + j * 0.018, arc((i / 15) * 2.33 - 1.21)),
      )
      details.tube(points, 0.007, 0.012, gold, 3, 20)
    }
    details.tube(
      [
        V(-1.935, -0.078, 0.09 * s),
        V(-2.06, -0.22, 0.23 * s),
        V(-1.99, -0.34, 0.34 * s),
        V(-1.76, -0.37, 0.5 * s),
      ],
      0.018,
      0.002,
      gold,
      3,
    )
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 12; j++) {
        const t = 0.26 + 0.047 * j + 0.023 * (i % 2)
        const line = Array.from({ length: 7 }, (_, k) =>
          skin(t + 0.037 * sin((k / 6) * PI), arc((i - 3.5 + k / 6) * 0.31)),
        )
        details.tube(line, 0.003, 0.003, i % 3 === 1 ? cream : gold, 3, 6, 3)
      }
  }
  function fin(point: (u: number, v: number) => ReturnType<typeof V>, count: number) {
    shell.grid(42, 24, blush, 5, point)
    for (let i = 0; i <= count; i++) {
      const path = Array.from({ length: 9 }, (_, j) => point(i / count, j / 8))
      details.tube(path, i % 3 ? 0.006 : 0.012, 0.001, i % 3 ? cream : gold, 3, 10, 4)
    }
    shell.tube(
      Array.from({ length: 35 }, (_, i) => point(i / 34, 1)),
      0.009,
      0.007,
      jade,
      2,
      40,
    )
  }
  for (const s of [-1, 1]) {
    fin(
      (u, v) =>
        V(
          0.735 + v * (0.84 + u * 0.67) + 0.17 * sin(v * 3.2),
          -0.054 +
            s * (0.083 * u + v * u * (0.73 + 0.24 * sin(v * 5.1)) + 0.07 * v * sin(u * 6.28)),
          v * (0.083 * sin(u * 9 + v * 3) + 0.12 * s * u) + sin(u * 35) * v * 0.027,
        ),
      17,
    )
    fin(
      (u, v) =>
        V(
          -1.19 + u * 0.46 + v * (0.54 + 0.56 * u),
          -0.1 - v * (0.45 + 0.35 * sin(u * PI)) + 0.13 * sin(v * 5 + u),
          s * (0.37 + v * (0.5 + 0.11 * sin(v * 5 + 5 * u))),
        ),
      12,
    )
    fin(
      (u, v) =>
        V(
          0.06 + 0.34 * u + v * 0.62,
          -0.21 - v * (0.33 + 0.21 * sin(u * PI)),
          s * (0.11 + v * 0.3),
        ),
      7,
    )
  }
  fin(
    (u, v) =>
      skin(0.21 + 0.62 * u, PI * 0.5).add(
        V(0.46 * v, v * (0.44 + 0.08 * sin(u * 17)) * (1 - u * 0.91), v * 0.16 * sin(u * 9)),
      ),
    21,
  )
  fish.add(details)
  fish.add(shell, true)
  const bubbles = fish.add(drops, true)
  bubbles.layers.set(1)
  function pose(t: number, curl: number) {
    fish.uniforms.bend.value = curl
    bubbles.rotation.x = t * 0.28
    fish.body.position.set(0.14 * sin(t * 0.47), 1.41 + 0.12 * cos(t * 0.9) - 0.48 * curl, 0)
    fish.body.rotation.set(
      -0.16 + 0.07 * sin(t * 0.64),
      -0.11 + 0.18 * sin(t * 0.46),
      -0.14 + 0.09 * cos(t * 0.8) - curl * 1.2,
    )
    fish.body.scale.setScalar(1 - 0.45 * curl)
    fish.sync()
  }
  return { ...fish, pose }
}
