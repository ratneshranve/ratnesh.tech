import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { canRender3D, useProgress3D, useStage } from '../hooks/useStage'
import Guard from './Guard'

const GrainScene = lazy(() => import('../three/GrainScene'))
const words = ['Build', 'Deploy', 'Maintain']

function Beads() {
  const outer = useRef(null)
  const ctl = useRef({ p: 0, x: 0, y: 0, on: false })
  const { mount, active } = useStage(outer)
  useProgress3D(outer, (p) => { ctl.current.p = p })
  useEffect(() => {
    const el = outer.current.firstElementChild
    const c = ctl.current
    const move = (e) => {
      const r = el.getBoundingClientRect()
      c.x = ((e.clientX - r.left) / r.width) * 2 - 1
      c.y = 1 - ((e.clientY - r.top) / r.height) * 2
      c.on = true
    }
    const off = () => { c.on = false }
    el.addEventListener('pointermove', move, { passive: true })
    el.addEventListener('pointerdown', move, { passive: true })
    el.addEventListener('pointerleave', off)
    el.addEventListener('pointercancel', off)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerdown', move)
      el.removeEventListener('pointerleave', off)
      el.removeEventListener('pointercancel', off)
    }
  }, [])
  return (
    <div ref={outer} className="relative h-[260vh]">
      <div className="sticky top-0 h-[100svh] touch-pan-y overflow-hidden">
        {mount && <Suspense fallback={null}><GrainScene words={words} ctl={ctl} active={active} /></Suspense>}
      </div>
    </div>
  )
}

export default function GrainWords() {
  const [ok] = useState(canRender3D)
  const plain = <p aria-hidden className="container-x pt-28 text-5xl font-extrabold tracking-tight md:text-8xl">Build. Deploy. <span className="serif font-normal italic text-accent">Maintain.</span></p>
  return (
    <>
      <h2 className="sr-only">I build, deploy and maintain web applications</h2>
      {ok ? <Guard fallback={plain}><Beads /></Guard> : plain}
    </>
  )
}
