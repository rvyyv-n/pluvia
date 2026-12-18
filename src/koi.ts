import { sculpture, Surface, V, color, sin, cos, PI, tau } from './model'
import type { Stage } from './stage'
import { random } from './grove'
import { gold, rose, cream, blush, flower, leaf } from './flowers'

export function koi(world:Stage) {
  const fish=sculpture(world,4)
  const shell=new Surface(), details=new Surface(), drops=new Surface()
  const r=random(76)
  const coral=color(0xff9171), jade=color(0xa7e9e0)
  function skin(t:number,a:number) {
    const girth=.65*Math.pow(Math.max(.0001,sin(PI*Math.pow(t,.69))),.61)*(1-.36*t)+.106*t
    return V(t*2.85-1.98,.1*sin(t*6)+sin(a)*girth,cos(a)*girth*.77)
  }
  shell.grid(64,72,jade,4,(u,v)=>skin(v,u*tau))
  for(let i=0;i<21;i++){
    const t=.12+r()*.66
    const p=skin(t,r()*tau)
    p.y*=.6
    p.z*=.34
    flower(details,r,p,V(.3-r(),r()-.35,1),(.14+r()*.135)*(1-t*.63),[cream,coral,rose,blush][i%4],i%2?1:2,5)
    leaf(details,p,p.clone().add(V(.17,r()-.5,-.1)),.067)
  }
  for(let i=0;i<95;i++){
    const p=skin(.1+r()*.81,r()*tau)
    p.z*=.88
    p.y*=.82
    drops.bead(p,.007+r()**3*.049,jade,2)
  }
  for(const s of [-1,1]){
    const eye=V(-1.64,.211,s*.345)
    details.bead(eye,.088,gold,3,1,16)
    details.bead(eye.clone().add(V(-.023,.006,.031*s)),.073,color(0x1e2722),0,1,16)
    details.bead(eye.clone().add(V(-.055,.043,.098*s)),.017,cream,4)
    const arc=(a:number)=>s>0?a:PI-a
    for(let j=0;j<2;j++){
      const points=Array.from({length:16},(_,i)=>skin(.156+.051*sin(i/15*PI)+j*.018,arc(i/15*2.33-1.21)))
      details.tube(points,.007,.012,gold,3,20)
    }
    details.tube([V(-1.935,-.078,.09*s),V(-2.06,-.22,.23*s),V(-1.99,-.34,.34*s),V(-1.76,-.37,.5*s)],.018,.002,gold,3)
    for(let i=0;i<7;i++)for(let j=0;j<12;j++){
      const t=.26+.047*j+.023*(i%2)
      const line=Array.from({length:7},(_,k)=>skin(t+.037*sin(k/6*PI),arc((i-3.5+k/6)*.31)))
      details.tube(line,.003,.003,i%3===1?cream:gold,3,6,3)
    }
  }
  function fin(point:(u:number,v:number)=>ReturnType<typeof V>,count:number) {
    shell.grid(42,24,blush,5,point)
    for(let i=0;i<=count;i++){
      const path=Array.from({length:9},(_,j)=>point(i/count,j/8))
      details.tube(path,i%3?.006:.012,.001,i%3?cream:gold,3,10,4)
    }
    shell.tube(Array.from({length:35},(_,i)=>point(i/34,1)),.009,.007,jade,2,40)
  }
  for(const s of [-1,1]){
    fin((u,v)=>V(.735+v*(.84+u*.67)+.17*sin(v*3.2),-.054+s*(.083*u+v*u*(.73+.24*sin(v*5.1))+.07*v*sin(u*6.28)),
      v*(.083*sin(u*9+v*3)+.12*s*u)+sin(u*35)*v*.027),17)
    fin((u,v)=>V(-1.19+u*.46+v*(.54+.56*u),-.1-v*(.45+.35*sin(u*PI))+.13*sin(v*5+u),
      s*(.37+v*(.5+.11*sin(v*5+5*u)))),12)
    fin((u,v)=>V(.06+.34*u+v*.62,-.21-v*(.33+.21*sin(u*PI)),s*(.11+v*.3)),7)
  }
  fin((u,v)=>skin(.21+.62*u,PI*.5).add(V(.46*v,v*(.44+.08*sin(u*17))*(1-u*.91),v*.16*sin(u*9))),21)
  fish.add(details)
  fish.add(shell,true)
  const bubbles=fish.add(drops,true)
  function pose(t:number,curl:number) {
    fish.uniforms.bend.value=curl
    bubbles.rotation.x=t*.28
    fish.body.position.set(.14*sin(t*.47),1.41+.12*cos(t*.9)-.48*curl,0)
    fish.body.rotation.set(-.16+.07*sin(t*.64),-.11+.18*sin(t*.46),-.14+.09*cos(t*.8)-curl*1.2)
    fish.body.scale.setScalar(1-.45*curl)
    fish.sync()
  }
  return {...fish,pose}
}
