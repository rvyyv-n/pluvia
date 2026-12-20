import * as T from 'three'
import type { Stage } from './stage'
import vertexShader from './shaders/model.vert?raw'
import crystal from './shaders/glass.frag?raw'
import garden from './shaders/garden.frag?raw'

export const { sin, cos, PI } = Math
export const tau = 2 * PI
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export type Point = T.Vector3
export const color = (hex: number) => new T.Color().setHex(hex, T.LinearSRGBColorSpace)

export class Surface {
  points: number[] = []
  tones: number[] = []
  params: number[] = []
  faces: number[] = []
  get length() {
    return this.points.length / 3
  }
  vertex(p: Point, c: T.Color, u: number, v: number, type: number) {
    this.points.push(p.x, p.y, p.z)
    this.tones.push(c.r, c.g, c.b)
    this.params.push(u, v, type)
  }
  grid(w: number, h: number, tone: T.Color, type: number, fn: (u: number, v: number) => Point) {
    const base = this.length
    for (let j = 0; j <= h; j++)
      for (let i = 0; i <= w; i++) {
        const u = i / w,
          v = j / h
        this.vertex(fn(u, v), tone, u, v, type)
        if (i * j) {
          const a = base + j * (w + 1) + i
          this.faces.push(a - w - 2, a - w - 1, a, a - w - 2, a, a - 1)
        }
      }
  }
  tube(path: Point[], radius: number, end: number, tone: T.Color, type = 0, steps = 12, sides = 6) {
    const curve = new T.CatmullRomCurve3(path)
    const { normals, binormals } = curve.computeFrenetFrames(steps, false)
    const centers = curve.getSpacedPoints(steps)
    this.grid(sides, steps, tone, type, (u, v) => {
      const i = Math.round(v * steps),
        r = radius + (end - radius) * v
      return centers[i]
        .clone()
        .addScaledVector(normals[i], cos(u * tau) * r)
        .addScaledVector(binormals[i], sin(u * tau) * r)
    })
  }
  bead(center: Point, radius: number, c: T.Color, type = 0, sy = 1, n = 8) {
    this.grid(n, Math.ceil(n * 0.67), c, type, (u, v) => {
      const a = (v - 0.5) * PI
      return V(cos(a) * sin(u * tau), sin(a) * sy, cos(a) * cos(u * tau))
        .multiplyScalar(radius)
        .add(center)
    })
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
    g.setAttribute('tone', new T.Float32BufferAttribute(this.tones, 3))
    g.setAttribute('param', new T.Float32BufferAttribute(this.params, 3))
    g.setIndex(this.faces)
    g.computeVertexNormals()
    return g
  }
}

export function sculpture(world: Stage, motion = 0) {
  const body = new T.Group(),
    shell = new T.Group()
  world.scene.add(body)
  world.glass.add(shell)
  const uniforms = { ...world.u, motion: { value: motion }, loss: { value: 0 }, bend: { value: 0 } }
  function material(isGlass: boolean) {
    return new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader: isGlass ? crystal : garden,
      side: T.DoubleSide,
      transparent: isGlass,
      forceSinglePass: true,
    })
  }
  const solid = material(false),
    clear = material(true)
  function add(data: Surface, isGlass = false) {
    const mesh = new T.Mesh(data.geometry(), isGlass ? clear : solid)
    ;(isGlass ? shell : body).add(mesh)
    return mesh
  }
  function sync() {
    shell.position.copy(body.position)
    shell.rotation.copy(body.rotation)
    shell.scale.copy(body.scale)
    shell.visible = body.visible
  }
  return { body, shell, solid, clear, uniforms, add, sync }
}
export type Sculpture = ReturnType<typeof sculpture>
