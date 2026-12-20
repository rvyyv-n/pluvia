import * as T from 'three'
import type { Stage } from '../scene/stage'
import { Surface, V, color, tau, cos, sin, sculpture } from '../scene/model'
import { lockerEntrance, smooth } from '../films/timeline'
import type { SailPose } from '../films/sail'
import { group, rise, interval, type Workshop } from './props'
import { paper } from './boat'

export function nightProps(world: Stage, { box, part, oval, label }: Workshop) {
  const boots = group(world.scene, -0.64, 0, -0.42)
  const boot = group(boots, -0.45)
  const rubber = 0xb32e23,
    sole = 0x362128,
    trim = 0xe8aa53
  // Each ring describes the height, width, length and forward offset of a boot.
  const profile = [
    [0, 0.39, 0.82, 0.31],
    [0.14, 0.4, 0.83, 0.31],
    [0.19, 0.4, 0.83, 0.31],
    [0.33, 0.4, 0.81, 0.31],
    [0.45, 0.38, 0.74, 0.27],
    [0.52, 0.36, 0.61, 0.15],
    [0.68, 0.34, 0.45, 0.02],
    [0.81, 0.35, 0.41, 0],
    [0.89, 0.34, 0.39, 0],
    [1.57, 0.41, 0.44, 0],
    [1.64, 0.42, 0.45, 0],
    [1.72, 0.42, 0.45, 0],
    [1.79, 0.43, 0.46, 0],
    [1.8, 0.37, 0.4, 0],
    [0.79, 0.3, 0.36, 0],
  ]
  for (let j = 1; j < profile.length; j++) {
    const band = new Surface()
    band.grid(44, 1, color(0xffffff), 0, (u, v) => {
      const [y, w, d, z] = profile[j - 1 + v]
      return V(w * sin(u * tau), y, z + d * cos(u * tau))
    })
    const tint = j === 1 || j === 14 ? sole : j === 2 || j === 11 ? trim : rubber
    part(boot, band.geometry(), tint, 0, 0, 0)
  }
  oval(boot, sole, 0, 0.83, 0, 0.34, 0.08, 0.4)
  for (const side of [-1, 1]) box(boot, 0x84231b, side * 0.41, 1.76, 0, 0.055, 0.37, 0.16, 0.025)
  for (let i = 0; i < 8; i++) box(boot, sole, 0, 0.066, 0.16 * i - 0.25, 0.68, 0.12, 0.052)
  const other = boot.clone()
  boots.add(other)
  other.position.set(0.51, 0.01, -0.16)
  other.rotation.y = 0.18
  boots.rotation.y = -0.53

  const locker = group(world.scene, 0, 0, -0.55)
  locker.rotation.y = -0.16
  const teal = 0x366169,
    dark = 0x122f3c,
    brass = 0xb98b48
  box(locker, dark, 0, 1.59, -0.53, 2.05, 3.18, 0.11)
  for (const side of [-1, 1]) box(locker, teal, side, 1.59, 0, 0.095, 3.18, 1.1)
  for (const y of [0.08, 0.85, 1.61, 2.36, 3.13]) box(locker, teal, 0, y, 0, 2.08, 0.1, 1.12)
  const hinge = group(locker, -1.01, 0, 0.59)
  box(hinge, teal, 1.01, 1.6, 0, 2.03, 3.12, 0.12, 0.05)
  box(hinge, dark, 1.01, 1.6, 0.057, 1.9, 2.98, 0.025)
  box(hinge, 0x588485, 1.01, 1.6, 0.065, 1.87, 2.95, 0.034)
  for (const y of [0.39, 0.51, 0.63, 2.33, 2.45, 2.57]) {
    box(hinge, dark, 1.01, y, 0.08, 1.13, 0.064, 0.044)
    box(hinge, teal, 1.01, y + 0.033, 0.115, 1.15, 0.041, 0.092).rotation.x = 0.38
  }
  box(hinge, dark, 1.01, 2.86, 0.091, 0.86, 0.262, 0.04)
  box(hinge, brass, 1.01, 2.86, 0.112, 0.83, 0.235, 0.044)
  label(hinge, '017', 1.01, 2.86, 0.136, 0.635)
  for (const x of [0.65, 1.37]) oval(hinge, 0x694426, x, 2.86, 0.135, 0.02, 0.02, 0.012)

  box(hinge, dark, 1.7, 1.6, 0.093, 0.245, 0.74, 0.055)
  for (const y of [1.46, 1.88]) box(hinge, brass, 1.7, y, 0.191, 0.088, 0.08, 0.2, 0.038)
  box(hinge, brass, 1.7, 1.67, 0.26, 0.088, 0.5, 0.094, 0.043)
  oval(hinge, brass, 1.7, 1.33, 0.124, 0.064, 0.064, 0.026)
  box(hinge, dark, 1.7, 1.33, 0.15, 0.016, 0.074, 0.014)
  for (const y of [0.28, 2.89]) {
    box(hinge, brass, 0, y, 0, 0.12, 0.32, 0.15)
    box(hinge, 0x815631, 0, y, 0, 0.13, 0.106, 0.16)
  }
  const shelf = sculpture(world, 9)
  const folded = new T.InstancedMesh(paper(3).geometry(), shelf.solid, 11)
  locker.add(folded)
  const item = new T.Object3D()
  for (let i = 0; i < 12; i++) {
    if (i === 4) continue
    item.position.set(((i % 3) - 1) * 0.61, 0.14 + 0.76 * Math.floor(i / 3), 0.13 * sin(3 * i))
    item.rotation.y = sin(4 * i) * 0.72
    item.scale.setScalar(0.14)
    item.updateMatrix()
    folded.setMatrixAt(i > 4 ? i - 1 : i, item.matrix)
  }
  const number = label(locker, '01', 0, 0.98, 0.34, 0.35)
  return (p: number, cruise?: SailPose) => {
    const s = cruise?.courtyardBlend ?? 0
    if (cruise && s > 0.001) {
      rise(boots, s, 2)
      boots.position.x = -2.05
      boots.position.z = -1.65
      boots.rotation.y = -0.35
      boots.scale.setScalar(0.84)
      rise(locker, s, 3.25)
      locker.position.x = 2.1
      locker.position.z = -1.75
      locker.rotation.y = -0.48
      locker.scale.setScalar(0.76)
      const state = cruise.courtyard.night
      number.visible = state.delivered > 0
      folded.count = Math.min(11, 2 + state.delivered * 3)
      hinge.rotation.y = -1.99 * state.lockerOpen
      return
    }
    boots.position.x = -0.64
    boots.position.z = -0.42
    boots.rotation.y = -0.53
    boots.scale.setScalar(1)
    locker.position.z = -0.55
    locker.rotation.y = -0.16
    locker.scale.setScalar(1)
    rise(boots, interval(p, 0.16, 0.62, 1.31, 1.61), 2)
    rise(locker, interval(p, lockerEntrance, 5, 5.77, 5.99), 3.25)
    // The middle boat on the second shelf is the moving original.
    number.visible = p < 5.65
    folded.count = Math.ceil(11 * (1 - smooth(5.7, 5.94, p)))
    hinge.rotation.y = -1.99 * smooth(5.42, 5.76, p)
    locker.position.x = 0.43 * smooth(5.42, 5.76, p)
  }
}
