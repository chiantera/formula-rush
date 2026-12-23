import { describe, it, expect } from 'vitest'
import { Race, advance, standings } from '../src/game/race.js'
import { drive, makeCar, collide } from '../src/game/car.js'
import { circuits } from '../src/track/circuits.js'
import { teams } from '../src/game/teams.js'
import { STEP, randomSeed } from '../src/config.js'
import { best, saveBest } from '../src/storage.js'

const road = circuits[0]
describe('race control', () => {
  it('holds the field for five lights, pauses and releases it on green', () => {
    const r = new Race(road, teams[0], 3)
    const lights = new Set()
    const position = r.player.distance
    for (let i = 0; i < 230; i++) {
      r.step(STEP, { gas: true })
      lights.add(r.lights)
    }
    expect([...lights]).toEqual([0, 1, 2, 3, 4, 5])
    expect(r.player.distance).toBe(position)
    r.paused = true
    for (let i = 0; i < 100; i++) r.step(STEP, { gas: true })
    expect(r.phase).toBe('lights')
    r.paused = false
    for (let i = 0; i < 100; i++) r.step(STEP, { gas: true })
    expect(r.phase).toBe('racing')
    expect(r.player.distance).toBeGreaterThan(position)
  })
  it('counts completed laps only and interpolates crossings between steps', () => {
    const car = makeCar(teams[0], 0)
    car.speed = 60
    car.distance = -0.5
    expect(advance(car, road, 2, 1, STEP)).toBe(false)
    expect(car.z).toBeCloseTo(0.5)
    expect(car.lap).toBe(0)
    car.distance = road.length - 0.5
    expect(advance(car, road, 2, 50, STEP)).toBe(true)
    expect(car.lastLap).toBeCloseTo(50 - STEP / 2)
    expect(advance(car, road, 2, 50 + STEP, STEP)).toBe(false)
    expect(car.lap).toBe(1)
    car.distance = 2 * road.length - 0.5
    advance(car, road, 2, 93, STEP)
    expect(car.lastLap).toBeCloseTo(43)
    expect(car.finish).toBeCloseTo(93 - STEP / 2)
  })
  it('uses the finish time before distance, even when two cars cross in one tick', () => {
    const cars = [
      { distance: 120, finish: null },
      { distance: 191, finish: 7 },
      { distance: 201, finish: 8 },
      { distance: 165, finish: null },
    ]
    expect(standings(cars)).toEqual([cars[1], cars[2], cars[3], cars[0]])
  })
  it.each(circuits)('completes $name with eight classified cars and overtaking', (c) => {
    const race = new Race(c, teams[6], c.id === 1 ? 5 : 3, randomSeed(43))
    const player = race.player
    expect(race.order.indexOf(player)).toBe(7)
    for (let i = 0; i < 60 * 300 && race.phase !== 'results'; i++) {
      const target = c.at(player.distance + 12).curve * 42 * (player.speed / 88) ** 2
      const steering = target - player.x * 3 - player.steer * 0.24
      race.step(STEP, { gas: true, left: steering < -0.1, right: steering > 0.1 })
    }
    expect(race.phase).toBe('results')
    expect(race.player.lap).toBe(race.laps)
    expect(race.order.indexOf(player)).toBeLessThan(7)
    expect(race.order).toHaveLength(8)
    expect(race.order.every((car) => Number.isFinite(car.finish))).toBe(true)
    expect(race.personalBest).toBeGreaterThan(25)
  })
  it('runs a solo time trial and persists the quickest lap per circuit', () => {
    const race = new Race(road, teams[0], 1)
    expect(race.cars).toHaveLength(1)
    race.phase = 'racing'
    race.time = 55
    race.player.distance = road.length - 0.1
    race.player.speed = 60
    race.step(STEP, { gas: true })
    expect(race.phase).toBe('flag')
    expect(saveBest(0, race.personalBest)).toBe(true)
    expect(saveBest(0, 59)).toBe(false)
    expect(best(0)).toEqual(race.personalBest)
    expect(best(1)).toEqual(Infinity)
  })
})
describe('vehicle handling', () => {
  it('detects collisions across the lap boundary and separates cars', () => {
    const a = makeCar(teams[0], 0),
      b = makeCar(teams[1], 0)
    a.distance = road.length - 1
    b.distance = 1
    a.speed = 60
    b.speed = 40
    expect(collide(a, b, road.length)).toBe(true)
    expect(a.speed).toBeLessThan(40)
    expect(Math.abs(a.x - b.x)).toBeGreaterThan(0.31)
  })
  it('slows down on grass and rebounds from a marker', () => {
    const car = makeCar(teams[0], 0)
    car.x = 1.1
    car.speed = 70
    car.distance = 6
    drive(car, road, { gas: true }, STEP)
    expect(car.off).toBe(true)
    expect(car.speed).toBeLessThan(70)
    car.distance = 15
    drive(car, road, { gas: true }, STEP)
    expect(car.speed).toBeLessThan(35)
    expect(car.x).toBeLessThan(1)
  })
})
