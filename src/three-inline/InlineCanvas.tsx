import { Canvas, useFrame } from '@react-three/fiber'
import { View } from '@react-three/drei'
import { useEffect, useState } from 'react'
function Clear() {
  useFrame(({ gl }) => gl.clear(), 0)
  return null
}
export default function InlineCanvas() {
  const [visible, show] = useState(false),
    [ready, mount] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        show(e.isIntersecting)
        if (e.isIntersecting) mount(true)
      },
      { rootMargin: '280px' },
    )
    io.observe(document.querySelector('#portfolio')!)
    return () => io.disconnect()
  }, [])
  if (!ready) return null
  return (
    <div className="views" aria-hidden="true">
      <Canvas
        eventSource={document.getElementById('root')!}
        eventPrefix="client"
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: true }}
        frameloop={visible ? 'always' : 'never'}
        camera={{ position: [0, 0, 4], fov: 19 }}
      >
        <Clear />
        <View.Port />
      </Canvas>
    </div>
  )
}
