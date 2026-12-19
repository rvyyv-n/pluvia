import * as T from 'three'
import { sculpture, V, color, type Point, Surface, sin, cos } from '../scene/model'
import type { Stage } from '../scene/stage'
import { random } from '../scene/grove'
import { smooth } from '../films/timeline'

// Each fold has its own normals and a thin unprinted edge.
export function paper(steps: number) {
  const sheet = new Surface()
  function fold(a: Point, b: Point, c: Point, shade: number) {
    const ab = b.clone().sub(a),
      ac = c.clone().sub(a)
    const normal = ab.clone().cross(ac).normalize()
    const tint = color(shade)
    for (let j = 0, k = sheet.length; j <= steps; j++) {
      for (let i = 0; i <= steps - j; i++, k++) {
        const u = i / steps,
          v = j / steps
        const p = a.clone().addScaledVector(ab, u).addScaledVector(ac, v)
        const bow = sin(u * Math.PI) * sin(v * Math.PI) * sin((u + v) * Math.PI)
        sheet.vertex(p.addScaledVector(normal, bow * 0.044), tint, u, v, 8)
        if (i + j < steps) {
          const next = k + steps - j + 1
          sheet.faces.push(k, k + 1, next)
          if (i + j < steps - 1) sheet.faces.push(k + 1, next + 1, next)
        }
      }
    }
  }
  const peak = V(-0.09, 1.77, 0)
  for (const s of [-1, 1]) {
    const foot = V(0, 0.19, 0.53 * s)
    const middle = V(0, 0.64, 0.82 * s)
    const keel = V(0, -0.055, 0.49 * s)
    for (const side of [-1, 1]) {
      const tip = V(side * 2.28, 1.05, 0)
      const corner = V(side * 1.17, -0.055, 0.36 * s)
      const base = V(side * 1.47, 0.21, 0)
      fold(peak, foot, base, side === 1 ? 0xffe3ac : 0xc2b8aa)
      fold(tip, corner, middle, side === s ? 0xffefce : 0xe8d5bc)
      fold(corner, keel, middle, 0xb5a490)
      fold(tip, base, corner, 0x64554e)
      fold(tip, middle, base, 0xab9785)
      fold(base, middle, foot, 0x927c68)
    }
  }
  return sheet
}

export function boat(world: Stage) {
  const model = sculpture(world, 1)
  model.add(paper(12))
  function pose(t: number) {
    model.body.position.set(0.045 * sin(t * 0.45), 0.003 + 0.022 * sin(t * 1.36), 0)
    model.body.rotation.set(0.025 * cos(t), -0.38 + 0.087 * sin(t * 0.39), 0.021 * cos(t * 0.91))
    model.sync()
  }
  return { ...model, pose }
}

export function fleet(world: Stage) {
  const r = random(528)
  const group = sculpture(world, 9)
  const mesh = new T.InstancedMesh(paper(3).geometry(), group.solid, 48)
  group.body.add(mesh)
  mesh.frustumCulled = false
  const tmp = new T.Object3D()
  const flotilla = Array.from({ length: 32 }, (_, i) => {
    const side = i % 2 ? 1 : -1
    return {
      x: side * (0.57 + Math.floor((i % 8) / 2) * 1.46 + r() * 0.6),
      z: -7.1 + Math.floor(i / 8) * 3 + r() * 2.06,
      size: 0.12 + 0.16 * r(),
    }
  })
  return (p: number, time: number, reduced: boolean, film: number) => {
    let count = 0
    function place(x: number, z: number, size: number, phase: number) {
      const t = reduced ? 0 : time
      const wave = t * 0.8 + phase
      tmp.position.set(
        x + sin(wave * 0.7) * 0.15,
        size * 0.04 * sin(wave * 2),
        z + cos(wave) * 0.093,
      )
      tmp.rotation.set(0.057 * sin(wave), phase + sin(wave * 0.6) * 0.31, 0.058 * cos(wave))
      tmp.scale.setScalar(size)
      tmp.updateMatrix()
      mesh.setMatrixAt(count++, tmp.matrix)
    }
    if (film === 1 && p > 1.53 && p < 5.47) {
      const reply = smooth(1.53, 1.95, p) * (1 - smooth(4.19, 4.36, p)) + smooth(4.88, 5.21, p)
      const x = 1.41 - 2.72 * smooth(2.85, 3.53, p) + 3.22 * smooth(4.36, 5.39, p)
      // Pass behind the first player when the two boats exchange sides.
      const crossing = smooth(2.73, 3.05, p) * (1 - smooth(3.41, 3.73, p))
      place(x, 1.5 - 1.04 * crossing, 0.35 * reply, -0.58)
    }
    if (p >= 5.47) {
      const n = film === 0 ? 32 : 1
      for (let i = 0; i < n; i++) {
        const a = flotilla[i]
        const f = smooth(5.47 + i * 0.009, 5.71 + i * 0.009, p)
        if (n === 1) place(1.91, 1.5 + 0.27 * f, film === 1 ? 0.35 + 0.06 * f : 0.41 * f, -0.58)
        else place(a.x * (2 - f), a.z, a.size * f, i * 2.37)
      }
    }
    for (const [i, launch] of world.launches.entries()) {
      const age = Math.max(0, time - launch.born)
      const f = reduced ? 1 : smooth(0, 0.58, age)
      place(launch.x, launch.z, (0.13 + 0.026 * (i % 4)) * f, -0.42 + i * 2.79)
    }
    mesh.visible = count > 0
    mesh.count = count
    if (count) mesh.instanceMatrix.needsUpdate = true
  }
}
