import assert from 'node:assert/strict'
import test from 'node:test'
import { GameEnds } from '../src/world/ends.ts'

function play() {
  const sent = []
  let at = 0
  const ends = new GameEnds((e) => sent.push(e), () => at)
  return { ends, wait: (s) => (at += s * 1000), took: () => sent.splice(0) }
}

test('a card, the stamp screen, home, the next card', () => {
  const { ends, wait, took } = play()
  ends.card()
  ends.went('italy/pizzeria')
  ends.start('italy/pizzeria', 'italy/pizzeria')
  wait(90)
  ends.start('italy/pizzeria', 'italy/pizzeria')
  ends.finished()
  assert.deepEqual(took(), [{ event: 'world_game_ended', game: 'italy/pizzeria', via: 'card', how: 'finished', seconds: 90 }])
  wait(4)
  ends.video()
  ends.video()
  wait(60)
  ends.went('')
  assert.deepEqual(took().map((e) => [e.choice, e.seconds]), [['video', 4], ['home', 64]])
  wait(6)
  ends.card()
  ends.went('peru/river')
  ends.start('peru/river', 'peru/river')
  assert.deepEqual(took(), [{ event: 'world_next_play', game: 'peru/river', after: 'italy/pizzeria', via: 'card', seconds: 70 }])
})

test('a link, then a pin on the map; the top-left button and other ways out', () => {
  const { ends, wait, took } = play()
  ends.start('peru/river', 'peru/river')
  wait(10)
  ends.topLeft()
  ends.went('peru')
  ends.start('peru/alpaca', 'peru/alpaca')
  wait(20)
  ends.went('peru')
  const [first, next, second] = took()
  assert.deepEqual([first.via, first.how], ['link', 'top-left'])
  assert.equal(next.event, 'world_next_play')
  assert.deepEqual([second.via, second.how, second.seconds], ['map', 'left', 20])
})

test('inside a trip: a finished game back to the hall is "map", and the next door is a new game by the map', () => {
  const { ends, wait, took } = play()
  const mall = 'thailand/mall-trip'
  ends.card()
  ends.start('thailand/vet', mall)
  wait(30)
  ends.finished()
  wait(3)
  ends.elsewhere()
  wait(5)
  ends.start('thailand/barber', mall)
  assert.deepEqual(took().map((e) => e.how ?? e.choice ?? [e.after, e.via, e.seconds]), ['finished', 'map', ['thailand/vet', 'map', 8]])
  // Straight on into another game with the end screen still up.
  ends.finished()
  ends.start('thailand/cafe', mall)
  assert.deepEqual(took().map((e) => e.how ?? e.choice ?? e.game), ['finished', 'next', 'thailand/cafe'])
  // The story carries on by itself: nothing was picked.
  ends.finished({ asks: false })
  ends.elsewhere()
  assert.deepEqual(took().map((e) => e.how), ['finished'])
})

test('again starts the same game over; without an end screen it does nothing', () => {
  const { ends, wait, took } = play()
  ends.start('thailand/rice', 'thailand/nan-trip')
  ends.again()
  assert.deepEqual(took(), [])
  ends.finished()
  wait(2)
  // Its own section coming round again isn't a new play.
  ends.start('thailand/rice', 'thailand/nan-trip')
  ends.again()
  wait(40)
  ends.finished()
  assert.deepEqual(took().map((e) => [e.event, e.how ?? e.choice ?? e.after, e.seconds]), [
    ['world_game_ended', 'finished', 0],
    ['world_end_choice', 'again', 2],
    ['world_next_play', 'thailand/rice', 2],
    ['world_game_ended', 'finished', 40],
  ])
})

test('put down: she may come back to it, and the time away never counts as time to the next game', () => {
  const { ends, wait, took } = play()
  ends.start('egypt/nile', 'egypt/nile')
  wait(15)
  ends.putDown()
  wait(3600)
  ends.start('egypt/nile', 'egypt/nile')
  wait(5)
  ends.finished()
  assert.deepEqual(took(), [
    { event: 'world_game_ended', game: 'egypt/nile', via: 'link', how: 'put down', seconds: 15 },
    { event: 'world_game_ended', game: 'egypt/nile', via: 'link', how: 'finished', seconds: 5, resumed: true },
  ])
  ends.putDown()
  wait(3600)
  ends.went('')
  ends.card()
  ends.start('peru/river', 'peru/river')
  assert.deepEqual(took(), [])
})
