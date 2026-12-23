import { timeString } from '../config.js'
import { best } from '../storage.js'
import { pen } from './pixel.js'
import { segmentIndex } from './projection.js'
const white = '#fff',
  gold = '#ffdb25',
  cyan = '#75ecff',
  navy = '#08132eef'

export function hud(g, race) {
  const { player: p, laps, order, road, lights, phase, time } = race
  const { box: b, oval: o } = pen(g)
  function label(value, x, y, size, color = white, align = 'left', pixel = false) {
    g.textAlign = align
    g.fillStyle = color
    g.font = pixel ? size + 'px "Press Start 2P"' : 'bold ' + size + 'px "Chakra Petch"'
    g.fillText(value, x, y)
  }
  const pos = order.indexOf(p) + 1
  b(navy, 9, 9, 116, 43)
  label(laps === 1 ? 'MODO' : 'POS', 18, 23, 11, cyan)
  label(laps === 1 ? 'SOLO' : pos + ' / 8', 18, 43, laps === 1 ? 13 : 17, gold)
  label('GIRO', 77, 23, 11, cyan)
  label(Math.min(p.lap + 1, laps) + ' / ' + laps, 77, 43, 17)
  b(navy, 246, 9, 148, 43)
  label('TEMPO', 254, 25, 11, cyan)
  label('RECORD', 254, 43, 11, cyan)
  label(timeString(p.finish !== null ? p.lastLap : time - p.lapStart), 387, 25, 14, white, 'right')
  label(timeString(best(road.id)), 387, 43, 14, gold, 'right')
  // Show distances to the competitors immediately ahead and behind.
  if (laps > 1 && phase === 'racing') {
    const first = Math.max(0, Math.min(order.length - 3, pos - 2))
    b(navy, 9, 55, 116, 48)
    order.slice(first, first + 3).forEach((car, i) => {
      const y = 67 + 15 * i
      const color = car === p ? gold : white
      b(car.team.colors[0], 14, y - 8, 3, 9)
      label(first + i + 1, 21, y, 11, color)
      label(car === p ? 'TU' : car.team.driver, 34, y, 11, color)
      if (car !== p) {
        const gap = Math.round(car.distance - p.distance)
        const display = car.finish !== null ? 'ARR.' : (gap > 0 ? '+' : '') + gap + ' m'
        label(display, 120, y, 10, color, 'right')
      }
    })
  }
  // Mini-map
  g.save()
  g.translate(10, 292)
  b(navy, 0, 0, 87, 58)
  g.beginPath()
  road.map.forEach(([x, y], i) => {
    if (i % 3 === 0) g.lineTo(x, y)
  })
  g.closePath()
  g.strokeStyle = '#cedbf7'
  g.lineWidth = 2
  g.stroke()
  for (const car of order.filter((c) => c !== p).concat(p)) {
    const [x, y] = road.map[segmentIndex(car.distance, road.segments.length)]
    o('#070a1d', x, y, car === p ? 4 : 3)
    o(car === p ? gold : car.team.colors[0], x, y, car === p ? 3 : 2)
  }
  g.restore()
  b(navy, 503, 295, 127, 55)
  label(Math.round(p.speed * 3.6), 567, 329, 29, white, 'right')
  label('KM/H', 570, 329, 10, cyan)
  b(gold, 601, 302, 23, 28)
  label(p.speed < 0.1 ? 'N' : p.gear, 613, 324, 20, navy, 'center')
  for (let i = 0; i < 19; i++)
    b(i / 19 < p.rpm ? (i > 15 ? '#ff3e34' : i > 10 ? gold : '#16e7a5') : '#343e62', 510 + i * 6, 336, 5, 7)
  if (phase === 'grid' || phase === 'lights') {
    b('#070d22', 224, 70, 192, 48)
    b('#2d3e64', 226, 72, 188, 2)
    for (let i = 0; i < 5; i++) {
      const x = 248 + i * 36
      o('#1c2847', x, 94, 16)
      o(i < lights ? '#ff2328' : '#501428', x, 94, 13)
      if (i < lights) o('#ff9582', x - 3, 90, 5, 3)
    }
  } else if (phase === 'flag') {
    b(navy, 185, 113, 270, 72)
    for (let i = 0; i < 27; i++)
      for (let j = 0; j < 2; j++) b((i + j) % 2 ? white : navy, 185 + i * 10, 113 + j * 10, 10, 10)
    label('TRAGUARDO', 320, 170, 20, gold, 'center', true)
  } else if (time < 1) {
    label('VIA!', 322, 105, 22, navy, 'center', true)
    label('VIA!', 320, 103, 22, gold, 'center', true)
  } else if (p.lap && time - p.lapStart < 2.7) {
    b(navy, 219, 61, 202, 26)
    label('GIRO ' + p.lap + '   ' + timeString(p.lastLap), 320, 79, 15, gold, 'center')
  }
}
