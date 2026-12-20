import { CatmullRomCurve3 } from 'three'
import { sculpture, Surface, V, color, sin, cos, PI, tau, type Point } from '../scene/model'
import type { Stage } from '../scene/stage'
import { random } from '../scene/grove'
import { gold, cream, flower, leaf, blush, rose } from './flowers'

export function glasswing(world: Stage) {
  const insect = sculpture(world, 6)
  const wings = new Surface(),
    veins = new Surface(),
    jewels = new Surface()
  const r = random(148),
    jade = color(0x87e5d7),
    ink = color(0x4e4033)
  function wing(s: number, top: boolean) {
    const outline = new CatmullRomCurve3(
      (top
        ? [
            [0.05, 0.27],
            [0.54, 0.83],
            [1.23, 1.26],
            [2.16, 1.5],
            [2.36, 1.43],
            [2.27, 0.94],
            [2.06, 0.48],
            [1.79, 0.12],
            [1.32, -0.06],
            [0.74, -0.15],
            [0.06, -0.09],
          ]
        : [
            [0.075, 0.02],
            [0.75, 0.06],
            [1.48, 0.01],
            [1.79, -0.28],
            [1.67, -0.69],
            [1.44, -0.96],
            [1.29, -1.43],
            [1.13, -1.12],
            [0.78, -1.21],
            [0.44, -1.09],
            [0.2, -0.76],
            [0.045, -0.34],
          ]
      ).map(([x, y]) => V(s * x, y, 0)),
    )
    const anchors = outline.getSpacedPoints(128)
    const root = V(0.064 * s, top ? 0.08 : -0.19, top ? 0.02 : -0.096)
    function surface(u: number, v: number) {
      const f = u * 127.999,
        i = Math.floor(f)
      const a = anchors[i].clone().lerp(anchors[i + 1], f - i)
      a.multiplyScalar(1 + (top ? 0.011 : 0.019) * sin(u * PI * 32))
      const p = root.clone().lerp(a, v)
      p.z +=
        sin(v * PI) * 0.124 +
        v * (0.095 * sin(u * 8) + 0.034 * sin(u * PI * 26)) +
        (top ? 0.02 : -0.1)
      return p
    }
    function trace(path: Point[], size: number, end = size) {
      veins.tube(path, size, end, gold, 3, path.length, 5)
    }
    wings.grid(128, 28, top ? jade : blush, 7, surface)
    for (const v of [0.87, 0.97, 1]) {
      const path = Array.from({ length: 121 }, (_, i) => surface(i / 120, v))
      trace(path, v === 1 ? 0.016 : 0.006)
      if (v === 1) wings.tube(path, 0.027, 0.021, jade, 2, 144, 8)
    }
    for (let i = 1; i < 16; i++) {
      const u = i / 16
      const branch = (v: number) => surface(u + (top ? 0.036 : -0.029) * sin(v * PI), v)
      const path = Array.from({ length: 18 }, (_, j) => branch(j / 17))
      trace(path, 0.016, 0.004)
      for (let j = 1; j < 5; j++) {
        const v = 0.28 + j * 0.107
        const point = branch(v)
        const tip = surface(u + (top ? 0.062 : -0.062), v + 0.133)
        trace([point, surface(u + (top ? 0.054 : -0.054), v + 0.07), tip], 0.004, 0.001)
        if ((i + j) % 4 === 1) leaf(veins, point, tip, 0.02 + r() * 0.024, color(0x83975e))
      }
      const drop = surface(u - 0.031, 0.924)
      jewels.bead(drop, 0.022 + r() * 0.021, cream, 2, 1.14)
      veins.bead(drop, 0.015, gold, 4)
      if (i > 1 && i < 15) {
        const v = 0.42 + sin(i * 2.37) * 0.14
        const p = branch(v)
        flower(
          veins,
          r,
          p,
          V(s * 0.29, r() - 0.5, 1),
          0.065 + r() ** 2 * 0.124,
          [blush, cream, rose, cream][i % 4],
          i % 3 ? 1 : 2,
          5,
        )
      }
      for (let j = 0; j < 9; j++) {
        const p = surface(u + r() * 0.05, r() * 0.74 + 0.22)
        if (j % 2) jewels.bead(p, 0.009 + r() ** 2 * 0.039, jade, 2)
        else veins.bead(p, 0.004 + r() * 0.011, gold, 3)
      }
    }
    for (let i = 0; i < 96; i++)
      veins.bead(surface(i / 96, 0.975), 0.008 + (i % 3) * 0.003, cream, 3, 1, 5)
  }
  for (const s of [-1, 1]) {
    wing(s, true)
    wing(s, false)
    const tip = V(s * 0.56, 1.04, 0.25)
    veins.tube(
      [V(0.037 * s, 0.33, 0.06), V(0.16 * s, 0.64, 0.12), V(0.37 * s, 0.94, 0.19), tip],
      0.014,
      0.006,
      ink,
      3,
      25,
    )
    jewels.bead(tip, 0.044, blush, 2, 1.12)
    veins.bead(tip, 0.025, gold, 3)
    veins.bead(V(0.062 * s, 0.325, 0.126), 0.052, ink, 3)
  }
  for (let i = 0; i < 12; i++) {
    const p = V(0, 0.31 - i * 0.092, 0.118)
    const size = i < 4 ? 0.094 : 0.079 - (i - 4) * 0.007
    veins.bead(p, size, ink, 3, 1.35, 14)
    veins.bead(p.clone().add(V(0, -0.04, 0.009)), size, gold, 3, 0.21, 12)
    jewels.bead(p.clone().add(V(0, 0, size)), size * 0.55, jade, 2, 1.12)
  }
  insect.add(veins)
  insect.add(wings, true)
  insect.add(jewels, true).layers.set(1)
  function pose(t: number, opening: number) {
    insect.uniforms.bend.value = opening
    insect.body.position.set(0.115 * sin(t * 0.64), 1.84 + 0.091 * sin(1.7 * t), 0)
    insect.body.rotation.set(
      -0.17 + 0.086 * sin(t * 0.73),
      0.17 * sin(t * 0.62),
      0.084 * cos(t * 0.82),
    )
    insect.body.scale.setScalar(0.69 + 0.31 * opening)
    insect.sync()
  }
  return { ...insect, pose }
}
