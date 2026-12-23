export function minimap(segments) {
  let x = 0,
    y = 0
  const path = segments.map(({ heading }) => {
    const point = [x, y]
    x += Math.cos(heading - 0.33)
    y += Math.sin(heading - 0.33)
    return point
  })
  // Close the polyline by distributing the integration residual over the lap.
  const axes = [0, 1].map((k) => {
    const values = path.map((pt, i) => pt[k] - ([x, y][k] * i) / path.length)
    const min = Math.min(...values),
      max = Math.max(...values)
    return { values, center: (min + max) / 2, size: max - min }
  })
  const scale = Math.min(78 / axes[0].size, 49 / axes[1].size)
  return path.map((_, i) => axes.map(({ values, center }, k) => (values[i] - center) * scale + [42, 28][k]))
}
