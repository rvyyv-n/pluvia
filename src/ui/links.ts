// Decode the previous edition's anonymous star links as positions on the pool.
export function readSky(hash: string) {
  const match = /^#sky=([012])((?:[0-9a-z]{2}){0,16})$/.exec(hash)
  if (!match) return
  return { mood: Number(match[1]), stars: match[2].match(/../g) ?? [] }
}

const encode = (n: number) => Math.max(0, Math.min(1295, Math.round((n + 32) * 20)))
  .toString(36).padStart(2, '0')

export function filmHash(film: number, launches: { x: number; z: number }[]) {
  return '#film=' + film + launches.slice(-16).map(p => encode(p.x) + encode(p.z)).join('')
}

export function readFilm(hash: string) {
  const old = readSky(hash)
  if (old) return {
    legacy: true,
    film: [1, 0, 2][old.mood],
    launches: old.stars.map(code => ({
      x: (parseInt(code[0], 36) / 35 - 0.5) * 8,
      z: parseInt(code[1], 36) / 35 * 7 - 4,
      born: -1,
    })),
  }
  const match = /^#film=([012])((?:[0-9a-z]{4}){0,16})$/.exec(hash)
  if (!match) return
  return {
    legacy: false,
    film: Number(match[1]),
    launches: Array.from(match[2].matchAll(/(..)(..)/g), m => ({
      x: parseInt(m[1], 36) / 20 - 32,
      z: parseInt(m[2], 36) / 20 - 32,
      born: -1,
    })),
  }
}
