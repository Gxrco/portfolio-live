import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { View } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import * as T from 'three'
import { cap, halo, pbt } from '../hero/legendAtlas'
import { palette } from '../lib/palette'
import { reduced } from '../lib/capabilities'
import { back } from '../lib/easing'
import type { Props } from './KeycapView'
function Model({ label, kind, host }: { host: RefObject<HTMLSpanElement | null> } & Props) {
  const warm = kind === 'title',
    cluster = kind === 'cluster',
    wide = kind === 'enter'
  const ref = useRef<T.Group>(null!),
    entrance = useRef(0)
  const flash = useRef(0)
  useEffect(() => {
    const link = host.current?.closest('a')
    if (!wide || !link) return
    const hit = () => {
      flash.current = performance.now() + 160
    }
    link.addEventListener('click', hit)
    return () => link.removeEventListener('click', hit)
  }, [wide, host])
  const light = useMemo(halo, [])
  const color = warm ? palette.warm : palette.blue
  useFrame(({ clock, pointer }, dt) => {
    const el = host.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.top > innerHeight || rect.bottom < 0) {
      el.toggleAttribute('data-drawn', false)
      return
    }
    // R3F resets elapsedTime whenever the inline canvas resumes after the hero.
    // Accumulate visible time instead so a landed key always stays in place.
    entrance.current = reduced ? 1 : Math.min(1, entrance.current + dt / 0.48)
    const a = entrance.current
    const t = reduced ? 0 : clock.elapsedTime
    const pressed = wide && (performance.now() < flash.current || el.closest('a')?.matches(':active')),
      hover = wide && el.closest('a')?.matches(':hover')
    const g = ref.current
    g.position.y =
      (1 - back(a)) * 0.16 -
      0.065 +
      0.02 * Math.sin(t * 1.8) -
      (reduced ? 0 : pressed ? 0.12 : hover ? 0.045 : 0)
    const roll = kind === 'float' ? Math.sin(t * 0.75) * 0.3 + 0.25 : cluster ? -0.2 : -0.065
    easing.dampE(
      g.rotation,
      [1.17 + (reduced ? 0 : pointer.y * 0.18), -0.14 + (reduced ? 0 : pointer.x * 0.21), roll],
      0.16,
      dt,
    )
    const strength = pressed ? 6 : hover ? 3 : 1
    light.uniforms.tint.value.set(color).multiplyScalar(strength * a * 0.95)
    g.children.forEach((obj) => {
      if (obj instanceof T.Mesh) obj.material.emissiveIntensity = (1.5 + 0.6 * a) * strength
    })
  })
  return (
    <>
      <ambientLight intensity={1.3} />
      <directionalLight intensity={3} position={[-2, 3, 4]} />
      <directionalLight color={color} intensity={12} position={[2, -4, -2]} />
      <mesh position={[0, -0.1, -0.58]} material={light} scale={[wide ? 3.3 : 1.95, 1.75, 1]}>
        <planeGeometry />
      </mesh>
      <group
        ref={ref}
        scale={cluster ? 0.35 : kind === 'float' ? 0.73 : 1}
        rotation={[1.17, -0.14, 0]}
        dispose={null}
      >
        {(cluster ? [...'GERCO'] : [label]).map((s, i) => {
          const w = wide ? 2.25 : s === 'Tab' ? 1.5 : 1
          return (
            <mesh
              key={s}
              geometry={cap(s, w)}
              onAfterRender={() => host.current?.toggleAttribute('data-drawn', true)}
              position={
                cluster
                  ? [((i % 3) - (i < 3 ? 1 : 0.5)) * 1.05, i === 1 ? 0.17 : 0, i < 3 ? -0.5 : 0.55]
                  : [0, 0, 0]
              }
              rotation={[0, cluster ? Math.sin(i * 3.7) * 0.22 : 0, 0]}
            >
              <meshPhysicalMaterial
                {...pbt}
                color="#22232c"
                emissive={warm ? palette.warm : palette.glow}
              />
            </mesh>
          )
        })}
      </group>
    </>
  )
}
export default function KeyScene(props: Props) {
  const host = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (props.kind !== 'float' || reduced) return
    const el = host.current!
    const move = () =>
      (el.style.translate =
        '0 ' + (el.parentElement!.getBoundingClientRect().top - innerHeight / 2) * 0.075 + 'px')
    move()
    window.addEventListener('scroll', move)
    return () => removeEventListener('scroll', move)
  }, [props.kind])
  return (
    <span ref={host} className="keyScene absolute inset-0">
      <View as="span" className="block size-full">
        <Model {...props} host={host} />
      </View>
    </span>
  )
}
