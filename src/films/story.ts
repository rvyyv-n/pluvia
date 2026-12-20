import * as T from 'three'
import { boat, fleet } from '../objects/boat'
import { koi } from '../objects/koi'
import { chrysalis } from '../objects/chrysalis'
import { glasswing } from '../objects/glasswing'
import { bloom } from '../objects/bloom'
import { random } from '../scene/grove'
import { frame, lockerEntrance, nightCycle, smooth } from './timeline'
import { sculpture, Surface, V, sin, cos, tau, color, type Sculpture } from '../scene/model'
import { petal } from '../objects/flowers'
import type { Stage } from '../scene/stage'
import { workshop, interval } from '../objects/props'
import { nightProps } from '../objects/night'
import { movingProps } from '../objects/moving'
import { musicProps } from '../objects/music'
import { route } from './routes'
import { SAIL_BOAT_SCALE, type SailPose } from './sail'

function fragments(world: Stage, forms: Sculpture[]) {
  const r = random(621)
  const drift = sculpture(world)
  const beads = new Surface(),
    petals = new Surface()
  beads.bead(V(), 1, color(0xb4e9dd), 2, 1.12, 7)
  petal(petals, V(), V(0, 1, 0), V(1, 0, 0), 1, 0.53, undefined, 0.29, 5)
  const drops = new T.InstancedMesh(beads.geometry(), drift.clear, 600)
  const flakes = new T.InstancedMesh(petals.geometry(), drift.solid, 120)
  drops.frustumCulled = flakes.frustumCulled = false
  drift.shell.add(drops)
  drift.body.add(flakes)
  const tmp = new T.Object3D()
  const points = forms.map((form, i) => {
    const geometry = ((form.shell.children[0] ?? form.body.children[0]) as T.Mesh).geometry
    return Array.from({ length: 720 }, (_, j) => {
      if (!geometry)
        return V(2.42 * cos(j * 2.4) * r(), 0.14 + r() * 0.85, 1.76 * sin(j * 2.4) * r())
      const attr = geometry.getAttribute('position')
      const p = V().fromBufferAttribute(attr, Math.floor(r() * attr.count))
      if (i === 3) p.z *= 0.65
      return p
    })
  })
  const seeds = points[0].map(() => [r() * tau, r(), r(), r()])
  const a = V(),
    b = V()
  return (from: number, to: number, f: number, t: number) => {
    const visible = f > 0.006 && f < 0.994
    drift.body.visible = drift.shell.visible = visible
    if (!visible) return
    forms[from].body.updateMatrixWorld()
    forms[to].body.updateMatrixWorld()
    for (let i = 0; i < 720; i++) {
      const [angle, h, size, speed] = seeds[i]
      const g = smooth(speed * 0.26, 0.71 + speed * 0.29, f)
      const arc = sin(g * Math.PI)
      const phase = angle + g * (3 + h * 3) + t * 0.28
      a.copy(points[from][i]).applyMatrix4(forms[from].body.matrixWorld)
      b.copy(points[to][i]).applyMatrix4(forms[to].body.matrixWorld)
      tmp.position.lerpVectors(a, b, g)
      const spread = from === 2 ? 0.48 : from === 1 ? 0.52 : 1
      tmp.position.x += arc * cos(phase) * (0.3 + h) * spread
      tmp.position.y += arc * (0.14 + h * 0.97 + 0.68 * sin(phase)) * (from === 2 ? 0.2 : 1)
      tmp.position.z += arc * sin(phase) * 1.24
      tmp.rotation.set(angle + g * 7, h + g * 5, phase)
      const radius = i < 600 ? 0.011 + size ** 3 * 0.081 : 0.075 + 0.136 * size
      tmp.scale.setScalar(
        arc * radius * (from === 4 ? 0.33 : from === 2 ? 0.52 : from === 3 ? 0.69 : 1),
      )
      tmp.updateMatrix()
      if (i < 600) drops.setMatrixAt(i, tmp.matrix)
      else flakes.setMatrixAt(i - 600, tmp.matrix)
    }
    drops.instanceMatrix.needsUpdate = flakes.instanceMatrix.needsUpdate = true
  }
}

export function story(world: Stage) {
  const vessel = boat(world),
    fish = koi(world),
    pod = chrysalis(world),
    wings = glasswing(world),
    garden = bloom(world)
  const forms = [vessel, fish, pod, wings, garden]
  const sail = fleet(world)
  const tools = workshop(world)
  const sets = [nightProps(world, tools), musicProps(world, tools), movingProps(world, tools)]
  const mark: number[] = []
  const transition = fragments(world, forms)
  const views = [
    V(0, 0.76, 0),
    V(0.54, 1.34, 0.12),
    V(0.34, 1.61, -0.86),
    V(0.72, 1.82, 0.51),
    V(3.33, 0.36, -1.41),
  ]
  const doorway = V(0.28, 1.02, 0.87),
    retirement = V(0.51, 1.44, 1.21)
  const opening = V(-0.92, 1.01, 3.42)
  const ending = V(1.95, 0.38, 3.4)
  const sailingView = V(2.05, 0.28, 2.6)
  return (playhead: number, t: number, reduced: boolean, film: number, cruise?: SailPose) => {
    const s = cruise?.blend ?? 0
    for (let i = 0; i < sets.length; i++) sets[i](film === i ? playhead : 0, film === i ? cruise : undefined, t)
    // Only the child's drawings come to life in the original glass cycle.
    const position = film === 0 ? nightCycle(playhead) : 0
    const { from, to, blend: f } = frame(position)
    // The pod stays intact until the folded wings have broken through.
    const outgoing =
      from === 2 ? smooth(0.33, 0.7, f) : from === 1 ? smooth(0.19, 0.69, f) : smooth(0.04, 0.66, f)
    const incoming =
      1 -
      (from === 2
        ? smooth(0.18, 0.56, f)
        : from === 3
          ? smooth(0.21, 0.65, f)
          : smooth(0.35, 0.96, f))
    for (let i = 0; i < forms.length; i++) {
      const m = forms[i]
      let loss = i === from ? outgoing : i === to ? incoming : 1
      if (s > 0.001) loss = i === 0 ? loss * (1 - s) : Math.min(1, loss + s)
      m.uniforms.loss.value = loss
      m.body.visible = m.shell.visible = loss < 1
    }
    const loss = vessel.uniforms.loss
    if (film === 0) loss.value = Math.max(loss.value, interval(playhead, 4.68, lockerEntrance, 5.38, 5.52) * (1 - s))
    if (film === 2) {
      loss.value = Math.max(
        interval(playhead, 1.06, 1.32, 2.42, 2.71),
        interval(playhead, 3, 3.16, 3.44, 3.62),
      ) * (1 - s)
    }
    vessel.body.visible = vessel.shell.visible = loss.value < 1
    world.u.shade.value = 1 - loss.value
    const crease = film === 2
      ? (interval(playhead, 3.16, 3.44, 3.7, 4.1) + 0.45 * interval(playhead, 4.84, 5.01, 5.04, 5.22)) * (1 - s)
      : 0
    vessel.uniforms.bend.value = crease
    route(film, playhead, mark)
    let [x, y, z, size, turn] = mark
    let roll = 0
    let pitch = 0
    if (cruise && s > 0.001) {
      const baseTurn = ((turn + Math.PI) % tau + tau) % tau - Math.PI
      let delta = (cruise.heading - baseTurn + Math.PI) % tau
      if (delta < 0) delta += tau
      delta -= Math.PI
      x += (cruise.x - x) * s
      y *= 1 - s
      z += (cruise.z - z) * s
      size += (SAIL_BOAT_SCALE - size) * s
      turn = baseTurn + delta * s
      roll = cruise.bank * s
      pitch = cruise.pitch * s
    }
    vessel.pose(t, reduced ? 0 : 1 - smooth(0, 0.2, y))
    vessel.body.position.x += x
    vessel.body.position.y += y
    vessel.body.position.z += z
    vessel.body.rotation.y += turn
    vessel.body.rotation.x += crease * 0.74 + roll
    vessel.body.rotation.z += pitch
    vessel.body.scale.setScalar(size)
    world.u.boatPose.value.set(x, y, z, size)
    sail(playhead, t, reduced, film, cruise)
    vessel.sync()
    fish.pose(t, from === 1 ? smooth(0, 0.54, f) : 0)
    pod.pose(t, from === 2 ? smooth(0.01, 0.5, f) : 0)
    wings.pose(t, to === 3 ? smooth(0.35, 0.99, f) : 1)
    garden.pose(t, from === 3 ? 1 - smooth(0.27, 1, f) : 0, from === 4 ? f : 0)
    const age = t - world.u.touch.value
    const lift = age < 1.5 ? sin((age / 1.5) * Math.PI) ** 2 : 0
    garden.body.rotation.y = lift * 0.21
    if (lift > 0) {
      vessel.body.rotation.z += 0.08 * lift * sin(age * 7) * (1 - smooth(0, 0.2, y))
      fish.body.rotation.z -= 0.23 * lift
      fish.body.position.y += 0.23 * lift
      pod.body.rotation.z += 0.13 * lift * sin(age * 6)
      wings.uniforms.bend.value *= 1 - 0.38 * lift * (1 - cos(age * 15))
      for (const form of forms) form.sync()
    }
    transition(from, to, f, t)
    world.framing.lerpVectors(views[from], views[to], from === 3 ? smooth(0.25, 1, f) : f)
    if (from === 2) world.framing.z += 0.82 * sin(Math.PI * f)
    if (from === 3) world.framing.z += 0.91 * sin(Math.PI * f)
    if (film === 0) {
      world.framing.lerp(doorway, 1 - smooth(1.08, 1.7, playhead))
      world.framing.lerp(retirement, smooth(4.62, 5, playhead))
    } else if (film === 1) {
      world.framing.set(1.41 + 0.35 * sin(playhead * 3), 0.7, 1.7)
    } else {
      world.framing.set(0.7, 1.08, 1.02)
    }
    const intro = 1 - smooth(0, 0.81, playhead)
    const home = smooth(5.52, 5.98, playhead)
    world.u.wide.value = Math.max(intro + home, s)
    world.u.home.value = Math.max(home, s)
    world.framing.lerp(opening, intro).lerp(ending, home)
    if (cruise && s > 0.001) {
      world.framing.lerp(sailingView, s)
      world.track.set(cruise.x, cruise.z, s)
    } else {
      world.track.set(0, 0, 0)
    }
  }
}
