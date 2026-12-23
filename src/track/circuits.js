import { Road } from './segments.js'
import { minimap } from './minimap.js'
import { randomSeed } from '../config.js'

const layouts = [
  [
    'Costa Azzurra',
    [
      [74],
      [72, 90],
      [52],
      [45, -42],
      [51, 42],
      [45],
      [74, 90],
      [128],
      [95, 140],
      [50],
      [42, -50],
      [41],
      [82, 90],
      [40],
    ],
    [
      [72, 190, 7],
      [355, 210, -6],
      [592, 194, 9],
    ],
  ],
  [
    'Valle del Ferro',
    [
      [100],
      [68, 120],
      [25],
      [52, -75],
      [28],
      [77, 135],
      [60],
      [40, 48],
      [55, -98],
      [40, 50],
      [97],
      [65, 75],
      [35],
      [61, 105],
      [48],
    ],
    [
      [36, 155, 9],
      [233, 128, 6],
      [395, 206, 13],
      [629, 145, -8],
    ],
  ],
  [
    'Monte Nebbia',
    [
      [68],
      [65, 90],
      [53, -90],
      [78, 154],
      [40],
      [61, -74],
      [70, 100],
      [93],
      [44, 56],
      [39, -56],
      [45],
      [76, 160],
      [48],
      [52, -70],
      [59, 90],
      [47],
    ],
    [
      [22, 192, 15],
      [190, 167, -8],
      [347, 191, 19],
      [554, 143, -11],
      [683, 181, 14],
    ],
  ],
]
export const circuits = layouts.map(([name, sections, hills], id) => {
  const road = new Road(),
    rng = randomSeed(613 + id)
  road.id = id
  road.name = name
  for (const [n, turn] of sections) turn ? road.addCurve(n, turn) : road.addStraight(n)
  for (const hill of hills) road.addHill(...hill)
  road.map = minimap(road.segments)
  road.segments.forEach(({ curve, objects }, i) => {
    const grid = i < 25 || i > road.segments.length - 32
    for (const side of [-1, 1]) {
      if (i % 5 === 0) objects.push({ type: 'post', x: side * 1.23 })
      if (grid) {
        if (i % 9 === 0) objects.push({ type: 'stand', x: side * 2.85 })
      } else if (i % 20 === 0 && Math.abs(curve) > 0.016 && side * curve < 0) {
        objects.push({ type: curve > 0 ? 'right' : 'left', x: side * 1.46 })
      } else if (i % 37 === 0) {
        objects.push({ type: i % 2 ? 'sign' : 'ad', x: side * 1.95 })
      } else if (rng() < 0.13) {
        objects.push({ type: ['palm', 'tree', 'fir'][id], x: side * (1.55 + 1.6 * rng()) })
      }
    }
  })
  road.segments[0].objects.push({ type: 'gantry', x: 0 })
  return road
})
