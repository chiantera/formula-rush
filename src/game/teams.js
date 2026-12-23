export const teams = [
  ['Scuderia Falco', 'L. Serra', 27, '#ff3022', '#ff8370', '#c40f22', '#710a25'],
  ['Onda Blu', 'T. Mori', 12, '#207aff', '#76d6ff', '#143ec4', '#11165c'],
  ['Aurea Corse', 'M. Valli', 88, '#ffcd15', '#fff48a', '#ed8117', '#a43811'],
  ['Vento Verde', 'A. Luz', 45, '#08d680', '#96ffa4', '#009a6c', '#005764'],
  ['Viola GP', 'E. Rey', 16, '#9b54ff', '#f2a1ff', '#572acf', '#331361'],
  ['Stella Polare', 'P. Neri', 39, '#edf6ff', '#ffffff', '#a0b7df', '#4a517b'],
  ['Lampo Racing', 'J. Vale', 53, '#ff7313', '#ffd437', '#da380c', '#882012'],
  ['Rosa Veloce', 'N. Bell', 64, '#ff4899', '#ff9fd6', '#cd1466', '#740d56'],
].map(([name, driver, number, ...colors]) => ({ name, driver, number, colors }))
