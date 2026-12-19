import './style.css'
import { controls } from './controls'
import { atmosphere } from './atmosphere'
import { story } from './story'
import { quality } from './quality'
import { stage } from './stage'
import { smooth } from './timeline'

const status = document.querySelector<HTMLElement>('#status')!
try {
  const canvas = document.querySelector('canvas')!
  const world = stage(canvas)
  const resolution = quality()
  const weather = atmosphere(world)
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
  let disposed = false
  let opened = 0
  let frame = 0,
    time = 0,
    last = performance.now()
  function tick(now: number) {
    const elapsed = (now - last) / 1000
    const dt = Math.min(elapsed, 0.12)
    last = now
    if ((!document.hidden || !frame) && !lost) {
      time += ui.reduced() ? dt * 0.35 : dt
      if (resolution.sample(elapsed)) resized = true
      const position = ui.update(dt, time)
      if (resized) world.resize(resolution.scale())
      pose(position, time)
      weather()
      const reveal = ui.reduced() ? 0 : (1 - smooth(0, 2200, now - opened)) * (1 - smooth(0, 0.5, position))
      world.render(time, reveal)
      if (reveal < 0.12 && !document.body.classList.contains('arrived'))
        document.body.classList.add('arrived')
      resized = false
    }
    frame = requestAnimationFrame(tick)
  }
  void world.ready.then(() => {
    if (disposed) return
    opened = last = performance.now()
    tick(opened)
    if (!lost) status.hidden = true
  })
  function dispose() {
    disposed = true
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
