export const chapters = ['The Boat', 'The Koi', 'The Chrysalis', 'Glasswing', 'The Bloom']
export const wrap = (x: number, n = chapters.length) => ((x % n) + n) % n
export function smooth(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export function frame(position: number) {
  const p = wrap(position)
  const from = Math.floor(p),
    to = wrap(from + 1)
  const blend = smooth(0.16, 0.84, p - from)
  return { from, to, blend, active: blend < 0.5 ? from : to }
}

// Finish the petal transfer before the locker breaks the waterline.
export const lockerEntrance = 4.8
export function nightCycle(p: number) {
  const lastTurn = (6 - lockerEntrance) * smooth(4.06, lockerEntrance, p)
  return Math.min(5, Math.max(0, p - 1) + lastTurn)
}

// The prologue and epilogue frame one turn of the reversible sculpture loop.
export const end = chapters.length + 1

export function sceneAt(position: number, playing: boolean, onCover: boolean) {
  // Ignore small gestures on the cover, but keep the first caption visible when paused.
  if (!playing && (position === 0 || (onCover && position < 0.32))) return 'opening'
  return position >= end - 0.04 ? 'ending' : 'film'
}

const clamp = (p: number) => Math.max(0, Math.min(end, p))

export function transport(start = 0, secondsPerUnit = 9) {
  let position = clamp(start)
  let target = position
  let velocity = 0
  let playing = false
  let hold = 0
  let jumping = false

  function play(on: boolean, restart = false) {
    playing = on
    jumping = false
    hold = velocity = 0
    target = position
    if (on && (restart || position === end)) target = position = 0
  }
  function seek(to: number, jump = true) {
    jumping = jump
    target = clamp(to)
    if ((target - position) * velocity <= 0) velocity = 0
    hold = 1.4
  }
  function scrub(delta: number) {
    if (!delta) return
    if ((target - position) * delta < 0 || velocity * delta < 0) seek(position)
    const lead = Math.max(-0.85, Math.min(0.85, target - position + delta))
    seek(position + lead, false)
  }
  function tick(dt: number, dragging = false) {
    if (!dragging && Math.abs(target - position) < 0.02) hold = Math.max(0, hold - dt)
    if (playing && !dragging && !hold) target = clamp(target + dt / secondsPerUnit)
    // Exact critically damped spring with a moving limit on distant seeks.
    const rate = dragging ? 16 : 8
    const reach = (dragging ? 1.9 : 1.06) * 2 / rate
    const error = Math.max(-reach, Math.min(reach, position - target))
    const decay = Math.exp(-rate * dt)
    const impulse = (velocity + rate * error) * dt
    position = clamp(position - error + (error + impulse) * decay)
    velocity = (velocity - rate * impulse) * decay
    if (Math.abs(target - position) < 0.0001 && Math.abs(velocity) < 0.002) {
      position = target
      jumping = false
      velocity = 0
      if (target === end) playing = false
    }
    return position
  }
  return {
    play, seek, scrub, tick,
    get position() { return position },
    get jumping() { return jumping },
    get playing() { return playing },
    step(dir: number, stops: readonly number[], cue?: (p: number) => number) {
      const origin = playing ? position : target
      play(false)
      const other = (p: number) => !cue || cue(p) !== cue(origin)
      const next = dir > 0
        ? stops.find(p => p > origin && other(p))
        : [...stops].reverse().find(p => p < origin && other(p))
      seek(next ?? (dir > 0 ? end : 0))
    },
  }
}
