export type Quality = 'auto' | 'eco' | 'high'

// Cap the whole frame as well as device density, especially on large displays.
export function pixelRatio(mode: Quality, pixels: number, density: number, scale: number) {
  if (mode === 'high') return Math.min(Math.max(1.5, density), 2.5, Math.sqrt(4200000 / pixels))
  if (mode === 'eco') return Math.min(density, 1, Math.sqrt(960000 / pixels)) * 0.8 * scale
  return Math.min(density, 1.8, Math.sqrt(2100000 / pixels)) * scale
}

// Use separate thresholds for dropping and recovering resolution. A single
// slow frame (for example, a first shader compile) must not trigger a resize.
// Frames up to a second still count: ignoring them hid the worst stalls on
// weak GPUs. Longer gaps are tab switches or pauses, not rendering cost.
export function quality() {
  const levels = [1, 0.83, 0.69, 0.55, 0.45]
  let level = 0,
    elapsed = 0,
    frames = 0,
    fast = 0
  function sample(seconds: number) {
    if (seconds <= 0 || seconds > 1) return false
    elapsed += seconds
    frames++
    if (elapsed < 1.8) return false
    const previous = level
    const fps = frames / elapsed
    fast = fps > 53 ? fast + 1 : 0
    if (fps < 29 && level < levels.length - 1) level++
    if (fast >= 5 && level > 0) {
      level--
      fast = 0
    }
    frames = elapsed = 0
    return previous !== level
  }
  return { sample, scale: () => levels[level] }
}
