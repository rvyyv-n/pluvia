import type { Effect } from '../audio/cues.ts'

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

export type SailEvent =
  | { kind: 'cue'; effect: Effect; pan: number; x: number; z: number }
  | { kind: 'note'; frequency: number; pan: number; warmth: number; x: number; z: number }
  | { kind: 'chime'; frequencies: readonly number[]; x: number; z: number }

export type SailMarker = {
  x: number
  z: number
  tint: number
  radius: number
  pulse: number
}

export type NightCourtyard = {
  notes: { x: number; z: number; collected: boolean }[]
  carrying: boolean
  delivered: number
  lockerOpen: number
  lockerVisited: boolean
}

export type DuetKey = {
  x: number
  z: number
  frequency: number
  depth: number
  side: -1 | 1
  chimeAge: number
  inside: boolean
}

export type DuetCourtyard = {
  keys: DuetKey[]
  companion: { x: number; z: number; heading: number; active: boolean }
  echoCount: number
}

export type MovingCourtyard = {
  twin: { x: number; z: number; heading: number; state: 'waiting' | 'towing' | 'respawning' }
  deliveredBoats: { x: number; z: number; heading: number }[]
  ferried: number
}

export type SailCourtyard = {
  note: string
  markers: SailMarker[]
  night: NightCourtyard
  duet: DuetCourtyard
  moving: MovingCourtyard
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
  courtyardBlend: number
  moved: boolean
  courtyard: SailCourtyard
}

export type WakeMark = {
  x: number
  z: number
  strength: number
}

export type SailStepResult = {
  wake: WakeMark | null
  events: SailEvent[]
}

export const DUET_KEY_FREQUENCIES = [146.83, 220, 329.63, 369.99, 440, 587.33, 659.26] as const
const MOVING_MOTIF = [293.66, 440, 369.99, 587.33] as const

const NIGHT_BOOTS = { x: -2.05, z: -1.65 }
const NIGHT_LOCKER = { x: 2.1, z: -1.75 }
const MOVING_STEPS = { x: -2.05, z: -1.65 }
const MOVING_CARTONS = { x: 2.05, z: -1.6 }
const MOVING_WAIT = { x: 1.32, z: -0.28 }

const COURTYARD_OBSTACLES: readonly (readonly SailObstacle[])[] = [
  [
    { x: NIGHT_BOOTS.x, z: NIGHT_BOOTS.z, rx: 0.92, rz: 0.74 },
    { x: NIGHT_LOCKER.x, z: NIGHT_LOCKER.z, rx: 1.02, rz: 0.7 },
  ],
  [
    { x: 0, z: -2.18, rx: 2.55, rz: 0.82 },
  ],
  [
    { x: MOVING_STEPS.x, z: MOVING_STEPS.z, rx: 1.38, rz: 0.9 },
    { x: MOVING_CARTONS.x, z: MOVING_CARTONS.z, rx: 1.12, rz: 0.84 },
  ],
]

export function courtyardObstacles(film: number): readonly SailObstacle[] {
  return COURTYARD_OBSTACLES[film] ?? []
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

// Match the cover paper boat's world-space footprint at (0, 0) with heading -0.38.
export function onCoverBoat(x: number, z: number) {
  const c = Math.cos(0.38)
  const s = Math.sin(0.38)
  const lx = x * c + z * s
  const lz = -x * s + z * c
  return (lx / 2.2) ** 2 + (lz / 1.1) ** 2 <= 1
}

function makeNight(): NightCourtyard {
  return {
    notes: [
      { x: -1.65, z: 1.05, collected: false },
      { x: 0.25, z: -0.95, collected: false },
      { x: 1.82, z: 0.88, collected: false },
    ],
    carrying: false,
    delivered: 0,
    lockerOpen: 0.14,
    lockerVisited: false,
  }
}

function makeDuet(): DuetCourtyard {
  return {
    keys: DUET_KEY_FREQUENCIES.map((frequency, i) => ({
      x: (i - 3) * 0.7,
      z: -0.5,
      frequency,
      depth: 0,
      side: -1,
      chimeAge: 1,
      inside: false,
    })),
    companion: { x: 2.35, z: 0.95, heading: Math.PI * 0.85, active: false },
    echoCount: 0,
  }
}

function makeMoving(): MovingCourtyard {
  return {
    twin: { x: MOVING_WAIT.x, z: MOVING_WAIT.z, heading: Math.PI * 0.82, state: 'waiting' },
    deliveredBoats: [],
    ferried: 0,
  }
}

export function sailboat() {
  let active = false
  let film = 0
  let x = 0
  let z = 1.15
  let vx = 0
  let vz = 0
  let heading = Math.PI * 0.58
  let angularVel = 0
  let speed = 0
  let bank = 0
  let pitch = 0
  let blend = 0
  let courtyardBlend = 0
  let moved = false
  let wakeDist = 0
  let target: SailTarget | null = null

  let note = ''
  let night = makeNight()
  let duet = makeDuet()
  let moving = makeMoving()
  let phrase: { keyIndex: number; gap: number }[] = []
  let idleSinceNote = 0
  let lastNoteClock = 0
  let echoQueue: { keyIndex: number; wait: number }[] = []
  let clock = 0
  let movingRespawn = 0
  let lockerCooldown = 0

  function resetCourtyard(index: number) {
    clock = 0
    night = makeNight()
    duet = makeDuet()
    moving = makeMoving()
    phrase = []
    idleSinceNote = 0
    lastNoteClock = 0
    echoQueue = []
    movingRespawn = 0
    lockerCooldown = 0
    note =
      index === 0
        ? 'Gather a folded note and carry it to Dad’s boots.'
        : index === 1
          ? 'Sail past the keyboard to play a phrase, then wait one breath.'
          : 'Lead the small boat from the boxes over to the wet steps.'
  }

  function enter(index: number, fromCover = false) {
    const switching = active
    active = true
    film = index
    x = 0
    z = fromCover && !switching ? 0.15 : 1.15
    vx = 0
    vz = 0
    heading = fromCover && !switching ? -0.38 : Math.PI * 0.58
    angularVel = 0
    speed = 0
    bank = 0
    pitch = 0
    courtyardBlend = 0
    moved = false
    wakeDist = 0
    target = null
    resetCourtyard(index)
  }

  function exit(immediate = false) {
    active = false
    target = null
    vx = vz = angularVel = speed = bank = pitch = 0
    echoQueue = []
    if (immediate) {
      blend = 0
      courtyardBlend = 0
    }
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

  function updateCourtyard(dt: number, events: SailEvent[]) {
    clock += dt
    if (film === 0) {
      if (lockerCooldown > 0) lockerCooldown = Math.max(0, lockerCooldown - dt)
      if (!night.carrying) {
        for (const item of night.notes) {
          if (item.collected) continue
          if (Math.hypot(x - item.x, z - item.z) < 0.78) {
            item.collected = true
            night.carrying = true
            note = 'Carry the note to Dad’s boots.'
            events.push({ kind: 'cue', effect: 'fold', pan: clamp(x / 3.4, -0.7, 0.7), x: item.x, z: item.z })
            break
          }
        }
      } else if (Math.hypot(x - NIGHT_BOOTS.x, z - NIGHT_BOOTS.z) < 1.62) {
        night.carrying = false
        night.delivered++
        note =
          night.delivered === 1
            ? 'First note tucked into his boot.'
            : night.delivered === 2
              ? 'Second note tucked in before dawn.'
              : 'All three notes tucked in. Sail over to his locker.'
        events.push({ kind: 'cue', effect: 'boot', pan: -0.52, x: NIGHT_BOOTS.x, z: NIGHT_BOOTS.z })
        events.push({ kind: 'cue', effect: 'fold', pan: -0.45, x: NIGHT_BOOTS.x, z: NIGHT_BOOTS.z })
      }
      if (lockerCooldown === 0 && Math.hypot(x - NIGHT_LOCKER.x, z - NIGHT_LOCKER.z) < 1.72) {
        if (night.delivered > 0) {
          const firstOpen = !night.lockerVisited
          night.lockerVisited = true
          lockerCooldown = 3.2
          if (firstOpen || night.delivered >= 3) {
            events.push({ kind: 'cue', effect: 'latch', pan: 0.55, x: NIGHT_LOCKER.x, z: NIGHT_LOCKER.z })
          }
          note =
            night.delivered >= 3
              ? 'Every boat he saved waits inside locker 017.'
              : 'Locker 017 stands ajar—there are still notes on the water.'
        } else {
          lockerCooldown = 3.2
          note = 'Locker 017 is still latched. Tuck a note into his boots first.'
        }
      }
      const targetOpen =
        night.delivered >= 3 && night.lockerVisited
          ? 1
          : 0.14 + night.delivered * 0.24 + (night.lockerVisited ? 0.12 : 0)
      night.lockerOpen += (Math.min(1, targetOpen) - night.lockerOpen) * (1 - Math.exp(-dt * 4))
    } else if (film === 1) {
      for (let i = 0; i < duet.keys.length; i++) {
        const key = duet.keys[i]
        key.depth = Math.max(0, key.depth - dt * 2.4)
        if (key.chimeAge < 1) key.chimeAge = Math.min(1, key.chimeAge + dt / 1.45)
        const dist = Math.hypot(x - key.x, z - key.z)
        if (key.inside && dist > 0.54) key.inside = false
        if (!key.inside && dist < 0.44) {
          key.inside = true
          key.depth = 1
          key.side = -1
          key.chimeAge = 0
          const gap = phrase.length ? clamp(clock - lastNoteClock, 0.24, 0.72) : 0
          lastNoteClock = clock
          idleSinceNote = 0
          echoQueue = []
          phrase.push({ keyIndex: i, gap })
          if (phrase.length > 7) phrase.shift()
          events.push({ kind: 'note', frequency: key.frequency, pan: -0.45, warmth: 0.88, x: key.x, z: key.z })
          if (phrase.length === 1 && duet.echoCount === 0) {
            note = 'Play a few notes, then wait one breath for an answer.'
          }
        }
      }
      if (phrase.length >= 2 && echoQueue.length === 0) {
        idleSinceNote += dt
        if (idleSinceNote >= 1.65) {
          echoQueue = phrase.map((step, i) => ({ keyIndex: step.keyIndex, wait: i === 0 ? 0.05 : step.gap }))
          phrase = []
          duet.companion.active = true
        }
      }
      if (echoQueue.length > 0) {
        echoQueue[0].wait -= dt
        if (echoQueue[0].wait <= 0) {
          const played = echoQueue.shift()!
          const key = duet.keys[played.keyIndex]
          key.depth = 1
          key.side = 1
          key.chimeAge = 0
          events.push({ kind: 'note', frequency: key.frequency, pan: 0.55, warmth: 1.08, x: key.x, z: key.z })
          if (echoQueue.length === 0) {
            duet.echoCount++
            note =
              duet.echoCount === 1
                ? 'Across the courtyard, she plays your phrase back.'
                : 'Your melody answers itself across the pool.'
          }
        }
      }
      const targetCompX = duet.companion.active ? (echoQueue.length > 0 ? 1.55 : 2.15) : 2.45
      const targetCompZ = duet.companion.active ? (echoQueue.length > 0 ? 0.25 : 0.78) : 1.05
      const ease = 1 - Math.exp(-dt * 1.9)
      duet.companion.x += (targetCompX - duet.companion.x) * ease
      duet.companion.z += (targetCompZ - duet.companion.z) * ease
      duet.companion.heading = Math.PI * 0.82 + Math.sin(clock * 0.9) * 0.18
    } else if (film === 2) {
      const twin = moving.twin
      if (twin.state === 'waiting') {
        if (Math.hypot(x - twin.x, z - twin.z) < 0.95) {
          twin.state = 'towing'
          note = 'Lead the small boat over to the wet steps.'
          events.push({ kind: 'cue', effect: 'fold', pan: clamp(x / 3.4, -0.7, 0.7), x: twin.x, z: twin.z })
        }
      } else if (twin.state === 'towing') {
        const fx = Math.cos(heading)
        const fz = -Math.sin(heading)
        const goalX = clamp(x - fx * 0.88, SAIL_BOUNDS.minX + 0.2, SAIL_BOUNDS.maxX - 0.2)
        const goalZ = clamp(z - fz * 0.88, SAIL_BOUNDS.minZ + 0.2, SAIL_BOUNDS.maxZ - 0.2)
        const followEase = 1 - Math.exp(-dt * 4.5)
        const dx = goalX - twin.x
        const dz = goalZ - twin.z
        twin.x += dx * followEase
        twin.z += dz * followEase
        if (Math.hypot(dx, dz) > 0.02) {
          const desired = Math.atan2(-dz, dx)
          twin.heading = wrapAngle(twin.heading + wrapAngle(desired - twin.heading) * (1 - Math.exp(-dt * 6)))
        }
        if (Math.hypot(x - MOVING_STEPS.x, z - MOVING_STEPS.z) < 1.88) {
          const slot = moving.deliveredBoats.length
          if (slot < 6) {
            moving.deliveredBoats.push({
              x: -1.85 + (slot % 3) * 0.56,
              z: -0.35 + Math.floor(slot / 3) * 0.48,
              heading: -0.35 + (slot % 3) * 0.24,
            })
          }
          moving.ferried++
          twin.state = 'respawning'
          movingRespawn = 1.4
          note =
            moving.ferried === 1
              ? 'Left beside the blue scarf. Another scrap waits by the kitchen box.'
              : 'Another paper boat settles by the wet steps.'
          events.push({ kind: 'chime', frequencies: MOVING_MOTIF, x: MOVING_STEPS.x, z: MOVING_STEPS.z })
        }
      } else {
        movingRespawn -= dt
        if (movingRespawn <= 0) {
          twin.x = MOVING_WAIT.x
          twin.z = MOVING_WAIT.z
          twin.heading = Math.PI * 0.82
          twin.state = 'waiting'
        }
      }
    }
  }

  function buildMarkers(): SailMarker[] {
    const pulse = 0.5 + 0.5 * Math.sin(clock * 3.1)
    if (film === 0) {
      const list: SailMarker[] = []
      if (!night.carrying) {
        for (const item of night.notes) {
          if (!item.collected) list.push({ x: item.x, z: item.z, tint: 0xffd598, radius: 0.36, pulse })
        }
      } else {
        list.push({ x: NIGHT_BOOTS.x + 0.35, z: NIGHT_BOOTS.z + 1.02, tint: 0xffb36c, radius: 0.5, pulse })
      }
      if (night.delivered >= 3 && !night.lockerVisited) {
        list.push({ x: NIGHT_LOCKER.x - 0.35, z: NIGHT_LOCKER.z + 1.05, tint: 0x9de6de, radius: 0.52, pulse })
      }
      return list
    }
    if (film === 1) {
      return duet.keys.map((key) => ({
        x: key.x,
        z: key.z,
        tint: key.depth > 0.08 ? (key.side < 0 ? 0xffd26a : 0x8fe6df) : 0xffe4b3,
        radius: 0.24 + key.depth * 0.14,
        pulse: Math.max(pulse * 0.6, key.depth),
      }))
    }
    if (moving.twin.state === 'waiting') {
      return [{ x: moving.twin.x, z: moving.twin.z, tint: 0xffe2a8, radius: 0.42, pulse }]
    }
    if (moving.twin.state === 'towing') {
      return [{ x: MOVING_STEPS.x + 0.35, z: MOVING_STEPS.z + 0.95, tint: 0x90d4ee, radius: 0.55, pulse }]
    }
    return []
  }

  function step(
    rawDt: number,
    input: SailInput,
    reduced: boolean,
    obstacles: readonly SailObstacle[] = courtyardObstacles(film),
  ): SailStepResult {
    const dt = Math.min(Math.max(rawDt, 0), 0.12)
    const rate = reduced ? 10 : 4.2
    blend += ((active ? 1 : 0) - blend) * (1 - Math.exp(-dt * rate))
    courtyardBlend += ((active ? 1 : 0) - courtyardBlend) * (1 - Math.exp(-dt * (reduced ? 12 : 4.8)))
    const events: SailEvent[] = []
    if (!active) {
      if (blend < 0.001) blend = 0
      if (courtyardBlend < 0.001) courtyardBlend = 0
      return { wake: null, events }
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
    if (speed > 0.32) moved = true
    const leanEase = 1 - Math.exp(-dt * 6)
    const targetBank = reduced ? 0 : clamp(-angularVel * speed * 0.085, -0.22, 0.22)
    const targetPitch = reduced ? 0 : clamp(-vFwd * 0.04, -0.1, 0.06)
    bank += (targetBank - bank) * leanEase
    pitch += (targetPitch - pitch) * leanEase

    updateCourtyard(dt, events)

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
    return { wake, events }
  }

  function pose(): SailPose {
    return {
      active,
      film,
      x,
      z,
      vx,
      vz,
      heading,
      speed,
      bank,
      pitch,
      blend,
      courtyardBlend,
      moved,
      courtyard: {
        note,
        markers: buildMarkers(),
        night,
        duet,
        moving,
      },
    }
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
