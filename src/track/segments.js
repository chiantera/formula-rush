import { SEGMENT, mod } from '../config.js'

export class Road {
  segments = []
  heading = 0
  addStraight(count) {
    this.addCurve(count, 0)
  }
  addCurve(count, degrees) {
    const ease = Math.floor(count * 0.25)
    for (let i = 0; i < count; i++) {
      const ramp = Math.min(i, count - 1 - i, ease) / ease
      const curve =
        (((degrees * Math.PI) / 180) * (0.5 - 0.5 * Math.cos(Math.PI * ramp))) / (count - ease - 1)
      this.segments.push({ curve, y: 0, heading: this.heading, objects: [] })
      this.heading += curve
    }
  }
  addHill(start, count, height) {
    for (let i = 0; i < count; i++) {
      this.segments[mod(start + i, this.segments.length)].y += height * Math.sin((Math.PI * i) / count) ** 2
    }
  }
  get length() {
    return this.segments.length * SEGMENT
  }
  at(distance) {
    return this.segments[mod(Math.floor(distance / SEGMENT), this.segments.length)]
  }
  height(z) {
    const a = this.at(z).y
    return a + ((this.at(z + SEGMENT).y - a) * mod(z, SEGMENT)) / SEGMENT
  }
}
