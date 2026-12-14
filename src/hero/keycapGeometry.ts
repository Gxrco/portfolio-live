import { BufferGeometry, Float32BufferAttribute } from 'three'
// Top and front use disjoint regions of each atlas tile, separated by a black gutter.
export const tile = { size: 256, top: 8, faceHeight: 168, front: 192, frontHeight: 56, padding: 8 }
export const faceBoundary = tile.size - (tile.top + tile.faceHeight + tile.front) / 2
export const heights = [0.5, 0.45, 0.42, 0.44, 0.44]
const cache = new Map<string, BufferGeometry>()
export function createKeycapGeometry(widthU: number, row: number) {
  const key = widthU + '-' + row
  if (cache.has(key)) return cache.get(key)!
  const height = heights[row],
    slope = Math.tan(([-7, -3, 0, 4, 4][row] * Math.PI) / 180)
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  const n = 20,
    stride = n + 1
  function point(
    i: number,
    j: number,
    w: number,
    d: number,
    r: number,
    y: number,
    t: number,
    top = false,
  ) {
    const u = i / n,
      v = j / n
    let x = (u - 0.5) * w,
      z = (v - 0.5) * d
    const dx = Math.max(0, Math.abs(x) - w / 2 + r),
      dz = Math.max(0, Math.abs(z) - d / 2 + r)
    const f = 1 - r / Math.max(r, Math.hypot(dx, dz))
    x -= Math.sign(x) * dx * f
    z -= Math.sign(z) * dz * f
    pos.push(x, y + t * (slope * z - 0.025 * (1 - ((2 * x) / w) ** 2)), z - 0.03 * t)
    if (top) {
      uv.push(u, 1 - (tile.top + v * tile.faceHeight) / tile.size)
    } else {
      // On the front (+Z), X runs left to right and Y runs up the skirt.
      // Clamp the side and bottom edges to unprinted margins.
      const frontU = Math.min(1, Math.max(0, 0.5 + x / (w - 2 * r)))
      const frontV = j === n ? Math.min(1, Math.max(0, (t - 0.4) / 0.54)) : 0
      uv.push(frontU, 1 - (tile.front + (1 - frontV) * tile.frontHeight) / tile.size)
    }
  }
  function edge(k: number) {
    const a = k % n
    return k < n ? [a, 0] : k < 2 * n ? [n, a] : k < 3 * n ? [n - a, n] : [0, n - a]
  }
  // Keep the footprint and dish fixed. Narrow support rings flank the flat upper chamfer.
  const rings = [
    [0.02, 0],
    [0.003, 0.012],
    [0, 0.04],
    [0.012, 0.12],
    [0.035, height * 0.4],
    [0.078, height * 0.73],
    [0.102, height - 0.028],
    [0.104, height - 0.022],
    [0.123, height - 0.004],
    [0.127, height - 0.001],
  ]
  rings.forEach(([inset, y], l) => {
    const t = y / height
    for (let k = 0; k < 4 * n; k++) {
      const [i, j] = edge(k)
      point(i, j, widthU - 0.06 - inset * 2, 0.94 - (inset * 2 * 0.11) / 0.13, 0.06 - 0.005 * t, y, t)
      const a = l * 4 * n + k,
        b = l * 4 * n + ((k + 1) % (4 * n))
      const next = (m: number) => {
        return (l + 1) * 4 * n + (m % (4 * n))
      }
      idx.push(a, next(k), b, b, next(k), next(k + 1))
    }
  })
  for (let k = 0; k < 4 * n; k++) {
    const [i, j] = edge(k)
    point(i, j, widthU - 0.32, 0.72, 0.055, height, 1)
  }
  const base = pos.length / 3
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      point(i, j, widthU - 0.32, 0.72, 0.055, height, 1, true)
      const a = base + j * stride + i
      if (i < n && j < n) idx.push(a, a + stride, a + 1, a + 1, a + stride, a + stride + 1)
    }
  for (let k = 1; k < 4 * n - 1; k++) idx.push(0, k, k + 1)
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const normal = g.getAttribute('normal')
  for (let k = 0; k < 4 * n; k++) {
    const [x, z] = edge(k),
      a = base + z * stride + x,
      b = base - 4 * n + k
    const v = [
      normal.getX(a) + normal.getX(b),
      normal.getY(a) + normal.getY(b),
      normal.getZ(a) + normal.getZ(b),
    ]
    const len = Math.hypot(...v) || 1
    for (const i of [a, b]) normal.setXYZ(i, v[0] / len, v[1] / len, v[2] / len)
  }
  cache.set(key, g)
  return g
}
