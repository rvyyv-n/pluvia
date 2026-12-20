import * as T from 'three'
import type { Stage } from './stage'
import { random } from './grove'
import { sculpture, color, Surface, V, sin, cos, tau } from './model'
import { flower, petal, rose, cream, blush } from '../objects/flowers'
import vertexShader from './shaders/mist.vert?raw'
import fragmentShader from './shaders/mist.frag?raw'
import rain from './shaders/rain.glsl?raw'
import rings from './shaders/rings.vert?raw'
import slopes from './shaders/rings.frag?raw'

export function atmosphere(world: Stage) {
  const r = random(921)
  const fringe = sculpture(world, 2)
  const bank = new Surface()
  for (let i = 0; i < 45; i++) {
    const x = (r() - 0.5) * 13,
      z = r() * 8 - 5
    if (Math.abs(x) < 4.5) continue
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
  for (let i = 0; i < 54; i++) {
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
}
