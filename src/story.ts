import * as T from 'three'
import { boat } from './boat'
import { koi } from './koi'
import { chrysalis } from './chrysalis'
import { glasswing } from './glasswing'
import { bloom } from './bloom'
import { random } from './grove'
import { frame, smooth } from './timeline'
import { sculpture, Surface, V, sin, cos, tau, color, type Sculpture } from './model'
import { petal } from './flowers'
import type { Stage } from './stage'

function fragments(world:Stage, forms:Sculpture[]){
  const r=random(621)
  const drift=sculpture(world)
  const beads=new Surface(), petals=new Surface()
  beads.bead(V(),1,color(0xb4e9dd),2,1.12,7)
  petal(petals,V(),V(0,1,0),V(1,0,0),1,.53,undefined,.29,5)
  const drops=new T.InstancedMesh(beads.geometry(),drift.clear,600)
  const flakes=new T.InstancedMesh(petals.geometry(),drift.solid,120)
  drops.frustumCulled=flakes.frustumCulled=false
  drift.shell.add(drops)
  drift.body.add(flakes)
  const tmp=new T.Object3D()
  const points=forms.map((form,i)=>{
    const geometry=(form.shell.children[0] as T.Mesh|undefined)?.geometry
    return Array.from({length:720},(_,j)=>{
      if(!geometry)return V(2.42*cos(j*2.4)*r(),.14+r()*.85,1.76*sin(j*2.4)*r())
      const attr=geometry.getAttribute('position')
      const p=V().fromBufferAttribute(attr,Math.floor(r()*attr.count))
      if(i===3)p.z*=.65
      return p
    })
  })
  const seeds=points[0].map(()=>[r()*tau,r(),r(),r()])
  const a=V(),b=V()
  return (from:number,to:number,f:number,t:number)=>{
    const visible=f>.006 && f<.994
    drift.body.visible=drift.shell.visible=visible
    if(!visible)return
    forms[from].body.updateMatrixWorld()
    forms[to].body.updateMatrixWorld()
    for(let i=0;i<720;i++){
      const [angle,h,size,speed]=seeds[i]
      const g=smooth(speed*.26,.71+speed*.29,f)
      const arc=sin(g*Math.PI)
      const phase=angle+g*(3+h*3)+t*.28
      a.copy(points[from][i]).applyMatrix4(forms[from].body.matrixWorld)
      b.copy(points[to][i]).applyMatrix4(forms[to].body.matrixWorld)
      tmp.position.lerpVectors(a,b,g)
      const spread=from===2?.48:from===1?.52:1
      tmp.position.x+=arc*cos(phase)*(.3+h)*spread
      tmp.position.y+=arc*(.14+h*.97+.68*sin(phase))*(from===2?.2:1)
      tmp.position.z+=arc*sin(phase)*1.24
      tmp.rotation.set(angle+g*7,h+g*5,phase)
      const radius=i<600?.011+size**3*.081:.075+.136*size
      tmp.scale.setScalar(arc*radius*(from===4?.33:from===2?.52:from===3?.69:1))
      tmp.updateMatrix()
      if(i<600)drops.setMatrixAt(i,tmp.matrix)
      else flakes.setMatrixAt(i-600,tmp.matrix)
    }
    drops.instanceMatrix.needsUpdate=flakes.instanceMatrix.needsUpdate=true
  }
}

export function story(world:Stage){
  const vessel=boat(world),fish=koi(world),pod=chrysalis(world),wings=glasswing(world),garden=bloom(world)
  const forms=[vessel,fish,pod,wings,garden]
  const transition=fragments(world,forms)
  const views=[V(0,.76,0),V(.54,1.34,.12),V(.34,1.61,-.86),V(.72,1.82,.51),V(3.33,.36,-1.41)]
  return (position:number,t:number)=>{
    const {from,to,blend:f}=frame(position)
    // The pod stays intact until the folded wings have broken through.
    const outgoing=from===2?smooth(.33,.7,f):from===1?smooth(.19,.69,f):smooth(.04,.66,f)
    const incoming=1-(from===2?smooth(.18,.56,f):from===3?smooth(.21,.65,f):smooth(.35,.96,f))
    for(let i=0;i<forms.length;i++) {
      const m=forms[i]
      const loss=i===from?outgoing:i===to?incoming:1
      m.uniforms.loss.value=loss
      m.body.visible=m.shell.visible=loss<1
    }
    world.u.shade.value=1-vessel.uniforms.loss.value
    vessel.uniforms.bend.value=to===0?incoming:0
    vessel.pose(t)
    fish.pose(t,from===1?smooth(0,.54,f):0)
    pod.pose(t,from===2?smooth(.01,.5,f):0)
    wings.pose(t,to===3?smooth(.35,.99,f):1)
    garden.pose(t,from===3?1-smooth(.27,1,f):0,from===4?f:0)
    transition(from,to,f,t)
    world.framing.lerpVectors(views[from],views[to],from===3?smooth(.25,1,f):f)
    if(from===2)world.framing.z+=.82*sin(Math.PI*f)
    if(from===3)world.framing.z+=.91*sin(Math.PI*f)
  }
}
