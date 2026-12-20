import logo from '../../assets/pluvia.svg?raw'
import { chapters, end, transport } from '../films/timeline'
import { readFilm, filmHash } from './links'
import { films, lineAt, readingStops } from '../films/scripts'
import { soundtrack } from '../audio/sound'
import type { Stage } from '../scene/stage'

const descriptions = [
  ['Work boots', 'A fish named Dad', 'The cocoon', 'First flight', 'The last shift', 'The locker'],
  ['Bar fourteen', 'The reply', 'Slow practice', 'Taking turns', 'A perfect answer', 'Same page'],
  ['Box eleven', 'The steps', 'The first boat', 'Folding paper', 'The handoff', 'Two boats'],
]

export function controls(world: Stage) {
  function get<T extends HTMLElement = HTMLElement>(selector: string) {
    return document.querySelector<T>(selector)!
  }
  const main = get('main'), canvas = get<HTMLCanvasElement>('canvas')
  const play = get('#play'), sound = get('#sound'), caption = get('#line')
  const nav = get('nav'), title = get('h1')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = () => media.matches
  const controller = new AbortController()
  const { signal } = controller
  const flower = new DOMParser().parseFromString(logo, 'image/svg+xml').querySelector('g')!
  document.querySelector('.brand svg')!.replaceChildren(flower)
  let film = 0
  let player: ReturnType<typeof transport>
  let beats: number[] = []
  const cue = (p: number) => p === 0 ? -1 : lineAt(films[film], p)
  const pointer = world.pointer.clone()
  let audio: ReturnType<typeof soundtrack> | undefined
  let enabled = false, active = -1, beat = -1, mood = 1
  let drag: { x: number; y: number; axis?: 'x' | 'y'; start: number } | undefined
  function click(selector: string, action: () => void) {
    get(selector).addEventListener('click', action, { signal })
  }
  function toggle() {
    player.play(!player.playing)
  }
  function home() {
    audio?.reset()
    player = transport(0, films[film].secondsPerUnit)
    main.dataset.scene = 'opening'
  }
  click('#begin', () => player.play(true))
  click('#replay', () => {
    audio?.reset()
    player.play(true, true)
  })
  click('.brand', home)
  click('#play', toggle)
  click('#hide', () => document.body.classList.add('immersive'))
  click('#show', () => document.body.classList.remove('immersive'))

  const chapterStops = Array.from({ length: end }, (_, i) => i + 1)
  const stops = [...chapters, 'Homecoming'].map((chapter, i) => {
    const button = document.createElement('button')
    button.setAttribute('aria-label', chapter)
    button.title = chapter
    button.addEventListener('click', () => player.seek(i + 1), { signal })
    nav.append(button)
    return button
  })
  const share = get('#share'), url = get<HTMLInputElement>('input')
  function select(index: number, start = 0) {
    film = (index + films.length) % films.length
    const story = films[film]
    player = transport(start, story.secondsPerUnit)
    beats = readingStops(story)
    title.textContent = story.title
    stops.forEach((stop,i) => {
      stop.title = descriptions[film][i]
      stop.setAttribute('aria-label', stop.title)
    })
    active = -1
    get('#number').textContent = '0' + (film + 1)
    get('#intro').textContent = story.intro
    get('#closing').textContent = story.ending
    mood = story.mood
    beat = -1
    url.hidden = true
    audio?.select(film, mood)
  }
  function change(direction: number) {
    select(film + direction)
    history.replaceState(null, '', location.pathname + filmHash(film, world.launches))
  }
  function openLink() {
    const saved = readFilm(location.hash)
    world.launches.length = 0
    if (saved) world.launches.push(...saved.launches)
    select(saved?.film ?? 0, saved?.legacy ? end : 0)
    world.u.night.value = Number(mood === 1)
    world.u.dusk.value = Number(mood === 2)
    get('#launch span').textContent = world.launches.length ? 'Launch another boat' : 'Tap the water to sail a boat'
  }
  openLink()
  window.addEventListener('hashchange', openLink, { signal })
  click('#prev', () => change(-1))
  click('#next', () => change(1))
  click('#another', () => change(1))
  click('#sound', () => {
    audio ??= soundtrack()
    enabled = !enabled
    if (enabled) audio.select(film, mood)
    audio.play(enabled)
    sound.setAttribute('aria-pressed', String(enabled))
    get('#sound span').textContent = enabled ? 'Sound on' : 'Sound off'
  })
  document.addEventListener('visibilitychange', () => audio?.play(enabled && !document.hidden), { signal })
  media.addEventListener('change', () => {
    if (reduced() && player.playing) player.play(false)
    pointer.set(0, 0)
  }, { signal })

  let copied = 0
  click('#share', async () => {
    const link = location.origin + location.pathname + filmHash(film, world.launches)
    try {
      await navigator.clipboard.writeText(link)
      share.textContent = 'Link copied'
      clearTimeout(copied)
      copied = window.setTimeout(() => { share.textContent = 'Copy link' }, 2400)
    } catch {
      url.hidden = false
      url.value = link
      url.select()
    }
  })
  function cast(x: number, y: number) {
    url.hidden = true
    const hit = world.ripple(x, y, reduced())
    if (!hit) return
    if (world.launches.length >= 16) world.launches.shift()
    world.launches.push({ x: hit.x, z: hit.z, born: world.u.time.value })
    get('#launch span').textContent = 'Launch another boat'
    if (enabled) audio?.splash(x / innerWidth)
  }
  click('#launch', () => cast(innerWidth * (0.25 + Math.random() * 0.5), innerHeight * 0.75))
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'KeyH') document.body.classList.toggle('immersive')
    else if (e.key === 'Escape' || e.key === 'Tab') {
      document.body.classList.remove('immersive')
      if (e.key === 'Escape') url.hidden = true
      return
    } else if (e.target instanceof HTMLInputElement) return
    else if (main.dataset.scene === 'opening' && ['ArrowLeft', 'ArrowRight'].includes(e.key))
      change(e.key === 'ArrowLeft' ? -1 : 1)
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') player.step(1, beats, cue)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') player.step(-1, beats, cue)
    else if (e.key === 'PageDown' || e.key === 'PageUp') player.step(e.key === 'PageDown' ? 1 : -1, chapterStops)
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
      player.seek(drag.start + delta, false)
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
      canvas.setAttribute('aria-label', descriptions[film][active])
    }
    const line = lineAt(films[film], p)
    if (beat !== line) {
      beat = line
      caption.textContent = films[film].lines[beat]?.[1] ?? ''
      if (player.playing && !reduced()) caption.animate({ opacity: [0, 1] }, 180)
    }
    nav.style.setProperty('--progress', String(Math.max(0, (p - 1) / chapters.length)))
    if (enabled) audio?.update(time, p, dt, player.playing, player.jumping)
    return p
  }
  function dispose() {
    clearTimeout(copied)
    controller.abort()
    nav.replaceChildren()
    void audio?.dispose()
  }
  return { update, reduced, dispose, get film() { return film } }
}
