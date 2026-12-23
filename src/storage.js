function key(id) {
  return 'formula-rush:best:' + id
}
const records = new Map()
export function best(id) {
  if (!records.has(id)) {
    let value
    try {
      value = Number(localStorage.getItem(key(id)))
    } catch {}
    records.set(id, value > 0 ? value : Infinity)
  }
  return records.get(id)
}
export function saveBest(id, lap) {
  if (lap >= best(id) || !(lap > 0)) return false
  records.set(id, lap)
  try {
    localStorage.setItem(key(id), lap)
  } catch {}
  return true
}
