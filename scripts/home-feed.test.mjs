import assert from 'node:assert/strict'
import test from 'node:test'
import { itemsIn, LISTS } from '../src/world/catalog.ts'
import { noteArrivals, rankFeed } from '../src/world/home/feed.ts'

const now = Date.UTC(2026, 11, 23)
const day = 86400000
const game = (key, weight) => ({ key, activity: key, weight })
const row = (id, ...games) => ({ id, title: id, games })
const games = ['a', 'b', 'c', 'd'].map((key) => game(key))
const rows = ['make', 'play', 'yummy', 'zoom', 'care'].map((id) => row(id, ...games))
const input = { rows, now, seed: 42, plays: {}, stamped: () => false, arrivals: {}, again: [] }
const play = { score: 30, last: now }
const keys = (row) => row.games.map((g) => g.key)
const ids = (feed) => feed.map((r) => r.id)

test('same seed is stable, refresh moves both levels, and no input or previous result is mutated', () => {
  const original = structuredClone(rows)
  const { feed } = rankFeed(input)
  const previous = structuredClone(feed)
  assert.deepEqual(rankFeed(input).feed, feed)
  const next = rankFeed({ ...input, previous: feed, seed: 19048 }).feed
  assert.notDeepEqual(ids(next), ids(feed))
  assert.deepEqual(ids(next).sort(), ids(rows).sort())
  for (const r of next) {
    assert.deepEqual(keys(r).sort(), ['a', 'b', 'c', 'd'])
    assert.notDeepEqual(keys(r), keys(feed.find((old) => old.id === r.id)))
  }
  assert.deepEqual(rows, original)
  assert.deepEqual(feed, previous)
})

test('empty rows drop out, single tiles survive, and Play again joins only with three picks', () => {
  assert.deepEqual(rankFeed({ ...input, rows: [] }).feed, [])
  const tiny = { ...input, rows: [row('make'), row('play', game('solo'))], again: games.slice(0, 2) }
  assert.deepEqual(rankFeed(tiny).feed, [row('play', game('solo'))])
  const { feed } = rankFeed({ ...tiny, again: games })
  assert.deepEqual(ids(feed).sort(), ['again', 'play'])
  assert.deepEqual(keys(feed.find((r) => r.id === 'again')).sort(), ['a', 'b', 'c', 'd'])
})

test('baseline is quiet, additions keep their original dates and get a leading spot for two weeks', () => {
  const baseline = noteArrivals(null, games, now)
  assert.deepEqual([...rankFeed({ ...input, arrivals: baseline }).fresh], [])
  const more = [...games, game('new')]
  const arrivals = noteArrivals(baseline, more, now)
  assert.equal(baseline.new, undefined)
  assert.deepEqual(noteArrivals(arrivals, more, now + day), arrivals)
  const expanded = { ...input, arrivals, rows: [...rows, row('nan', ...more)] }
  for (let seed = 0; seed < 100; ++seed) {
    const { feed, fresh } = rankFeed({ ...expanded, seed })
    assert.deepEqual([...fresh], ['new'])
    assert.ok(feed.slice(0, 2).some((r) => r.games[0].key === 'new'))
    assert.equal(feed.flatMap(keys).filter((key) => key === 'new').length, 1)
  }
  for (const override of [{ now: now + 14 * day }, { plays: { new: play } }, { stamped: (g) => g.key === 'new' }]) {
    assert.equal(rankFeed({ ...expanded, ...override }).fresh.size, 0)
  }
})

test('fixed sample of seeds favors unplayed and weighted tiles and their rows without locking the order', () => {
  const compare = (candidate, options = {}) => {
    let firstTile = 0
    let firstRow = 0
    const a = game('a')
    for (let i = 0; i < 1000; i++) {
      const sample = { ...input, seed: Math.imul(i, 2654435761), plays: { a: play, b: play }, ...options }
      if (rankFeed({ ...sample, rows: [row('play', a, candidate)] }).feed[0].games[0] === candidate) firstTile++
      if (rankFeed({ ...sample, rows: [row('play', a), row('care', candidate)] }).feed[0].id === 'care') firstRow++
    }
    return [firstTile, firstRow]
  }
  const normal = compare(game('b'))
  const unplayed = { plays: { a: play } }
  for (const count of normal) assert.ok(count > 450 && count < 550)
  for (const count of compare(game('b'), unplayed)) assert.ok(count > 570 && count < 710)
  for (const count of compare(game('b', 4))) assert.ok(count > 740 && count < 860)
  for (const invalid of [0, -1, Infinity, NaN]) assert.deepEqual(compare(game('b', invalid)), normal)
  assert.deepEqual(compare(game('b'), { ...unplayed, stamped: () => true }), normal)
  assert.deepEqual(compare({ key: 'b' }, unplayed), normal)
})

test('destination rows open only playable top-level pins, with no nested activities or exit flights', () => {
  const links = (id) => itemsIn(LISTS.find((list) => list.id === id)).map((item) => item.link).sort()
  assert.deepEqual(links('bangkok'), ['thailand/hub/street', 'thailand/mall-trip/arrive'])
  assert.deepEqual(links('krabi'), ['thailand/boat-trip/chang', 'thailand/boat-trip/pier'])
  assert.deepEqual(links('nan'), ['cup', 'drive?road=three&to=lookout', 'mushrooms', 'rice', 'salt'].map((s) => 'thailand/nan-trip/' + s))
})

test('Khaothong Hill is behind its feature flag in every row', () => {
  const hill = LISTS.flatMap(itemsIn).filter((item) => item.link.startsWith('thailand/boat-trip/hill'))
  assert.ok(hill.length)
  for (const item of hill) assert.equal(item.featureFlag, 'khaothong-hill')
})
