import type { Quality } from '../scene/quality'
import type { Stage } from '../scene/stage'

const notes = {
  eco: 'Lowers resolution to save power.',
  auto: 'Adjusts detail for smooth playback.',
  high: 'Sharper detail. May slow playback.',
}

export function settings(world: Stage, signal: AbortSignal) {
  const dialog = document.querySelector<HTMLDialogElement>('#preferences')!
  const quality = dialog.querySelectorAll<HTMLInputElement>('[name="quality"]')
  const depth = dialog.querySelector<HTMLInputElement>('#depth')!
  const grain = dialog.querySelector<HTMLInputElement>('#grain')!
  const note = dialog.querySelector('#quality-note')!
  const key = 'pluvia.display'
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
    for (const option of quality) {
      if (option.value === saved?.quality) option.checked = true
    }
    depth.checked = saved?.depth !== false
    grain.checked = saved?.grain !== false
  } catch {
    // Storage can be blocked or contain an outdated preference.
  }

  function apply() {
    const mode = dialog.querySelector<HTMLInputElement>('[name="quality"]:checked')!.value as Quality
    note.textContent = notes[mode]
    world.u.depthOfField.value = Number(depth.checked)
    world.u.filmGrain.value = Number(grain.checked)
    return mode
  }
  const state = { dialog, quality: apply() }
  dialog.addEventListener('change', () => {
    state.quality = apply()
    try {
      localStorage.setItem(key, JSON.stringify({ quality: state.quality, depth: depth.checked, grain: grain.checked }))
    } catch {
      // The current session still uses the selected settings.
    }
  }, { signal })
  document.querySelector('#settings')!.addEventListener('click', () => dialog.showModal(), { signal })
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close()
  }, { signal })
  return state
}
