import { mod, SEGMENT, HALF_WIDTH } from '../config.js'

export const FOCAL = 300,
  HORIZON = 136,
  CAMERA_BACK = 6.6,
  HEIGHT = 3.7
export const segmentIndex = (z, count) => mod(Math.floor(z / SEGMENT), count)
export function project(x, y, depth) {
  const scale = FOCAL / Math.max(0.1, depth)
  return { x: 320 + x * scale, y: HORIZON - y * scale, w: HALF_WIDTH * scale, scale, depth }
}

export function projectRoad(road, car) {
  const camera = car.distance - CAMERA_BACK
  const start = Math.floor(camera / SEGMENT)
  const elevation = road.height(car.distance) + HEIGHT
  const slope = (road.height(car.distance + 12) - road.height(car.distance - 12)) / 24
  let offset = 0,
    angle = 0,
    clip = 360
  const slices = []
  let prev
  for (let i = 0; i < 300; i++) {
    const index = mod(start + i, road.segments.length)
    const s = road.segments[index]
    const depth = (start + i) * SEGMENT - camera
    const point = project(offset - car.x * HALF_WIDTH, s.y - elevation - slope * (depth - CAMERA_BACK), depth)
    if (prev) {
      const visible = point.y < clip && point.y < prev.point.y
      slices.push({ ...prev, end: point, visible, clip })
      if (visible) clip = point.y
    }
    prev = { index, s, point }
    angle += s.curve * (i ? 1 : 1 + depth / SEGMENT)
    offset += angle * SEGMENT
  }
  return slices
}
