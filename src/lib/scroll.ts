import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { simple, frozen } from './capabilities'
import { expo, phase } from './easing'

export const progressRef = { current: frozen ?? (simple ? 0.6 : 0) }
let lenis: Lenis | undefined
export function go(id: string, immediate = false) {
  const el = document.getElementById(id)!
  if (lenis) lenis.scrollTo(el, { immediate, duration: 0.95 })
  else el.scrollIntoView({ behavior: simple || immediate ? 'instant' : 'smooth' })
}
let lastHeader = -1
function showHeader(p: number) {
  const h = simple ? 1 : expo(phase(p, 0.92, 0.975))
  if (h === lastHeader) return
  lastHeader = h
  document.documentElement.style.setProperty('--header', String(h))
  document.querySelector('header')!.inert = h === 0
}
// Follow the pose actually drawn by the renderer, including scroll damping.
// At anchors the canvas can already be paused outside the viewport.
export function presentHeader(p: number) {
  if (!simple && frozen === null && progressRef.current < 1) showHeader(p)
}
export function initScroll(native: boolean) {
  const style = document.documentElement.style
  const hero = document.getElementById('hero')!
  const stage = hero.querySelector<HTMLElement>('.stage')!
  const skip = hero.querySelector<HTMLElement>('.skip')!
  let last = -1
  function update(p: number) {
    if (last === p) return
    last = p
    if (simple || frozen !== null || p === 1 || lastHeader === -1) showHeader(p)
    style.setProperty('--label', String(1 - phase(p, 0.05, 0.15)))
    style.setProperty('--intro', String(1 - phase(p, 0.9, 1)))
    skip.inert = p >= 0.999
    if (!simple && frozen === null) progressRef.current = p
  }

  const tick = (t: number) => lenis?.raf(t * 1000)
  let trigger: ScrollTrigger | undefined
  let bounds: ResizeObserver | undefined
  let distance = 1
  const staticPose = simple || frozen !== null
  function move() {
    const y = window.scrollY
    update(staticPose ? (y >= distance * 0.95 ? 1 : (frozen ?? 0)) : phase(y / distance))
  }
  if (!simple && !native) {
    gsap.registerPlugin(ScrollTrigger)
    lenis = new Lenis()
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
  }
  if (native || staticPose) {
    // The hero starts at y=0. Use the sticky element's actual travel, not
    // innerHeight, which changes during a gesture when iOS hides its chrome.
    const measure = () => {
      distance = Math.max(1, hero.offsetHeight - (staticPose ? 0 : stage.offsetHeight))
      move()
    }
    bounds = new ResizeObserver(measure)
    bounds.observe(hero)
    bounds.observe(stage)
    measure()
    addEventListener('scroll', move, { passive: true })
  } else {
    trigger = ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => update(self.progress),
    })
    update(trigger.progress)
  }
  return () => {
    bounds?.disconnect()
    removeEventListener('scroll', move)
    trigger?.kill()
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = undefined
  }
}
export function initialAnchor() {
  const anchor = location.hash.slice(1)
  if (document.getElementById(anchor)) {
    const frame = requestAnimationFrame(() => {
      // Safari may have already jumped to the fragment before Lenis gets a scroll event.
      lenis?.resize()
      go(anchor, true)
    })
    return () => cancelAnimationFrame(frame)
  }
}
