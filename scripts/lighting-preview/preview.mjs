import { scenes, link } from './scenes.mjs'

const $ = (id) => document.getElementById(id)
const all = (selector) => [...document.querySelectorAll(selector)]
const looks = {
  ink: ['Ink', 'Original outlines', 'Flat colour bands and an ink edge around each shape.'],
  soft: ['Soft', 'Soft baseline', 'No ink, with a dark contour and lavender contact shadows.'],
  sun: ['A', 'Sunlit miniature', 'Warm sunlight, cool shadows and a little shine on the toys.'],
  moon: ['B', 'Starlight clay', 'Peach light, lavender shade and softly lit clay surfaces.'],
}
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'
const shot = (look) => './shots/' + scene[0] + '-' + look + '.webp'
const mode = (look) =>
  '<button data-mode="' +
  look +
  '">' +
  looks[look][0] +
  (look === 'sun' ? ' <span class="long">Sunlit miniature</span>' : look === 'moon' ? ' <span class="long">Starlight clay</span>' : '') +
  '</button>'
const title = (look) =>
  '<div class="tag" data-look="' +
  look +
  '">' +
  (['sun', 'moon'].includes(look) ? '<span class="badge">' + looks[look][0] + '</span>' : '') +
  '<h2>' +
  looks[look][1] +
  '</h2></div>'
const play = (look) => '<button data-look="' + look + '" data-start="' + look + '">' + icon('play') + 'Play ' + looks[look][0] + '</button>'
const image = (look) => '<img src="' + shot(look) + '" alt="' + scene[1] + ', ' + looks[look][1] + '">'
const main = scenes.filter((s) => !s[4])
const query = new URLSearchParams(location.search)
let scene = scenes.find((s) => s[0] === query.get('scene')) || main[0]
let live = Object.hasOwn(looks, query.get('look')) ? query.get('look') : 'sun'
let enlarged = live
let page = 'compare'
let wipe = query.get('wipe') === '1'
let frame = null
let timings
const pressed = (el, yes) => el.setAttribute('aria-pressed', String(yes))

if ([...$('pair').options].some((o) => o.value === query.get('pair'))) $('pair').value = query.get('pair')
$('strip').innerHTML = main
  .map(([id, label]) => '<button data-scene="' + id + '"><img src="./shots/' + id + '-sun.webp" alt="">' + label + '</button>')
  .join('')
$('jump').innerHTML = scenes.map(([id, label]) => '<option value="' + id + '">' + label + '</option>').join('')
$('liveModes').innerHTML = $('zoomModes').innerHTML = Object.keys(looks).map(mode).join('')

function remember() {
  const url = new URL(location.href)
  url.search = ''
  url.searchParams.set('scene', scene[0])
  if (page !== 'compare') url.searchParams.set('view', page)
  if (page === 'play') url.searchParams.set('look', live)
  if (wipe) url.searchParams.set('wipe', '1')
  if ($('pair').selectedIndex) url.searchParams.set('pair', $('pair').value)
  history.replaceState(null, '', url)
}

function compare() {
  const [a, b] = $('pair').value.split(',')
  const group = scene[4] || scene[0]
  const variants = scenes.filter((s) => s[0] === group || s[4] === group)
  const label = { boat: 'Bay', rice: 'Planting', farm: 'Misting' }
  $('title').innerHTML =
    '<h1>' +
    variants[0][1] +
    '</h1>' +
    (variants.length > 1
      ? '<div class="modes">' +
        variants.map(([id, name]) => '<button data-scene="' + id + '">' + (label[id] || name) + '</button>').join('') +
        '</div>'
      : '')
  for (const b of all('#strip button')) pressed(b, b.dataset.scene === group)
  for (const b of all('#title button')) pressed(b, b.dataset.scene === scene[0])
  pressed($('wipeButton'), wipe)
  if (!wipe) {
    $('compareArea').innerHTML = [a, b]
      .map(
        (look) =>
          '<article><div class="heading">' +
          title(look) +
          play(look) +
          '</div>' +
          '<button data-look="' +
          look +
          '" data-enlarge="' +
          look +
          '" class="picture" aria-label="Enlarge ' +
          looks[look][1] +
          '">' +
          image(look) +
          icon('expand') +
          '</button>' +
          '<p class="description">' +
          looks[look][2] +
          '</p></article>',
      )
      .join('')
  } else {
    $('compareArea').innerHTML =
      '<div class="wipeCard"><div class="labels">' +
      title(a) +
      title(b) +
      '</div>' +
      '<div class="swap">' +
      image(b) +
      image(a) +
      '<div class="divider">' +
      icon('wipe') +
      '</div>' +
      '<input type="range" min="0" max="100" step=".1" value="50" aria-label="Move comparison divider"></div>' +
      '<div class="labels">' +
      play(a) +
      play(b) +
      '</div></div>'
    const slider = document.querySelector('.swap input')
    slider.oninput = () => slider.parentElement.style.setProperty('--split', slider.value + '%')
  }
  remember()
}

function zoom(look) {
  enlarged = look
  $('still').src = shot(look)
  $('still').alt = scene[1] + ', ' + looks[look][1]
  for (const b of all('#zoomModes button')) pressed(b, b.dataset.mode === look)
  if (!$('zoom').open) $('zoom').showModal()
}

function start(look, reload = false) {
  const href = link(scene[0], look)
  const swapping = frame && !reload && ['moon', 'sun'].includes(live) && ['moon', 'sun'].includes(look)
  const w = frame?.contentWindow
  // A player can follow a pin outside the study. Reopen the selected scene unless the renderer accepts the swap.
  if (
    swapping &&
    frame.contentDocument?.querySelector('canvas') &&
    !w.dispatchEvent(new w.CustomEvent('light-study', { detail: look, cancelable: true }))
  ) {
    // Keep the exact pose, camera, speech and activity while switching between the prototypes.
    const url = new URL(w.location.href)
    url.searchParams.set('study', look)
    w.history.replaceState(w.history.state, '', url)
  } else {
    frame = document.createElement('iframe')
    frame.title = 'Play ' + scene[1]
    frame.src = href
    frame.allow = 'autoplay; fullscreen'
    $('game').replaceChildren(frame)
  }
  live = look
  $('jump').value = scene[0]
  for (const b of all('#liveModes button')) pressed(b, b.dataset.mode === look)
  remember()
}

function pick(id) {
  scene = scenes.find((s) => s[0] === id) || main[0]
  if (page === 'play') start(live, true)
  else compare()
}

function show(view, look = live) {
  page = view
  for (const b of all('nav button')) pressed(b, b.dataset.page === page)
  $('gallery').hidden = page !== 'compare'
  $('timesPage').hidden = page !== 'times'
  $('player').hidden = page !== 'play'
  if (page === 'play') start(look, true)
  else {
    frame?.remove()
    frame = null
    if (page === 'compare') compare()
    else showTimes()
    remember()
  }
}

async function showTimes() {
  const container = $('timesPage')
  try {
    timings ??= await fetch('./timings.json').then((r) => r.json())
  } catch {
    container.textContent = 'The measurements are still running.'
    return
  }
  const { viewport, dpr, records, gpu, seconds, version } = timings
  const order = ['ink', 'soft', 'sun', 'moon']
  const tableRow = ([id, label, , action]) =>
    '<tr><td>' +
    label +
    '<span>' +
    action +
    '</span></td>' +
    order
      .map((look) => {
        const r = records.find((r) => r.id === id && r.look === look)
        return r ? '<td>' + r.mean.toFixed(2) + '<span>' + r.p95.toFixed(1) + ' p95</span></td>' : '<td>…</td>'
      })
      .join('') +
    '</tr>'
  const summary = order
    .map((look) => {
      const r = timings.summary?.[look]
      return r ? '<td>' + r.mean.toFixed(2) + '<span>' + r.p95.toFixed(1) + ' p95</span></td>' : '<td>…</td>'
    })
    .join('')
  const extra = order
    .map((look) => {
      const r = timings.summary?.[look]
      return r ? '<td>' + r.submit.toFixed(2) + '<span>' + r.over25 + ' / ' + r.n + '</span></td>' : '<td>…</td>'
    })
    .join('')
  container.innerHTML =
    '<h1>Frame times</h1><p>Milliseconds between rendered frames. Lower is smoother. At 60 fps, a frame takes 16.7 ms.</p>' +
    '<div class="report"><table><thead><tr><th>Route</th>' +
    order.map((k) => '<th data-look="' + k + '">' + looks[k][0] + '</th>').join('') +
    '</tr></thead>' +
    '<tbody>' +
    main.map(tableRow).join('') +
    '</tbody><tfoot><tr><td>All scenes</td>' +
    summary +
    '</tr><tr><td>Render call<span>Over 25 ms / total frames</span></td>' +
    extra +
    '</tr></tfoot></table></div>' +
    '<p>The scene rows show mean frame time and the 95th percentile. At least 95% of the intervals fell at or below the p95 value.</p>' +
    '<p>Render call measures time on the main thread inside the renderer. GPU work can continue after the call returns. The counts below it show frame intervals longer than 25 ms.</p>' +
    '<p>Each look followed the same ' +
    seconds +
    '-second pointer trace per scene after warm-up. The run order rotated by scene. Loading and shader compilation are excluded.</p>' +
    '<p>Chromium ' +
    version.split('.')[0] +
    ' on this Mac · ' +
    viewport.width +
    ' × ' +
    viewport.height +
    ' viewport · ' +
    dpr +
    '× rendering · 60 fps cap<br>' +
    gpu +
    '</p>' +
    '<p>This measures frame pacing in a desktop browser. iPad performance may differ. <a href="./timings.json" download>Download the measurements</a></p>'
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button')
  if (!button) return
  const { page: tab, scene: id, enlarge, mode, start: launch } = button.dataset
  if (tab) show(tab)
  if (id) pick(id)
  if (enlarge) zoom(enlarge)
  if (mode) $('zoom').open ? zoom(mode) : start(mode)
  if (launch) show('play', launch)
})
$('zoom').onclick = (e) => {
  if (e.target === $('zoom')) $('zoom').close()
}
$('closeButton').onclick = () => $('zoom').close()
$('wipeButton').onclick = () => {
  wipe = !wipe
  compare()
}
$('pair').onchange = compare
$('back').onclick = () => show('compare')
$('jump').onchange = () => pick($('jump').value)
$('restartButton').onclick = () => start(live, true)
document.addEventListener('keydown', (event) => {
  if (event.target.matches('select,input') || event.metaKey || event.ctrlKey || event.altKey) return
  const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
  if ($('zoom').open && step) {
    const keys = Object.keys(looks)
    zoom(keys[(keys.indexOf(enlarged) + step + keys.length) % keys.length])
  } else if (page === 'compare' && step) {
    const i = main.findIndex((s) => s[0] === (scene[4] || scene[0]))
    pick(main[(i + step + main.length) % main.length][0])
  }
})
show(['times', 'play'].includes(query.get('view')) ? query.get('view') : 'compare')
