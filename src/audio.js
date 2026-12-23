export class Sound {
  muted = false
  start() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext())
      this.master = ctx.createGain()
      this.master.gain.value = this.muted ? 0 : 0.32
      this.master.connect(ctx.destination)
      this.engine = ctx.createGain()
      this.engine.gain.value = 0
      this.engine.connect(this.master)
      this.motor = ctx.createOscillator()
      this.motor.type = 'sawtooth'
      const filter = ctx.createBiquadFilter()
      filter.frequency.value = 820
      this.motor.connect(filter).connect(this.engine)
      this.motor.start()
      const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const source = ctx.createBufferSource(),
        band = ctx.createBiquadFilter()
      band.type = 'bandpass'
      band.frequency.value = 1430
      band.Q.value = 5
      source.buffer = noise
      source.loop = true
      this.skid = ctx.createGain()
      this.skid.gain.value = 0
      source.connect(band).connect(this.skid).connect(this.master)
      source.start()
    }
    this.ctx.resume().catch(() => {})
  }
  toggle() {
    this.muted = !this.muted
    this.start()
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.32
    return this.muted
  }
  tone(hz, duration) {
    const c = this.ctx
    if (!c) return
    const osc = c.createOscillator(),
      v = c.createGain(),
      now = c.currentTime
    osc.frequency.value = hz
    v.gain.setValueAtTime(0.42, now)
    v.gain.exponentialRampToValueAtTime(0.001, now + duration)
    osc.connect(v).connect(this.master)
    osc.start()
    osc.stop(now + duration)
  }
  update(race) {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    const active = race && !race.paused && race.phase !== 'results' && race.phase !== 'flag'
    const p = race?.player
    this.engine.gain.setTargetAtTime(active ? 0.23 : 0, t, 0.03)
    this.skid.gain.setTargetAtTime(active && p.slip ? 0.6 : 0, t, 0.04)
    if (!active) return
    this.motor.frequency.setTargetAtTime(52 + p.rpm * 265, t, 0.04)
    if (this.gear && this.gear !== p.gear) this.tone(80, 0.12)
    if (this.lights !== race.lights && race.phase === 'lights') this.tone(520, 0.27)
    if (this.lights === 5 && race.phase === 'racing') this.tone(1000, 0.65)
    if (p.impact > this.impact) this.tone(45, 0.4)
    this.impact = p.impact
    this.gear = p.gear
    this.lights = race.lights
  }
}
