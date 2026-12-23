// Scanline-filled polygons keep edges on the pixel grid, including shallow diagonals.
export function surface(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  g.imageSmoothingEnabled = false
  return g
}
export function pen(g) {
  function box(color, x, y, w, h) {
    g.fillStyle = color
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function poly(color, ...p) {
    const ys = p.filter((_, i) => i % 2)
    const end = Math.max(...ys)
    for (let y = Math.min(...ys); y < end; y++) {
      const xs = []
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        if (p[i + 1] > y != p[j + 1] > y)
          xs.push(Math.round(p[i] + ((y - p[i + 1]) * (p[j] - p[i])) / (p[j + 1] - p[i + 1])))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2) box(color, xs[i], y, xs[i + 1] - xs[i], 1)
    }
  }
  function oval(color, x, y, w, h = w) {
    for (let j = -Math.floor(h); j <= h; j++) {
      const r = Math.round(w * Math.sqrt(1 - (j * j) / (h + 0.35) ** 2))
      box(color, x - r, y + j, 2 * r + 1, 1)
    }
  }
  function line(color, x, y, X, Y, size = 1) {
    const steps = Math.max(Math.abs(X - x), Math.abs(Y - y), 1)
    for (let i = 0; i <= steps; i++)
      box(color, x + ((X - x) * i) / steps, y + ((Y - y) * i) / steps, size, size)
  }
  return { box, poly, oval, line }
}
