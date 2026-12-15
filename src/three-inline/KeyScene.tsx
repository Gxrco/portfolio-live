import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { View } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { createKeyModel } from './keyModel'
import { reduced } from '../lib/capabilities'
import { back } from '../lib/easing'
import type { Props } from './KeycapView'
function Model({ label, kind, host }: { host: RefObject<HTMLSpanElement | null> } & Props) {
  const cluster = kind === 'cluster'
  const wide = kind === 'enter'
  const entrance = useRef(0)
  const model = useMemo(() => createKeyModel({ label, kind }), [label, kind])
  useEffect(() => {
    model.group.children[0].onAfterRender = () => host.current?.toggleAttribute('data-drawn', true)
    return model.dispose
  }, [model, host])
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
    const g = model.group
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
    model.illuminate(a, strength)
  })
  return <primitive object={model.root} />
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
