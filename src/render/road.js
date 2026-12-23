import { HALF_WIDTH, SEGMENT, mod, clamp } from '../config.js'
import { backdrop } from './background.js'
import { sprite } from './sprites.js'
import { projectRoad, FOCAL, CAMERA_BACK } from './projection.js'

const terrain = [
  ['#6fc138', '#58af39'],
  ['#e39752', '#d47a46'],
  ['#60a96b', '#49966b'],
]
function ground(g, slices, road) {
  for (const { visible, clip, index, point: a, end: b } of slices) {
    if (!visible) continue
    const stripe = Math.floor(index / 3) % 2
    const grid = road.segments.length - index
    for (let y = Math.max(0, Math.ceil(b.y)); y < Math.min(clip, a.y); y++) {
      const t = (y - b.y) / (a.y - b.y)
      const w = a.w * t + b.w * (1 - t),
        x = a.x * t + b.x * (1 - t)
      function band(color, start, end) {
        const left = Math.round(x + w * start),
          right = Math.round(x + w * end)
        if (left > 640 || right < 0) return
        g.fillStyle = color
        g.fillRect(left, y, right - left, 1)
      }
      g.fillStyle = terrain[road.id][stripe]
      g.fillRect(0, y, 640, 1)
      band(stripe ? '#fff9e3' : '#ec2d38', -1.13, 1.13)
      band('#fffeed', -1.01, 1.01)
      band(stripe ? '#52576c' : '#565c71', -0.983, 0.983)
      for (const sign of [-1, 1]) {
        band('#464e64', sign * 0.71 - 0.022, sign * 0.71 + 0.022)
        if (index % 6 < 2) band('#dddfec', sign * 0.32 - 0.009, sign * 0.32 + 0.009)
      }
      if (index === 0) {
        const row = Math.floor(t * 4)
        for (let i = 0; i < 24; i++) band((row + i) % 2 ? '#111630' : '#fffbea', i / 12 - 1, (i + 1) / 12 - 1)
      }
      if (grid <= 16 && grid % 2 === 0 && t < 0.84) {
        const mid = grid % 4 === 0 ? -0.4 : 0.4
        band('#fff', mid - 0.216, mid - 0.2)
        band('#fff', mid + 0.2, mid + 0.216)
        if (t < 0.09) band('#fff', mid - 0.2, mid + 0.2)
      }
    }
  }
}

function drawSprite(g, img, x, y, w, clip) {
  const h = (w * img.height) / img.width
  const top = Math.round(y - h),
    left = Math.round(x - w / 2)
  if (top >= clip || left >= 640 || left + w < 0 || w < 1 || w > 6000) return
  const visibleHeight = Math.min(Math.round(h), Math.ceil(clip) - top)
  if (visibleHeight < 1) return
  g.drawImage(
    img,
    0,
    0,
    img.width,
    (img.height * visibleHeight) / Math.round(h),
    left,
    top,
    Math.round(w),
    visibleHeight,
  )
}
// The safety rail follows the curvature and the road's elevation.
function rail(g, a, b, index, clip) {
  if (a.depth < 3 || a.depth > 240) return
  const xa = a.w * 1.76,
    xb = b.w * 1.76
  for (const side of [-1, 1]) {
    const x1 = Math.round(a.x + side * xa),
      x2 = Math.round(b.x + side * xb)
    if ((x1 < 0 && x2 < 0) || (x1 > 640 && x2 > 640)) continue
    for (const [low, high, col] of [
      [0, 0.78, '#303853'],
      [0.16, 0.65, index % 8 < 4 ? '#aab5cb' : '#c6cfe2'],
      [0.63, 0.8, '#faf9e9'],
    ]) {
      g.fillStyle = col
      g.beginPath()
      g.moveTo(x1, Math.min(clip, a.y - a.scale * low))
      g.lineTo(x2, Math.min(clip, b.y - b.scale * low))
      g.lineTo(x2, Math.min(clip, b.y - b.scale * high))
      g.lineTo(x1, Math.min(clip, a.y - a.scale * high))
      g.fill()
    }
  }
}

export function renderRoad(g, race) {
  const { road, player, cars } = race,
    slices = projectRoad(road, player)
  const here = road.at(player.distance)
  backdrop(g, road.id, here.heading + (here.curve * mod(player.distance, SEGMENT)) / SEGMENT)
  ground(g, slices, road)
  for (const car of cars) {
    if (car === player || car.finish !== null) continue
    const depth = mod(car.distance - player.distance + CAMERA_BACK, road.length)
    if (depth < 1 || depth > 880) continue
    const slice = slices[Math.floor((depth + mod(player.distance - CAMERA_BACK, SEGMENT)) / SEGMENT)]
    if (!slice) continue
    slice.cars ??= []
    slice.cars.push({ car, depth })
  }
  for (let i = slices.length - 1; i >= 0; i--) {
    const { s, index, clip, point: a, end: b, cars: others } = slices[i]
    if (index < 44 || index > road.segments.length - 44 || Math.abs(s.curve) > 0.005)
      rail(g, a, b, index, clip)
    if (others)
      for (const { car, depth } of others) {
        const scale = FOCAL / depth
        const t = (((depth - a.depth) / SEGMENT) * b.depth) / depth
        const x = a.x + (b.x - a.x) * t + car.x * HALF_WIDTH * scale
        const y = a.y + (b.y - a.y) * t
        drawSprite(g, sprite('', car.team, Math.round(car.steer)), x, y, scale * 2.7, clip)
      }
    if (a.depth < 1) continue
    for (const obj of s.objects) {
      const img = sprite(obj.type)
      drawSprite(g, img, a.x + a.w * obj.x, a.y, img.worldWidth * a.scale, clip)
    }
  }
  const bounce = player.off ? Math.round(Math.sin(player.distance) * 2) : 0
  const jolt = player.impact * Math.sin(player.impact * 86) * 15
  const lean = clamp(player.steer * 1.25, -1, 1)
  g.drawImage(
    sprite('', player.team, Math.round(lean)),
    Math.round(254 + lean * 5 + jolt),
    235 + bounce,
    132,
    71,
  )
  if (player.braking) {
    g.fillStyle = '#ff2510'
    g.fillRect(Math.round(313 + lean * 5 + jolt), 283 + bounce, 14, 10)
    g.fillStyle = '#fffab0'
    g.fillRect(Math.round(315 + lean * 5 + jolt), 285 + bounce, 10, 5)
  }
  if (player.slip) {
    g.fillStyle = '#fffee080'
    for (let i = 0; i < 12; i++) {
      const t = mod(i * 13 + player.distance, 35)
      g.fillRect(269 + (i % 2) * 95 + Math.sin(i) * 10, 296 + t, t * 0.38, t * 0.14)
    }
  }
}
