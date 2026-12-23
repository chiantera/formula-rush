import { randomSeed, mod } from '../config.js'
import { pen, surface } from './pixel.js'

function clouds(g, r, x, y, s) {
  const { oval: o, box: b } = pen(g)
  const shapes = []
  for (let i = 0; i < 35; i++) {
    const dx = r() * 2 - 1,
      w = (4 + r() * 17) * s
    shapes.push([x + dx * 62 * s, y - (1 - dx * dx) * (r() * 19 + 4) * s, w, w * 0.84])
  }
  g.save()
  g.beginPath()
  g.rect(-640, 0, g.canvas.width * 3, y + 3)
  g.clip()
  for (const [color, d] of [
    ['#8ec9fc', 0],
    ['#ccedff', 5],
    ['#fffeef', 9],
  ]) {
    for (const [cx, cy, w, h] of shapes) o(color, cx, cy - d * s, w, h)
  }
  g.restore()
  for (let i = 0; i < 8; i++) b('#dcf7ff', x + (r() * 150 - 80) * s, y + r() * 9, 28 * r() * s + 2, 1)
}

export function palm(g, x, y, h) {
  const { line: l, poly: p, box: b } = pen(g)
  const r = randomSeed(Math.floor(h * 12))
  const dx = h * 0.16
  p(
    '#271c3c',
    x - h * 0.04,
    y,
    x - dx * 0.65,
    y - h * 0.6,
    x - dx,
    y - h,
    x - dx + 4,
    y - h,
    x - dx * 0.33,
    y - h * 0.6,
    x + h * 0.04,
    y,
  )
  l('#9e5337', x, y, x - dx + 2, y - h, 2)
  for (let i = 0; i < h; i += 6) b('#573044', x - (dx * i) / h - 1, y - i, 4, 2)
  x -= dx
  y -= h
  for (let i = 0; i < 12; i++) {
    const dir = i % 2 ? 1 : -1
    const a = dir * (0.17 + r() * 0.42) * h,
      height = (0.12 + r() * 0.28) * h,
      k = i / 12
    for (let j = 0; j < 35; j++) {
      const t = j / 35,
        X = x + a * t,
        Y = y - height * t * 2 + (height * 1.35 + h * k * 0.36) * t * t
      const len = (0.04 + r() * 0.09) * h * Math.sin(t * 3)
      l(i < 6 ? '#073445' : '#055548', X, Y, X + a * 0.08, Y + len, 2)
      if (j % 2 === 0) l(i < 6 ? '#06895a' : '#0baf57', X, Y, X + a * 0.08, Y + len * 0.53)
      b('#7ac437', X, Y, 2, 1)
    }
  }
}

function mountains(g, r, id, y, far) {
  const { box: b } = pen(g)
  const colors = [
    [
      ['#6189d0', '#86ade3', '#acd1f3'],
      ['#245690', '#328797', '#54b3a5'],
    ],
    [
      ['#946080', '#d68068', '#ffb76d'],
      ['#653952', '#a44a3e', '#e27647'],
    ],
    [
      ['#6e75b4', '#a3acdc', '#e5f6ff'],
      ['#344371', '#436890', '#92b0d1'],
    ],
  ][id][far ? 0 : 1]
  let jitter = 0
  for (let x = 0; x < g.canvas.width; x++) {
    jitter = 0.86 * jitter + (r() - 0.5) * 3
    const t = (x * Math.PI) / 320
    let h = 34 + 22 * Math.cos(t * 2 + 1) + 12 * Math.sin(t * 5) + 6 * Math.sin(t * 11) + jitter
    if (!far) h = (28 + 20 * Math.sin(t * 2 + 1) + 11 * Math.cos(6 * t) + jitter) * 0.85
    if (id === 0) h *= Math.max(0, 0.78 + 0.9 * Math.cos(t * 2 + 0.3))
    if (id === 2) h *= 1.6
    h = Math.round(Math.max(0, h))
    const ridge = Math.max(0, h * (0.28 + 0.17 * Math.sin(x / 8) + 0.09 * Math.sin(x / 3)) + jitter)
    b(colors[0], x, y - h, 1, h)
    if (h > 0) {
      b(colors[1], x, y - h, 1, ridge)
      b(colors[2], x, y - h, 1, id === 2 && far ? Math.max(h - 51, h * 0.2) : ridge * 0.28)
    }
  }
}

function village(g, r, x, y, n) {
  const { box: b, poly: p } = pen(g)
  p('#1b5074', x - 11, y + 4, x + 5, y - 50, x + 41, y - 28, x + 87, y - 13, x + 101, y + 4)
  p('#258572', x - 11, y, x + 12, y - 43, x + 85, y - 10, x + 92, y)
  for (let i = 0; i < n; i++) {
    const dx = Math.round(x + r() * 78),
      dy = y - 12 - Math.round((1 - i / n) * (18 + Math.max(0, 48 - (dx - x) * 0.72)))
    const w = 5 + Math.round(r() * 10),
      h = 6 + Math.round(r() * 10)
    b('#163c60', dx - 2, dy - 2, 3, h + 4)
    b('#276369', dx, dy, w, y - dy)
    b('#006653', dx - 2, dy - 4, 2, h)
    b(['#fffad9', '#ffd58e', '#f59c72'][i % 3], dx, dy, w, h)
    b('#c67267', dx, dy, w * 0.3, h)
    p('#ae3640', dx - 1, dy, dx + 2, dy - 3, dx + w - 2, dy - 3, dx + w + 1, dy)
    b('#ff7d43', dx + 2, dy - 3, w - 4, 1)
    for (let j = dx + Math.round(w * 0.4); j < dx + w - 1; j += 3)
      for (let k = dy + 2; k < dy + h - 1; k += 4) b('#50517a', j, k, 1, 2)
  }
}
function landscape(id, menu) {
  const g = surface(640, 360),
    r = randomSeed(77913 + id),
    { box: b, line: l, poly: p } = pen(g)
  const sky = g.createLinearGradient(0, 0, 0, 182)
  const stops = [
    ['#0954ce', '#169df5', '#80e6ff', '#fff0ad'],
    ['#582693', '#ec5781', '#ff9055', '#ffe480'],
    ['#244aaf', '#538edb', '#a1defd', '#fff3ee'],
  ][id]
  stops.forEach((s, i) => sky.addColorStop(i / 3, s))
  b(sky, 0, 0, 640, 360)
  if (id === 1) pen(g).oval('#fff19e', 330, 121, 34)
  for (const a of [
    [40, 100, 1.3],
    [121, 147, 0.68],
    [230, 164, 0.66],
    [394, 110, 1.68],
    [581, 149, 1.4],
    [267, 47, 0.46],
    [628, 59, 0.95],
  ]) {
    const shapeSeed = Math.round(a[0] * 421)
    for (const dx of [-640, 0, 640]) {
      g.save()
      g.translate(dx, 0)
      clouds(g, randomSeed(shapeSeed), ...a)
      g.restore()
    }
  }
  const skyLayer = surface(640, 360)
  skyLayer.drawImage(g.canvas, 0, 0)
  g.clearRect(0, 0, 640, 360)
  mountains(g, r, id, 181, true)
  mountains(g, r, id, 187, false)
  if (id === 0) {
    b('#057ecc', 0, 181, 640, 72)
    b('#15b6dd', 0, 194, 640, 57)
    b('#06d9d4', 0, 207, 640, 46)
    b('#eeface', 0, 181, 640, 1)
    for (let i = 0; i < 430; i++) {
      const x = r() * 640,
        y = 182 + r() * 38
      b(['#87f8fa', '#fffbd4', '#2be4f3', '#178ac7'][i % 4], x, y, 1 + r() * 13, 1)
    }
    for (const [x, y, s] of [
      [169, 197, 17],
      [275, 189, 10],
      [365, 202, 25],
      [570, 193, 15],
    ]) {
      p('#ffffed', x, y, x + s * 0.1, y - s, x + s * 0.64, y)
      p('#fff', x - 2, y, x - 2, y - s * 0.77, x - s * 0.49, y)
      b('#23345c', x - s * 0.5, y + 1, s * 1.2, 2)
    }
    village(g, r, 0, 193, 42)
    village(g, r, 287, 184, 30)
    village(g, r, 550, 190, 43)
  } else {
    b(id === 1 ? '#bd6643' : '#41866e', 0, 187, 640, 72)
    for (let i = 0; i < 350; i++) {
      const x = r() * 640,
        h = r() * 19
      p(id === 1 ? '#603549' : '#124856', x, 190, x + 4, 186 - h, x + 8, 190)
    }
  }
  for (const [x, y] of [
    [311, 59],
    [328, 51],
    [337, 66],
    [216, 153],
    [207, 149],
  ]) {
    l('#174377', x, y, x + 3, y + 2)
    l('#174377', x + 3, y + 2, x + 7, y - 1)
  }
  if (menu) {
    // Track sweeps across the bay. Near stripes stretch with perspective.
    for (let i = 0; i < 640; i += 10) {
      const y = 212 - i * 0.035
      b('#273454', i, y, 3, 14)
      b('#daeaff', i, y, 1, 14)
    }
    for (const [off, c, h] of [
      [0, '#1a3562', 3],
      [0, '#e1f4ff', 1],
      [5, '#465177', 3],
      [5, '#a8c6df', 1],
      [10, '#202947', 4],
    ]) {
      l(c, 0, 212 + off, 640, 190 + off, h)
    }
    p('#414866', 0, 228, 640, 205, 640, 360, 0, 360)
    for (let i = 0; i < 640; i += 24) {
      const y = 224 - i * 0.035
      p(i % 48 ? '#e8333c' : '#fffbea', i, y, i + 24, y - 1, i + 15, y + 6, i - 9, y + 7)
    }
    for (let i = 0; i < 1500; i++) {
      const x = r() * 640,
        y = 233 + r() * 127
      b(i % 2 ? '#525a78' : '#343c5b', x, y, r() * 19 + 1, 1)
    }
    p('#fffaec', 0, 326, 640, 235, 640, 239, 0, 335)
    p('#252b47', 0, 350, 640, 247, 640, 360, 0, 360)
    for (let i = -1; i < 12; i++) {
      const x = i * 68,
        y = 354 - x * 0.158
      p(i % 2 ? '#ef2634' : '#f6efe3', x, y, x + 68, y - 11, x + 33, y + 12, x - 35, y + 23)
      p(i % 2 ? '#9c1733' : '#9faacf', x - 35, y + 23, x + 33, y + 12, x + 33, y + 16, x - 35, y + 28)
    }
    if (id === 0) {
      palm(g, 57, 223, 86)
      palm(g, 24, 224, 132)
      palm(g, 632, 208, 129)
    }
  }
  return [skyLayer.canvas, g.canvas]
}
const scenes = new Map()
export function backdrop(g, id, heading = 0, menu = false) {
  const key = id + ':' + menu
  if (!scenes.has(key)) scenes.set(key, landscape(id, menu))
  scenes.get(key).forEach((img, layer) => {
    const offset = Math.round(mod((-heading * 640 * (layer + 1)) / (2 * Math.PI), 640))
    if (menu) g.drawImage(img, 0, 0)
    else {
      g.drawImage(img, offset, -48)
      g.drawImage(img, offset - 640, -48)
    }
  })
}
