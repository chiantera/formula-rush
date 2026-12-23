import { pen, surface } from './pixel.js'
import { palm } from './background.js'
import { randomSeed } from '../config.js'

const cache = new Map()
function rear(team, dir) {
  const g = surface(112, 60),
    { box: b, oval: o, poly: p, line: l } = pen(g)
  const [red, lit, shade, deep] = team.colors
  const ink = '#060621'
  o('#111027', 56, 55, 55, 4)
  // Front suspension and wheels turn with steering.
  for (const sign of [-1, 1]) {
    const x = 56 + sign * 29 + dir * 6
    b(ink, x - 8, 20, 16, 24)
    b('#31334a', x - 8, 22, 16, 8)
    l(ink, x, 30, 56, 36, 3)
    b(shade, x - 6, 17, 9, 5)
    b(lit, x - 5, 17, 8, 2)
  }
  g.save()
  g.translate(dir * 3, 0)
  p(ink, 21, 41, 38, 19, 45, 17, 50, 2, 61, 2, 67, 16, 77, 18, 91, 42)
  p(red, 22, 40, 39, 20, 46, 19, 51, 3, 60, 3, 66, 19, 76, 19, 90, 42)
  b(lit, 51, 3, 10, 2)
  b(shade, 51, 6, 9, 9)
  b(ink, 54, 0, 4, 4)
  b('#ffef24', 52, 0, 8, 2)
  o(ink, 56, 17, 10, 10)
  o('#ffb700', 56, 17, 8, 9)
  b('#fff9a4', 52, 10, 8, 2)
  b('#0d57b2', 48, 16, 17, 3)
  g.restore()
  p(deep, 16, 27, 96, 27, 82, 49, 26, 49)
  b(ink, 18, 40, 77, 15)
  for (const x of [4, 82]) {
    b(ink, x, 22, 26, 33)
    b(ink, x + 2, 20, 22, 37)
    b('#191a31', x + 2, 22, 22, 30)
    b('#32334e', x + 1, 24, 24, 13)
    b('#505471', x + 2, 24, 22, 4)
    b('#8788a3', x + 4, 23, 17, 1)
    for (const dx of [5, 10, 16, 21]) b('#0b0c23', x + dx, 25, 1, 25)
  }
  b('#393854', 28, 44, 55, 3)
  for (let i = 34; i < 80; i += 7) b('#292a45', i, 48, 3, 6)
  b(ink, 45, 24, 22, 28)
  b(shade, 49, 29, 14, 10)
  b('#af1030', 52, 42, 8, 5)
  b('#ff5035', 53, 43, 6, 3)
  b(ink, 21, 13, 70, 23)
  b(red, 23, 15, 66, 14)
  b(lit, 23, 15, 66, 2)
  b(deep, 23, 30, 66, 4)
  b(red, 23, 31, 66, 1)
  b(shade, 18, 13, 4, 24)
  b(shade, 90, 13, 4, 24)
  b(lit, 18, 13, 4, 2)
  b(lit, 90, 13, 4, 2)
  g.textAlign = 'center'
  g.fillStyle = team.number === 39 || team.number === 88 ? ink : 'white'
  g.font = 'bold italic 11px "Chakra Petch"'
  g.fillText(team.name.split(' ').pop().toUpperCase(), 56, 27)
  return g.canvas
}
function scenery(type) {
  const sizes = {
    post: [8, 32, 0.23],
    palm: [112, 144, 6.6],
    tree: [80, 91, 6],
    fir: [70, 120, 5],
    stand: [220, 104, 11],
    gantry: [320, 127, 17],
    ad: [110, 53, 4.8],
    sign: [110, 53, 4.8],
    left: [43, 55, 1.9],
    right: [43, 55, 1.9],
  }
  const [width, height, size] = sizes[type]
  const g = surface(width, height),
    { box: b, poly: p, oval: o, line: l } = pen(g)
  const navy = '#0a163d',
    white = '#fffee7',
    rng = randomSeed(3214)
  g.canvas.worldWidth = size
  g.textAlign = 'center'
  switch (type) {
    case 'palm':
      palm(g, 61, 144, 102)
      break
    case 'tree':
      b('#452138', 36, 44, 9, 47)
      for (let i = 0; i < 42; i++) {
        const x = 16 + rng() * 49,
          y = 56 - rng() * 40
        o('#0d4540', x, y, 13)
        o('#008c48', x, y - 4, 10)
        o('#7dba36', x, y - 8, 7)
      }
      break
    case 'fir':
      b('#382440', 30, 86, 9, 34)
      for (let i = 0; i < 4; i++) {
        const y = 100 - i * 19
        p('#0c3442', i * 5, y, 35, y - 45, 70 - i * 5, y)
        p('#177061', i * 5, y, 35, y - 45, 40, y - 13)
        p('#92bc9a', i * 5 + 10, y - 13, 35, y - 45, 31, y - 24)
      }
      break
    case 'post':
      b(navy, 0, 0, 8, 32)
      b(white, 1, 1, 6, 31)
      b('#ec2b38', 1, 5, 6, 7)
      break
    case 'ad':
    case 'sign':
      for (const x of [17, 90]) b(navy, x, 30, 4, 23)
      b(navy, 0, 0, 110, 40)
      b(type === 'sign' ? '#ffcd25' : '#2551be', 2, 2, 106, 36)
      g.fillStyle = type === 'sign' ? navy : white
      g.font = 'italic bold 24px "Chakra Petch"'
      g.fillText(type === 'sign' ? 'SAETTA' : 'OCTAVO', 55, 29)
      break
    case 'right':
    case 'left':
      b('#50536a', 19, 40, 5, 15)
      b(navy, 0, 0, 43, 43)
      b('#ffcd00', 2, 2, 39, 39)
      if (type === 'left') {
        g.translate(43, 0)
        g.scale(-1, 1)
      }
      p(navy, 8, 6, 22, 6, 37, 21, 22, 36, 8, 36, 22, 21)
      break
    case 'stand':
      b(navy, 0, 7, 220, 97)
      for (let i = 0; i < 9; i++) {
        b('#535589', 0, 17 + i * 8, 220, 2)
        for (let x = 0; x < 220; x += 5) {
          b(['#ea3054', '#fbb616', '#28acff', white, '#00cca4'][Math.floor(rng() * 5)], x, 11 + i * 8, 4, 6)
          b('#ffc487', x + 1, 9 + i * 8, 2, 3)
        }
      }
      for (let i = 0; i < 220; i += 42) b('#212446', i, 0, 4, 92)
      b('#b3e1ff', 0, 0, 220, 5)
      b('#404c78', 0, 5, 220, 6)
      b(white, 0, 84, 220, 16)
      b('#3159c8', 0, 87, 220, 9)
      break
    case 'gantry':
      for (const x of [5, 300]) {
        b(navy, x, 15, 15, 112)
        b('#697590', x + 2, 16, 3, 111)
        for (let y = 25; y < 118; y += 11) l('#abbada', x + 3, y, x + 12, y + 9, 2)
      }
      b(navy, 0, 0, 320, 36)
      b('#5369aa', 0, 0, 320, 3)
      for (const x of [8, 242])
        for (let i = 0; i < 10; i++)
          for (let j = 0; j < 4; j++) if ((i + j) % 2) b(white, x + i * 7, 4 + j * 7, 7, 7)
      g.font = 'italic bold 24px "Chakra Petch"'
      g.fillStyle = white
      g.fillText('FORMULA', 128, 26, 94)
      g.fillStyle = '#ffcd25'
      g.fillText('RUSH', 209, 26, 55)
      b(navy, 120, 36, 80, 18)
      for (let i = 0; i < 5; i++) o('#263255', 132 + i * 14, 44, 5)
      break
  }
  return g.canvas
}
export function sprite(key, team, turn = 0) {
  const id = team ? team.name + turn : key
  if (!cache.has(id)) cache.set(id, team ? rear(team, turn) : scenery(key))
  return cache.get(id)
}
