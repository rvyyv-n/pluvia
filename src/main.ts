import { atmosphere } from './atmosphere'
import { story } from './story'
import { stage } from './stage'

const status=document.querySelector<HTMLElement>('#status')!
try {
  const world=stage(document.querySelector('canvas')!)
  atmosphere(world)
  const pose=story(world)
  const observer=new ResizeObserver(()=>world.resize())
  observer.observe(document.body)
  world.resize()
  let frame=0, time=0, last=performance.now()
  function tick(now:number) {
    time+=Math.min((now-last)/1000,.1)
    last=now
    pose(0,time)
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
