const ns = 'http://www.w3.org/2000/svg'
const digit = (n: number) => Math.min(35, Math.max(0, Math.round(n * 35))).toString(36)

export function readSky(hash: string) {
  const match = /^#sky=([012])((?:[0-9a-z]{2}){0,16})$/.exec(hash)
  if (!match) return
  return { mood: Number(match[1]), stars: match[2].match(/../g) ?? [] }
}

export function sky(element: SVGSVGElement, label: HTMLElement) {
  const saved = readSky(location.hash)
  const stars: { code: string; dot: SVGPathElement }[] = []
  const threads = document.createElementNS(ns, 'g')
  element.append(threads)

  function layout() {
    const w = element.clientWidth, h = element.clientHeight
    const span = Math.min(w * 0.84, h * 1.32)
    threads.replaceChildren()
    const points: { x: number; y: number }[] = []
    for (const { code, dot } of stars) {
      const x = (parseInt(code[0], 36) / 35 - 0.5) * span
      const y = h * (0.31 + parseInt(code[1], 36) / 35 * 0.19)
        - Math.abs(x) * h / span * 0.28
      const point = [x + w / 2, y].join(' ')
      dot.setAttribute('transform', 'translate(' + point + ')')
      if (points.length) {
        const distance = (p: { x: number; y: number }) => Math.hypot(p.x - x, p.y - y)
        const near = points.reduce((a, b) => distance(a) < distance(b) ? a : b)
        const line = document.createElementNS(ns, 'path')
        const bow = Math.abs(x - near.x) / span * h * 0.27
        line.setAttribute('d', `M${near.x + w / 2} ${near.y} Q${(near.x + x + w) / 2} ${(near.y + y) / 2 + bow} ${point}`)
        threads.append(line)
      }
      points.push({ x, y })
    }
  }
  function add(code: string) {
    if (stars.length === 16) stars.shift()!.dot.remove()
    const dot = document.createElementNS(ns, 'path')
    dot.setAttribute('d', 'M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9')
    element.append(dot)
    stars.push({ code, dot })
    label.textContent = stars.length === 1 ? '1 star' : stars.length + ' stars'
    layout()
    return dot
  }
  if (saved) for (const code of saved.stars) add(code)
  const observer = new ResizeObserver(layout)
  observer.observe(element)

  function cast(x: number, y: number, reduced: boolean) {
    const code = digit(x / innerWidth) + digit((y / innerHeight - 0.42) / 0.58)
    const dot = add(code)
    if (reduced) return
    const target = dot.getBoundingClientRect()
    const dx = x - target.x - target.width / 2
    const dy = y - target.y - target.height / 2
    dot.animate([
      { translate: dx + 'px ' + dy + 'px', scale: '0.2' },
      { translate: (dx * 0.7 + 32) + 'px ' + dy * 0.6 + 'px', scale: '1.65', offset: 0.4 },
      { translate: '0 0', scale: '1' },
    ], { duration: 1750, easing: 'cubic-bezier(.24,.58,.21,1)' })
  }
  return {
    mood: saved?.mood,
    cast,
    link: (mood: number) => location.href.split('#')[0] + '#sky=' + mood + stars.map(s => s.code).join(''),
    dispose: () => observer.disconnect(),
  }
}
