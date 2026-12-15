import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { debug, reduced, frozen, heroDpr, mobile } from '../lib/capabilities'
import { presentHeader, progressRef } from '../lib/scroll'
import { useKeyPress } from './useKeyPress'
import type { FrameInput, Message } from './input'
const MainCanvas = lazy(() => import('./HeroCanvas'))
export function Stage() {
  const [local, fallback] = useState(
    debug || !HTMLCanvasElement.prototype.transferControlToOffscreen || typeof Worker === 'undefined',
  )
  const host = useRef<HTMLCanvasElement>(null)
  const keys = useKeyPress()
  const [input] = useState<FrameInput>(() => ({
    p: progressRef.current,
    keys,
    slots: [],
    pointer: null,
    reduced,
    furnished: !reduced && new URLSearchParams(location.search).get('desk') !== 'clean',
    live: !reduced && frozen === null,
    present: () => {},
  }))
  useLayoutEffect(() => {
    const canvas = host.current
    let worker: Worker | undefined
    const send = (msg: Message) => worker?.postMessage(msg)
    const area = document.querySelector<HTMLElement>('.stage')!
    const header = document.querySelector('header')!
    const word = header.querySelector<HTMLElement>('.word')!
    const size = () => {
      // Use the resting position even when the header is entering or hidden.
      const y = header.offsetTop + header.offsetHeight / 2
      input.slots = Array.from(word.querySelectorAll('kbd'), (el) => {
        const box = el.getBoundingClientRect()
        return { x: box.left + box.width / 2, y, width: box.width }
      })
      return {
        slots: input.slots,
        small: mobile.matches,
        width: area.clientWidth,
        height: area.clientHeight,
        dpr: heroDpr(area.clientWidth, area.clientHeight),
      }
    }
    const resize = () => send({ type: 'size', ...size() })
    const ro = new ResizeObserver(resize)
    mobile.addEventListener('change', resize)
    size()
    ro.observe(area)
    ro.observe(word)
    ro.observe(header)
    const io = new IntersectionObserver(([e]) => send({ type: 'visible', active: e.isIntersecting }))
    const fail = () => {
      worker?.terminate()
      worker = undefined
      fallback(true)
    }
    if (canvas && !local) {
      try {
        worker = new Worker(new URL('./render.worker.tsx', import.meta.url), { type: 'module' })
        worker.onerror = fail
        worker.onmessage = ({ data }) => {
          if (data.error) {
            fail()
            return
          }
          presentHeader(Number(data.p))
          canvas.dataset.pose = data.p
          canvas.style.opacity = data.opacity
        }
        const surface = canvas.transferControlToOffscreen()
        const init: Message = {
          type: 'init',
          canvas: surface,
          ...size(),
          live: input.live,
          furnished: input.furnished,
          reduced,
          p: progressRef.current,
        }
        worker.postMessage(init, [surface])
        io.observe(area)
      } catch {
        fail()
      }
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || mobile.matches) return
      const r = area.getBoundingClientRect()
      input.pointer = [
        ((e.clientX - r.left) / r.width) * 2 - 1,
        1 - ((e.clientY - r.top) / r.height) * 2,
      ]
      send({ type: 'pointer', pointer: input.pointer })
    }
    const leave = () => {
      input.pointer = null
      send({ type: 'pointer', pointer: null })
    }
    let frame = 0
    const sync = () => {
      if (input.p !== progressRef.current) {
        if (input.p >= 0.3 && progressRef.current < 0.3) send({ type: 'keys', keys })
        input.p = progressRef.current
        send({ type: 'scroll', p: input.p })
      }
      frame = requestAnimationFrame(sync)
    }
    const key = () => {
      if (input.live && input.p < 0.3) send({ type: 'keys', keys })
    }
    sync()
    area.addEventListener('pointermove', move)
    area.addEventListener('pointerleave', leave)
    area.addEventListener('pointercancel', leave)
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', key)
    return () => {
      worker?.terminate()
      ro.disconnect()
      mobile.removeEventListener('change', resize)
      io.disconnect()
      cancelAnimationFrame(frame)
      area.removeEventListener('pointermove', move)
      area.removeEventListener('pointerleave', leave)
      area.removeEventListener('pointercancel', leave)
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', key)
      window.removeEventListener('blur', key)
    }
  }, [local, input, keys])
  return local ? (
    <Suspense>
      <MainCanvas input={input} />
    </Suspense>
  ) : (
    <canvas ref={host} className="size-full block" aria-hidden="true" data-renderer="worker" />
  )
}
