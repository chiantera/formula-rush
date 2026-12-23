const keys = {
  ArrowUp: 'gas',
  KeyW: 'gas',
  ArrowDown: 'brake',
  KeyS: 'brake',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  Space: 'hard',
}
export function controls(isRunning, pause) {
  const down = new Map()
  const held = () => Object.fromEntries(Array.from(down.values(), (key) => [key, true]))
  function clear() {
    down.clear()
    document.querySelectorAll('.held').forEach((el) => el.classList.remove('held'))
  }
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !e.repeat) {
      pause()
      return
    }
    if (!isRunning() || !keys[e.code]) return
    e.preventDefault()
    down.set(e.code, keys[e.code])
  })
  window.addEventListener('keyup', (e) => down.delete(e.code))
  for (const btn of document.querySelectorAll('[data-key]')) {
    btn.onpointerdown = (e) => {
      e.preventDefault()
      btn.setPointerCapture(e.pointerId)
      down.set(e.pointerId, btn.dataset.key)
      btn.classList.add('held')
    }
    btn.onlostpointercapture = (e) => {
      down.delete(e.pointerId)
      btn.classList.remove('held')
    }
    btn.oncontextmenu = (e) => e.preventDefault()
  }
  const loseFocus = () => {
    clear()
    if (isRunning()) pause()
  }
  window.addEventListener('blur', loseFocus)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) loseFocus()
  })
  return { held, clear }
}
