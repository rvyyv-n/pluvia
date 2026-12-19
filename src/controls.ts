import logo from '../assets/pluvia.svg?raw'
import { chapters, end, smooth, transport } from './timeline'
import { sky } from './sky'
import { soundtrack } from './sound'
import type { Stage } from './stage'

const lines = [
  'The little boat sailed all night. The sky came no closer.',
  '“I know a way up,” said a fish who had never left the pond.',
  'Inside a drop of rain, it dreamed of fins that could catch the wind.',
  'When it woke, it took the moon under its wing.',
  'The flowers rose on tiptoe to give them one last push.',
]
const descriptions = [
  'A glass boat carrying the moon on a rain-swept pool',
  'A koi with flowing fins and flowers under its scales',
  'A crystal chrysalis lit by a quiet pulse',
  'A butterfly with botanical veins and iridescent wings',
  'A raft of floating blossoms surrounding one white flower',
  'The moon back in the sky above the boat',
]

export function controls(world: Stage) {
  function get<T extends HTMLElement = HTMLElement>(selector: string) {
    return document.querySelector<T>(selector)!
  }
  const main = get('main'), canvas = get<HTMLCanvasElement>('canvas')
  const play = get('#play'), sound = get('#sound'), caption = get('#line')
  const nav = get('nav'), mode = get('#mood')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = () => media.matches
  const controller = new AbortController()
  const { signal } = controller
  const flower = new DOMParser().parseFromString(logo, 'image/svg+xml').querySelector('g')!
  document.querySelector('.brand svg')!.replaceChildren(flower)
  const stars = sky(document.querySelector<SVGSVGElement>('.stars')!, get('#star span'))
  const player = transport(stars.mood === undefined ? 0 : end)
  const pointer = world.pointer.clone()
  let audio: ReturnType<typeof soundtrack> | undefined
  let enabled = false, active = -1, mood = stars.mood ?? 1
  let drag: { x: number; y: number; axis?: 'x' | 'y'; start: number } | undefined
  function click(selector: string, action: () => void) {
    get(selector).addEventListener('click', action, { signal })
  }
  function toggle() {
    player.play(!player.playing)
  }
  function home() {
    player.play(false)
    player.seek(0)
  }
  click('#begin', () => player.play(true))
  click('#replay', () => player.play(true, true))
  click('.brand', home)
  click('#play', toggle)
  click('#hide', () => document.body.classList.add('immersive'))
  click('#show', () => document.body.classList.remove('immersive'))

  const stops = [...chapters, 'Homecoming'].map((chapter, i) => {
    const button = document.createElement('button')
    button.setAttribute('aria-label', chapter)
    button.title = chapter
    button.addEventListener('click', () => player.seek(i + 1), { signal })
    nav.append(button)
    return button
  })
  const modes = document.querySelectorAll<HTMLButtonElement>('.modes button')
  function weather(i: number) {
    url.hidden = true
    mood = i
    modes.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
    mode.textContent = modes[i].title
    audio?.weather(mood)
  }
  modes.forEach((b, i) => b.addEventListener('click', () => weather(i), { signal }))
  click('#sound', () => {
    audio ??= soundtrack()
    enabled = !enabled
    audio.weather(mood)
    audio.play(enabled)
    sound.setAttribute('aria-pressed', String(enabled))
    get('#sound span').textContent = enabled ? 'Sound on' : 'Sound off'
  })
  document.addEventListener('visibilitychange', () => audio?.play(enabled && !document.hidden), { signal })
  media.addEventListener('change', () => {
    if (reduced()) player.play(false)
    pointer.set(0, 0)
  }, { signal })

  const share = get('#share'), url = get<HTMLInputElement>('input')
  weather(mood)
  world.u.night.value = Number(mood === 1)
  world.u.dusk.value = Number(mood === 2)
  let copied = 0
  click('#share', async () => {
    const link = stars.link(mood)
    try {
      await navigator.clipboard.writeText(link)
      share.textContent = 'Link copied'
      clearTimeout(copied)
      copied = window.setTimeout(() => { share.textContent = 'Share this sky' }, 2400)
    } catch {
      url.hidden = false
      url.value = link
      url.select()
    }
  })
  function cast(x: number, y: number) {
    url.hidden = true
    if (!reduced()) world.ripple(x, y)
    stars.cast(x, y, reduced())
    if (enabled) audio?.sparkle(x / innerWidth)
  }
  click('#star', () => cast(innerWidth * (0.1 + Math.random() * 0.8), innerHeight * (0.62 + Math.random() * 0.32)))
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'KeyH') document.body.classList.toggle('immersive')
    else if (e.key === 'Escape' || e.key === 'Tab') {
      document.body.classList.remove('immersive')
      if (e.key === 'Escape') url.hidden = true
      return
    } else if (e.target instanceof HTMLInputElement) return
    else if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) player.step(1)
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) player.step(-1)
    else if (e.key === 'Home') home()
    else if (e.key === 'End') player.seek(end)
    else if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) toggle()
    else return
    e.preventDefault()
  }, { signal })
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) return
    e.preventDefault()
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    const pixels = delta * (e.deltaMode === 1 ? 28 : e.deltaMode === 2 ? innerHeight : 1)
    player.scrub(Math.sign(pixels) * Math.min(0.24, Math.abs(pixels) / 720))
  }, { signal, passive: false })

  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, start: player.position }
  }, { signal })
  canvas.addEventListener('pointermove', (e) => {
    if (!e.isPrimary) return
    if (!reduced()) pointer.set(2 * e.clientX / innerWidth - 1, 1 - 2 * e.clientY / innerHeight)
    if (!drag) return
    const dx = drag.x - e.clientX, dy = drag.y - e.clientY
    if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 6)
      drag.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x'
    if (drag.axis) {
      const delta = drag.axis === 'y' ? dy / (innerHeight * 0.49) : dx / (innerWidth * 0.56)
      player.seek(drag.start + delta)
    }
  }, { signal })
  canvas.addEventListener('pointerup', (e) => {
    if (e.isPrimary && drag && !drag.axis) cast(e.clientX, e.clientY)
  }, { signal })
  canvas.addEventListener('lostpointercapture', () => { drag = undefined }, { signal })
  canvas.addEventListener('pointerleave', () => pointer.set(0, 0), { signal })

  function update(dt: number, time: number) {
    const p = player.tick(dt, !!drag)
    const ease = 1 - Math.exp(-dt * 2.8)
    world.pointer.lerp(pointer, ease)
    const { night, dusk } = world.u
    night.value += (Number(mood === 1) - night.value) * ease
    dusk.value += (Number(mood === 2) - dusk.value) * ease
    const scene = p < 0.32 && !player.playing ? 'opening' : p >= end - 0.04 ? 'ending' : 'film'
    if (main.dataset.scene !== scene) {
      main.dataset.scene = scene
      if (scene !== 'ending') url.hidden = true
    }
    if (play.ariaPressed !== String(player.playing)) play.ariaPressed = String(player.playing)
    const index = Math.max(0, Math.round(p) - 1)
    if (active !== index) {
      active = index
      stops.forEach((b, i) =>
        i === active ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'),
      )
      caption.textContent = lines[active] ?? 'Up went the moon.'
      canvas.setAttribute('aria-label', descriptions[active])
    }
    const gap = Math.abs(Math.max(1, p) - (active + 1))
    caption.style.opacity = String(1 - smooth(0.4, 0.5, gap))
    nav.style.setProperty('--progress', String(Math.max(0, (p - 1) / chapters.length)))
    if (enabled) audio?.update(active % chapters.length, time)
    return p
  }
  function dispose() {
    clearTimeout(copied)
    controller.abort()
    nav.replaceChildren()
    stars.dispose()
    void audio?.dispose()
  }
  return { update, reduced, dispose }
}
