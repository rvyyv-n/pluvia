import { readFile, writeFile } from 'node:fs/promises'

const libraries = ['three', '@fontsource/cormorant-garamond', '@fontsource/dm-sans']
const notices = await Promise.all(
  libraries.map(async (name) => {
    const license = await readFile('node_modules/' + name + '/LICENSE', 'utf8')
    return name + '\n\n' + license.trim()
  }),
)
await writeFile('dist/third-party.txt', notices.join('\n\n---\n\n') + '\n')

// Only an explicitly chosen public origin belongs in a share card.
if (process.env.SITE_ORIGIN) {
  const { protocol, origin } = new URL(process.env.SITE_ORIGIN)
  if (protocol !== 'https:') throw new Error('SITE_ORIGIN must use HTTPS')
  const html = await readFile('dist/index.html', 'utf8')
  await writeFile(
    'dist/index.html',
    html.replaceAll('content="/pluvia.jpg"', 'content="' + origin + '/pluvia.jpg"'),
  )
}
