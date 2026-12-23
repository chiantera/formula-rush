import { clamp, mod } from '../config.js'

export function bot(car, road, cars, dt, rng) {
  car.impact = Math.max(0, car.impact - dt)
  car.mistake -= dt
  if (car.mistake <= 0 && rng() < 0.04 * dt) {
    car.mistake = 0.7 + rng() * 0.75
    car.line = rng() > 0.5 ? 0.34 : -0.34
  }
  const corner = road.at(car.distance + 18).curve
  const approach = road.at(car.distance + 72).curve
  let lane = clamp(corner * 25 - approach * 15, -0.56, 0.56) + (car.mistake > 0 ? car.line : 0)
  let target = (87 - Math.min(32, Math.max(Math.abs(corner) * 825, Math.abs(approach) * 570))) * car.skill
  if (car.mistake > 0) target *= 0.84
  for (const other of cars) {
    if (car === other || other.finish !== null) continue
    const gap = mod(other.distance - car.distance, road.length)
    const lateral = car.x - other.x
    if (gap < 22 && Math.abs(lateral) < 0.41) {
      const side = Math.abs(other.x) > 0.35 ? -Math.sign(other.x) : Math.sign(lateral) || 1
      lane = other.x + side * 0.56
      if (gap < 8 && Math.abs(lateral) < 0.33) target = Math.min(target, other.speed * 0.94)
    } else if ((gap < 9 || gap > road.length - 7) && Math.abs(lane - other.x) < 0.35) {
      lane = other.x + (Math.sign(lateral) || 1) * 0.39
    }
  }
  car.steer = clamp((lane - car.x) * 3, -1, 1)
  car.x = clamp(car.x + car.steer * Math.min(1, car.speed / 20) * dt, -0.88, 0.88)
  car.speed += clamp(target - car.speed, -20 * dt, (16.2 - car.speed * 0.125) * car.skill * dt)
}
