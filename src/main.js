import './style.css'
import { initMenu, icon } from './ui/menu.js'
import { Race } from './game/race.js'
import { STEP, timeString } from './config.js'
import { saveBest } from './storage.js'
import { renderRoad } from './render/road.js'
import { hud } from './render/hud.js'
import { Sound } from './audio.js'
import { controls } from './input.js'

const $ = (id) => document.getElementById(id)
const g = $('game').getContext('2d', { alpha: false })
g.imageSmoothingEnabled = false
const sound = new Sound()
let race,
  prev = 0,
  elapsed = 0
const input = controls(() => race && !race.paused && race.phase !== 'results', pause)
const refresh = initMenu(start)
function view(playing) {
  $('home').hidden = playing
  $('track').hidden = $('pause').hidden = !playing
  document.body.classList.toggle('playing', playing)
  $('overlay').hidden = true
  document.activeElement.blur()
  input.clear()
}
function start(road, team, laps) {
  race = new Race(road, team, laps)
  sound.start()
  elapsed = 0
  view(true)
}
function retry() {
  start(race.road, race.player.team, race.laps)
}
function menu() {
  race = null
  refresh()
  view(false)
  sound.update(null)
}
function dialog(title, content, actions) {
  $('overlay').hidden = false
  const panel = $('dialog')
  panel.innerHTML = '<h1>' + title + '</h1>' + content
  for (const [text, fn] of actions) {
    const b = document.createElement('button')
    b.className = fn === actions[0][1] ? 'primary' : 'secondary'
    b.textContent = text
    b.onclick = fn
    panel.append(b)
  }
  panel.querySelector('button').focus()
}
function pause() {
  if (!race || race.phase === 'results') return
  race.paused = !race.paused
  input.clear()
  sound.update(race)
  if (race.paused)
    dialog('PAUSA', race.road.name, [
      ['Riprendi', pause],
      ['Ricomincia', retry],
      ['Menu principale', menu],
    ])
  else {
    $('overlay').hidden = true
    document.activeElement.blur()
    sound.start()
  }
}
function results() {
  const { player, order, laps, personalBest, record, road } = race
  const winner = order[0]
  const rows = order.map((car, i) => {
    const gap =
      car.finish === null
        ? Math.ceil(road.length * laps - car.distance) + ' m al traguardo'
        : i === 0
          ? timeString(car.finish)
          : '+' + (car.finish - winner.finish).toFixed(3) + ' s'
    return `<tr class="${car === player ? 'mine' : ''}"><td>${i + 1}.</td><td>${car === player ? 'Tu' : car.team.driver}</td><td>${gap}</td></tr>`
  })
  const title = laps === 1 ? 'GIRO VELOCE' : player === winner ? 'VITTORIA!' : 'CLASSIFICA'
  dialog(
    title,
    (laps > 1 ? '<table>' + rows.join('') + '</table>' : road.name) +
      '<p class="mine">' +
      (record ? 'Nuovo record' : 'Miglior giro') +
      ' &nbsp; ' +
      timeString(personalBest) +
      '</p>',
    [
      ['Riprova', retry],
      ['Menu principale', menu],
    ],
  )
}
$('pause').onclick = pause
$('sound').onclick = () => {
  const muted = sound.toggle()
  $('sound').innerHTML = icon(muted ? 'mute' : 'sound')
  $('sound').ariaLabel = muted ? 'Attiva audio' : 'Disattiva audio'
  $('sound').blur()
}
if (!document.fullscreenEnabled) $('full').hidden = true
$('full').onclick = async () => {
  $('full').blur()
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    $('full').hidden = true
  }
}
document.onfullscreenchange = () =>
  ($('full').ariaLabel = document.fullscreenElement ? 'Esci da schermo intero' : 'Schermo intero')
function frame(now) {
  const dt = Math.min(0.12, (now - prev) / 1000)
  prev = now
  if (race && !race.paused && race.phase !== 'results') {
    elapsed += dt
    const keys = input.held()
    while (elapsed >= STEP) {
      const lap = race.player.lap
      race.step(STEP, keys)
      if (race.player.lap > lap && saveBest(race.road.id, race.player.lastLap)) race.record = true
      elapsed -= STEP
    }
    renderRoad(g, race)
    hud(g, race)
    sound.update(race)
    if (race.phase === 'results') results()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
