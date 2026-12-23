import { clamp, MAX_SPEED, mod, SEGMENT } from '../config.js'

export function makeCar(team, index) {
  return {
    team,
    x: index % 2 ? -0.4 : 0.4,
    distance: -5 - 6 * index,
    speed: 0,
    steer: 0,
    gear: 1,
    rpm: 0,
    lap: 0,
    lapStart: 0,
    lastLap: Infinity,
    finish: null,
    impact: 0,
    off: false,
    slip: false,
    skill: 1 - index * 0.026,
    mistake: 0,
    line: 0,
  }
}

const shifts = [0, 19, 32, 45, 57, 69, 79, MAX_SPEED]
const power = [15.8, 13.8, 11.3, 9.3, 7.1, 5.6, 4.2]
export function drive(car, road, input, dt) {
  const turn = road.at(car.distance + 6).curve
  const ratio = car.speed / MAX_SPEED
  const brake = input.hard || input.brake
  car.braking = Boolean(brake)
  car.steer += ((input.right ? 1 : 0) - (input.left ? 1 : 0) - car.steer) * Math.min(1, dt * 10)
  const drift = turn * 42 * ratio * ratio
  car.x += dt * (car.steer * 1.72 * Math.min(1, ratio * 4) - drift)
  car.off = Math.abs(car.x) > 1
  car.slip = (Math.abs(drift) > 1.2 || input.hard || car.off) && ratio > 0.4
  let force = brake ? (input.hard ? -32 : -23) : input.gas ? power[car.gear - 1] : -4.9
  if (car.off) force = car.speed > 24 ? -29 : force * 0.66
  car.speed = clamp(car.speed + force * dt, 0, MAX_SPEED)
  while (car.gear < 7 && car.speed >= shifts[car.gear]) car.gear++
  while (car.gear > 1 && car.speed < shifts[car.gear - 1]) car.gear--
  car.rpm =
    (car.gear > 1 ? 0.59 : 0.12) +
    ((car.gear > 1 ? 0.41 : 0.88) * (car.speed - shifts[car.gear - 1])) /
      (shifts[car.gear] - shifts[car.gear - 1])
  car.impact = Math.max(0, car.impact - dt)
  if (car.off) {
    const hit = road
      .at(car.distance + SEGMENT * 0.5)
      .objects.some((o) => o.type !== 'gantry' && Math.abs(o.x - car.x) < 0.22)
    if ((hit || Math.abs(car.x) > 1.64) && !car.impact) {
      car.x = Math.sign(car.x) * 0.97
      car.impact = 0.38
      car.speed *= 0.46
    }
    car.x = clamp(car.x, -1.7, 1.7)
  }
}

export function collide(a, b, length) {
  const gap = mod(b.distance - a.distance + length / 2, length) - length / 2
  if (Math.abs(gap) > 4.4 || Math.abs(a.x - b.x) > 0.31) return false
  const front = gap > 0 ? b : a,
    back = gap > 0 ? a : b
  const dir = a.x < b.x ? -1 : 1
  const correction = (0.32 - Math.abs(a.x - b.x)) / 2
  a.x += correction * dir
  b.x -= correction * dir
  if (!a.impact && !b.impact) {
    back.speed = Math.min(back.speed * 0.75, front.speed * 0.95)
    front.speed *= 0.98
    a.impact = b.impact = 0.27
  }
  return true
}
