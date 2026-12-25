import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

let lenis = null

export function initLenis() {
  if (lenis) return lenis
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  lenis = new Lenis({ lerp: reduce ? 1 : 0.13, wheelMultiplier: 1.1, smoothWheel: !reduce })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = () => lenis

export function scrollToTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate, force: true })
  else window.scrollTo(0, 0)
}

// Resolves once the page has stopped moving. Stops waiting when `hurry()` is true.
let moved = 0
if (typeof window !== 'undefined') window.addEventListener('scroll', () => { moved = performance.now() }, { passive: true })
export const calm = (hurry) => new Promise((resolve) => {
  const check = () => (hurry() || performance.now() - moved > 140 ? resolve() : setTimeout(check, 50))
  check()
})
