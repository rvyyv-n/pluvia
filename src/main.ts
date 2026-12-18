import { atmosphere } from './atmosphere'
import { boat } from './boat'
import { stage } from './stage'

const status=document.querySelector<HTMLElement>('#status')!
try {
  const world=stage(document.querySelector('canvas')!)
  atmosphere(world)
  const vessel=boat(world)
  world.u.shade.value=1
  const observer=new ResizeObserver(()=>world.resize())
  observer.observe(document.body)
  world.resize()
  let frame=0, time=0, last=performance.now()
  function tick(now:number) {
    time+=Math.min((now-last)/1000,.1)
    last=now
    vessel.pose(time)
    world.render(time)
    frame=requestAnimationFrame(tick)
  }
  tick(last)
  status.hidden=true
  import.meta.hot?.dispose(()=>{
    cancelAnimationFrame(frame)
    observer.disconnect()
    world.dispose()
  })
} catch(error) {
  status.textContent='Pluvia needs WebGL 2. Enable hardware acceleration and reload.'
  console.error(error)
}
