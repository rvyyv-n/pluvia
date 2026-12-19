import { type Point, Surface, V, color, cos, sin, PI, tau } from '../scene/model'

export const gold = color(0xe4ab54),
  stem = color(0x64804a)
export const cream = color(0xfff6e4),
  blush = color(0xffbbc1),
  rose = color(0xed8597)
export type Random = () => number

function axes(normal: Point) {
  const x = V(0, 0, 1).cross(normal).normalize(),
    y = normal.clone().cross(x)
  return (a: number) => x.clone().multiplyScalar(cos(a)).addScaledVector(y, sin(a))
}

export function petal(
  data: Surface,
  p: Point,
  z: Point,
  x: Point,
  size: number,
  width: number,
  c = blush,
  cup = 0.3,
  res = 7,
) {
  const y = z.clone().cross(x)
  data.grid(res, res, c, 1, (u, v) => {
    const t = u * 2 - 1
    const w = Math.pow(sin(v * PI * 0.99), 0.46) * (0.71 + 0.46 * v)
    const length = v * (1 - 0.07 * Math.exp(-t * t * 28) * v * v)
    const curl = cup * v + 0.23 * sin(v * PI) + 0.16 * t * t * w + 0.04 * sin(u * 15 + v) * v
    return p
      .clone()
      .addScaledVector(x, length * size)
      .addScaledVector(y, w * t * width * size)
      .addScaledVector(z, curl * size)
  })
}
export function flower(
  data: Surface,
  r: Random,
  p: Point,
  normal: Point,
  size: number,
  c = cream,
  rows = 2,
  res = 7,
) {
  const z = normal.clone().normalize(),
    axis = axes(z)
  const spin = r() * tau
  for (let layer = 0; layer < rows; layer++) {
    const count = rows === 1 ? 5 : 6 + layer
    for (let i = 0; i < count; i++) {
      const a = spin + (tau * (i + r() * 0.16)) / count + layer * 0.56
      const shade = c.clone().multiplyScalar(0.91 + r() * 0.18)
      petal(
        data,
        p,
        z,
        axis(a),
        size * (1 - layer * 0.18) * (0.92 + r() * 0.19),
        0.58,
        shade,
        0.05 + layer * 0.46 + r() * 0.29,
        res,
      )
    }
  }
  const middle = p.clone().addScaledVector(z, size * 0.3)
  data.bead(middle, size * 0.19, gold, 0, 1, 6)
  const count = res > 4 ? 13 : 0
  for (let i = 0; i < count; i++) {
    const tip = middle
      .clone()
      .addScaledVector(axis(i * 2.4), (0.1 + r() * 0.22) * size)
      .addScaledVector(z, size * (0.13 + r() * 0.17))
    if (res > 4) data.tube([middle, tip], size * 0.014, size * 0.009, cream, 0, 2, 3)
    data.bead(tip, size * (0.025 + r() * 0.036), i % 3 === 1 ? cream : gold, 0, 1, 4)
  }
}
export function leaf(data: Surface, p: Point, tip: Point, width: number, c = stem) {
  const d = tip.clone().sub(p)
  const tangent = V(0.15, 0.4, 1).cross(d).normalize()
  data.grid(6, 10, c, 2, (u, v) => {
    const a = u * 2 - 1,
      b = sin(v * PI)
    const point = p
      .clone()
      .addScaledVector(d, v)
      .addScaledVector(tangent, a * width * Math.pow(b, 0.78))
    point.y += width * ((0.57 + Math.abs(a) * 0.27) * b - v * v * 0.58)
    return point
  })
}
export function spray(
  data: Surface,
  r: Random,
  root: Point,
  end: Point,
  size: number,
  c = cream,
  count = 4,
) {
  const mid = root.clone().lerp(end, 0.5)
  mid.x += r() * 0.27 - 0.135
  data.tube([root, mid, end], 0.011, 0.004, stem)
  for (let i = 0; i < count; i++) {
    const p = mid.clone().lerp(i % 2 ? root : end, r() * 0.78)
    const a = r() * tau
    const tip = p.clone().add(V(cos(a) * 0.28, 0.09 + r() * 0.23, sin(a) * 0.2))
    leaf(data, p, tip, 0.036 + r() * 0.064, color(i % 2 ? 0x78934e : 0x40674e))
    if (i === 1 || i === 2) {
      const bud = tip.clone().add(V(0.01, 0.1, 0.01))
      data.tube([p, bud], 0.005, 0.003, stem, 0, 3)
      data.bead(bud, size * 0.18, c, 0, 1.42)
    }
  }
  flower(
    data,
    r,
    end,
    V(r() - 0.5, 0.32 + r(), 0.46 + r() * 0.45),
    size,
    c,
    size > 0.165 ? 2 : 1,
    size > 0.13 ? 7 : 4,
  )
}
