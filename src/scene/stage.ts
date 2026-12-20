import * as T from 'three'
import { pixelRatio, type Quality } from './quality'
import { grove, waveNoise } from './grove'
import poolShader from './shaders/pool.glsl?raw'
import lensShader from './shaders/lens.glsl?raw'

const screen = `
varying vec2 uv0;
void main(){ uv0=uv; gl_Position=vec4(position.xy,1.,1.); }`

export function stage(canvas: HTMLCanvasElement, initialFilm = 0) {
  const renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance' })
  renderer.autoClear = false
  function clearReflection() {
    renderer.setClearColor(0, 0)
  }
  clearReflection()
  canvas.addEventListener('webglcontextrestored', clearReflection)
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 50)
  const mirror = camera.clone()
  camera.layers.enable(1)
  const scene = new T.Scene()
  const weather = new T.Scene()
  const rings = new T.Scene()
  const slopes = new T.WebGLRenderTarget(1024, 1024, { depthBuffer: false })
  const glass = new T.Scene()
  const picture = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1) })
  const blur = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const reflection = new T.WebGLRenderTarget(1, 1, {
    generateMipmaps: true,
    minFilter: T.LinearMipMapLinearFilter,
  })
  const forest = grove(),
    noise = waveNoise()
  let disposed = false
  const names = ['shift', 'piano', 'moving'] as const
  const views = names.map((name) => {
    const fallback = new T.Texture(forest.image)
    fallback.needsUpdate = true
    const uniform = { value: fallback as T.Texture }
    let texture: T.Texture = fallback
    let loading: Promise<void> | undefined
    function load() {
      if (loading) return loading
      loading = new Promise<void>((resolve) => {
        const image = new Image()
        image.decoding = 'async'
        image.onload = () => {
          if (!disposed) {
            const loaded = new T.Texture(image)
            loaded.needsUpdate = true
            texture.dispose()
            texture = loaded
            uniform.value = loaded
          }
          resolve()
        }
        image.onerror = () => resolve()
        image.src = '/courtyards/' + name + '.webp'
      })
      return loading
    }
    return {
      get texture() { return texture },
      uniform,
      load,
    }
  })
  const first = ((initialFilm % views.length) + views.length) % views.length
  function preload(film: number) {
    const index = ((film % views.length) + views.length) % views.length
    return views[index].load()
  }
  let idle = 0
  const ready = preload(first).then(() => {
    if (disposed) return
    idle = window.setTimeout(() => {
      if (disposed) return
      for (let i = 0; i < views.length; i++) if (i !== first) void views[i].load()
    }, 180)
  })
  const u = {
    shift: views[0].uniform,
    piano: views[1].uniform,
    moving: views[2].uniform,
    depthOfField: { value: 1 },
    filmGrain: { value: 1 },
    wide: { value: 0 },
    home: { value: 0 },
    touch: { value: -9 },
    slopes: { value: slopes.texture },
    soft: { value: blur.texture },
    forest: { value: forest },
    noiseMap: { value: noise },
    reflection: { value: reflection.texture },
    picture: { value: picture.texture },
    depth: { value: picture.depthTexture },
    under: { value: new T.FramebufferTexture(1, 1) },
    pixel: { value: new T.Vector2() },
    lens: { value: new T.Vector2() },
    drift: { value: new T.Vector2() },
    viewToWorld: { value: camera.matrixWorld },
    impacts: { value: Array.from({ length: 4 }, () => new T.Vector3(0, 0, -9)) },
    wake: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, -9, 0)) },
    time: { value: 0 },
    focus: { value: 8 },
    boatPose: { value: new T.Vector4() },
    shade: { value: 0 },
    night: { value: 1 },
    dusk: { value: 0 },
    reflected: { value: 0 },
  }
  function plane(fragmentShader: string) {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: u,
        vertexShader: screen,
        fragmentShader,
        depthTest: false,
        depthWrite: false,
      }),
    )
    mesh.frustumCulled = false
    return mesh
  }
  const pool = plane(poolShader),
    lens = plane(lensShader)
  const defocus = plane(`
    varying vec2 uv0;
    uniform sampler2D picture, depth;
    uniform float focus;
    uniform vec2 pixel;
    void main(){
      vec3 sum=vec3(0.);
      float weight=.0;
      vec2 v=vec2(1.,0.);
      for(int i=0;i<16;i++){
        v=mat2(-.7374,.6755,-.6755,-.7374)*v;
        vec2 uv=uv0+v*vec2(pixel.x/pixel.y,1.)*sqrt(float(i))*.0043;
        float z=.1/(1.-texture2D(depth,uv).x*.998);
        float w=smoothstep(1.,3.,abs(focus-z))*(1.-step(44.,z));
        sum+=texture2D(picture,uv).rgb;
        weight+=w;
      }
      gl_FragColor=vec4(sum/16.,weight/16.);
    }`)
  const pointer = new T.Vector2()
  const look = new T.Vector3()
  const framing = new T.Vector3(0, 0.76, 0)
  const track = new T.Vector3()
  const launches: { x: number; z: number; born: number }[] = []
  function resize(mode: Quality, scale: number) {
    const { clientWidth: w, clientHeight: h } = canvas
    const ratio = pixelRatio(mode, w * h, devicePixelRatio, scale)
    const width = Math.max(1, Math.round(w * ratio)),
      height = Math.max(1, Math.round(h * ratio))
    renderer.setSize(width, height, false)
    const rainSize = Math.max(width, height) < 960 ? 640 : 1024
    slopes.setSize(rainSize, rainSize)
    picture.setSize(width, height)
    blur.setSize(Math.ceil(width / 5), Math.ceil(height / 5))
    const detail = mode === 'high' ? 0.7 : 0.54
    reflection.setSize(Math.ceil(width * detail), Math.ceil(height * detail))
    u.under.value.dispose()
    u.under.value = new T.FramebufferTexture(width, height)
    u.under.value.minFilter = u.under.value.magFilter = T.LinearFilter
    u.pixel.value.set(1 / width, 1 / height)
    camera.aspect = mirror.aspect = w / h
    camera.fov = mirror.fov =
      (2 * Math.atan(0.28 * Math.max(1, 1.18 / camera.aspect)) * 180) / Math.PI
    camera.updateProjectionMatrix()
    mirror.updateProjectionMatrix()
    u.lens.value.set(camera.aspect, 1).multiplyScalar(Math.tan((camera.fov * Math.PI) / 360))
  }
  function render(t: number, reveal: number) {
    u.time.value = t
    const portrait = Math.max(0, 1 - camera.aspect)
    const bookend = u.wide.value
    const offset = Math.max(0, Math.min(1, (camera.aspect - 0.92) * 3))
      * bookend * (1 - u.home.value) * Math.min(3, camera.aspect * 1.14)
    const sailing = track.z
    const followX = track.x * 0.42 * sailing
    const lookX = track.x * 0.52 * sailing
    const followZ = track.y * 0.25 * sailing
    const lookZ = track.y * 0.28 * sailing
    camera.position.set(
      (0.34 * Math.sin(t * 0.17) + pointer.x * 0.2) * Math.min(1, camera.aspect) * (1 - sailing * 0.85) - offset + followX,
      2.51 + framing.x + pointer.y * 0.13 * (1 - sailing * 0.85) + u.wide.value * portrait * 2 * (1 - sailing * 0.55),
      8 + framing.z * (1 - portrait * 0.86 * (1 - sailing * 0.78)) + 0.12 * Math.cos(t * 0.27) * (1 - sailing) + reveal * 2 + followZ,
    )
    look.set(-offset + lookX, framing.y + u.wide.value * portrait * 2 * (1 - sailing * 0.78), lookZ)
    camera.lookAt(look)
    u.focus.value = camera.position.distanceTo(look)
    u.focus.value += Math.min(1.55, Math.max(0, -u.boatPose.value.z)) * u.dusk.value * (1 - sailing)
    u.drift.value.set((camera.position.x + offset - followX) * 0.041, pointer.y * 0.013 * (1 - sailing))
    mirror.position.copy(camera.position)
    mirror.position.y *= -1
    mirror.lookAt(-offset + lookX, -look.y, lookZ)
    renderer.setRenderTarget(slopes)
    renderer.clear()
    renderer.render(rings, camera)
    renderer.setRenderTarget(reflection)
    renderer.clear()
    u.reflected.value = 1
    renderer.render(scene, mirror)
    renderer.render(glass, mirror)
    u.reflected.value = 0
    renderer.setRenderTarget(picture)
    renderer.clear()
    camera.updateMatrixWorld()
    renderer.render(pool, camera)
    renderer.render(scene, camera)
    if (glass.children.some(group => group.visible && group.children.length)) {
      renderer.copyFramebufferToTexture(u.under.value)
      renderer.render(glass, camera)
    }
    renderer.render(weather, camera)
    if (bookend < 0.999 && u.depthOfField.value) {
      renderer.setRenderTarget(blur)
      renderer.render(defocus, camera)
    }
    renderer.setRenderTarget(null)
    renderer.render(lens, camera)
  }
  const hit = new T.Vector3()
  let drop = 0
  let wakeDrop = 0
  function ripple(x: number, y: number, reduced: boolean, emit = true) {
    hit
      .set((2 * x) / canvas.clientWidth - 1, 1 - (2 * y) / canvas.clientHeight, 0.5)
      .unproject(camera)
    hit.sub(camera.position).normalize()
    if (hit.y >= -camera.position.y / 26) return
    hit.multiplyScalar(-camera.position.y / hit.y).add(camera.position)
    if (reduced || !emit) return hit
    u.touch.value = u.time.value
    u.impacts.value[drop].set(hit.x, hit.z, u.time.value)
    drop = (drop + 1) % u.impacts.value.length
    return hit
  }
  function leaveWake(x: number, z: number, strength = 1) {
    u.wake.value[wakeDrop].set(x, z, u.time.value, strength)
    wakeDrop = (wakeDrop + 1) % u.wake.value.length
  }
  function clearWake() {
    for (const mark of u.wake.value) mark.set(0, 0, -9, 0)
  }
  function releaseResources() {
    for (const root of [pool, lens, defocus, scene, glass, weather, rings])
      root.traverse((obj) => {
        if (obj instanceof T.Mesh || obj instanceof T.Points) {
          obj.geometry.dispose()
          obj.material.dispose()
          if (obj instanceof T.InstancedMesh) obj.dispose()
        }
      })
    for (const resource of [forest, ...views.map(view => view.texture), noise, picture, blur, reflection, slopes, u.under.value])
      resource.dispose()
  }
  // Detach the old context's disposal listeners before Three uploads these assets again.
  canvas.addEventListener('webglcontextlost', releaseResources)
  function dispose() {
    disposed = true
    clearTimeout(idle)
    canvas.removeEventListener('webglcontextlost', releaseResources)
    canvas.removeEventListener('webglcontextrestored', clearReflection)
    releaseResources()
    renderer.dispose()
  }
  return { ready, preload, u, scene, glass, weather, rings, framing, track, launches, pointer, ripple, leaveWake, clearWake, resize, render, dispose }
}
export type Stage = ReturnType<typeof stage>
