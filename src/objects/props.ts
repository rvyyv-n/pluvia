import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { color } from '../scene/model'
import type { Stage } from '../scene/stage'
import { smooth } from '../films/timeline'
import finish from '../scene/shaders/props.frag?raw'

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const root = new T.Group()
  root.position.set(x, y, z)
  parent.add(root)
  return root
}

// Let the waterline hide a prop as it enters or leaves the scene.
export function rise(root: T.Group, amount: number, height: number) {
  root.visible = amount > 0
  root.position.y = height * (amount - 1)
}

export function interval(p: number, enter: number, hold: number, leave: number, exit: number) {
  return smooth(enter, hold, p) * (1 - smooth(leave, exit, p))
}

export function workshop(world: Stage) {
  const materials = new Map<number, T.ShaderMaterial>()
  const sphere = new T.SphereGeometry(1, 32, 20)
  const blocks = new Map<string, T.BufferGeometry>()
  function part(
    parent: T.Object3D,
    shape: T.BufferGeometry,
    hex: number,
    x: number,
    y: number,
    z: number,
  ) {
    let material = materials.get(hex)
    if (!material) {
      material = new T.ShaderMaterial({
        uniforms: { ...world.u, pigment: { value: color(hex) } },
        vertexShader: `
          varying vec3 pos, local, norm;
          void main(){
            local = position;
            vec4 p = modelMatrix * vec4(position,1.);
            pos = p.xyz;
            norm = normalMatrix * normal;
            gl_Position = projectionMatrix * viewMatrix * p;
          }`,
        fragmentShader: finish,
        side: T.DoubleSide,
      })
      materials.set(hex, material)
    }
    const mesh = new T.Mesh(shape, material)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  function box(
    parent: T.Object3D,
    hex: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    radius = 0.018,
  ) {
    const key = [w, h, d, radius].join('/')
    let shape = blocks.get(key)
    if (!shape) {
      shape = radius ? new RoundedBoxGeometry(w, h, d, radius >= 0.04 ? 4 : 2, radius) : new T.BoxGeometry(w, h, d)
      blocks.set(key, shape)
    }
    return part(parent, shape, hex, x, y, z)
  }
  function oval(
    parent: T.Object3D,
    hex: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = part(parent, sphere, hex, x, y, z)
    mesh.scale.set(w, h, d)
    return mesh
  }
  function label(parent: T.Object3D, text: string, x: number, y: number, z: number, width: number) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 144
    const pen = canvas.getContext('2d')!
    pen.fillStyle = '#f0d6a0'
    pen.fillRect(0, 0, 512, 144)
    pen.strokeStyle = '#785434'
    pen.lineWidth = 4
    pen.strokeRect(9, 9, 494, 126)
    pen.fillStyle = '#432514'
    pen.textAlign = 'center'
    pen.font = 'bold 88px monospace'
    pen.fillText(text, 256, 100, 458)
    const map = new T.CanvasTexture(canvas)
    const ink = new T.ShaderMaterial({
      uniforms: { map: { value: map } },
      vertexShader: `
        varying vec2 st;
        varying float height;
        void main(){
          st=uv;
          vec4 p=modelMatrix*vec4(position,1.);
          height=p.y;
          gl_Position=projectionMatrix*viewMatrix*p;
        }`,
      fragmentShader: `
        varying vec2 st;
        varying float height;
        uniform sampler2D map;
        void main(){
          if(height<0.)discard;
          gl_FragColor=texture2D(map,st);
        }`,
    })
    ink.addEventListener('dispose', () => map.dispose())
    const mesh = new T.Mesh(new T.PlaneGeometry(width, (width * 144) / 512), ink)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  return { part, box, oval, label }
}
export type Workshop = ReturnType<typeof workshop>
