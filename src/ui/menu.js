import { backdrop } from '../render/background.js'
import { logo } from '../render/logo.js'
import { showCar } from '../render/showcar.js'
import { teams } from '../game/teams.js'
import { circuits } from '../track/circuits.js'
import { best } from '../storage.js'
import { timeString, mod } from '../config.js'

const paths = {
  flag: 'M2 2h2v18H2zM4 3h7v2h9v10h-9v-2H4zM5 4v4h3V4zM8 8v4h3V8zM11 6v4h4V6zM15 10v4h4v-4z',
  road: 'M7 2h8l6 18H1zm3 1v3h2V3zm0 5v4h2V8zm0 6v5h2v-5z',
  helmet: 'M3 17v-6h10V9H3V7h2V5h2V3h9v2h2v2h2v9h-2v2H3zm2-4v3h6v-3z',
  left: 'M14 1h5v5h-5v4h-4v2h4v4h5v5h-5v-2h-4v-4H6v-3H3v-2h3V7h4V3h4z',
  right: 'M8 1H3v5h5v4h4v2H8v4H3v5h5v-2h4v-4h4v-3h3v-2h-3V7h-4V3H8z',
  watch:
    'M8 0h6v2h-2v2h4v2h2v2h2v9h-2v2h-2v2H6v-2H4v-2H2V8h2V6h2V4h4V2H8zM6 8H5v9h2v1h8v-1h2V8h-2V7H6zm4 0h2v5h3v2h-5z',
  sound: 'M2 8h4V6h3V4h3v14H9v-2H6v-2H2zm12-1h2v2h2v4h-2v2h-2v-2h1V9h-1zm3-4h2v2h2v12h-2v2h-2v-2h1V5h-1z',
  mute: 'M1 8h4V6h3V4h3v14H8v-2H5v-2H1zm12 0 2-2 2 3 2-3 2 2-2 3 2 3-2 2-2-3-2 3-2-2 2-3z',
  full: 'M2 2h7v3H5v4H2zm11 0h7v7h-3V5h-4zM2 13h3v4h4v3H2zm15 0h3v7h-7v-3h4z',
  pause: 'M5 4h4v14H5zm8 0h4v14h-4z',
}
export const icon = (name) =>
  `<svg viewBox="0 0 22 22" aria-hidden="true"><path fill-rule="evenodd" d="${paths[name]}"/></svg>`
const $ = (id) => document.getElementById(id)
export function initMenu(start) {
  const settings = [0, 0, 0],
    options = [
      ['Gara · 3 giri', 'Gara · 5 giri', 'Giro veloce'],
      circuits.map((c) => c.name),
      teams.map((t) => t.name),
    ]
  $('logo').append(logo())
  $('watch').innerHTML = icon('watch')
  for (const id of ['full', 'sound', 'pause']) $(id).innerHTML = icon(id)
  function refresh(i) {
    const value = options[i][settings[i]],
      team = teams[settings[2]],
      c = circuits[settings[1]]
    let sprite = ''
    if (i === 2) {
      $('car').replaceChildren(showCar(team))
      sprite = `<svg viewBox="0 0 32 18" aria-hidden="true"><path fill="#060a1d" d="M4 4h5v4h14V3h7v12h-7v-3H9v3H4z"/><path fill="${team.colors[0]}" d="M1 3h2v5h7v-3h5V3h7v3h4v2h3V2h3v14h-3v-6h-3v2h-4v3h-7v-2h-5v-3H3v5H1z"/><path fill="#ffdb29" d="M13 7h3v4h-3z"/></svg>`
    }
    if (i === 1) {
      backdrop($('coast').getContext('2d'), c.id, 0, true)
      $('best').textContent = timeString(best(c.id))
    }
    document.querySelectorAll('.value')[i].innerHTML = sprite + value
  }
  ;['Modalità', 'Circuito', 'Scuderia'].forEach((label, i) => {
    const group = document.createElement('div')
    group.className = 'group'
    group.innerHTML = `<div class="caption">${icon(['flag', 'road', 'helmet'][i])}${label.toUpperCase()}</div>
    <div class="selector"><button type="button" class="arrow" aria-label="${label} precedente">${icon('left')}</button>
    <button type="button" class="value" aria-live="polite"></button>
    <button type="button" class="arrow" aria-label="${label} successiva">${icon('right')}</button></div>`
    $('options').append(group)
    function cycle(dir) {
      settings[i] = mod(settings[i] + dir, options[i].length)
      refresh(i)
    }
    group.querySelectorAll('button').forEach((btn, j) => (btn.onclick = () => cycle(j === 0 ? -1 : 1)))
    group.onkeydown = (e) => {
      if (['ArrowRight', 'ArrowLeft'].includes(e.code)) {
        e.preventDefault()
        cycle(e.code === 'ArrowRight' ? 1 : -1)
      }
    }
    refresh(i)
  })
  document.fonts.ready.then(() => refresh(2))
  $('settings').onsubmit = (e) => {
    e.preventDefault()
    start(circuits[settings[1]], teams[settings[2]], [3, 5, 1][settings[0]])
  }
  return () => refresh(1)
}
