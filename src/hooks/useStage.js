import { useEffect, useState } from 'react'

export const canRender3D = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try { return !!document.createElement('canvas').getContext('webgl2') } catch (e) { return false }
}

// mount: load the 3D scene shortly before it's reached. active: render only on screen.
export function useStage(ref, margin = '120% 0px') {
  const [mount, setMount] = useState(false)
  const [active, setActive] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setMount(true), { rootMargin: margin })
    const vis = new IntersectionObserver(([e]) => setActive(e.isIntersecting))
    near.observe(ref.current)
    vis.observe(ref.current)
    return () => { near.disconnect(); vis.disconnect() }
  }, [ref, margin])
  return { mount, active }
}
