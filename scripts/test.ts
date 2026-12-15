import { en } from '../src/content/en.ts'
import { es } from '../src/content/es.ts'
import { projectInfo, publicCode, work } from '../src/content/projects.ts'
import assert from 'node:assert/strict'
import { layout } from '../src/hero/layout.ts'
import { getScenePose } from '../src/hero/timeline.ts'
import { legendFor } from '../src/hero/legends.ts'
import { createStationery } from '../src/hero/stationery.ts'
import { Box3, Mesh, Group, PerspectiveCamera, Vector3 } from 'three'
import { createLogoFlight } from '../src/hero/logoFlight.ts'
import { createKeycapGeometry, heights, tile, faceBoundary } from '../src/hero/keycapGeometry.ts'
assert.equal(layout.length, 61)
assert.equal(new Set(layout.map((k) => k.code)).size, 61)
assert.deepEqual(
  layout.filter((k) => k.label === 'Shift').map((k) => [k.x, k.widthU, legendFor(k).top]),
  [
    [-6.375, 2.25, 'shift'],
    [6.125, 2.75, 'shift'],
  ],
)
assert.deepEqual(
  layout.slice(1, 13).map((k) => legendFor(k).sub),
  Array.from({ length: 12 }, (_, i) => 'F' + (i + 1)),
)
assert.deepEqual(legendFor(layout.find((k) => k.code === 'Space')!), { top: '', sub: '' })
assert.equal(legendFor(layout[2]).top, '2 @')
for (let row = 0; row < 5; row++) {
  const keys = layout.filter((k) => k.row === row)
  assert.equal(
    keys.reduce((sum, k) => sum + k.widthU, 0),
    15,
  )
  let edge = -7.5
  for (const k of keys) {
    assert.equal(k.x - k.widthU / 2, edge)
    edge = k.x + k.widthU / 2
    const g = createKeycapGeometry(k.widthU, row)
    assert.equal(g, createKeycapGeometry(k.widthU, row))
    assert(g.attributes.position.array.every(Number.isFinite))
    assert(g.attributes.normal.array.every(Number.isFinite))
    assert(g.attributes.uv.array.every((x) => x >= 0 && x <= 1))
    // Both printable areas must be mapped, with no triangle crossing the atlas gutter.
    const v = (i: number) => g.attributes.uv.getY(i) * tile.size
    const face = (i: number) => v(i) > faceBoundary
    const positions = g.attributes.position
    // Changing the chamfer must preserve the footprint and the top dimensions.
    const vertices = Array.from({ length: positions.count }, (_, i) => i)
    const top = vertices.filter(face)
    const span = (indices: number[], axis: 'getX' | 'getZ') => {
      const coordinates = indices.map((i) => positions[axis](i))
      return Math.max(...coordinates) - Math.min(...coordinates)
    }
    assert(Math.abs(span(vertices, 'getX') - (k.widthU - 0.06)) < 1e-6)
    assert(Math.abs(span(vertices, 'getZ') - 0.94) < 1e-6)
    assert(Math.abs(span(top, 'getX') - (k.widthU - 0.32)) < 1e-6)
    assert(Math.abs(span(top, 'getZ') - 0.72) < 1e-6)
    assert(
      vertices.some(
        (i) =>
          positions.getZ(i) > 0.33 &&
          v(i) === tile.size - tile.front &&
          Math.abs(positions.getX(i)) < 0.001,
      ),
    )
    const indices = g.index!.array
    for (let i = 0; i < indices.length; i += 3) {
      assert.equal(face(indices[i]), face(indices[i + 1]))
      assert.equal(face(indices[i]), face(indices[i + 2]))
    }
    assert(g.index!.array.every((x) => x < g.attributes.position.count))
  }
}
const frames = Array.from({ length: 101 }, (_, i) => getScenePose(i / 100))
for (let i = 100; i >= 0; i--) assert.deepEqual(getScenePose(i / 100), frames[i])
assert(frames[20].keys[0].blue > frames[20].keys[13].blue)
assert(frames[30].keys.every((k) => k.blue > 0.9999))
const letters = frames[60].keys
  .flatMap((k, i) => (k.travel === 1 ? [{ ...k, label: layout[i].label }] : []))
  .sort((a, b) => a.x - b.x)
assert.equal(letters.map((k) => k.label).join(''), 'GERCO')
assert(letters.every((k) => Math.abs(k.y - 1) < 1e-6 && Math.abs(k.z - 0.6) < 1e-6))
assert.equal(frames[0].camera.maxWidth, 1120)
assert.equal(frames[30].camera.maxWidth, 1200)
assert.equal(frames[66].dock, 0)
assert.equal(frames[92].dock, 1)
assert.equal(frames[100].opacity, 0)
for (let i = 66; i <= 100; i++) {
  assert(frames[i].dock >= frames[i - 1].dock)
  frames[i].keys.forEach((key, j) => {
    const k = layout[j]
    if (k.star < 0) {
      assert.equal(key.lift, 0)
      assert.equal(key.x, k.x)
      assert.equal(key.z, k.z)
    } else {
      assert.equal(key.travel, 1)
      assert(key.lift >= frames[i - 1].keys[j].lift)
      if (i >= 92) assert.equal(key.lift, 1)
    }
  })
}
// Project the legend centers back into CSS pixels with a moving camera and
// rotating parent. Each center must meet its own DOM target to subpixel accuracy.
for (const [width, height] of [
  [390, 844],
  [1440, 900],
  [2200, 1200],
]) {
  const flight = createLogoFlight()
  const camera = new PerspectiveCamera(30, width / height, 0.1, 120)
  const group = new Group()
  const cap = new Mesh()
  group.add(cap)
  const start = flight.start
  start.aspect = width / height
  start.position.set(0, 1.7, 6)
  start.lookAt(0, 1.13, 0.6)
  start.updateProjectionMatrix()
  start.updateMatrixWorld()
  for (const i of [92, 94, 93, 92]) {
    const { keys, camera: c, spin, dock } = frames[i]
    camera.position.set(0.15, c.y, c.z)
    camera.lookAt(0, c.targetY, c.targetZ)
    camera.zoom = width > 1800 ? 0.62 : 1
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    group.rotation.set(0.3 * spin, -0.7 * spin, 0)
    group.position.y = -1.5 * spin
    group.scale.setScalar(1 - 0.18 * spin)
    layout.forEach(({ star, row }, j) => {
      if (star < 0) return
      const key = keys[j]
      const slot = { x: (width - Math.min(width * 0.94, 980)) / 2 + 31 + star * 23, y: 44, width: 20 }
      cap.position.set(key.x, key.y, key.z)
      cap.rotation.set(0.72, 0, 0)
      cap.scale.setScalar(1)
      flight.place(cap, camera, { width, height }, slot, dock, key.lift, heights[row])
      const center = cap.localToWorld(new Vector3(0, heights[row] - 0.025, -0.03)).project(camera)
      assert(Math.abs(((1 + center.x) * width) / 2 - slot.x) < 0.01)
      assert(Math.abs(((1 - center.y) * height) / 2 - slot.y) < 0.01)
    })
  }
}
// The desk props must leave the entire chassis clear, even at the widest crop.
const stationery = createStationery()
assert.equal(stationery.group.children.length, 4)
stationery.group.updateMatrixWorld(true)
const chassis = new Box3(new Vector3(-7.75, -1.02, -2.75), new Vector3(7.75, 0, 2.75))
stationery.group.traverse((object) => {
  if (!(object instanceof Mesh)) return
  const { position } = object.geometry.attributes
  assert(position.count > 0 && position.array.every(Number.isFinite))
  // The shadow planes include a transparent margin.
  if (!object.material.uniforms?.halfSize)
    assert(!new Box3().setFromObject(object, true).intersectsBox(chassis))
})
stationery.fade(0)
assert.equal(stationery.group.visible, false)
stationery.fade(1)
assert.equal(stationery.group.visible, true)
stationery.dispose()
console.log(
  'Desk, ANSI layout, legends, geometry, UVs, sweep, reverse scroll, GERCO and logo flight passed.',
)

for (const copy of [en, es]) {
  assert.equal(copy.career.length, 3)
  assert.deepEqual(Object.keys(copy.projects).sort(), [...work, ...publicCode].sort())
  for (const id of [...work, ...publicCode]) {
    const { title, tag, intro, sections } = copy.projects[id]
    assert(title && tag && intro && sections.length)
    assert(sections.every(([heading, body]) => heading && body))
    assert(projectInfo[id].stack.length)
  }
}
for (const id of work) assert.equal(projectInfo[id].repo, undefined)
for (const id of publicCode) assert.equal(new URL(projectInfo[id].repo!).origin, 'https://github.com')
console.log('Bilingual project details, career and repository links passed.')
