import logo from '../../assets/pluvia.svg?raw'
import { chapters, end, sceneAt, transport } from '../films/timeline'
import { readFilm, filmHash } from './links'
import { films, lineAt, readingStops } from '../films/scripts'
import { onCoverBoat, sailboat, type SailPose } from '../films/sail'
import { settings } from './settings'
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
  const controller = new AbortController()
  const { signal } = controller
  const display = settings(world, signal)
  const picker = get('.picker'), sailPicker = get('.sail-picker')
  const opening = get('.opening'), playback = get('.film'), ending = get('.ending'), sailUi = get('.sail')
  const sailNote = get('#sail-note'), backButton = get('#back')
  let film = 0
  let sailOrigin: 'opening' | 'ending' = 'ending'
  const sailor = sailboat()
  const held = new Set<string>()
  let sailDrag = false
  let lastPose: SailPose = sailor.pose()
  const destinations = films.map((story, i) => {
    const button = document.createElement('button')
    const number = document.createElement('span')
    number.setAttribute('aria-hidden', 'true')
    number.textContent = String(i + 1).padStart(2, '0')
    button.append(number, story.title)
    button.addEventListener('click', () => {
      if (i !== film) change(i)
    }, { signal })
    picker.append(button)
    return button
  })
  const sailDestinations = films.map((story, i) => {
    const button = document.createElement('button')
    button.textContent = story.title
    button.addEventListener('click', () => {
      if (i !== film) switchCourtyard(i)
    }, { signal })
    sailPicker.append(button)
    return button
  })
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let reduceMotion = media.matches
  const reduced = () => reduceMotion
  const flower = new DOMParser().parseFromString(logo, 'image/svg+xml').querySelector('g')!
  document.querySelector('.brand svg')!.replaceChildren(flower)
  let player: ReturnType<typeof transport>
  let beats: number[] = []
  const cue = (p: number) => p === 0 ? -1 : lineAt(films[film], p)
  const pointer = world.pointer.clone()
  let audio: ReturnType<typeof soundtrack> | undefined
  let enabled = false, active = -1, beat = -1, mood = 1
  let drag: { x: number; y: number; axis?: 'x' | 'y'; start: number; onBoat?: boolean } | undefined
  function click(selector: string, action: () => void) {
    get(selector).addEventListener('click', action, { signal })
  }
  function toggle() {
    player.play(!player.playing)
  }
  function exitSail(immediate = false) {
    if (!sailor.active && !immediate) return
    sailor.exit(immediate)
    held.clear()
    sailDrag = false
    world.clearWake()
  }
  function enterSail(fromCover = false) {
    url.hidden = true
    held.clear()
    sailDrag = false
    canvas.dataset.boat = ''
    world.clearWake()
    audio?.reset()
    sailOrigin = fromCover ? 'opening' : 'ending'
    backButton.textContent = fromCover ? 'Back to cover' : 'Back to ending'
    sailUi.dataset.moved = 'false'
    sailor.enter(film, fromCover)
    sailNote.textContent = ''
  }
  function home() {
    exitSail(true)
    audio?.reset()
    player = transport(0, films[film].secondsPerUnit)
  }
  click('#begin', () => player.play(true))
  click('#sail-cover', () => enterSail(true))
  click('#replay', () => {
    exitSail(true)
    audio?.reset()
    player.play(true, true)
  })
  click('#watch', () => {
    exitSail(true)
    audio?.reset()
    player.play(true, true)
  })
  click('#sail', () => enterSail(false))
  click('#back', () => exitSail())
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
  const share = get('#share'), url = get<HTMLInputElement>('.ending input')
  function applyFilm(index: number, start: number) {
    film = (index + films.length) % films.length
    const story = films[film]
    player = transport(start, story.secondsPerUnit)
    beats = readingStops(story)
    title.textContent = story.title
    stops.forEach((stop, i) => {
      stop.title = descriptions[film][i]
      stop.setAttribute('aria-label', stop.title)
    })
    active = -1
    destinations.forEach((button, i) => {
      button.ariaPressed = String(i === film)
    })
    sailDestinations.forEach((button, i) => {
      button.ariaPressed = String(i === film)
    })
    const next = films[(film + 1) % films.length].title
    get('#another span').textContent = next
    get('#another').setAttribute('aria-label', 'Next film, ' + next)
    get('#intro').textContent = story.intro
    get('#closing').textContent = story.ending
    mood = story.mood
    beat = -1
    url.hidden = true
    void world.preload(film)
    audio?.select(film, mood)
  }
  function select(index: number, start = 0) {
    exitSail(true)
    applyFilm(index, start)
  }
  function switchCourtyard(index: number) {
    applyFilm(index, sailOrigin === 'ending' ? end : 0)
    world.clearWake()
    sailUi.dataset.moved = 'false'
    sailor.enter(film, false)
    sailNote.textContent = ''
    history.replaceState(null, '', location.pathname + location.search + filmHash(film, world.launches))
  }
  function change(index: number) {
    select(index)
    history.replaceState(null, '', location.pathname + location.search + filmHash(film, world.launches))
  }
  function openLink() {
    const saved = readFilm(location.hash)
    world.launches.length = 0
    if (saved) world.launches.push(...saved.launches)
    select(saved?.film ?? 0, saved?.legacy ? end : 0)
    world.u.night.value = Number(mood === 1)
    world.u.dusk.value = Number(mood === 2)
    get('#launch span').textContent = world.launches.length ? 'Add another boat' : 'Tap the water to add a boat'
  }
  openLink()
  window.addEventListener('hashchange', openLink, { signal })
  click('#another', () => change(film + 1))
  click('#sound', () => {
    audio ??= soundtrack()
    enabled = !enabled
    if (enabled) audio.select(film, mood)
    audio.play(enabled)
    sound.setAttribute('aria-pressed', String(enabled))
    get('#sound span').textContent = enabled ? 'Sound on' : 'Sound off'
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) held.clear()
    audio?.play(enabled && !document.hidden)
  }, { signal })
  window.addEventListener('blur', () => held.clear(), { signal })
  media.addEventListener('change', (event) => {
    reduceMotion = event.matches
    if (reduceMotion && player.playing) player.play(false)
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
    get('#launch span').textContent = 'Add another boat'
    if (enabled) audio?.splash(x / innerWidth)
  }
  click('#launch', () => cast(innerWidth * (0.25 + Math.random() * 0.5), innerHeight * 0.75))
  window.addEventListener('keydown', (e) => {
    if (display.dialog.open || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'KeyH') document.body.classList.toggle('immersive')
    else if (e.key === 'Escape') {
      document.body.classList.remove('immersive')
      url.hidden = true
      if (sailor.active) {
        exitSail()
        e.preventDefault()
      }
      return
    } else if (e.key === 'Tab') {
      document.body.classList.remove('immersive')
      return
    } else if (e.target instanceof HTMLInputElement) return
    else if (sailor.active) {
      if (e.key === 'Home') home()
      else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        held.add(e.code)
      } else return
    } else if (main.dataset.scene === 'opening' && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp'].includes(e.code)) {
      enterSail(true)
      held.add(e.code)
    } else if (main.dataset.scene === 'opening' && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      change(film + (e.key === 'ArrowLeft' ? -1 : 1))
      if (picker.contains(document.activeElement)) destinations[film].focus()
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') player.step(1, beats, cue)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') player.step(-1, beats, cue)
    else if (e.key === 'PageDown' || e.key === 'PageUp') player.step(e.key === 'PageDown' ? 1 : -1, chapterStops)
    else if (e.key === 'Home') home()
    else if (e.key === 'End') player.seek(end)
    else if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) toggle()
    else return
    e.preventDefault()
  }, { signal })
  window.addEventListener('keyup', (e) => {
    held.delete(e.code)
  }, { signal })
  window.addEventListener('wheel', (e) => {
    if (display.dialog.open || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    if (sailor.active) return
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    const pixels = delta * (e.deltaMode === 1 ? 28 : e.deltaMode === 2 ? innerHeight : 1)
    player.scrub(Math.sign(pixels) * Math.min(0.24, Math.abs(pixels) / 720))
  }, { signal, passive: false })

  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    if (sailor.active) {
      sailDrag = true
      const hit = world.ripple(e.clientX, e.clientY, reduced(), true)
      if (hit) sailor.setTarget(hit.x, hit.z, true)
      return
    }
    const probe = main.dataset.scene === 'opening' ? world.ripple(e.clientX, e.clientY, true, false) : undefined
    drag = {
      x: e.clientX,
      y: e.clientY,
      start: player.position,
      onBoat: !!(probe && onCoverBoat(probe.x, probe.z)),
    }
  }, { signal })
  canvas.addEventListener('pointermove', (e) => {
    if (!e.isPrimary) return
    if (!reduced()) pointer.set(2 * e.clientX / innerWidth - 1, 1 - 2 * e.clientY / innerHeight)
    if (sailor.active) {
      if (!sailDrag) return
      const hit = world.ripple(e.clientX, e.clientY, reduced(), false)
      if (hit) sailor.setTarget(hit.x, hit.z, true)
      return
    }
    if (!drag) {
      if (main.dataset.scene === 'opening' && e.pointerType === 'mouse') {
        const probe = world.ripple(e.clientX, e.clientY, true, false)
        canvas.dataset.boat = probe && onCoverBoat(probe.x, probe.z) ? 'hover' : ''
      } else if (canvas.dataset.boat) {
        canvas.dataset.boat = ''
      }
      return
    }
    const dx = drag.x - e.clientX, dy = drag.y - e.clientY
    if (drag.onBoat && Math.hypot(dx, dy) > 6) {
      drag = undefined
      enterSail(true)
      sailDrag = true
      const hit = world.ripple(e.clientX, e.clientY, reduced(), true)
      if (hit) sailor.setTarget(hit.x, hit.z, true)
      if (enabled) audio?.splash(e.clientX / innerWidth)
      return
    }
    if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 6)
      drag.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x'
    if (drag.axis) {
      const delta = drag.axis === 'y' ? dy / (innerHeight * 0.49) : dx / (innerWidth * 0.56)
      player.seek(drag.start + delta, false)
    }
  }, { signal })
  canvas.addEventListener('pointerup', (e) => {
    if (!e.isPrimary) return
    if (sailor.active) {
      sailDrag = false
      sailor.releaseTarget()
      return
    }
    if (drag && !drag.axis) {
      if (drag.onBoat) {
        drag = undefined
        world.ripple(e.clientX, e.clientY, reduced(), true)
        enterSail(true)
        if (enabled) audio?.splash(e.clientX / innerWidth)
      } else {
        cast(e.clientX, e.clientY)
      }
    }
  }, { signal })
  canvas.addEventListener('lostpointercapture', () => {
    drag = undefined
    if (sailDrag) {
      sailDrag = false
      sailor.releaseTarget()
    }
  }, { signal })
  canvas.addEventListener('pointerleave', () => {
    pointer.set(0, 0)
    canvas.dataset.boat = ''
  }, { signal })

  function update(dt: number, time: number) {
    const paused = display.dialog.open
    if (paused) held.clear()
    const p = paused || sailor.active ? player.position : player.tick(dt, !!drag)
    const forward = (held.has('ArrowUp') || held.has('KeyW') ? 1 : 0) - (held.has('ArrowDown') || held.has('KeyS') ? 1 : 0)
    const turn = (held.has('ArrowLeft') || held.has('KeyA') ? 1 : 0) - (held.has('ArrowRight') || held.has('KeyD') ? 1 : 0)
    const stepped = paused ? { wake: null, events: [] } : sailor.step(dt, { forward, turn, target: null }, reduced())
    if (stepped.wake) world.leaveWake(stepped.wake.x, stepped.wake.z, stepped.wake.strength)
    for (const ev of stepped.events) {
      if (!reduced()) world.leaveWake(ev.x, ev.z, 0.95)
      if (!enabled) continue
      if (ev.kind === 'cue') audio?.cue(ev.effect, ev.pan)
      else if (ev.kind === 'note') audio?.note(ev.frequency, ev.pan, ev.warmth)
      else audio?.chime(ev.frequencies)
    }
    lastPose = sailor.pose()
    if (sailor.active) {
      if (sailNote.textContent !== lastPose.courtyard.note) {
        sailNote.textContent = lastPose.courtyard.note
        if (!reduced()) sailNote.animate({ opacity: [0, 1] }, 220)
      }
      if (lastPose.moved && sailUi.dataset.moved !== 'true') sailUi.dataset.moved = 'true'
    }
    const ease = 1 - Math.exp(-dt * 2.8)
    world.pointer.lerp(pointer, ease)
    const { night, dusk } = world.u
    night.value += (Number(mood === 1) - night.value) * ease
    dusk.value += (Number(mood === 2) - dusk.value) * ease
    const scene = sailor.active ? 'sail' : sceneAt(p, player.playing, main.dataset.scene === 'opening')
    if (main.dataset.scene !== scene) {
      const prevScene = main.dataset.scene
      const focused = document.activeElement
      main.dataset.scene = scene
      if (scene !== 'opening') canvas.dataset.boat = ''
      opening.inert = picker.inert = scene !== 'opening'
      playback.inert = scene !== 'film'
      ending.inert = scene !== 'ending'
      sailUi.inert = scene !== 'sail'
      if (focused?.closest('[inert]')) {
        const target =
          scene === 'opening'
            ? prevScene === 'sail'
              ? get('#sail-cover')
              : get('#begin')
            : scene === 'film'
              ? play
              : scene === 'sail'
                ? get('#back')
                : prevScene === 'sail'
                  ? get('#sail')
                  : get('#replay')
        target.focus({ preventScroll: true })
      }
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
    if (enabled) audio?.update(time, p, dt, !sailor.active && player.playing && !paused, player.jumping || sailor.active)
    return p
  }
  function dispose() {
    clearTimeout(copied)
    held.clear()
    display.dialog.close()
    controller.abort()
    picker.replaceChildren()
    sailPicker.replaceChildren()
    nav.replaceChildren()
    void audio?.dispose()
  }
  return { update, reduced, dispose, settings: display, get film() { return film }, get sail() { return lastPose } }
}
