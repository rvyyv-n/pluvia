import './style.css'
import { controls } from './controls'
import { atmosphere } from './atmosphere'
import { story } from './story'
import { quality } from './quality'
import { stage } from './stage'

const status = document.querySelector<HTMLElement>('#status')!
try {
  const canvas = document.querySelector('canvas')!
  const world = stage(canvas)
  const resolution = quality()
  atmosphere(world)
  const pose = story(world)
  const ui = controls(world)
  let resized = true
  let lost = false
  function contextLost(e: Event) {
    e.preventDefault()
    lost = true
    status.hidden = false
    status.textContent = 'Waiting for graphics to recover…'
  }
  function contextRestored() {
    resized = true
    lost = false
    status.hidden = true
  }
  canvas.addEventListener('webglcontextlost', contextLost)
  canvas.addEventListener('webglcontextrestored', contextRestored)
  const observer = new ResizeObserver(() => {
    resized = true
  })
  observer.observe(document.body)
  let frame = 0,
    time = 0,
    last = performance.now()
  function tick(now: number) {
    const elapsed = (now - last) / 1000
    const dt = Math.min(elapsed, 0.12)
    last = now
    if (!document.hidden && !lost) {
      if (!ui.reduced()) {
        time += dt
        if (resolution.sample(elapsed)) resized = true
      }
      const state = ui.update(dt, time)
      if (resized) world.resize(resolution.scale())
      if (resized || state.render) {
        pose(state.position, time)
        world.render(time)
      }
      resized = false
    }
    frame = requestAnimationFrame(tick)
  }
  tick(last)
  status.hidden = true
  function dispose() {
    canvas.removeEventListener('webglcontextlost', contextLost)
    canvas.removeEventListener('webglcontextrestored', contextRestored)
    cancelAnimationFrame(frame)
    observer.disconnect()
    ui.dispose()
    world.dispose()
  }
  import.meta.hot?.dispose(dispose)
  window.addEventListener(
    'pagehide',
    (e) => {
      if (!e.persisted) dispose()
    },
    { once: true },
  )
} catch (error) {
  status.textContent = 'Pluvia needs WebGL 2. Enable hardware acceleration and reload.'
  console.error(error)
}
