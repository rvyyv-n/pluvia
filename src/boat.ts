import { sculpture, V, color, type Point, Surface, sin, cos } from './model'
import type { Stage } from './stage'
import { random } from './grove'
import { blush, cream, gold, rose, spray, flower } from './flowers'

export function boat(world:Stage) {
  const model=sculpture(world,1)
  const garden=new Surface(), panels=new Surface(), beads=new Surface()
  const r=random(183)
  const mint=color(0xafe1d7), champagne=color(0xffddb9), pink=color(0xfbb5ac)
  function fold(a:Point,b:Point,c:Point,tint=mint) {
    const base=panels.length
    const n=38
    const ab=b.clone().sub(a),ac=c.clone().sub(a)
    const normal=ab.clone().cross(ac).normalize()
    for(let j=0,k=base;j<=n;j++){
      for(let i=0;i<=n-j;i++,k++){
        const u=i/n,v=j/n
        const p=a.clone().addScaledVector(ab,u).addScaledVector(ac,v)
        p.addScaledVector(normal,sin(u*Math.PI)*sin(v*Math.PI)*sin((u+v)*Math.PI)*.062)
        panels.vertex(p,tint,u,v,1)
        if(i+j<n) {
          const next=k+n-j+1
          panels.faces.push(k,k+1,next)
          if(i+j<n-1)panels.faces.push(k+1,next+1,next)
        }
      }
    }
  }
  function rim(a:Point,b:Point,thickness=.019) {
    panels.tube([a,b],thickness,thickness,mint,2,2,12)
    const offset=V(0,-.012,.007)
    garden.tube([a.clone().add(offset),b.clone().add(offset)],.005,.005,gold,3,2)
    for(let i=0;i<12;i++){
      const p=a.clone().lerp(b,r())
      p.y+=.009
      beads.bead(p,.006+r()**3*.029,champagne,2,.95)
    }
  }
  const peak=V(-.15,1.91,-.08)
  for(const s of [-1,1]){
    const foot=V(.08,.39,.48*s)
    for(const side of [-1,1]){
      const tip=V(side*2.19,1.04,0), corner=V(side*1.17,-.057,.34*s)
      const seam=V(-side*.28,.52,.74*s),center=V(0,-.045,s*.49)
      const base=V(side*1.22,.29,.01)
      fold(peak,foot,base,side===1?champagne:mint)
      fold(tip,corner,seam,side===s?mint:pink)
      fold(corner,center,seam,champagne)
      fold(center,V(side*.28,.52,.74*s),seam,mint)
      rim(tip,seam,.024)
      rim(tip,corner)
      rim(corner,seam,.011)
      rim(peak,base,.015)
      for(let i=0;i<55;i++){
        const t=r(),p=tip.clone().lerp(corner,t).lerp(seam,r())
        p.z+=.018*s
        beads.bead(p,.004+r()**4*.028,mint,2,1.15,6)
      }
    }
    rim(peak,foot)
  }
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const a=.25+r()*1.17
      const x=side*a
      const y=.45+.32*a+r()*.14
      const z=(r()-.36)*.64
      flower(garden,r,V(x,y,z),V(r()-.5,.3+r(),.68),.095+r()*.179,[blush,cream,cream,rose][i%4])
    }
    for(let i=0;i<8;i++){
      const x=side*(.39+r()*.89)
      const root=V(x*.78,.25,r()*.34)
      const end=V(x,.7+(.36+.52*r())*(1-Math.abs(x-.84*side)*.73),r()*.45-.12)
      spray(garden,r,root,end,.052+r()**2*.161,i%4?cream:blush)
    }
    for(let i=0;i<22;i++) {
      const p=V(r()*1.32*side,.19+r()*.91,.55-r()*.42)
      garden.bead(p,.009+r()**2*.025,gold,4,1,6)
    }
  }
  model.add(garden)
  model.add(panels,true)
  model.add(beads,true)
  function pose(t:number) {
    model.body.position.set(.045*sin(t*.45),.003+.023*sin(t*1.36),0)
    model.body.rotation.set(.023*cos(t),-.24+.086*sin(t*.39),.023*cos(t*.91))
    model.sync()
  }
  return {...model,pose}
}
