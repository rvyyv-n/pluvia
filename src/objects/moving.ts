import type { Stage } from '../scene/stage'
import type { SailPose } from '../films/sail'
import { smooth } from '../films/timeline'
import { group, rise, interval, type Workshop } from './props'

export function movingProps(world: Stage, { box, oval, label }: Workshop) {
  const cartons = group(world.scene, -0.45, 0, -0.47)
  const kraft = 0xbb7640,
    tape = 0xd7a85b
  const packageBox = group(cartons, -0.59, 0, -0.36)
  box(packageBox, kraft, 0, 0.68, 0, 1.58, 1.36, 1.36)
  box(packageBox, tape, 0, 0.73, 0, 0.26, 1.29, 1.38)
  box(packageBox, 0x92522c, 0, 1.36, 0, 0.014, 0.024, 1.34)
  label(packageBox, 'BOOKS', 0.12, 0.62, 0.699, 0.98).rotation.z = -0.065
  packageBox.rotation.y = 0.38
  const smaller = packageBox.clone()
  smaller.position.y = 1.36
  smaller.scale.setScalar(0.83)
  smaller.rotation.y = -0.15
  cartons.add(smaller)

  const parcel = group(cartons, 0.58, 0, 0.5)
  parcel.rotation.y = -0.29
  for (const side of [-1, 1]) {
    box(parcel, kraft, 0, 0.7, 0.76 * side, 1.88, 1.4, 0.048)
    box(parcel, 0x9a582c, 0.91 * side, 0.7, 0, 0.048, 1.4, 1.52)
  }
  box(parcel, 0x644128, 0, 0.1, 0, 1.8, 0.12, 1.51)
  label(parcel, 'KITCHEN', 0, 0.63, 0.79, 1.23).rotation.z = 0.044
  label(parcel, '11', 0.62, 1.14, 0.79, 0.43)
  const flaps = [-1, 1].map((side) => {
    const flap = group(parcel, 0, 1.4, side * 0.76)
    box(flap, 0xca8750, 0, 0, -side * 0.38, 1.87, 0.04, 0.76)
    box(flap, tape, 0, 0.023, -side * 0.38, 1.85, 0.012, 0.19)
    return flap
  })
  function teddy(parent: typeof parcel, blue: boolean) {
    const bear = group(parent)
    const fur = 0xb96e34,
      cream = 0xf6cf8a,
      eye = 0x281820
    oval(bear, fur, 0, 0, 0, 0.43, 0.56, 0.34)
    oval(bear, fur, 0, 0.58, 0, 0.52, 0.44, 0.4)
    oval(bear, cream, 0, 0.48, 0.33, 0.255, 0.178, 0.12)
    oval(bear, eye, 0, 0.55, 0.44, 0.079, 0.052, 0.045)
    for (const side of [-1, 1]) {
      oval(bear, fur, 0.394 * side, 0.87, 0, 0.185, 0.19, 0.132)
      oval(bear, cream, 0.394 * side, 0.875, 0.083, 0.123, 0.124, 0.06)
      oval(bear, eye, 0.196 * side, 0.67, 0.37, 0.045, 0.055, 0.034)
      oval(bear, 0xfff2db, 0.196 * side - 0.01, 0.69, 0.397, 0.012, 0.012, 0.008)
      oval(bear, eye, 0.034 * side, 0.442, 0.45, 0.044, 0.01, 0.009).rotation.z = side * 0.34
      oval(bear, fur, 0.27 * side, -0.34, 0.24, 0.198, 0.206, 0.28).rotation.x = 0.26
      oval(bear, cream, 0.27 * side, -0.33, 0.486, 0.132, 0.138, 0.052).rotation.x = -0.15
      oval(bear, fur, 0.45 * side, 0.065, 0.1, 0.15, 0.38, 0.2).rotation.z = side * 0.79
    }
    box(bear, blue ? 0x17619d : 0xad3931, 0, 0.19, 0.15, 0.62, 0.104, 0.39, 0.05)
    oval(bear, blue ? 0x207bb7 : 0xb42d26, 0.1, 0.19, 0.359, 0.115, 0.091, 0.084)
    box(bear, blue ? 0x2e9ed6 : 0xc44332, 0.13, 0.04, 0.36, 0.13, blue ? 0.63 : 0.38, 0.09).rotation.z = 0.28
    bear.rotation.z = blue ? 0.18 : -0.13
    return bear
  }
  const bear = teddy(parcel, false)
  const steps = group(world.scene, 0, 0, -1.36)
  steps.rotation.y = -0.21
  for (let i = 0; i < 3; i++) {
    const step = group(steps, 0, i * 0.34, -i * 0.81)
    box(step, 0x835844, 0, 0.15, 0, 4.16, 0.36, 0.89, 0.044)
    box(step, 0xc68e67, 0, 0.3, 0, 4.24, 0.091, 0.94)
    for (let j = -2; j < 3; j++)
      box(step, 0x593b32, j * 0.88 + 0.19 * (i % 2), 0.155, 0.45, 0.018, 0.27, 0.016, 0)
  }
  const visitor = teddy(steps, true)
  const memory = teddy(steps, false)
  const plant = group(steps, 1.62, 1, -1.67)
  oval(plant, 0xa4482c, 0, 0.27, 0, 0.36, 0.37, 0.36)
  box(plant, 0xcf7545, 0, 0.53, 0, 0.66, 0.13, 0.66, 0.065)
  for (let i = 0; i < 9; i++) {
    const leaf = group(plant, 0, 0.53, 0)
    leaf.rotation.y = i * 2.4
    oval(
      leaf,
      i % 2 ? 0x49724b : 0x95a644,
      0.2,
      0.24,
      0,
      0.116,
      0.16 + i * 0.029,
      0.06,
    ).rotation.z = -0.8
  }
  return (p: number, cruise?: SailPose) => {
    const s = cruise?.courtyardBlend ?? 0
    if (cruise && s > 0.001) {
      rise(cartons, s, 3)
      cartons.position.x = 2.05
      cartons.position.z = -1.6
      cartons.rotation.y = -0.42
      cartons.scale.setScalar(0.68)
      flaps[0].rotation.x = -2.15
      flaps[1].rotation.x = 2.98
      bear.position.y = 1.42
      rise(steps, s, 2.4)
      steps.position.x = -2.05
      steps.position.z = -1.65
      steps.rotation.y = 0.28
      steps.scale.setScalar(0.68)
      visitor.visible = true
      visitor.scale.setScalar(0.78)
      visitor.position.set(-0.98, 0.35 + 0.78 * 0.56, 0)
      visitor.rotation.y = 0.52
      memory.visible = false
      return
    }
    cartons.position.z = -0.47
    cartons.scale.setScalar(1)
    steps.position.x = 0
    steps.position.z = -1.36
    steps.rotation.y = -0.21
    steps.scale.setScalar(1)
    const first = interval(p, 0.34, 0.63, 1.09, 1.39)
    const unpack = interval(p, 3.12, 3.37, 3.65, 3.99)
    const opening = first + unpack * smooth(3.25, 3.48, p)
    rise(cartons, first + unpack, 3)
    cartons.rotation.y = -0.17 * first + 0.42 * unpack
    cartons.position.x = -0.45 - 0.2 * unpack
    flaps[0].rotation.x = -2.15 * opening
    flaps[1].rotation.x = 2.98 * opening
    bear.position.y = 0.16 + 1.26 * first
    rise(steps, interval(p, 1.14, 1.42, 3.02, 3.2) + interval(p, 4.11, 4.36, 5.02, 5.3), 2.4)
    const past = interval(p, 2.13, 2.27, 3.02, 3.18)
    const child = 0.78 * (1 - interval(p, 2, 2.13, 3.2, 3.4)) * (1 - smooth(4.65, 4.81, p))
    visitor.visible = child > 0
    visitor.scale.setScalar(child)
    visitor.position.set(-0.98, 0.35 + child * 0.56, 0)
    visitor.rotation.y = 0.52
    memory.visible = past > 0
    memory.scale.setScalar(0.87 * past)
    memory.position.set(-0.98, 0.35 + past * 0.49, 0)
    memory.rotation.y = 0.52
  }
}
