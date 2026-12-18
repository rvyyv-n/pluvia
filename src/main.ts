import './style.css'
import { controls } from './controls'
import { atmosphere } from './atmosphere'
import { story } from './story'
import { stage } from './stage'

const status=document.querySelector<HTMLElement>('#status')!
try {
  const world=stage(document.querySelector('canvas')!)
  atmosphere(world)
  const pose=story(world)
  const ui=controls(world)
  let resized=true
  const observer=new ResizeObserver(()=>{resized=true})
  observer.observe(document.body)
  let frame=0, time=0, last=performance.now()
  function tick(now:number) {
    const dt=Math.min((now-last)/1000,.12)
    last=now
    if(!document.hidden){
      if(!ui.reduced())time+=dt
      const state=ui.update(dt,time)
      if(resized)world.resize()
      if(resized || state.render) {
        pose(state.position,time)
        world.render(time)
      }
      resized=false
    }
    frame=requestAnimationFrame(tick)
  }
  tick(last)
  status.hidden=true
  import.meta.hot?.dispose(()=>{
    cancelAnimationFrame(frame)
    observer.disconnect()
    ui.dispose()
    world.dispose()
  })
} catch(error) {
  status.textContent='Pluvia needs WebGL 2. Enable hardware acceleration and reload.'
  console.error(error)
}
