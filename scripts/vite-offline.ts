// Writes dist/sw.js (from src/offline/sw.js) listing every built file, so the app can run offline on the iPad. Only for
// the main deploy: a PR preview build (BASE_PATH /<repo>/pr-preview/pr-<n>/) writes no sw.js and its page registers no
// worker (src/offline/preview.ts), so testing previews never downloads the whole app.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'
import { cacheFolder, isPreviewBase } from '../src/offline/preview.ts'

/** In index.html (see there): the worker treats a page without it as a wifi login page, not the app. */
export const APP_MARK = '<meta name="gamepack-offline" content="app" />'

export function offline(): Plugin {
  let config: ResolvedConfig
  return {
    name: 'kaylee-offline',
    apply: 'build',
    // src/offline/register.ts reads this: a constant, so a preview's bundle drops the registering code.
    config: (c) => ({ define: { 'import.meta.env.VITE_OFFLINE_PREVIEW': JSON.stringify(isPreviewBase(c.base ?? '/')) } }),
    configResolved(c) {
      config = c
    },
    closeBundle() {
      if (isPreviewBase(config.base)) return
      const out = resolve(config.root, config.build.outDir)
      const files = walk(out)
        .map((f) => relative(out, f).split('\\').join('/'))
        .filter((f) => f !== 'sw.js' && !f.endsWith('.map') && !f.startsWith('.') && !f.startsWith('review/') && !f.startsWith('docs/') && !f.startsWith('voice-catalog/'))
        .sort()
      // voice-catalog/ is the dialogue lab's voice samples (scripts/voice-catalog.mjs): for you, never on her iPad.
      // Each file's size: the worker saves a download only when it is exactly this long (a wifi login page or a
      // download cut short never is). closeBundle runs after every plugin's writeBundle, so these are the final files.
      const sizes = Object.fromEntries(files.map((f) => [f, statSync(join(out, f)).size]))
      // A build is its files (hashed names change with their contents) plus index.html, the one unhashed file that
      // points at the rest, plus the worker itself: a changed worker saves into a fresh cache instead of trusting
      // copies an older one checked differently. The worker checks index.html against this.
      const indexHtml = readFileSync(join(out, 'index.html'))
      if (!indexHtml.includes(APP_MARK)) throw new Error(`index.html lost ${APP_MARK}: the worker would take every deploy for a wifi login page`)
      const index = sha256(indexHtml)
      const template = readFileSync(resolve(config.root, 'src/offline/sw.js'), 'utf8')
      const build = sha256(JSON.stringify(sizes) + index + template).slice(0, 16)
      const sw = template
        .replace('__FILES__', JSON.stringify(sizes))
        .replace('__FOLDER__', JSON.stringify(cacheFolder(config.base)))
        .replace('__BUILD__', JSON.stringify(build))
        .replace('__INDEX_SHA256__', JSON.stringify(index))
        .replace('__APP_MARK__', JSON.stringify(APP_MARK))
      if (/__[A-Z0-9_]+__/.test(sw.replace(/\/\/.*$/gm, ''))) throw new Error('sw.js has a placeholder vite-offline.ts does not fill')
      writeFileSync(join(out, 'sw.js'), sw)
    },
  }
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
}

const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex')
