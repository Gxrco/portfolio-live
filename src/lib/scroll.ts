import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { simple, frozen } from './capabilities'
import { expo, phase } from './easing'
gsap.registerPlugin(ScrollTrigger)
export const progressRef = { current: frozen ?? (simple ? 0.6 : 0) }
let lenis: Lenis | undefined
export function go(id: string, immediate = false) {
  const el = document.getElementById(id)!
  if (lenis) lenis.scrollTo(el, { immediate, duration: 0.95 })
  else el.scrollIntoView()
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
export function initScroll() {
  const style = document.documentElement.style
  function update(p: number) {
    if (simple || frozen !== null || p === 1 || lastHeader === -1) showHeader(p)
    style.setProperty('--label', String(1 - phase(p, 0.05, 0.15)))
    style.setProperty('--intro', String(1 - phase(p, 0.9, 1)))
    document.querySelector<HTMLElement>('.skip')!.inert = p >= 0.999
    if (!simple && frozen === null) progressRef.current = p
  }
  function move() {
    if (simple || frozen !== null) update(window.scrollY >= innerHeight * 0.95 ? 1 : (frozen ?? 0))
  }
  if (!simple) {
    lenis = new Lenis()
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((t) => lenis?.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
  }
  if (!simple && frozen === null) {
    const trigger = ScrollTrigger.create({
      trigger: '#hero',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => update(self.progress),
    })
    update(trigger.progress)
  }
  addEventListener('scroll', move, { passive: true })
  move()
  const anchor = location.hash.slice(1)
  if (document.getElementById(anchor)) {
    requestAnimationFrame(() => {
      // Safari may have already jumped to the fragment before Lenis gets a scroll event.
      lenis?.resize()
      go(anchor, true)
    })
  }
}
