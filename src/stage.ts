import * as T from 'three'
import { grove, waveNoise } from './grove'
import poolShader from './pool.glsl?raw'
import lensShader from './lens.glsl?raw'

const screen = `
varying vec2 uv0;
void main(){ uv0=uv; gl_Position=vec4(position.xy,1.,1.); }`

export function stage(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({canvas, powerPreference:'high-performance'})
  renderer.autoClear=false
  renderer.setClearColor(0,0)
  const camera = new T.PerspectiveCamera(32,1,.1,50)
  const mirror = camera.clone()
  const scene = new T.Scene()
  const glass = new T.Scene()
  const picture = new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
  const reflection = new T.WebGLRenderTarget()
  const forest = grove(), noise = waveNoise()
  const u = {
    forest:{value:forest}, noiseMap:{value:noise},
    reflection:{value:reflection.texture}, picture:{value:picture.texture}, depth:{value:picture.depthTexture},
    under:{value:new T.FramebufferTexture(1,1)},
    pixel:{value:new T.Vector2()}, lens:{value:new T.Vector2()}, drift:{value:new T.Vector2()},
    viewToWorld:{value:camera.matrixWorld}, impact:{value:new T.Vector3(0,0,-9)},
    time:{value:0}, focus:{value:8}, shade:{value:0}, night:{value:0}, dusk:{value:0},
    reflected:{value:0}
  }
  function plane(fragmentShader:string) {
    const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms:u,vertexShader:screen,fragmentShader,depthTest:false,depthWrite:false
    }))
    mesh.frustumCulled=false
    return mesh
  }
  const pool=plane(poolShader), lens=plane(lensShader)
  const pointer=new T.Vector2()
  const look=new T.Vector3()
  function resize(scale=1) {
    const {clientWidth:w,clientHeight:h}=canvas
    const ratio=Math.min(devicePixelRatio,1.8,Math.sqrt(2100000/(w*h)))*scale
    const width=Math.max(1,Math.round(w*ratio)), height=Math.max(1,Math.round(h*ratio))
    renderer.setSize(width,height,false)
    picture.setSize(width,height)
    reflection.setSize(Math.ceil(width*.54),Math.ceil(height*.54))
    u.under.value.dispose()
    u.under.value=new T.FramebufferTexture(width,height)
    u.under.value.minFilter=u.under.value.magFilter=T.LinearFilter
    u.pixel.value.set(1/width,1/height)
    camera.aspect=mirror.aspect=w/h
    camera.fov=mirror.fov=2*Math.atan(.28*Math.max(1,1.07/camera.aspect))*180/Math.PI
    camera.updateProjectionMatrix()
    mirror.updateProjectionMatrix()
    u.lens.value.set(camera.aspect,1).multiplyScalar(Math.tan(camera.fov*Math.PI/360))
  }
  function render(t:number) {
    u.time.value=t
    camera.position.set(.34*Math.sin(t*.17)+pointer.x*.2,2.51+pointer.y*.13,8+.12*Math.cos(t*.27))
    look.set(0,.66,0)
    camera.lookAt(look)
    u.focus.value=camera.position.distanceTo(look)
    u.drift.value.set(camera.position.x*.024, pointer.y*.009)
    mirror.position.copy(camera.position)
    mirror.position.y*=-1
    mirror.lookAt(0,-look.y,0)
    renderer.setRenderTarget(reflection)
    renderer.clear()
    u.reflected.value=1
    renderer.render(scene,mirror)
    renderer.render(glass,mirror)
    u.reflected.value=0
    renderer.setRenderTarget(picture)
    renderer.clear()
    camera.updateMatrixWorld()
    renderer.render(pool,camera)
    renderer.render(scene,camera)
    if(glass.children.length) {
      renderer.copyFramebufferToTexture(u.under.value)
      renderer.render(glass,camera)
    }
    renderer.setRenderTarget(null)
    renderer.render(lens,camera)
  }
  function dispose() {
    for(const root of [pool,lens,scene,glass]) root.traverse(obj=>{
      if(obj instanceof T.Mesh || obj instanceof T.Points) {
        obj.geometry.dispose()
        obj.material.dispose()
        if(obj instanceof T.InstancedMesh)obj.dispose()
      }
    })
    for(const resource of [forest,noise,picture,reflection,u.under.value,renderer]) resource.dispose()
  }
  return {u,scene,glass,pointer,resize,render,dispose}
}
export type Stage = ReturnType<typeof stage>
