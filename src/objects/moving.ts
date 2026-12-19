import type { Stage } from '../scene/stage'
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
  const bear = group(parcel)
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
    oval(bear, fur, 0.45 * side, 0.065, 0.1, 0.15, 0.38, 0.2).rotation.z = side * 0.79
  }
  box(bear, 0xad3931, 0, 0.19, 0.15, 0.62, 0.104, 0.39, 0.05)
  box(bear, 0xc44332, 0.13, 0.04, 0.36, 0.13, 0.38, 0.09).rotation.z = 0.28
  bear.rotation.z = -0.13

  const steps = group(world.scene, 0, 0, -1.36)
  steps.rotation.y = -0.21
  for (let i = 0; i < 3; i++) {
    const step = group(steps, 0, i * 0.34, -i * 0.81)
    box(step, 0x835844, 0, 0.15, 0, 4.16, 0.36, 0.89, 0.044)
    box(step, 0xc68e67, 0, 0.3, 0, 4.24, 0.091, 0.94)
    for (let j = -2; j < 3; j++)
      box(step, 0x593b32, j * 0.88 + 0.19 * (i % 2), 0.155, 0.45, 0.018, 0.27, 0.016, 0)
  }
  const plant = group(steps, -1.4, 1, -1.67)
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
  return (p: number) => {
    const first = interval(p, 0.12, 0.54, 1.14, 1.52)
    const unpack = interval(p, 2.91, 3.27, 3.77, 4.13)
    const opening = first + unpack * smooth(3.23, 3.56, p)
    rise(cartons, first + unpack, 3)
    cartons.rotation.y = -0.17 * first + 0.42 * unpack
    cartons.position.x = -0.45 - 0.2 * unpack
    flaps[0].rotation.x = -2.15 * opening
    flaps[1].rotation.x = 2.98 * opening
    bear.position.y = 0.16 + 1.26 * opening
    rise(steps, interval(p, 1.18, 1.67, 3.03, 3.23) + interval(p, 4.11, 4.4, 5.06, 5.39), 2.4)
  }
}
