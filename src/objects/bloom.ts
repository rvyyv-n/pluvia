import * as T from 'three'
import { smooth } from '../films/timeline'
import { random } from '../scene/grove'
import { sculpture, Surface, V, sin, cos, tau } from '../scene/model'
import { cream, blush, rose, flower, petal } from './flowers'
import type { Stage } from '../scene/stage'

export function bloom(world: Stage) {
  const field = sculpture(world, 7)
  const r = random(310)
  const pieces = Array.from({ length: 225 }, (_, i) => {
    const a = i * 2.39996,
      d = (0.63 + Math.sqrt(i / 225) * 2.18) * (0.79 + r() * 0.37 + 0.1 * cos(5 * a))
    return { a, d, height: r(), tilt: r(), size: 0.079 + r() ** 1.45 * 0.183, spin: r() * tau }
  })
  const clusters = [cream, blush, rose, cream, blush].map((c, i) => {
    const flowerhead = new Surface()
    flower(flowerhead, r, V(), V(0, 1, 0), 1, c, i % 2 ? 1 : 2, 4)
    const mesh = new T.InstancedMesh(flowerhead.geometry(), field.solid, 45)
    mesh.frustumCulled = false
    field.body.add(mesh)
    return mesh
  })
  const bud = new Surface()
  petal(bud, V(-0.46, 0, 0), V(0, 1, 0), V(1, 0, 0), 1, 0.45, blush, 0.14, 15)
  const heart = new Surface()
  flower(heart, r, V(0, 0.054, 0), V(0, 1, 0.63), 0.56, cream, 3, 10)
  const center = field.add(heart)
  const last = sculpture(world, 8)
  const hero = last.add(bud)
  const tmp = new T.Object3D()
  function pose(t: number, fall: number, fold: number) {
    hero.visible = fold > 0 && fold < 1
    if (!field.body.visible && !hero.visible) return
    for (let i = 0; i < pieces.length; i++) {
      const { a, d, height, tilt, size, spin } = pieces[i]
      const fly = Math.min(1, fall * (0.77 + height * 0.85))
      const angle = a + 0.035 * sin(t * 0.5 + d) + fly * 0.42 + fold * 1.65
      const radius = d * (1 - fold * 0.83)
      const y =
        0.032 +
        0.021 * sin(t + d * 5) +
        fly * (1.74 + 1.21 * sin(a) + 0.27 * height) +
        fold * (1 - d * 0.24) * 0.46
      tmp.position.set(
        cos(angle) * radius * (1 - fly * 0.17),
        y,
        sin(angle) * radius * 0.7 * (1 - fly * 0.82),
      )
      tmp.rotation.set(
        0.07 + 0.49 * tilt + fly * spin + fold * 2,
        spin + t * 0.094,
        tilt * 0.54 - 0.27 + fly * 5,
      )
      tmp.scale.setScalar(size * (1 - 0.51 * fly) * Math.max(0, 1 - fold * (1.2 + height)))
      tmp.updateMatrix()
      clusters[i % 5].setMatrixAt(Math.floor(i / 5), tmp.matrix)
    }
    for (const mesh of clusters) mesh.instanceMatrix.needsUpdate = true
    center.scale.setScalar(1 - fall)
    last.uniforms.bend.value = smooth(0.45, 0.86, fold)
    hero.position.set(0, 0.12 + 0.15 * sin(fold * Math.PI), 0)
    hero.rotation.set(0.6 * fold, (1 - fold) * 3.1, 0.13 * fold)
    hero.scale.setScalar(smooth(0, 0.39, fold) * 0.64 * (1 - smooth(0.62, 0.87, fold)))
    field.sync()
  }
  return { ...field, pose }
}
