import { layout } from './layout.ts'
import { phase, smooth, cubic, mix, back, bezier } from '../lib/easing.ts'
export const settings = {
  blue: '#2F6BFF',
  warm: '#FF6B35',
  bloom: 0.53,
  dof: 3,
  K0: 12.6,
  K1: 10.2,
  K2: 1.7,
  K3: 11.5,
}
export function getScenePose(p: number, time = 0) {
  const sweep = phase(p, 0.08, 0.3),
    approach = cubic(sweep),
    enter = smooth(phase(p, 0.3, 0.55)),
    exit = smooth(phase(p, 0.66, 0.84)),
    macro = enter - exit,
    spin = cubic(phase(p, 0.84, 1)),
    dock = smooth(phase(p, 0.66, 0.92))
  function track(a: number, b: number, c: number, d: number) {
    return mix(mix(mix(a, b, approach), c, enter), d, exit)
  }
  const camera = {
    y: track(settings.K0, settings.K1, settings.K2, settings.K3),
    z: track(8.7, 8, 6, 8.6),
    targetY: macro,
    targetZ: track(0.4, 0.3, 0.6, 0.3),
    fov: track(28, 30, 26, 30),
    coverage: track(0.81, 0.94, 0.86, 0.85),
    maxWidth: track(1120, 1200, 1200, 1120),
  }
  const keys = layout.map((k) => {
    const i = k.star
    const out = phase(p, 0.3 + i * 0.035, 0.41 + i * 0.035)
    const fly = smooth(phase(out, 0.22, 0.91)),
      land = phase(out, 0.8, 1)
    const travel = i < 0 ? 0 : fly
    let y = -0.04 * macro,
      tilt = 0
    if (i >= 0) {
      y = 1.2 * smooth(phase(out, 0, 0.22)) + bezier(0, 1.9, 0, fly) - 0.2 * back(land)
      tilt = 0.17 * Math.sin((i + 1) * 13) * Math.sin(Math.PI * out)
    }
    // Horizontal spacing stays ordered. Only the upward arc is staggered.
    const lift = i < 0 ? 0 : smooth(phase(p, 0.66 + i * 0.004, 0.904 + i * 0.004))
    return {
      x: mix(k.x, (i - 2) * 1.14, travel),
      z: mix(k.z, 0.6, travel),
      y,
      tilt,
      travel,
      lift: lift + 0.56 * lift * (1 - lift),
      light: i < 0 ? 1 - 0.75 * macro : 1 + 0.15 * macro * Math.sin(time * 2),
      blue: smooth(phase(sweep * 1.6 - k.xNorm * 0.6)),
      hue: (k.xNorm * 0.9 - time * 0.12) % 1,
    }
  })
  return {
    keys,
    camera,
    macro,
    spin,
    dock,
    opacity: 1 - phase(p, 0.9, 1),
    dof: smooth(phase(p, 0.49, 0.55)) - smooth(phase(p, 0.66, 0.73)),
    rim: 1 - 0.9 * sweep,
  }
}
export type Pose = ReturnType<typeof getScenePose>
