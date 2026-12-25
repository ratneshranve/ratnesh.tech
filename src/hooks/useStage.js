import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { calm } from './smooth'

export const canRender3D = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try { return !!document.createElement('canvas').getContext('webgl2') } catch (e) { return false }
}

// Scroll progress of a tall section with a sticky stage, 0..1.
export function useProgress3D(ref, onProgress) {
  const cb = useRef(onProgress)
  cb.current = onProgress
  useEffect(() => {
    const st = ScrollTrigger.create({ trigger: ref.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => cb.current(s.progress) })
    return () => st.kill()
  }, [ref])
}

// mount: load the 3D scene shortly before it's reached. active: render only on screen.
// Loading waits for a pause in scrolling, unless the section is about to appear. Each live 3D canvas holds ~150 MB of graphics memory, so a scene unloads once it's far away.
export function useStage(ref) {
  const [mount, setMount] = useState(false)
  const [active, setActive] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    let wanted = false, close = false, gone = false
    const near = new IntersectionObserver(([e]) => {
      if (wanted === e.isIntersecting) return
      wanted = e.isIntersecting
      if (wanted) calm(() => close || !wanted || gone).then(() => { if (wanted && !gone) setMount(true) })
    }, { rootMargin: '200% 0px' })
    const edge = new IntersectionObserver(([e]) => { close = e.isIntersecting }, { rootMargin: '60% 0px' })
    const vis = new IntersectionObserver(([e]) => setActive(e.isIntersecting))
    const far = new IntersectionObserver(([e]) => !e.isIntersecting && setMount(false), { rootMargin: window.innerWidth < 768 ? '250% 0px' : '350% 0px' })
    far.observe(ref.current)
    near.observe(ref.current)
    edge.observe(ref.current)
    vis.observe(ref.current)
    return () => { gone = true; near.disconnect(); edge.disconnect(); vis.disconnect(); far.disconnect() }
  }, [ref])
  return { mount, active }
}
