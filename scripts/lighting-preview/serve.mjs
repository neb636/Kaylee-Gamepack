// From the repo root, build the local preview and start it:
// BASE_PATH=/pr-preview/thai/ npm run build -- --outDir qa-output/light-build
// node scripts/lighting-preview/serve.mjs
// With this server up, regenerate the ignored files in qa-output/studio if needed:
// node scripts/lighting-preview/capture.mjs && node scripts/lighting-preview/measure.mjs
// node scripts/lighting-preview/review.mjs   # stage the comparison in review/ for scripts/review.mjs
import { createServer } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'
const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  mjs: 'text/javascript',
  css: 'text/css',
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  json: 'application/json',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  mp3: 'audio/mpeg',
  mp4: 'video/mp4',
  glb: 'model/gltf-binary',
  wasm: 'application/wasm',
}
const prefix = '/pr-preview/thai/'
createServer((req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname)
    const game = path.startsWith(prefix)
    const root = resolve(
      game
        ? 'qa-output/light-build'
        : path.startsWith('/shots/') || path === '/timings.json'
          ? 'qa-output/studio'
          : 'scripts/lighting-preview',
    )
    const file = resolve(root, (game ? path.slice(prefix.length) : path.slice(1)) || 'index.html')
    if (!file.startsWith(root + sep)) throw Error()
    const { size } = statSync(file)
    const range = req.headers.range?.match(/bytes=(\d+)-(\d*)/)
    const start = range ? Number(range[1]) : 0,
      end = range?.[2] ? Number(range[2]) : size - 1
    res.writeHead(range ? 206 : 200, {
      'Content-Type': types[extname(file).slice(1)] || 'application/octet-stream',
      'Content-Length': end - start + 1,
      'Cache-Control': 'no-cache',
      'Accept-Ranges': 'bytes',
      ...(range ? { 'Content-Range': 'bytes ' + start + '-' + end + '/' + size } : {}),
    })
    if (req.method === 'HEAD') return res.end()
    createReadStream(file, { start, end })
      .on('error', () => res.destroy())
      .pipe(res)
  } catch {
    res.writeHead(404)
    res.end('Missing file')
  }
}).listen(4876, '127.0.0.1', () => console.log('http://127.0.0.1:4876/'))
