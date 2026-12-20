import * as T from 'three'
import { sculpture, V, color, type Point, Surface, sin, cos } from '../scene/model'
import type { Stage } from '../scene/stage'
import { random } from '../scene/grove'
import { smooth } from '../films/timeline'
import { clearScenery } from '../films/routes'
import { courtyardObstacles, type SailPose } from '../films/sail'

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
  function pose(t: number, drift: number) {
    model.body.position.set(drift * 0.045 * sin(t * 0.45), drift * (0.003 + 0.022 * sin(t * 1.36)), 0)
    model.body.rotation.set(drift * 0.025 * cos(t), drift * 0.087 * sin(t * 0.39), drift * 0.021 * cos(t * 0.91))
  }
  return { ...model, pose }
}

export function fleet(world: Stage) {
  const twin = sculpture(world, 1)
  twin.add(paper(6))
  const r = random(528)
  const group = sculpture(world, 9)
  const mesh = new T.InstancedMesh(paper(3).geometry(), group.solid, 64)
  group.body.add(mesh)
  mesh.frustumCulled = false
  const ringGeo = new T.RingGeometry(0.84, 0.98, 32)
  ringGeo.rotateX(-Math.PI / 2)
  const beacons = new T.InstancedMesh(
    ringGeo,
    new T.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    12,
  )
  beacons.frustumCulled = false
  beacons.visible = false
  world.scene.add(beacons)
  const tintColor = new T.Color()
  const tmp = new T.Object3D()
  const flotilla = Array.from({ length: 32 }, (_, i) => {
    const side = i % 2 ? 1 : -1
    return {
      x: side * (0.57 + Math.floor((i % 8) / 2) * 1.46 + r() * 0.6),
      z: -7.1 + Math.floor(i / 8) * 3 + r() * 2.06,
      size: 0.12 + 0.16 * r(),
    }
  })
  return (p: number, time: number, reduced: boolean, film: number, cruise?: SailPose) => {
    let count = 0
    const s = cruise?.courtyardBlend ?? 0
    function place(x: number, z: number, size: number, phase: number, y = 0, fixedHeading?: number) {
      if (count >= 64) return
      const t = reduced ? 0 : time
      const wave = t * 0.8 + phase
      tmp.position.set(
        x + (fixedHeading === undefined ? sin(wave * 0.7) * 0.15 : 0),
        y + size * 0.04 * sin(wave * 2),
        z + (fixedHeading === undefined ? cos(wave) * 0.093 : 0),
      )
      tmp.rotation.set(
        0.057 * sin(wave),
        fixedHeading ?? phase + sin(wave * 0.6) * 0.31,
        0.058 * cos(wave),
      )
      tmp.scale.setScalar(size)
      tmp.updateMatrix()
      mesh.setMatrixAt(count++, tmp.matrix)
    }
    if (cruise && s > 0.001) {
      const cy = cruise.courtyard
      if (film === 0) {
        twin.body.visible = false
        for (const [i, item] of cy.night.notes.entries()) {
          if (!item.collected) place(item.x, item.z, 0.19 * s, i * 2.1)
        }
        if (cy.night.carrying) {
          place(cruise.x, cruise.z, 0.14 * s, 0.5, 0.17, cruise.heading)
        }
        if (cy.night.delivered >= 3 && cy.night.lockerVisited) {
          for (let i = 0; i < 10; i++) {
            const a = flotilla[i]
            place(1.75 + a.x * 0.25, -1.55 + (i % 4) * 0.45, 0.13 * s, i * 1.9)
          }
        }
      } else if (film === 1) {
        twin.body.visible = false
        const comp = cy.duet.companion
        place(comp.x, comp.z, 0.36 * s, -0.58, 0, comp.heading)
      } else {
        const ferry = cy.moving.twin
        twin.body.visible = ferry.state !== 'respawning'
        if (twin.body.visible) {
          const size = 0.29 * s
          twin.uniforms.bend.value = 0
          twin.body.scale.set(size, size * 0.88, size)
          twin.body.position.set(ferry.x, 0.015 * sin(time * 2.2), ferry.z)
          twin.body.rotation.set(0, ferry.heading, 0)
        }
        for (const [i, item] of cy.moving.deliveredBoats.entries()) {
          place(item.x, item.z, 0.22 * s, i * 1.7, 0, item.heading)
        }
      }
      const markers = cy.markers
      let bCount = 0
      for (const m of markers) {
        if (bCount >= 12) break
        const rad = m.radius * (0.88 + 0.18 * (reduced ? 0.5 : m.pulse)) * s
        tmp.position.set(m.x, 0.025, m.z)
        tmp.rotation.set(0, 0, 0)
        tmp.scale.setScalar(rad)
        tmp.updateMatrix()
        beacons.setMatrixAt(bCount, tmp.matrix)
        beacons.setColorAt(bCount, tintColor.setHex(m.tint))
        bCount++
      }
      beacons.visible = bCount > 0
      beacons.count = bCount
      if (bCount) {
        beacons.instanceMatrix.needsUpdate = true
        if (beacons.instanceColor) beacons.instanceColor.needsUpdate = true
      }
    } else {
      beacons.visible = false
      twin.body.visible = film === 2 && p > 5.29
      if (twin.body.visible) {
        const fold = smooth(5.31, 5.58, p)
        const launch = smooth(5.55, 5.77, p)
        const size = 0.32 * smooth(5.29, 5.53, p)
        twin.uniforms.bend.value = 1 - fold
        twin.body.scale.set(size, size * 0.86, size)
        twin.body.position.set(1.16 + 0.82 * launch, 0.81 * (1 - launch), 0.22 + 1.68 * launch)
        twin.body.rotation.set(0.62 * (1 - fold), -0.24 - 0.38 * launch, -0.11)
      }
      if (film === 1 && p > 2.83) {
        const reply = smooth(2.83, 3.1, p) * (1 - smooth(4.19, 4.36, p)) + smooth(4.88, 5.21, p)
        const x = 1.41 - 2.72 * smooth(2.85, 3.53, p) + 3.22 * smooth(4.36, 5.39, p)
        // Pass behind the first player when the two boats exchange sides.
        const crossing = smooth(2.73, 3.05, p) * (1 - smooth(3.41, 3.73, p))
        const home = smooth(5.69, 5.85, p)
        place(x, 1.42 - 1.13 * crossing + 0.39 * home, 0.35 * reply + 0.06 * home, -0.58)
      }
      if (film === 0 && p >= 5.69) {
        for (let i = 0; i < flotilla.length; i++) {
          const a = flotilla[i]
          const f = smooth(5.69 + i * 0.004, 5.85 + i * 0.004, p)
          place(0.46 + (a.x - 0.46) * f, 0.8 + (a.z - 0.8) * f, a.size * f, i * 2.37)
        }
      }
    }
    for (const [i, launch] of world.launches.entries()) {
      const age = Math.max(0, time - launch.born)
      const f = reduced ? 1 : smooth(0, 0.58, age)
      // Fan repeated taps out on the water without changing shared coordinates.
      let nearby = 0
      for (let j = 0; j < i; j++) {
        const other = world.launches[j]
        if (Math.hypot(launch.x - other.x, launch.z - other.z) < 0.65) nearby++
      }
      const angle = nearby * 2.4
      const radius = 0.59 * Math.sqrt(nearby) * f
      let [x, z] = clearScenery(film, p, launch.x + radius * cos(angle), launch.z + radius * sin(angle))
      if (s > 0.001) {
        for (const box of courtyardObstacles(film)) {
          const ax = box.rx + 0.34, az = box.rz + 0.34
          const dx = (x - box.x) / ax, dz = (z - box.z) / az
          const d = Math.hypot(dx, dz)
          if (d < 1) {
            const ux = d > 0.001 ? dx / d : 0
            const uz = d > 0.001 ? dz / d : 1
            x += (box.x + ux * ax - x) * s
            z += (box.z + uz * az - z) * s
          }
        }
      }
      const hero = world.u.boatPose.value
      const distance = Math.hypot((x - hero.x) * 0.55, z - hero.z)
      const clear = smooth(0.82 * hero.w, 0.82 * hero.w + 0.52, distance)
      const cover = world.u.shade.value * (1 - smooth(0, 0.5, hero.y))
      place(x, z, (0.13 + 0.026 * (i % 4)) * f * (1 - cover * (1 - clear)), -0.42 + i * 2.79)
    }
    mesh.visible = count > 0
    mesh.count = count
    if (count) mesh.instanceMatrix.needsUpdate = true
  }
}
