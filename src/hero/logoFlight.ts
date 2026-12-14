import { Euler, PerspectiveCamera, Quaternion, Vector3, type Mesh } from 'three'
import type { LogoSlot } from './input'
import { mix } from '../lib/easing.ts'

// Work in camera space so the five caps fly independently of the receding,
// rotating chassis. The start projection is the same one used for the macro.
export function createLogoFlight() {
  const start = new PerspectiveCamera(26, 1, 0.1, 120)
  const center = new Vector3()
  const offset = new Vector3()
  const rotation = new Quaternion()
  const inverseView = new Quaternion()
  const facing = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0))
  function place(
    mesh: Mesh,
    camera: PerspectiveCamera,
    size: { width: number; height: number },
    slot: LogoSlot,
    progress: number,
    lift: number,
    height: number,
  ) {
    const parent = mesh.parent!
    // Pivot around the middle of the cap, not the bottom of its skirt.
    const mid = 0.22
    mesh.getWorldQuaternion(rotation).premultiply(inverseView.copy(start.quaternion).invert())
    center.set(0, mid, 0)
    mesh.localToWorld(center).applyMatrix4(start.matrixWorldInverse)
    const pixelsPerUnit = (size.height * start.projectionMatrix.elements[5]) / (-2 * center.z)
    const x = mix(center.x * pixelsPerUnit, slot.x - size.width / 2, progress)
    const y = mix(center.y * pixelsPerUnit, size.height / 2 - slot.y, lift)
    const pixels = mix(pixelsPerUnit, slot.width / 0.94, progress)
    const depth = mix(-center.z, 3, progress)
    const unitsPerPixel = (2 * depth) / (size.height * camera.projectionMatrix.elements[5])
    center.set(x * unitsPerPixel, y * unitsPerPixel, -depth).applyMatrix4(camera.matrixWorld)
    parent.worldToLocal(center)
    // Keep a little depth while moving, then turn the top towards the viewer.
    parent.getWorldQuaternion(mesh.quaternion).invert().multiply(camera.quaternion)
    mesh.quaternion.multiply(rotation.slerp(facing, progress))
    const scale = (pixels * unitsPerPixel) / parent.scale.x
    mesh.scale.setScalar(scale)
    // At the destination align the printed face, including its dish and setback.
    offset.set(0, mix(mid, height - 0.025, progress), -0.03 * progress)
    mesh.position.copy(center).sub(offset.multiplyScalar(scale).applyQuaternion(mesh.quaternion))
  }
  return { start, place }
}
