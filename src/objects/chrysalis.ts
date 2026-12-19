import { sculpture, Surface, V, color, sin, cos, PI, tau } from '../scene/model'
import type { Stage } from '../scene/stage'
import { random } from '../scene/grove'
import { gold, cream, flower, blush } from './flowers'

export function chrysalis(world: Stage) {
  const pod = sculpture(world, 5)
  const shell = new Surface(),
    bands = new Surface(),
    fractures = new Surface()
  const r = random(621),
    aqua = color(0xabead9)
  function skin(u: number, v: number) {
    const a = u * tau + 0.6 * sin(v * 4)
    const ribs = 1 + 0.075 * cos(8 * a - v * 6) + 0.026 * sin(v * 35)
    const radius = (sin(v * PI) ** 0.6 * (0.6 - 0.19 * v) + v ** 8 * 0.037) * ribs
    return V(cos(a) * radius + 0.085 * sin(6 * v), v * 2.63 - 1.32, sin(a) * radius)
  }
  shell.grid(72, 74, aqua, 6, skin)
  for (let i = 0; i < 8; i++) {
    const path = Array.from({ length: 44 }, (_, j) =>
      skin(i / 8 + 0.092 * sin((j / 43) * PI), j / 43),
    )
    shell.tube(path, 0.027, 0.018, blush, 2, 45)
    bands.tube(path, 0.008, 0.004, gold, 3, 45)
    for (let j = 1; j < 16; j++) shell.bead(path[j * 2], r() * 0.032, aqua, 2)
    let u = r()
    const line = []
    for (let j = 0; j < 16; j++) {
      u += r() * 0.058 - 0.029
      const p = skin(u, (j + 1) / 17)
      line.push(p)
      if (j % 3 === 1)
        fractures.tube(
          [p, skin(u + 0.068, (j + 0.6) / 17), skin(u + 0.09, (j + 0.24) / 17)],
          0.009,
          0.001,
          cream,
          4,
          5,
        )
    }
    fractures.tube(line, 0.003, 0.016, cream, 4, 35)
  }
  for (const v of [0.08, 0.16, 0.22, 0.81, 0.88, 0.94]) {
    const path = Array.from({ length: 42 }, (_, i) =>
      skin(i / 41, v + 0.024 * cos((i / 41) * tau * 4)),
    )
    bands.tube(path, 0.012, 0.012, gold, 3, 48)
    for (let i = 0; i < 20; i++) bands.bead(path[i * 2], 0.008 + r() ** 2 * 0.023, gold, 3)
  }
  bands.tube(
    [V(-0.024, 1.27, 0), V(0.04, 1.69, 0), V(-0.15, 2.41, 0), V(0.06, 6, 0)],
    0.009,
    0.003,
    gold,
    3,
    46,
  )
  bands.bead(V(0, 1.33, 0), 0.072, gold, 3, 1.53)
  shell.bead(V(0, -1.38, 0), 0.07, aqua, 2, 1.55, 18)
  for (let i = 0; i < 24; i++) {
    const p = skin(i * 0.32, 0.18 + i * 0.024).multiplyScalar(0.58)
    flower(bands, r, p, V(p.x, 0.3, p.z + 0.1), r() * 0.135 + 0.09, i % 3 ? blush : cream, 1, 5)
  }
  bands.bead(V(), 0.271, gold, 4, 1.5, 24)
  pod.add(bands)
  const cracks = pod.add(fractures)
  pod.add(shell, true)
  function pose(t: number, split: number) {
    pod.uniforms.bend.value = split
    pod.body.position.set(0.05 * sin(t * 0.7), 1.73 + 0.059 * cos(t * 0.83), 0)
    pod.body.rotation.set(0.11, 0.28 * sin(t * 0.42) + t * 0.12, 0.085 * sin(t * 0.7))
    cracks.geometry.setDrawRange(0, Math.floor((split * cracks.geometry.index!.count) / 3) * 3)
    pod.sync()
  }
  return { ...pod, pose }
}
