import { sculpture, Surface, V, color, sin, cos, PI, tau } from './model'
import type { Stage } from './stage'
import { random } from './grove'
import { gold, cream, flower, blush } from './flowers'

export function chrysalis(world:Stage) {
  const pod=sculpture(world,5)
  const shell=new Surface(), bands=new Surface(), fractures=new Surface()
  const r=random(621), aqua=color(0xabead9)
  function skin(u:number,v:number){
    const a=u*tau+.6*sin(v*4)
    const ribs=1+.075*cos(8*a-v*6)+.026*sin(v*35)
    const radius=(sin(v*PI)**.6*(.6-.19*v)+v**8*.037)*ribs
    return V(cos(a)*radius+.085*sin(6*v),v*2.63-1.32,sin(a)*radius)
  }
  shell.grid(72,74,aqua,6,skin)
  for(let i=0;i<8;i++) {
    const path=Array.from({length:44},(_,j)=>skin(i/8+.092*sin(j/43*PI),j/43))
    shell.tube(path,.027,.018,blush,2,45)
    bands.tube(path,.008,.004,gold,3,45)
    for(let j=1;j<16;j++)shell.bead(path[j*2],r()*.032,aqua,2)
    let u=r()
    const line=[]
    for(let j=0;j<16;j++){
      u+=r()*.058-.029
      const p=skin(u,(j+1)/17)
      line.push(p)
      if(j%3===1)fractures.tube([p,skin(u+.068,(j+.6)/17),skin(u+.09,(j+.24)/17)],.009,.001,cream,4,5)
    }
    fractures.tube(line,.003,.016,cream,4,35)
  }
  for(const v of [.08,.16,.22,.81,.88,.94]){
    const path=Array.from({length:42},(_,i)=>skin(i/41,v+.024*cos(i/41*tau*4)))
    bands.tube(path,.012,.012,gold,3,48)
    for(let i=0;i<20;i++)bands.bead(path[i*2],.008+r()**2*.023,gold,3)
  }
  bands.tube([V(-.024,1.27,0),V(.04,1.69,0),V(-.15,2.41,0),V(.06,6,0)],.009,.003,gold,3,46)
  bands.bead(V(0,1.33,0),.072,gold,3,1.53)
  shell.bead(V(0,-1.38,0),.07,aqua,2,1.55,18)
  for(let i=0;i<24;i++){
    const p=skin(i*.32,.18+i*.024).multiplyScalar(.58)
    flower(bands,r,p,V(p.x,.3,p.z+.1),r()*.135+.09,i%3?blush:cream,1,5)
  }
  bands.bead(V(),.271,gold,4,1.5,24)
  pod.add(bands)
  const cracks=pod.add(fractures)
  pod.add(shell,true)
  function pose(t:number,split:number) {
    pod.uniforms.bend.value=split
    pod.body.position.set(.05*sin(t*.7),1.73+.059*cos(t*.83),0)
    pod.body.rotation.set(.11,.28*sin(t*.42)+t*.12,.085*sin(t*.7))
    cracks.geometry.setDrawRange(0,Math.floor(split*cracks.geometry.index!.count/3)*3)
    pod.sync()
  }
  return {...pod,pose}
}
