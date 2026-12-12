// The gallery, shots and measurements travel with the review page, outside the game's bundle and offline cache.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { scenes } from './scenes.mjs'

const out = 'review/lighting'
const input = 'qa-output/studio'
mkdirSync(out + '/shots', { recursive: true })
for (const [id] of scenes) {
  for (const key of ['ink', 'soft', 'sun', 'moon']) {
    const name = '/shots/' + id + '-' + key + '.webp'
    copyFileSync(input + name, out + name)
  }
}
copyFileSync(input + '/timings.json', out + '/timings.json')
// Serve modules with a .js extension even on static hosts without an .mjs MIME type.
for (const file of ['index.html', 'preview.css', 'preview.mjs', 'scenes.mjs']) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8')
  writeFileSync(out + '/' + file.replace('.mjs', '.js'), source.replaceAll('.mjs', '.js'))
}
