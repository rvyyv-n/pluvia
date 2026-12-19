import { DUET } from '../films/score'
// Synthesized rain beds and courtyard piano, created only after a user gesture.

type Voice = {
  at: number
  freq: number
  vel: number
  dur: number
  pan: number
  warmth: number
}

// D major pentatonic across three registers: no semitone or tritone clashes.
const A2 = 110.0,
  B2 = 123.47,
  D3 = 146.83,
  E3 = 164.81,
  Fs3 = 185.0,
  A3 = 220.0,
  B3 = 246.94,
  D4 = 293.66,
  E4 = 329.63,
  Fs4 = 369.99,
  A4 = 440.0,
  B4 = 493.88,
  D5 = 587.33,
  E5 = 659.25,
  Fs5 = 739.99

const SPARKLE_NOTES = [D4, E4, Fs4, A4, B4, D5]

const NIGHT_CUES: readonly (readonly [number, number])[] = [
  [D3, A3],
  [B2, Fs3],
  [A2, E3],
  [D3, A3],
  [B2, Fs3],
  [E3, B3],
  [D3, A3],
]

const AUTUMN_CUES: readonly (readonly [number, number])[] = [
  [D4, A4],
  [E4, B4],
  [Fs4, D5],
  [A3, E4],
  [B3, Fs4],
  [D4, A4],
  [D3, Fs4],
]

// Mode 0: The Duet, Mode 1: Night Shift, Mode 2: Moving Day
const MODES = [
  { spray: 0.044, sprayHz: 2500, wash: 0.095, washHz: 680, rumble: 0.012, patter: 0.52, dropMix: 0.55 },
  { spray: 0.118, sprayHz: 3400, wash: 0.215, washHz: 940, rumble: 0.19, patter: 0.22, dropMix: 0.48 },
  { spray: 0.028, sprayHz: 2050, wash: 0.064, washHz: 520, rumble: 0, patter: 0.78, dropMix: 0.35 },
] as const

const PARTIALS: readonly (readonly [number, number, number])[] = [
  [1, 1.0, 1.0],
  [2, 0.36, 0.56],
  [3, 0.14, 0.32],
  [4, 0.05, 0.18],
]

function stageOf(position: number) {
  const p = Math.max(0, Math.min(6, position))
  if (p < 0.8) return 0
  if (p < 1.8) return 1
  if (p < 2.8) return 2
  if (p < 3.8) return 3
  if (p < 4.8) return 4
  if (p < 5.65) return 5
  return 6
}

export function soundtrack() {
  const ctx = new AudioContext()
  const sr = ctx.sampleRate
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  // Seamless 6s stereo pink-tinted noise buffer for rain beds, taps, and felt hammers.
  const noiseLen = sr * 6
  const noise = ctx.createBuffer(2, noiseLen, sr)
  const fade = Math.min(2048, noiseLen >> 4)
  for (let ch = 0; ch < 2; ch++) {
    const out = noise.getChannelData(ch)
    let b0 = 0,
      b1 = 0,
      b2 = 0
    const nextPink = () => {
      const w = Math.random() * 2 - 1
      b0 = 0.99765 * b0 + w * 0.099046
      b1 = 0.963 * b1 + w * 0.2965164
      b2 = 0.57 * b2 + w * 1.0526913
      return Math.max(-0.98, Math.min(0.98, (b0 + b1 + b2 + w * 0.1848) * 0.14))
    }
    for (let i = 0; i < 512; i++) nextPink()
    for (let i = 0; i < noiseLen; i++) out[i] = nextPink()
    for (let i = 0; i < fade; i++) {
      const k = i / fade
      out[noiseLen - fade + i] = out[noiseLen - fade + i] * (1 - k) + out[i] * k
    }
  }

  // Short warm courtyard impulse response so both pianos share one acoustic space.
  const irLen = Math.floor(sr * 1.25)
  const ir = ctx.createBuffer(2, irLen, sr)
  for (let ch = 0; ch < 2; ch++) {
    const out = ir.getChannelData(ch)
    let lp = 0
    for (let i = 0; i < irLen; i++) {
      const decay = Math.exp(-i / (sr * 0.34))
      lp += ((Math.random() * 2 - 1) * decay - lp) * 0.22
      out[i] = lp * 0.24
    }
    for (const [ms, amp] of [
      [19 + ch * 4, 0.22],
      [37 + ch * 5, 0.14],
      [58 - ch * 3, 0.09],
    ] as const) {
      const idx = Math.floor((ms / 1000) * sr)
      if (idx < irLen) out[idx] += amp
    }
  }
  const space = ctx.createConvolver()
  space.buffer = ir
  const spaceGain = ctx.createGain()
  spaceGain.gain.value = 0.24
  space.connect(spaceGain).connect(master)

  function bed(type: BiquadFilterType, freq: number, q: number) {
    const source = ctx.createBufferSource()
    source.buffer = noise
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = freq
    filter.Q.value = q
    const level = ctx.createGain()
    level.gain.value = 0
    source.connect(filter).connect(level).connect(master)
    source.start(0, Math.random() * 5)
    return { gain: level.gain, freq: filter.frequency }
  }

  const spray = bed('bandpass', 2500, 0.55)
  const wash = bed('lowpass', 680, 0.45)
  const rumble = bed('lowpass', 115, 1.35)

  function drop(at: number, amp: number, panVal: number) {
    const t0 = Math.max(ctx.currentTime, at)
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    const pan = ctx.createStereoPanner()
    const base = 390 + Math.random() * 480
    pan.pan.value = panVal
    osc.frequency.setValueAtTime(base, t0)
    osc.frequency.exponentialRampToValueAtTime(base * 1.44, t0 + 0.062)
    env.gain.setValueAtTime(0.00001, t0)
    env.gain.linearRampToValueAtTime(amp, t0 + 0.004)
    env.gain.exponentialRampToValueAtTime(0.00001, t0 + 0.088)
    osc.connect(env).connect(pan).connect(master)
    osc.start(t0)
    osc.stop(t0 + 0.095)
  }

  function tap(at: number, amp: number, panVal: number, hz: number) {
    const t0 = Math.max(ctx.currentTime, at)
    const src = ctx.createBufferSource()
    src.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    filter.Q.value = 2.6
    const env = ctx.createGain()
    const pan = ctx.createStereoPanner()
    pan.pan.value = panVal
    env.gain.setValueAtTime(0.00001, t0)
    env.gain.linearRampToValueAtTime(amp, t0 + 0.0025)
    env.gain.exponentialRampToValueAtTime(0.00001, t0 + 0.028)
    src.connect(filter).connect(env).connect(pan).connect(master)
    src.start(t0, Math.random() * 5.8, 0.035)
  }

  function piano(freq: number, vel: number, dur: number, panVal: number, at: number, warmth = 1) {
    const t0 = Math.max(ctx.currentTime, at)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.Q.value = 0.65
    const bright = Math.min(3600, freq * (4.0 + vel * 3.4) * warmth)
    const settled = Math.max(360, freq * 1.75 * warmth)
    filter.frequency.setValueAtTime(bright, t0)
    filter.frequency.exponentialRampToValueAtTime(settled, t0 + Math.min(0.45, dur * 0.35))

    const pan = ctx.createStereoPanner()
    pan.pan.value = Math.max(-0.85, Math.min(0.85, panVal))
    filter.connect(pan).connect(master)
    filter.connect(space)

    // Register balance: slightly warmer bass presence, gentler upper treble.
    const balance = freq < 210 ? 1.15 : freq > 560 ? 0.84 : 1
    const baseGain = vel * 0.18 * balance

    // Soft felt-hammer transient.
    const hammer = ctx.createBufferSource()
    hammer.buffer = noise
    const hEnv = ctx.createGain()
    hEnv.gain.setValueAtTime(0.00001, t0)
    hEnv.gain.linearRampToValueAtTime(vel * 0.036 * warmth, t0 + 0.002)
    hEnv.gain.exponentialRampToValueAtTime(0.00001, t0 + 0.019)
    hammer.connect(hEnv).connect(filter)
    hammer.start(t0, Math.random() * 5.8, 0.025)

    // Decaying partials with upright-piano stiffness inharmonicity and two-stage decay.
    for (const [n, relAmp, relDecay] of PARTIALS) {
      const f = freq * n * Math.sqrt(1 + 0.00022 * n * n)
      if (f > sr * 0.42) continue
      const osc = ctx.createOscillator()
      const env = ctx.createGain()
      const amp = Math.max(0.00005, baseGain * relAmp)
      const decay = Math.max(0.14, dur * relDecay)
      const atk = 0.004 + n * 0.0014
      osc.frequency.value = f
      env.gain.setValueAtTime(0.00001, t0)
      env.gain.linearRampToValueAtTime(amp, t0 + atk)
      env.gain.exponentialRampToValueAtTime(Math.max(0.00002, amp * 0.38), t0 + atk + decay * 0.22)
      env.gain.exponentialRampToValueAtTime(0.00001, t0 + atk + decay)
      osc.connect(env).connect(filter)
      osc.start(t0)
      osc.stop(t0 + atk + decay + 0.03)
    }
  }

  let mode = 0
  let playing = false
  let disposed = false
  let bedsSet = false
  let playedStage = -1
  let pendingStage = -1
  let stageAt = 0
  let lastTrigger = -10
  let nextPatter = 0
  let nextGust = -1
  const queue: Voice[] = []

  function applyWeather(m: number) {
    const cfg = MODES[m]
    const now = ctx.currentTime
    bedsSet = true
    for (const param of [spray.gain, spray.freq, wash.gain, wash.freq, rumble.gain]) {
      param.cancelScheduledValues(now)
    }
    spray.gain.setTargetAtTime(cfg.spray, now, 0.58)
    spray.freq.setTargetAtTime(cfg.sprayHz, now, 0.58)
    wash.gain.setTargetAtTime(cfg.wash, now, 0.72)
    wash.freq.setTargetAtTime(cfg.washHz, now, 0.72)
    rumble.gain.setTargetAtTime(cfg.rumble, now, 0.65)
  }

  function weather(m: number) {
    if (disposed) return
    const nextMode = m === 1 ? 1 : m === 2 ? 2 : 0
    if (nextMode !== mode) {
      queue.length = 0
      playedStage = -1
      pendingStage = -1
      nextGust = -1
    }
    mode = nextMode
    applyWeather(mode)
  }

  function enqueueDuet(stage: number, start: number) {
    queue.length = 0
    for (const [offset, freq, vel, dur, side] of DUET[stage]) {
      queue.push({
        at: start + offset,
        freq,
        vel,
        dur,
        pan: side < 0 ? -0.52 : 0.54,
        warmth: side < 0 ? 0.88 : 1.06,
      })
    }
    queue.sort((a, b) => a.at - b.at)
  }

  function update(t: number, position: number) {
    if (disposed || !playing || ctx.state !== 'running') return
    const now = ctx.currentTime

    // Drain due piano voices with a short sample-accurate lookahead (no JS timers).
    while (queue.length && queue[0].at <= now + 0.06) {
      const v = queue.shift()!
      piano(v.freq, v.vel, v.dur, v.pan, v.at, v.warmth)
    }

    const stage = stageOf(position)
    if (stage !== pendingStage) {
      pendingStage = stage
      stageAt = now
    }
    if (stage !== playedStage && now - stageAt >= 0.22 && now - lastTrigger >= 0.7) {
      const initial = playedStage === -1
      playedStage = stage
      lastTrigger = now
      if (mode === 0) {
        enqueueDuet(stage, now + 0.08)
      } else if (!initial && mode === 1) {
        const [a, b] = NIGHT_CUES[stage]
        const pan = (stage % 2 ? 1 : -1) * 0.24
        queue.length = 0
        queue.push(
          { at: now + 0.08, freq: a, vel: 0.11, dur: 3.6, pan, warmth: 0.52 },
          { at: now + 0.24, freq: b, vel: 0.09, dur: 3.3, pan: -pan, warmth: 0.52 },
        )
      } else if (!initial && mode === 2) {
        const [a, b] = AUTUMN_CUES[stage]
        const pan = (stage % 2 ? 1 : -1) * 0.3
        queue.length = 0
        queue.push(
          { at: now + 0.08, freq: a, vel: 0.15, dur: 3.0, pan, warmth: 0.72 },
          { at: now + 0.23, freq: b, vel: 0.13, dur: 3.1, pan: pan * 0.4, warmth: 0.76 },
        )
      }
    }

    // Subtle grounded rain patter (pool drops + muted wet-surface taps).
    if (now >= nextPatter) {
      const cfg = MODES[mode]
      nextPatter = now + (0.14 + Math.random() ** 2) * cfg.patter
      const panVal = (Math.random() * 2 - 1) * 0.82
      if (Math.random() < cfg.dropMix) {
        const amp = (mode === 1 ? 0.0055 : mode === 2 ? 0.003 : 0.004) + Math.random() * 0.0055
        drop(now + 0.015, amp, panVal)
      } else {
        const amp = (mode === 1 ? 0.014 : mode === 2 ? 0.007 : 0.009) + Math.random() * 0.009
        const hz = (mode === 2 ? 1050 : 1250) + Math.random() * (mode === 1 ? 1550 : 1100)
        tap(now + 0.015, amp, panVal, hz)
      }
    }

    // Night Shift: occasional soft rain-gust / distant low swell under lamps.
    if (mode === 1) {
      if (nextGust < 0) {
        nextGust = t + 7 + Math.random() * 6
      } else if (t >= nextGust) {
        nextGust = t + 14 + Math.random() * 10
        rumble.gain.setTargetAtTime(0.42, now, 0.36)
        rumble.gain.setTargetAtTime(MODES[1].rumble, now + 0.72, 1.55)
        spray.gain.setTargetAtTime(0.152, now, 0.42)
        spray.gain.setTargetAtTime(MODES[1].spray, now + 0.85, 1.75)
      }
    }
  }

  function play(enabled: boolean) {
    if (disposed) return
    playing = enabled
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    if (enabled) {
      if (ctx.state === 'suspended') void ctx.resume()
      if (!bedsSet) applyWeather(mode)
      nextPatter = now + 0.25
      master.gain.setTargetAtTime(0.68, now, 0.18)
    } else {
      queue.length = 0
      master.gain.setTargetAtTime(0, now, 0.12)
    }
  }

  function sparkle(x: number) {
    if (disposed || !playing || ctx.state !== 'running') return
    const now = ctx.currentTime
    const nx = Math.max(0, Math.min(1, x))
    const pan = (nx * 2 - 1) * 0.65
    const freq = SPARKLE_NOTES[Math.min(SPARKLE_NOTES.length - 1, Math.floor(nx * SPARKLE_NOTES.length))]
    drop(now + 0.005, 0.012, pan)
    piano(freq, 0.15, 1.9, pan, now + 0.01, 0.78)
  }

  function dispose() {
    disposed = true
    playing = false
    queue.length = 0
    return ctx.state === 'closed' ? Promise.resolve() : ctx.close()
  }

  return { play, weather, update, sparkle, dispose }
}
