import { PerspectiveCamera, Vector2 } from 'three'
import type { Pose } from './timeline'
import { mix } from '../lib/easing.ts'
export function aim(
  cam: PerspectiveCamera,
  { camera: c, macro }: Pose,
  pointer: Vector2,
  viewportWidth: number,
) {
  const portrait = cam.aspect < 0.92
  const angle = portrait ? mix(1.27, 0.14, macro) : Math.atan2(c.y - c.targetY, c.z - c.targetZ)
  const width = mix(15.5, 5.5, macro)
  const cover = portrait ? 0.92 : c.coverage
  const pad = mix(2.75 * Math.cos(angle) + 0.4, 0.48, macro)
  const dist = Math.max(
    Math.hypot(c.y - c.targetY, c.z - c.targetZ),
    width / (2 * Math.tan((c.fov * Math.PI) / 360) * cam.aspect * cover) + pad,
  )
  const shift = 0.3 - 0.15 * macro
  cam.position.set(
    pointer.x * shift,
    c.targetY + Math.sin(angle) * dist + pointer.y * shift,
    c.targetZ + Math.cos(angle) * dist,
  )
  // Cap the projected model in CSS pixels, leaving the background full bleed.
  const projectedWidth =
    (viewportWidth * width) / (2 * Math.tan((c.fov * Math.PI) / 360) * cam.aspect * (dist - pad))
  cam.zoom = Math.min(1, c.maxWidth / projectedWidth)
  cam.fov = c.fov
  cam.lookAt(0, c.targetY + 0.13 * macro, c.targetZ)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
}
