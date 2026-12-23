export const W = 640,
  H = 360,
  STEP = 1 / 60,
  SEGMENT = 3,
  HALF_WIDTH = 6.5,
  MAX_SPEED = 88
export const clamp = (v, min, max) => Math.max(min, Math.min(v, max))
export const mod = (v, n) => ((v % n) + n) % n
export function randomSeed(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function timeString(seconds) {
  if (!Number.isFinite(seconds)) return '--:--.---'
  const ms = Math.round(seconds * 1000)
  return (
    Math.floor(ms / 60000) +
    ':' +
    String(Math.floor(ms / 1000) % 60).padStart(2, '0') +
    '.' +
    String(ms % 1000).padStart(3, '0')
  )
}
