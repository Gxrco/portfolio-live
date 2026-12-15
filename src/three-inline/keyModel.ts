import * as T from 'three'
import { cap, halo, pbt } from '../hero/legendAtlas'
import { palette } from '../lib/palette'
import type { Props } from './KeycapView'

// The live desktop views and the in-flow touch canvases use the same scene.
export function createKeyModel({ label, kind }: Props) {
  const warm = kind === 'title'
  const cluster = kind === 'cluster'
  const wide = kind === 'enter'
  const color = warm ? palette.warm : palette.blue
  const root = new T.Group()
  const key = new T.DirectionalLight(0xffffff, 3)
  const rim = new T.DirectionalLight(color, 12)
  key.position.set(-2, 3, 4)
  rim.position.set(2, -4, -2)

  const glow = new T.Mesh(new T.PlaneGeometry(), halo())
  glow.position.set(0, -0.1, -0.58)
  glow.scale.set(wide ? 3.3 : 1.95, 1.75, 1)
  const group = new T.Group()
  group.scale.setScalar(cluster ? 0.35 : kind === 'float' ? 0.73 : 1)
  group.rotation.set(1.17, -0.14, kind === 'float' ? 0.25 : cluster ? -0.2 : -0.065)
  group.position.y = -0.065
  const material = new T.MeshPhysicalMaterial({
    ...pbt,
    color: '#22232c',
    emissive: warm ? palette.warm : palette.glow,
  })
  for (const [i, s] of (cluster ? [...'GERCO'] : [label]).entries()) {
    const mesh = new T.Mesh(cap(s, wide ? 2.25 : s === 'Tab' ? 1.5 : 1), material)
    if (cluster) {
      mesh.position.set(((i % 3) - (i < 3 ? 1 : 0.5)) * 1.05, i === 1 ? 0.17 : 0, i < 3 ? -0.5 : 0.55)
      mesh.rotation.y = Math.sin(i * 3.7) * 0.22
    }
    group.add(mesh)
  }
  root.add(new T.AmbientLight(0xffffff, 1.3), key, rim, glow, group)
  function illuminate(entry: number, strength: number) {
    glow.material.uniforms.tint.value.set(color).multiplyScalar(strength * entry * 0.95)
    material.emissiveIntensity = (1.5 + 0.6 * entry) * strength
  }
  illuminate(1, 1)
  function dispose() {
    glow.geometry.dispose()
    glow.material.dispose()
    material.dispose()
  }
  return { root, group, illuminate, dispose }
}
