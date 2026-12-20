import { notes, metronome, plucks } from '../films/score'
import { audibleTravel, crossed, effects, type Effect } from './cues'

// Mode 0: The Duet, Mode 1: Night Shift, Mode 2: Moving Day
const MODES = [
  {
    spray: 0.044,
    sprayHz: 2500,
    wash: 0.095,
    washHz: 680,
    rumble: 0.012,
    patter: 0.39,
    dropMix: 0.31,
  },
  {
    spray: 0.088,
    sprayHz: 2850,
    wash: 0.18,
    washHz: 940,
    rumble: 0.19,
    patter: 0.18,
    dropMix: 0.21,
  },
  { spray: 0.028, sprayHz: 2050, wash: 0.064, washHz: 520, rumble: 0, patter: 0.78, dropMix: 0.35 },
] as const

const PARTIALS: readonly (readonly [number, number, number])[] = [
  [1, 1.0, 1.0],
  [2, 0.36, 0.56],
  [3, 0.14, 0.32],
  [4, 0.05, 0.18],
]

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
      out[i] = nextPink() * (1 - k) + out[i] * k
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
  // The release gain is downstream of the room. Old tails can never come back on unmute.
  let voices: GainNode | undefined
  let room: ConvolverNode | undefined
  let chord: OscillatorNode[] = []
  function track() {
    if (!voices) {
      voices = ctx.createGain()
      voices.connect(master)
    }
    return voices
  }

  function resonate(source: AudioNode) {
    if (!room) {
      room = ctx.createConvolver()
      room.buffer = ir
      const wet = ctx.createGain()
      wet.gain.value = 0.24
      room.connect(wet).connect(track())
      if (film === 1) {
        // Colour only the reflected piano sound, without striking a second note.
        const wood = ctx.createBiquadFilter()
        wood.type = 'bandpass'
        wood.frequency.value = 440
        wood.Q.value = 1.4
        const resonance = ctx.createGain()
        resonance.gain.value = 0.32
        room.connect(wood).connect(resonance).connect(track())
      }
    }
    source.connect(room)
  }

  function release(seconds = 0.012) {
    const now = ctx.currentTime
    voices?.gain.setTargetAtTime(0, now, seconds)
    for (const osc of chord) osc.stop(now + seconds * 8)
    chord = []
    room = undefined
    voices = undefined
  }

  function sustain(now: number) {
    const swell = ctx.createGain()
    swell.gain.value = 0
    swell.gain.setTargetAtTime(0.008, now, 1.4)
    swell.connect(track())
    for (const frequency of [146.83, 220, 277.18]) {
      const osc = ctx.createOscillator()
      osc.frequency.value = frequency
      osc.connect(swell)
      osc.start(now)
      chord.push(osc)
    }
  }

  function pluck(frequency: number, now: number) {
    const pan = ctx.createStereoPanner()
    pan.pan.value = frequency > 400 ? 0.28 : -0.28
    pan.connect(track())
    resonate(pan)
    for (const harmonic of [1, 2, 3]) {
      const osc = ctx.createOscillator()
      const env = ctx.createGain()
      osc.frequency.value = frequency * harmonic
      env.gain.setValueAtTime(0, now)
      env.gain.linearRampToValueAtTime(0.046 / (harmonic ** 2), now + 0.007)
      const end = now + 1.9 / harmonic
      env.gain.exponentialRampToValueAtTime(0.00001, end)
      osc.connect(env).connect(pan)
      osc.start(now)
      osc.stop(end)
    }
  }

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

  function drop(at: number, amp: number, panVal: number, output = track()) {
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
    osc.connect(env).connect(pan).connect(output)
    osc.start(t0)
    osc.stop(t0 + 0.095)
  }

  function tap(
    at: number, amp: number, panVal: number, hz: number,
    duration = 0.028, sweep = 1, output = track(),
  ) {
    const t0 = Math.max(ctx.currentTime, at)
    const src = ctx.createBufferSource()
    src.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(hz, t0)
    filter.frequency.exponentialRampToValueAtTime(hz * sweep, t0 + duration)
    filter.Q.value = duration > 0.06 ? 0.85 : 2.6
    const env = ctx.createGain()
    const pan = ctx.createStereoPanner()
    pan.pan.value = panVal
    env.gain.setValueAtTime(0.00001, t0)
    env.gain.linearRampToValueAtTime(amp, t0 + 0.0025)
    env.gain.exponentialRampToValueAtTime(0.00001, t0 + duration)
    src.connect(filter).connect(env).connect(pan).connect(output)
    src.start(t0, Math.random() * 5, duration + 0.005)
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
    filter.connect(pan).connect(track())
    resonate(filter)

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

  let film = 0
  let mode = 0
  let running = false
  let direction = 0
  let playing = false
  let disposed = false
  let bedsSet = false
  let previous = -1
  let nextPatter = 0
  let nextGust = -1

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

  function reset() {
    release()
    previous = -1
    direction = 0
    running = false
  }

  function select(index: number, mood: number) {
    if (disposed) return
    reset()
    film = index
    mode = mood
    nextGust = -1
    applyWeather(mode)
  }

  function effect(kind: Effect, pan: number, now: number) {
    switch (kind) {
      case 'boot':
      case 'step':
      case 'carton':
        tap(now, 0.62, pan, kind === 'boot' ? 155 : 234, 0.32, 0.46)
        tap(now + 0.026, 0.23, pan, kind === 'carton' ? 1120 : 560, 0.145, 0.6)
        break
      case 'peel':
        tap(now, 0.18, pan, 1600, 0.46, 2.8)
        for (let i = 0; i < 19; i++)
          tap(now + i * 0.016, 0.08 + Math.random() * 0.14, pan, i * 126 + 950, 0.041)
        tap(now + 0.31, 0.37, pan, 940, 0.09)
        break
      case 'fold':
        tap(now, 0.18, pan, 2800, 0.29, 0.28)
        tap(now + 0.093, 0.13, pan, 1540, 0.19, 2.9)
        tap(now + 0.185, 0.21, pan, 1110, 0.063)
        break
      case 'splash':
        tap(now, 0.21, pan, 1950, 0.35, 0.28)
        for (let i = 0; i < 5; i++) drop(now + 0.047 * i, 0.017 - i * 0.002, pan + i * 0.045)
        break
      case 'flutter':
        for (let i = 0; i < 3; i++) tap(now + 0.136 * i, 0.091, pan + i * 0.09, 1170, 0.148, 2.2)
        break
      case 'latch':
        tap(now, 0.45, pan, 860, 0.105)
        tap(now + 0.085, 0.27, pan, 3100, 0.066)
        piano(761, 0.16, 0.43, pan, now + 0.085)
        piano(1182, 0.115, 0.37, pan, now + 0.104)
        tap(now + 0.18, 0.13, pan, 410, 0.61, 2.2)
    }
  }

  function update(t: number, position: number, dt: number, autoplay: boolean, jumping: boolean) {
    if (disposed || !playing || ctx.state !== 'running') return
    const now = ctx.currentTime
    const travel = !jumping && audibleTravel(previous, position, dt)
    const sign = Math.sign(position - previous)
    const jump = previous >= 0 && sign !== 0 && !travel
    if (jump || (running && !autoplay) || (travel && direction !== 0 && sign !== direction)) {
      release()
    }
    running = autoplay
    if (sign) direction = sign
    if (film === 0 && autoplay && travel && sign > 0 && !chord.length) sustain(now)
    if (travel) {
      if (film === 2) {
        for (const [at, frequency] of plucks) {
          if (crossed(previous, position, at)) pluck(frequency, now)
        }
      }
      if (film === 1) {
        if (position >= 4.32 && position < 4.88 && voices) release(0.075)
        for (const note of notes) {
          if (crossed(previous, position, note.at))
            piano(
              note.frequency,
              note.velocity,
              note.duration,
              note.side * 0.53,
              now,
              note.side < 0 ? 0.88 : 1.06,
            )
        }
        const tick = Math.round(metronome(position))
        if (position > 0.36 && position < 3.3 && tick !== Math.round(metronome(previous)))
          tap(now, 0.092, -0.13, tick % 2 ? 1210 : 1730, 0.053)
      }
      for (const [at, kind, pan] of effects[mode]) {
        if (crossed(previous, position, at)) effect(kind, pan, now)
      }
    }
    previous = jumping ? -1 : position

    // Subtle grounded rain patter (pool drops + muted wet-surface taps).
    if (now >= nextPatter) {
      const cfg = MODES[mode]
      nextPatter = now + (0.14 + Math.random() ** 2) * cfg.patter
      const panVal = (Math.random() * 2 - 1) * 0.82
      if (Math.random() < cfg.dropMix) {
        const amp = (mode === 1 ? 0.0055 : mode === 2 ? 0.003 : 0.004) + Math.random() * 0.0055
        drop(now + 0.015, amp, panVal, master)
      } else {
        const amp = (mode === 1 ? 0.014 : mode === 2 ? 0.007 : 0.009) + Math.random() * 0.009
        const hz = (mode === 2 ? 1050 : 1250) + Math.random() * (mode === 1 ? 1550 : 1100)
        tap(now + 0.015, amp, panVal, hz, 0.028, 1, master)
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
        spray.gain.setTargetAtTime(0.116, now, 0.42)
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
      reset()
      master.gain.setTargetAtTime(0, now, 0.018)
      master.gain.setValueAtTime(0, now + 0.24)
    }
  }

  function splash(x: number) {
    if (disposed || !playing || ctx.state !== 'running') return
    const now = ctx.currentTime
    const nx = Math.max(0, Math.min(1, x))
    const pan = (nx * 2 - 1) * 0.65
    effect('splash', pan, now)
  }

  function cue(kind: Effect, pan = 0) {
    if (disposed || !playing || ctx.state !== 'running') return
    effect(kind, Math.max(-0.85, Math.min(0.85, pan)), ctx.currentTime)
  }

  function note(frequency: number, pan = 0, warmth = 1, delay = 0) {
    if (disposed || !playing || ctx.state !== 'running') return
    piano(frequency, 0.3, 1.55, pan, ctx.currentTime + Math.max(0, delay), warmth)
  }

  function chime(frequencies: readonly number[], spacing = 0.16) {
    if (disposed || !playing || ctx.state !== 'running') return
    const now = ctx.currentTime
    for (let i = 0; i < frequencies.length; i++) {
      pluck(frequencies[i], now + i * spacing)
    }
  }

  function dispose() {
    disposed = true
    playing = false
    return ctx.state === 'closed' ? Promise.resolve() : ctx.close()
  }

  return { play, select, reset, update, splash, cue, note, chime, dispose }
}
