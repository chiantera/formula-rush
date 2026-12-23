import { surface, pen } from './pixel.js'
const glyphs = {
  F: ['111111', '111111', '110000', '111110', '111110', '110000', '110000'],
  O: ['011110', '111111', '110011', '110011', '110011', '111111', '011110'],
  R: ['111110', '111111', '110011', '111111', '111110', '110111', '110011'],
  M: ['1100011', '1110111', '1111111', '1111111', '1101011', '1100011', '1100011'],
  U: ['110011', '110011', '110011', '110011', '110011', '111111', '011110'],
  L: ['11000', '11000', '11000', '11000', '11000', '11111', '11111'],
  A: ['011110', '111111', '110011', '111111', '111111', '110011', '110011'],
  S: ['011111', '111111', '110000', '111110', '000011', '111111', '111110'],
  H: ['110011', '110011', '110011', '111111', '111111', '110011', '110011'],
}
export function logo() {
  const g = surface(332, 122),
    { box, poly } = pen(g)
  const ink = '#060e30'
  for (let i = 0; i < 4; i++) {
    const y = 13 + i * 10
    poly(ink, 3 + i * 5, y, 65, y, 62, y + 9, 20 + i * 4, y + 9)
    poly(
      ['#ffec43', '#ffb021', '#ff6421', '#fd2538'][i],
      7 + i * 5,
      y + 2,
      61,
      y + 2,
      60,
      y + 7,
      24 + i * 4,
      y + 7,
    )
  }
  // Checkered pennant
  for (let j = -2; j < 47; j++) {
    for (let i = -2; i < 80; i++) {
      const wave = Math.round(4 * Math.sin((i - Math.floor(j * 0.46)) / 11))
      box(
        i < 0 || i >= 78 || j < 0 || j >= 45
          ? ink
          : (Math.floor(i / 13) + Math.floor(j / 11)) % 2
            ? ink
            : '#f2faff',
        232 + i - Math.floor(j * 0.46),
        60 + j + wave,
        1,
        1,
      )
    }
  }
  function word(str, x, y, s, colors) {
    for (const [d, b, c] of [
      [6, 4, ink],
      [4, 2, '#3a417d'],
      [1, 3, ink],
      [0, 0, null],
    ]) {
      let left = x
      for (const ch of str) {
        const rows = glyphs[ch]
        for (let j = 0; j < s * 7; j++) {
          const row = rows[Math.floor(j / s)]
          for (let i = 0; i < row.length; i++)
            if (row[i] === '1') {
              box(
                c || colors[j === 0 ? 0 : j < 3 * s ? 1 : j < 4 * s ? 2 : j < 6 * s ? 3 : 4],
                left + i * s - Math.floor(j * 0.39) - b,
                y + j + d - b,
                s + 2 * b,
                1 + 2 * b,
              )
            }
        }
        left += s * (rows[0].length + 1)
      }
    }
  }
  word('FORMULA', 39, 5, 6, ['#fff', '#fff', '#e4faff', '#c0e0ff', '#90b7ee'])
  word('RUSH', 33, 55, 8, ['#fff895', '#ffe52b', '#ffb619', '#ff7b13', '#ff4015'])
  return g.canvas
}
