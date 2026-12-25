import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { achievements } from '../data/profile'
import { getLenis } from '../hooks/smooth'
import { canRender3D, useStage } from '../hooks/useStage'
import Guard from '../components/Guard'

const MedalScene = lazy(() => import('../three/MedalScene'))

const List = () => (
  <ul className="container-x mt-12 grid gap-4 md:grid-cols-2">
    {achievements.map((a) => (
      <li key={a.title} className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-7">
        <p className="mono text-xs uppercase tracking-widest text-accent">{a.tag}</p>
        <h3 className="mt-3 text-2xl font-bold tracking-tight">{a.title}</h3>
        <p className="serif mt-1 text-lg italic text-[var(--muted)]">{a.sub}</p>
        <p className="mt-3 text-sm text-[var(--muted)]">{a.text}</p>
      </li>
    ))}
  </ul>
)

function Medals() {
  const stage = useRef(null)
  const ctl = useRef({ v: 0, pick: 0, turns: [] })
  const [pick, setPick] = useState(0)
  const { mount, active } = useStage(stage)

  useEffect(() => {
    const lenis = getLenis()
    if (!active || !lenis) return
    const on = ({ velocity }) => { ctl.current.v = Math.max(-9, Math.min(9, velocity * 0.25)) }
    lenis.on('scroll', on)
    return () => lenis.off('scroll', on)
  }, [active])

  const choose = useCallback((i) => {
    const c = ctl.current
    c.pick = i
    c.turns[i] = (c.turns[i] || 0) + 1
    setPick(i)
  }, [])
  const a = achievements[pick]
  return (
    <>
      <div ref={stage} className="relative mt-6 h-[74svh] min-h-[440px] max-h-[680px] touch-pan-y select-none md:h-[52svh]">
        {mount && <Suspense fallback={null}><MedalScene items={achievements} ctl={ctl} active={active} onPick={choose} /></Suspense>}
      </div>
      <div className="container-x mt-6 text-center">
        <div className="min-h-[132px]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={pick} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
              <h3 className="text-2xl font-bold tracking-tight md:text-3xl">{a.title}</h3>
              <p className="serif mt-1 text-xl italic text-accent">{a.sub}</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">{a.text}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {achievements.map((x, i) => (
            <button key={x.title} onClick={() => choose(i)} aria-pressed={i === pick} className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors ${i === pick ? 'border-accent text-accent' : 'border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]'}`}>{x.title}</button>
          ))}
        </div>
      </div>
    </>
  )
}

export default function Achievements() {
  const [ok] = useState(canRender3D)
  return (
    <section className="relative overflow-hidden bg-[var(--bg-2)] py-24 md:py-28" data-buddy="Tap a medal to turn it over 🏅">
      <div className="container-x">
        <p className="eyebrow">Recognition</p>
        <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-6xl">
          Open source, <span className="serif font-normal italic text-accent">hackathons</span> & more.
        </h2>
        <p className="mt-4 max-w-md text-[var(--muted)]">Outside client work I contribute to open source and build under pressure at hackathons.</p>
      </div>
      {ok ? <Guard fallback={<List />}><Medals /></Guard> : <List />}
    </section>
  )
}
