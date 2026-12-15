import { createRoot, extend, type RootState } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor.js'
import { Group, Color, FogExp2, Mesh, PlaneGeometry, ShaderMaterial, DirectionalLight } from 'three'
import { Scene } from './Scene'
import type { FrameInput, Message } from './input'
extend({ Group, Color, FogExp2, Mesh, PlaneGeometry, ShaderMaterial, DirectionalLight })
let state: RootState | undefined
let root: ReturnType<typeof createRoot>
let level = 0,
  small = false,
  active = true
let last = ''
const input: FrameInput = {
  p: 0,
  slots: [],
  keys: new Set(),
  live: true,
  reduced: false,
  furnished: true,
  pointer: null,
  present(opacity, p) {
    const id = p.toFixed(3),
      alpha = opacity.toFixed(3)
    if (id + alpha !== last) {
      last = id + alpha
      self.postMessage({ p: id, opacity: alpha })
    }
  },
}
function render() {
  root.render(
    <>
      <PerformanceMonitor
        iterations={5}
        onDecline={() => {
          if (input.live && level < 3) {
            level++
            state?.setDpr(Math.min(1, size.dpr))
            render()
          }
        }}
      />
      <Scene input={input} small={small} level={level} />
    </>,
  )
}
let size = { width: 1, height: 1, dpr: 1, small: false }
function resize() {
  state?.setSize(size.width, size.height)
  state?.setDpr(level ? Math.min(1, size.dpr) : size.dpr)
  small = size.small
}
self.onmessage = async ({ data: m }: MessageEvent<Message>) => {
  try {
    switch (m.type) {
      case 'init':
        input.live = m.live
        input.reduced = m.reduced
        input.furnished = m.furnished
        input.p = m.p
        input.slots = m.slots
        size = m
        small = m.small
        root = createRoot(m.canvas)
        await root.configure({
          flat: true,
          gl: { alpha: false, antialias: false },
          camera: { near: 0.1, far: 120 },
          dpr: m.dpr,
          size: { width: m.width, height: m.height, top: 0, left: 0 },
          onCreated: (s) => {
            state = s
            resize()
            s.setFrameloop(active ? 'always' : 'never')
          },
        })
        render()
        break
      case 'size': {
        const before = small
        input.slots = m.slots
        size = m
        resize()
        if (state && small !== before) render()
        break
      }
      case 'visible':
        active = m.active
        state?.setFrameloop(active ? 'always' : 'never')
        if (active) state?.invalidate()
        break
      case 'scroll':
        input.p = m.p
        break
      case 'pointer':
        input.pointer = m.pointer
        break
      case 'keys':
        input.keys = m.keys
        break
    }
  } catch (error) {
    self.postMessage({ error: String(error) })
  }
}
