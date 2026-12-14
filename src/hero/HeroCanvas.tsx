import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor, Stats } from '@react-three/drei'
import { lazy, useEffect, useState, Suspense } from 'react'
import { presentHeader } from '../lib/scroll'
import { debug, mobile, frozen, heroDpr } from '../lib/capabilities'
import type { FrameInput } from './input'
import { Scene } from './Scene'
const Controls = import.meta.env.DEV ? lazy(() => import('./Debug')) : () => null
export default function HeroCanvas({ input }: { input: FrameInput }) {
  const [level, set] = useState(0),
    [active, toggle] = useState(true),
    [small, resize] = useState(mobile.matches)
  const [dpr, setDpr] = useState(() => heroDpr(innerWidth, innerHeight))
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => toggle(e.isIntersecting))
    const stage = document.querySelector('.stage')!
    observer.observe(stage)
    const bounds = new ResizeObserver(([{ contentRect: r }]) => setDpr(heroDpr(r.width, r.height)))
    bounds.observe(stage)
    const change = () => resize(mobile.matches)
    mobile.addEventListener('change', change)
    return () => {
      observer.disconnect()
      bounds.disconnect()
      mobile.removeEventListener('change', change)
    }
  }, [])
  return (
    <Canvas
      onCreated={({ gl }) => {
        input.present = (o, p) => {
          presentHeader(p)
          gl.domElement.style.opacity = String(o)
          gl.domElement.dataset.pose = p.toFixed(3)
        }
      }}
      aria-hidden="true"
      flat
      gl={{ alpha: false, antialias: false }}
      camera={{ near: 0.1, far: 120 }}
      dpr={level ? Math.min(1, dpr) : dpr}
      frameloop={active ? 'always' : 'never'}
    >
      <PerformanceMonitor
        iterations={5}
        onDecline={() => frozen === null && set((l) => Math.min(3, l + 1))}
      />
      <Scene input={input} level={level} small={small} />
      {debug && (
        <Suspense>
          <Stats />
          <Controls />
        </Suspense>
      )}
    </Canvas>
  )
}
