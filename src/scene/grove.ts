import {
  CanvasTexture,
  DataTexture,
  RepeatWrapping,
  LinearMipMapLinearFilter,
  LinearFilter,
} from 'three'

export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// A few out-of-focus planes beyond the pool. Bake each lens radius only once.
export function grove() {
  const r = random(415)
  const w = 1600,
    h = 900
  function surface() {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    return c.getContext('2d')!
  }
  const sky = surface(),
    layer = surface()
  function expose(blur: number) {
    sky.filter = 'blur(' + blur + 'px)'
    sky.drawImage(layer.canvas, 0, 0)
    sky.filter = 'none'
    layer.clearRect(0, 0, w, h)
  }
  function disc(x: number, y: number, a: number, b: number, color: string, angle = 0) {
    layer.fillStyle = color
    layer.beginPath()
    layer.ellipse(x, y, a, b, angle, 0, Math.PI * 2)
    layer.fill()
  }
  function glow(x: number, y: number, size: number, color: string) {
    const g = sky.createRadialGradient(x, y, 0, x, y, size)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    sky.fillStyle = g
    sky.fillRect(0, 0, w, h)
  }
  sky.fillStyle = '#234746'
  sky.fillRect(0, 0, w, h)
  glow(935, 340, 920, '#c6d6ac')
  glow(1090, 190, 470, '#fff1c4')
  for (let l = 0; l < 3; l++) {
    for (let i = 0; i < 32; i++) {
      const x = r() * w
      if (Math.abs(x - 1010) < 145 + l * 155) continue
      const slope = (r() - 0.5) * 260
      layer.strokeStyle = ['#3e5b5555', '#24494466', '#122f31aa'][l]
      layer.lineWidth = 6 + r() * r() * 75
      layer.beginPath()
      layer.moveTo(x, 600)
      layer.quadraticCurveTo(x + slope * 0.2, 200, x + slope, -30)
      layer.stroke()
    }
    for (let i = 0; i < 210; i++) {
      const x = r() * w,
        y = r() * 570 - 50
      const d = Math.hypot((x - 995) * 0.64, y - 273)
      if (d < r() * 250 + 55 + l * 45) continue
      const dark = ['#5c7a64', '#2d5547', '#112f2d'][l]
      const color = r() < 0.26 ? ['#f5ecac', '#a6b979', '#62855a'][l] : dark
      layer.globalAlpha = 0.23 + r() * 0.55
      for (let j = 0; j < 52; j++) {
        const a = r() * 6.28,
          t = r() * 105
        disc(x + Math.cos(a) * t, y + Math.sin(a) * t * 0.74, 6 + r() * 15, 3 + r() * 11, color, a)
      }
    }
    layer.globalAlpha = 1
    expose(15 - l * 3)
  }
  for (let i = 0; i < 280; i++) {
    const x = r() * w,
      y = r() * 520
    const radius = 1 + Math.pow(r(), 4) * 34
    layer.globalAlpha = (0.06 + r() * 0.37) * (1 - Math.min(0.9, Math.abs(x - 990) / 1140))
    disc(x, y, radius, radius, r() < 0.24 ? '#ffce8a' : '#ffffe2')
  }
  layer.globalAlpha = 1
  expose(4)
  for (let i = 0; i < 160; i++) {
    const x = 60 + r() * 1550,
      y = 300 + r() * 180
    const rad = 1 + r() ** 3 * 12
    disc(x, y, rad, rad, r() < 0.48 ? '#fff2b5aa' : '#ffbd7b77')
    glow(x, y, rad * 4, '#ffa05144')
  }
  expose(3)
  for (let i = 0; i < 46; i++) {
    const x = r() * 470 + 835
    layer.fillStyle = '#ffefbd10'
    layer.beginPath()
    layer.moveTo(x, -50)
    layer.lineTo(x - 360, 520)
    layer.lineTo(x - 360 - r() * 95, 520)
    layer.lineTo(x - r() * 25, -50)
    layer.fill()
  }
  expose(10)
  glow(1020, 118, 382, '#ffdfa5bd')
  glow(1020, 118, 113, '#fff6ddcf')
  glow(1020, 118, 38, '#fffde9')
  glow(830, 468, 450, '#dfebd28c')
  return new CanvasTexture(sky.canvas)
}

export function waveNoise() {
  const r = random(312)
  const bytes = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < bytes.length; i++) bytes[i] = r() * 256
  const t = new DataTexture(bytes, 256, 256)
  t.wrapS = t.wrapT = RepeatWrapping
  t.generateMipmaps = true
  t.magFilter = LinearFilter
  t.minFilter = LinearMipMapLinearFilter
  t.needsUpdate = true
  return t
}
