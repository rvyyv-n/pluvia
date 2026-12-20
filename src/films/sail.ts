export const SAIL_BOUNDS = {
  minX: -3.4,
  maxX: 3.4,
  minZ: -2.65,
  maxZ: 2.65,
} as const

export const SAIL_BOAT_SCALE = 0.48

export type SailObstacle = {
  readonly x: number
  readonly z: number
  readonly rx: number
  readonly rz: number
}

export type SailTarget = {
  x: number
  z: number
  hold: boolean
}

export type SailInput = {
  forward: number
  turn: number
  target: SailTarget | null
}

export type SailPose = {
  active: boolean
  film: number
  x: number
  z: number
  vx: number
  vz: number
  heading: number
  speed: number
  bank: number
  pitch: number
  blend: number
}

export type WakeMark = {
  x: number
  z: number
  strength: number
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

function wrapAngle(a: number) {
  let out = (a + Math.PI) % (2 * Math.PI)
  if (out < 0) out += 2 * Math.PI
  return out - Math.PI
}

export function sailCameraZ(boatZ: number) {
  return 10.6 + boatZ * 0.25
}

export function sailboat() {
  let active = false
  let film = 0
  let x = 0
  let z = 1.05
  let vx = 0
  let vz = 0
  let heading = Math.PI * 0.58
  let angularVel = 0
  let speed = 0
  let bank = 0
  let pitch = 0
  let blend = 0
  let wakeDist = 0
  let target: SailTarget | null = null

  function enter(index: number) {
    active = true
    film = index
    x = 0
    z = 1.15
    vx = 0
    vz = 0
    heading = Math.PI * 0.58
    angularVel = 0
    speed = 0
    bank = 0
    pitch = 0
    wakeDist = 0
    target = null
  }

  function exit(immediate = false) {
    active = false
    target = null
    vx = vz = angularVel = speed = bank = pitch = 0
    if (immediate) blend = 0
  }

  function setTarget(tx: number, tz: number, hold: boolean) {
    if (!active) return
    target = {
      x: clamp(tx, SAIL_BOUNDS.minX, SAIL_BOUNDS.maxX),
      z: clamp(tz, SAIL_BOUNDS.minZ, SAIL_BOUNDS.maxZ),
      hold,
    }
  }

  function releaseTarget() {
    if (target) target.hold = false
  }

  function clearTarget() {
    target = null
  }

  function step(
    rawDt: number,
    input: SailInput,
    reduced: boolean,
    obstacles: readonly SailObstacle[] = [],
  ): WakeMark | null {
    const dt = Math.min(Math.max(rawDt, 0), 0.12)
    const rate = reduced ? 10 : 4.2
    blend += ((active ? 1 : 0) - blend) * (1 - Math.exp(-dt * rate))
    if (!active) {
      if (blend < 0.001) blend = 0
      return null
    }

    let forward = clamp(input.forward, -1, 1)
    let turn = clamp(input.turn, -1, 1)
    const activeTarget = input.target ?? target
    const maxSpeed = reduced ? 1.6 : 2.4

    if (forward !== 0 || turn !== 0) {
      target = null
    } else if (activeTarget) {
      const dx = activeTarget.x - x
      const dz = activeTarget.z - z
      const dist = Math.hypot(dx, dz)
      if (!activeTarget.hold && dist < 0.18 && speed < 0.35) {
        target = null
      } else if (dist > 0.08) {
        const desired = Math.atan2(-dz, dx)
        const delta = wrapAngle(desired - heading)
        turn = clamp(delta * 2.4, -1, 1)
        const align = Math.max(0.16, Math.cos(delta))
        const curFwd = vx * Math.cos(heading) - vz * Math.sin(heading)
        const desiredSpeed = Math.min(maxSpeed, dist * 1.45) * align
        forward = clamp((desiredSpeed - curFwd) * 0.95, -0.35, 1)
      }
    }

    const maxTurn = reduced ? 1.85 : 2.55
    const turnEase = 1 - Math.exp(-dt * (reduced ? 12 : 8.5))
    angularVel += (turn * maxTurn - angularVel) * turnEase
    heading = wrapAngle(heading + angularVel * dt)

    const fx = Math.cos(heading)
    const fz = -Math.sin(heading)
    const accel = (reduced ? 2.35 : 3.65) * (forward < 0 ? 0.52 : 1)
    vx += fx * forward * accel * dt
    vz += fz * forward * accel * dt

    // Keep forward glide smooth while damping sideways skid.
    const vFwd = (vx * fx + vz * fz) * Math.exp(-dt * (reduced ? 2.4 : 1.35))
    const vLat = (-vx * fz + vz * fx) * Math.exp(-dt * 4.5)
    vx = fx * vFwd - fz * vLat
    vz = fz * vFwd + fx * vLat

    const curSpeed = Math.hypot(vx, vz)
    if (curSpeed > maxSpeed) {
      const scale = maxSpeed / curSpeed
      vx *= scale
      vz *= scale
    }

    // Soft water cushion near the edges of the courtyard pool.
    const margin = 0.42
    if (x < SAIL_BOUNDS.minX + margin && vx < 0) vx *= Math.exp(-dt * 5)
    if (x > SAIL_BOUNDS.maxX - margin && vx > 0) vx *= Math.exp(-dt * 5)
    if (z < SAIL_BOUNDS.minZ + margin && vz < 0) vz *= Math.exp(-dt * 5)
    if (z > SAIL_BOUNDS.maxZ - margin && vz > 0) vz *= Math.exp(-dt * 5)

    x += vx * dt
    z += vz * dt

    if (x < SAIL_BOUNDS.minX) {
      x = SAIL_BOUNDS.minX
      if (vx < 0) vx = 0
    } else if (x > SAIL_BOUNDS.maxX) {
      x = SAIL_BOUNDS.maxX
      if (vx > 0) vx = 0
    }
    if (z < SAIL_BOUNDS.minZ) {
      z = SAIL_BOUNDS.minZ
      if (vz < 0) vz = 0
    } else if (z > SAIL_BOUNDS.maxZ) {
      z = SAIL_BOUNDS.maxZ
      if (vz > 0) vz = 0
    }

    const boatPad = 0.42
    for (const box of obstacles) {
      const ax = box.rx + boatPad
      const az = box.rz + boatPad
      const dx = (x - box.x) / ax
      const dz = (z - box.z) / az
      const d = Math.hypot(dx, dz)
      if (d < 1) {
        const ux = d > 0.001 ? dx / d : 0
        const uz = d > 0.001 ? dz / d : 1
        x = clamp(box.x + ux * ax, SAIL_BOUNDS.minX, SAIL_BOUNDS.maxX)
        z = clamp(box.z + uz * az, SAIL_BOUNDS.minZ, SAIL_BOUNDS.maxZ)
        const nx = ux / ax
        const nz = uz / az
        const nLen = Math.hypot(nx, nz) || 1
        const inward = (vx * nx + vz * nz) / nLen
        if (inward < 0) {
          vx -= (inward * nx) / nLen
          vz -= (inward * nz) / nLen
        }
      }
    }

    speed = Math.hypot(vx, vz)
    const leanEase = 1 - Math.exp(-dt * 6)
    const targetBank = reduced ? 0 : clamp(-angularVel * speed * 0.085, -0.22, 0.22)
    const targetPitch = reduced ? 0 : clamp(-vFwd * 0.04, -0.1, 0.06)
    bank += (targetBank - bank) * leanEase
    pitch += (targetPitch - pitch) * leanEase

    let wake: WakeMark | null = null
    if (!reduced && speed > 0.22) {
      wakeDist += speed * dt
      if (wakeDist >= 0.34) {
        wakeDist = 0
        const stern = 0.72 * SAIL_BOAT_SCALE
        wake = {
          x: x - fx * stern,
          z: z - fz * stern,
          strength: clamp(speed / maxSpeed, 0.25, 1),
        }
      }
    }
    return wake
  }

  function pose(): SailPose {
    return { active, film, x, z, vx, vz, heading, speed, bank, pitch, blend }
  }

  return {
    enter,
    exit,
    setTarget,
    releaseTarget,
    clearTarget,
    step,
    pose,
    get active() { return active },
    get blend() { return blend },
    get target() { return target },
  }
}
