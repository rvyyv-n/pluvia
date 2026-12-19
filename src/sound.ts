// Everything, including the stereo rain bed, is synthesized after a user gesture.
export function soundtrack() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  const noise = ctx.createBuffer(2, ctx.sampleRate * 6, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const samples = noise.getChannelData(ch)
    for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1
  }
  function bed(freq: number, q: number) {
    const source = ctx.createBufferSource()
    source.buffer = noise
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = freq
    filter.Q.value = q
    const level = ctx.createGain()
    level.gain.value = 0
    source.connect(filter).connect(level).connect(master)
    source.start(0, Math.random() * 5)
    return level.gain
  }
  const rain = bed(5200, 0.4),
    air = bed(830, 0.13),
    rumble = bed(102, 2)
  const chord = [196, 293.66, 369.99, 440, 587.33]
  function note(frequency: number, volume: number, duration: number, drop = false) {
    const osc = ctx.createOscillator(),
      env = ctx.createGain(),
      pan = ctx.createStereoPanner()
    pan.pan.value = Math.random() * 1.5 - 0.75
    const now = ctx.currentTime
    osc.frequency.value = frequency
    if (drop) osc.frequency.exponentialRampToValueAtTime(frequency * 1.66, now + 0.064)
    env.gain.setValueAtTime(0, now)
    env.gain.linearRampToValueAtTime(volume, now + (drop ? 0.005 : 0.27))
    env.gain.exponentialRampToValueAtTime(0.00001, now + duration)
    osc.connect(env).connect(pan).connect(master)
    osc.start()
    osc.stop(now + duration)
  }
  let mode = 0,
    last = -1,
    next = 0,
    thunder = -1
  function weather(m: number) {
    mode = m
    rain.setTargetAtTime([0.062, 0.126, 0.019][mode], ctx.currentTime, 0.64)
    air.setTargetAtTime([0.136, 0.23, 0.063][mode], ctx.currentTime, 0.8)
    rumble.setTargetAtTime(mode === 1 ? 0.24 : 0, ctx.currentTime, 0.65)
  }
  function update(chapter: number, t: number) {
    if (ctx.state !== 'running') return
    if (chapter !== last) {
      const base = chord[chapter] * (mode === 1 ? 0.5 : 1)
      note(base, 0.026, 5)
      note(base * 1.501, 0.017, 4)
      last = chapter
    }
    if (ctx.currentTime >= next) {
      next = ctx.currentTime + (0.15 + Math.random() ** 2) * [0.75, 0.34, 1.64][mode]
      note(540 + Math.random() * 1260, 0.004 + Math.random() * 0.014, 0.125, true)
      if (mode === 2 && Math.random() < 0.46)
        note(chord[Math.floor(Math.random() * 5)] * 2, 0.012, 3)
    }
    const strike = Math.floor((t - 4) / 16)
    if (mode === 1 && strike > thunder) {
      thunder = strike
      rumble.setTargetAtTime(0.76, ctx.currentTime, 0.21)
      rumble.setTargetAtTime(0.24, ctx.currentTime + 0.43, 1.05)
    }
  }
  function play(enabled: boolean) {
    if (enabled) void ctx.resume()
    master.gain.setTargetAtTime(enabled ? 0.62 : 0, ctx.currentTime, 0.16)
  }
  function sparkle(x: number) {
    const pitch = chord[Math.min(4, Math.floor(x * 5))] * 2
    note(pitch, 0.042, 2.2)
    note(pitch * 2.003, 0.011, 1.4)
  }
  return { play, weather, update, sparkle, dispose: () => ctx.close() }
}
