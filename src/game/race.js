import { teams } from './teams.js'
import { makeCar, drive, collide } from './car.js'
import { bot } from './ai.js'
import { mod } from '../config.js'

export function standings(cars) {
  return [...cars].sort((a, b) => {
    if (a.finish !== null || b.finish !== null) return (a.finish ?? Infinity) - (b.finish ?? Infinity)
    return b.distance - a.distance
  })
}
export function advance(car, road, laps, time, dt) {
  if (car.finish !== null) return false
  car.distance += car.speed * dt
  car.z = mod(car.distance, road.length)
  if (car.distance < (car.lap + 1) * road.length) return false
  car.lap++
  const crossed = time - (car.distance - car.lap * road.length) / car.speed
  car.lastLap = crossed - car.lapStart
  car.lapStart = crossed
  if (car.lap === laps) car.finish = crossed
  return true
}
export class Race {
  constructor(road, team, laps, rng = Math.random) {
    this.road = road
    this.laps = laps
    this.rng = rng
    this.player = makeCar(team, 7)
    this.cars = laps > 1 ? teams.filter((t) => t !== team).map(makeCar) : []
    if (laps === 1) Object.assign(this.player, { x: 0, distance: 0 })
    this.cars.push(this.player)
    for (const c of this.cars) c.z = mod(c.distance, road.length)
    this.phase = 'grid'
    this.clock = 0
    this.time = 0
    this.lights = 0
    this.paused = false
    this.personalBest = Infinity
    this.record = false
    this.order = standings(this.cars)
  }
  step(dt, input) {
    if (this.paused || this.phase === 'results') return
    this.clock += dt
    if (this.phase === 'grid' || this.phase === 'lights') {
      if (this.clock >= 0.6) this.phase = 'lights'
      this.lights = Math.min(5, Math.floor(this.clock / 0.6))
      if (this.clock >= 4) {
        this.phase = 'racing'
        this.lights = 0
        this.clock = 0
      }
      return
    }
    if (this.phase === 'flag') {
      if (this.clock >= 2) {
        // Fast-forward remaining competitors after the flag, without making
        // the player wait for the slowest car to complete its race.
        const limit = this.time + this.laps * 120
        while (this.time < limit && this.cars.some((c) => c.finish === null)) {
          this.updateField(dt)
        }
        this.order = standings(this.cars)
        this.phase = 'results'
      }
      return
    }
    drive(this.player, this.road, input, dt)
    this.updateField(dt)
    this.order = standings(this.cars)
    if (this.player.finish !== null) {
      this.clock = 0
      this.phase = 'flag'
    }
  }
  updateField(dt) {
    this.time += dt
    for (const car of this.cars) {
      if (car.finish !== null) continue
      if (car !== this.player) bot(car, this.road, this.cars, dt, this.rng)
      const lap = advance(car, this.road, this.laps, this.time, dt)
      if (lap && car === this.player) this.personalBest = Math.min(this.personalBest, car.lastLap)
    }
    for (let i = 0; i < this.cars.length; i++) {
      const a = this.cars[i]
      for (let j = 0; j < i; j++) {
        const b = this.cars[j]
        if (a.finish === null && b.finish === null) collide(a, b, this.road.length)
      }
    }
  }
}
