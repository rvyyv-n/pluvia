import logo from '../assets/pluvia.svg?raw'
import { chapters, frame, wrap } from './timeline'
import { soundtrack } from './sound'
import type { Stage } from './stage'

const descriptions = [
  'A glass boat filled with blossoms on a rain-swept pool',
  'A koi with flowing fins and flowers under its scales',
  'A crystal chrysalis lit by a quiet pulse',
  'A butterfly with botanical veins and iridescent wings',
  'A raft of floating blossoms surrounding one white flower',
]
export function controls(world: Stage) {
  function get<T extends HTMLElement = HTMLElement>(selector: string) {
    return document.querySelector<T>(selector)!
  }
  const canvas = get<HTMLCanvasElement>('canvas')
  const play = get('#play'),
    sound = get('#sound')
  const hint = get('.hint'),
    mode = get('#mood')
  const line = get('.timeline'),
    number = get('#number'),
    title = get('h1')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController()
  const { signal } = controller
  const flower = new DOMParser().parseFromString(logo, 'image/svg+xml').querySelector('g')!
  document.querySelector('.brand svg')!.replaceChildren(flower)
  let position = 0,
    target = 0,
    auto = false,
    enabled = false,
    active = -1,
    mood = 0
  let audio: ReturnType<typeof soundtrack> | undefined
  let snap = 0,
    dirty = true,
    lastWheel = 0,
    previous = -1
  const pointer = world.pointer.clone()
  const reduced = () => media.matches && !auto
  function autoplay(on: boolean) {
    auto = on
    clearTimeout(snap)
    target = position
    play.setAttribute('aria-pressed', String(on))
    if (on) hint.classList.add('used')
    dirty = true
  }
  function seek(to: number) {
    if (auto) autoplay(false)
    clearTimeout(snap)
    hint.classList.add('used')
    target = to
    dirty = true
  }
  function step(dir: number) {
    seek(Math.round(target) + dir)
  }
  const stops = chapters.map((chapter, i) => {
    const button = document.createElement('button')
    button.setAttribute('aria-label', chapter)
    button.title = chapter
    button.addEventListener('click', () => seek(position + wrap(i - position + 2.5) - 2.5), {
      signal,
    })
    line.append(button)
    return button
  })
  const modes = document.querySelectorAll<HTMLButtonElement>('.modes button')
  modes.forEach((button, i) =>
    button.addEventListener(
      'click',
      () => {
        modes.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
        mood = i
        mode.textContent = button.title
        audio?.weather(mood)
        dirty = true
      },
      { signal },
    ),
  )
  play.addEventListener('click', () => autoplay(!auto), { signal })
  sound.addEventListener(
    'click',
    () => {
      audio ??= soundtrack()
      enabled = !enabled
      audio.weather(mood)
      audio.play(enabled)
      sound.setAttribute('aria-pressed', String(enabled))
      sound.querySelector('span')!.textContent = enabled ? 'Sound on' : 'Sound off'
    },
    { signal },
  )
  document.addEventListener(
    'visibilitychange',
    () => {
      audio?.play(enabled && !document.hidden)
      dirty = true
    },
    { signal },
  )
  media.addEventListener(
    'change',
    () => {
      autoplay(false)
      seek(Math.round(position))
      pointer.set(0, 0)
    },
    { signal },
  )
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code === 'KeyH') document.body.classList.toggle('immersive')
      else if (e.key === 'Escape' || e.key === 'Tab') {
        document.body.classList.remove('immersive')
        return
      } else if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) step(1)
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) step(-1)
      else if (e.key === 'Home') seek(position + wrap(-position + 2.5) - 2.5)
      else if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) autoplay(!auto)
      else return
      e.preventDefault()
    },
    { signal },
  )
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) return
      e.preventDefault()
      const delta =
        (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 24 : 1)
      if (!delta) return
      if (reduced()) {
        if (!lastWheel || e.timeStamp - lastWheel > 225) step(Math.sign(delta))
      } else {
        const travel = Math.min(0.52, Math.abs(delta) / 420)
        const dir = Math.sign(delta)
        seek(target + dir * travel)
        snap = window.setTimeout(() => {
          const nearest = Math.round(target)
          seek(
            Math.abs(target - nearest) < 0.065
              ? nearest
              : dir > 0
                ? Math.ceil(target)
                : Math.floor(target),
          )
        }, 195)
      }
      lastWheel = e.timeStamp
    },
    { signal, passive: false },
  )
  let drag: { x: number; y: number; start: number } | undefined
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary) return
      canvas.setPointerCapture(e.pointerId)
      drag = { x: e.clientX, y: e.clientY, start: position }
      if (!reduced()) world.ripple(e.clientX, e.clientY)
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!e.isPrimary) return
      if (!reduced())
        pointer.set((2 * e.clientX) / innerWidth - 1, 1 - (2 * e.clientY) / innerHeight)
      if (!drag) return
      const dx = drag.x - e.clientX,
        dy = drag.y - e.clientY
      const delta = Math.abs(dy) > Math.abs(dx) ? dy : dx
      if (Math.abs(delta) > 6) {
        const amount = Math.min(
          1,
          Math.abs(delta) / Math.min(innerHeight * 0.51, innerWidth * 0.73),
        )
        if (!reduced() || amount > 0.15)
          seek(drag.start + Math.sign(delta) * (reduced() ? 1 : amount))
      }
    },
    { signal },
  )
  canvas.addEventListener(
    'lostpointercapture',
    () => {
      if (drag && Math.abs(target - drag.start) > 0.001 && !auto) {
        const d = target - drag.start
        seek(Math.round(drag.start) + (Math.abs(d) > 0.14 ? Math.sign(d) : 0))
      }
      drag = undefined
    },
    { signal },
  )
  canvas.addEventListener('pointerleave', () => pointer.set(0, 0), { signal })

  function update(dt: number, time: number) {
    const resting = reduced()
    const ease = resting ? 1 : 1 - Math.exp(-dt * (drag ? 12 : 2.8))
    if (auto) target += dt / 10
    position += auto ? target - position : (target - position) * ease
    if (Math.abs(position - target) < 0.0001) position = target
    world.pointer.lerp(pointer, resting ? 1 : 1 - Math.exp(-dt * 2.8))
    const { night, dusk } = world.u
    night.value += (Number(mood === 1) - night.value) * ease
    dusk.value += (Number(mood === 2) - dusk.value) * ease
    const state = frame(position)
    if (active !== state.active) {
      active = state.active
      stops.forEach((b, i) =>
        i === active ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'),
      )
      number.textContent = '0' + (active + 1)
      title.textContent = chapters[active]
      canvas.setAttribute('aria-label', descriptions[active])
    }
    const progress = state.from === 4 ? 5 - 4 * state.blend : state.from + 1 + state.blend
    if (progress !== previous)
      for (let i = 0; i < stops.length; i++) {
        const fill = Math.max(0, Math.min(1, progress - i))
        stops[i].style.setProperty('--fill', String(fill))
      }
    previous = progress
    if (enabled) audio?.update(active, time)
    const render = dirty || !resting
    dirty = false
    return { position, render }
  }
  function dispose() {
    clearTimeout(snap)
    controller.abort()
    line.replaceChildren()
    void audio?.dispose()
  }
  return { update, reduced, dispose }
}
