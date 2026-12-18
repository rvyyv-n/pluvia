import { CatmullRomCurve3 } from 'three'
import { sculpture, Surface, V, color, sin, cos, PI, tau, type Point } from './model'
import type { Stage } from './stage'
import { random } from './grove'
import { gold, cream, flower, leaf, blush, rose } from './flowers'

export function glasswing(world:Stage) {
  const insect=sculpture(world,6)
  const wings=new Surface(), veins=new Surface(), jewels=new Surface()
  const r=random(148), jade=color(0x87e5d7), ink=color(0x4e4033)
  function wing(s:number,top:boolean){
    const outline=new CatmullRomCurve3((top?[
      [.05,.27],[.54,.83],[1.23,1.26],[2.16,1.5],[2.36,1.43],[2.27,.94],
      [2.06,.48],[1.79,.12],[1.32,-.06],[.74,-.15],[.06,-.09]
    ]:[
      [.075,.02],[.75,.06],[1.48,.01],[1.79,-.28],[1.67,-.69],[1.44,-.96],
      [1.29,-1.43],[1.13,-1.12],[.78,-1.21],[.44,-1.09],[.2,-.76],[.045,-.34]
    ]).map(([x,y])=>V(s*x,y,0)))
    const anchors=outline.getSpacedPoints(128)
    const root=V(.064*s,top?.08:-.19,top?.02:-.096)
    function surface(u:number,v:number){
      const f=u*127.999,i=Math.floor(f)
      const a=anchors[i].clone().lerp(anchors[i+1],f-i)
      a.multiplyScalar(1+(top?.011:.019)*sin(u*PI*32))
      const p=root.clone().lerp(a,v)
      p.z+=sin(v*PI)*.124+v*(.095*sin(u*8)+.034*sin(u*PI*26))+(top?.02:-.1)
      return p
    }
    function trace(path:Point[],size:number,end=size) {
      veins.tube(path,size,end,gold,3,path.length,5)
    }
    wings.grid(128,28,top?jade:blush,7,surface)
    for(const v of [.87,.97,1]){
      const path=Array.from({length:121},(_,i)=>surface(i/120,v))
      trace(path,v===1?.016:.006)
      if(v===1)wings.tube(path,.027,.021,jade,2,144,8)
    }
    for(let i=1;i<16;i++){
      const u=i/16
      const branch=(v:number)=>surface(u+(top?.036:-.029)*sin(v*PI),v)
      const path=Array.from({length:18},(_,j)=>branch(j/17))
      trace(path,.016,.004)
      for(let j=1;j<5;j++){
        const v=.28+j*.107
        const point=branch(v)
        const tip=surface(u+(top?.062:-.062),v+.133)
        trace([point,surface(u+(top?.054:-.054),v+.07),tip],.004,.001)
        if((i+j)%4===1)leaf(veins,point,tip,.02+r()*.024,color(0x83975e))
      }
      const drop=surface(u-.031,.924)
      jewels.bead(drop,.022+r()*.021,cream,2,1.14)
      veins.bead(drop,.015,gold,4)
      if(i>1 && i<15){
        const v=.42+sin(i*2.37)*.14
        const p=branch(v)
        flower(veins,r,p,V(s*.29,r()-.5,1),.065+r()**2*.124,[blush,cream,rose,cream][i%4],i%3?1:2,5)
      }
      for(let j=0;j<9;j++){
        const p=surface(u+r()*.05,r()*.74+.22)
        if(j%2)jewels.bead(p,.009+r()**2*.039,jade,2)
        else veins.bead(p,.004+r()*.011,gold,3)
      }
    }
    for(let i=0;i<96;i++)veins.bead(surface(i/96,.975),.008+(i%3)*.003,cream,3,1,5)
  }
  for(const s of [-1,1]){
    wing(s,true)
    wing(s,false)
    const tip=V(s*.56,1.04,.25)
    veins.tube([V(.037*s,.33,.06),V(.16*s,.64,.12),V(.37*s,.94,.19),tip],.014,.006,ink,3,25)
    jewels.bead(tip,.044,blush,2,1.12)
    veins.bead(tip,.025,gold,3)
    veins.bead(V(.062*s,.325,.126),.052,ink,3)
  }
  for(let i=0;i<12;i++){
    const p=V(0,.31-i*.092,.118)
    const size=i<4?.094:.079-(i-4)*.007
    veins.bead(p,size,ink,3,1.35,14)
    veins.bead(p.clone().add(V(0,-.04,.009)),size,gold,3,.21,12)
    jewels.bead(p.clone().add(V(0,0,size)),size*.55,jade,2,1.12)
  }
  insect.add(veins)
  insect.add(wings,true)
  insect.add(jewels,true)
  function pose(t:number,opening:number) {
    insect.uniforms.bend.value=opening
    insect.body.position.set(.115*sin(t*.64),1.84+.091*sin(1.7*t),0)
    insect.body.rotation.set(-.17+.086*sin(t*.73),.17*sin(t*.62),.084*cos(t*.82))
    insect.body.scale.setScalar(.91+.09*opening)
    insect.sync()
  }
  return {...insect,pose}
}
