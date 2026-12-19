import * as T from 'three'
import type { Stage } from './stage'
import { random } from './grove'
import { sculpture, color, Surface, V, sin, cos, tau } from './model'
import { leaf, flower, petal, rose, cream, blush } from './flowers'
import vertexShader from './mist.vert?raw'
import fragmentShader from './mist.frag?raw'
import rain from './rain.glsl?raw'
import rings from './rings.vert?raw'
import slopes from './rings.frag?raw'

export function atmosphere(world: Stage) {
  const r = random(921)
  const fringe = sculpture(world, 2)
  const bank = new Surface()
  for (let i = 0; i < 45; i++) {
    const x = (r() - 0.5) * 13,
      z = r() * 8 - 5
    if (Math.abs(x) < 2.72 && z > -2) continue
    const center = V(x, 0.012, z)
    const size = 0.14 + r() * 0.42
    const start = tau * r()
    bank.grid(30, 5, color(i % 2 ? 0x345b4c : 0x507354), 2, (u, v) => {
      const a = start + u * 6.01,
        d = v * size * (0.94 + 0.06 * sin(8 * a))
      return V(d * cos(a), 0.04 * v ** 4 * (1 + sin(6 * a) * 0.4), d * sin(a)).add(center)
    })
    if (i % 3 === 0)
      flower(bank, r, center.add(V(0, 0.07, 0)), V(0.2, 0.87, 0.12), 0.23, blush, 3, 4)
  }
  for (let i = 0; i < 180; i++) {
    const x = (r() - 0.5) * 10,
      z = r() * 8 - 4.5
    if (Math.abs(x) < 1.43 && Math.abs(z) < 0.9) continue
    const a = r() * tau
    petal(
      bank,
      V(x, 0.012, z),
      V(0, 1, 0),
      V(sin(a), 0, cos(a)),
      0.048 + r() ** 2 * 0.13,
      0.57,
      [blush, cream, rose][i % 3],
      r() * 0.1,
      5,
    )
  }
  fringe.add(bank)
  const trees = new Surface()
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const root = V(s * (5 + r() * 2), 3.72 + r(), -3.1 - r() * 3.2)
      const end = V(s * (2.36 + r() * 2.89), 1.55 + r() * 2.4, root.z + 0.2)
      const mid = root.clone().lerp(end, 0.6)
      mid.y += r() * 0.54
      trees.tube([root, mid, end], 0.064, 0.009, color(0x49362c))
      for (let j = 0; j < 14; j++) {
        const p = mid.clone().lerp(end, r())
        const q = p.clone().add(V(r() - 0.5, r() - 0.61, r() - 0.5))
        trees.tube([p, q], 0.013, 0.004, color(0x483c34), 0, 3)
        leaf(trees, p, q, 0.09, color(0x6e905e))
        if (r() < 0.71)
          flower(trees, r, q, V(0.1, r() - 0.36, 1), 0.06 + r() * 0.134, j % 2 ? rose : blush, 1, 4)
      }
    }
    for (let i = 0; i < 24; i++) {
      const base = V(s * (1.84 + r() * 0.96), 0, 2.4 + r() * 1.2)
      const target = base.clone().add(V(r() - 0.64, r() * 0.88 + 0.1, -0.24))
      leaf(trees, base, target, 0.07 + r() * 0.17, color(i % 2 ? 0x395d38 : 0x5c8041))
      if (i % 3 === 0)
        flower(trees, r, target, V(0.23, 0.47, 1), 0.102 + r() * 0.16, i % 2 ? blush : cream, 2, 4)
    }
  }
  const canopy = fringe.add(trees)
  canopy.layers.set(1)
  const moss = new Surface()
  for (let i = 0; i < 34; i++) {
    const center = V((r() > 0.5 ? -1 : 1) * (2.04 + r() * 2.51), -0.026, r() * 5.5 - 3)
    const size = 0.046 + r() * 0.19
    for (let j = 0; j < 19; j++) {
      const a = r() * tau,
        d = r() * size * 1.4
      const p = V(cos(a) * d, 0, sin(a) * d).add(center)
      moss.bead(p, size * (0.35 + r() * 0.49), color(j % 3 ? 0x637b37 : 0x96a342), 5, 0.73, 5)
    }
  }
  const velvet = fringe.add(moss)
  const drifting = new Surface()
  const anchors: number[] = []
  for (let i = 0; i < 65; i++) {
    const x = (r() - 0.5) * 12,
      z = r() * 9 - 5.6
    const p = V(x, r() * 5.3, z)
    for (let j = 0; j < 49; j++) anchors.push(...p.toArray())
    petal(
      drifting,
      p,
      V(0, 1, 0),
      V(1, 0, 0),
      0.045 + r() ** 2 * 0.154,
      0.53,
      i % 3 ? blush : cream,
      0.38,
      6,
    )
  }
  const petals = sculpture(world, 3).add(drifting)
  petals.geometry.setAttribute('anchor', new T.Float32BufferAttribute(anchors, 3))
  const geometry = new T.InstancedBufferGeometry()
  const quad = new T.PlaneGeometry(2, 2)
  geometry.index = quad.index
  geometry.attributes = quad.attributes
  const seeds = []
  const drops = 3100
  for (let i = 0; i < drops + 600; i++) seeds.push(r(), r(), r(), r())
  geometry.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seeds), 4))
  const mist = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms: world.u,
      defines: { DROPS: drops },
      vertexShader: rain + vertexShader,
      fragmentShader,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
    }),
  )
  mist.frustumCulled = false
  world.weather.add(mist)
  const waves = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms: world.u,
      defines: { DROPS: drops },
      vertexShader: rain + rings,
      fragmentShader: slopes,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
    }),
  )
  waves.frustumCulled = false
  world.rings.add(waves)
  return () => {
    canopy.visible = world.u.night.value < 0.99
    velvet.visible = world.u.dusk.value >= 0.05
  }
}
