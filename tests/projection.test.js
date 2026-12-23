import { it, expect } from 'vitest'
import { project, projectRoad, segmentIndex, HORIZON } from '../src/render/projection.js'
import { circuits } from '../src/track/circuits.js'
import { SEGMENT } from '../src/config.js'

it('projects centered objects below the camera and scales with depth', () => {
  const near = project(0, -2, 10),
    far = project(0, -2, 20)
  expect(near.x).toBe(320)
  expect(near.y).toBeGreaterThan(far.y)
  expect(far.y).toBeGreaterThan(HORIZON)
  expect(near.w).toBe(2 * far.w)
  expect(project(-1, 0, 10).x).toBeLessThan(320)
})
it('wraps segment indexes before the grid and after the finish line', () => {
  expect(segmentIndex(-0.1, 100)).toBe(99)
  expect(segmentIndex(100 * SEGMENT, 100)).toBe(0)
  expect(segmentIndex(2 * SEGMENT, 100)).toBe(2)
})
it.each(circuits)('joins and clips projected segments over hills on $name', (road) => {
  expect(road.heading).toBeCloseTo(2 * Math.PI)
  expect(road.at(-1)).toBe(road.at(road.length - 1))
  expect(road.height(0)).toBe(road.height(road.length))
  const slices = projectRoad(road, { x: 0, distance: 0 })
  expect(slices.some((s) => s.index === 0)).toBe(true)
  expect(slices.every((s) => Number.isFinite(s.point.y))).toBe(true)
  expect(slices.filter((s) => s.visible).every((s) => s.end.y < s.clip)).toBe(true)
})
