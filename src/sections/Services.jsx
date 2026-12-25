import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import gsap from 'gsap'
import { Layers, LayoutDashboard, ShoppingBag, Plug, Server, Wrench, Sparkles } from 'lucide-react'
import { services } from '../data/profile'
import { spotlightMove } from '../hooks/useSpotlight'
import { canRender3D, useProgress3D, useStage } from '../hooks/useStage'
import { getLenis } from '../hooks/smooth'
import SplitReveal from '../components/SplitReveal'
import Guard from '../components/Guard'

const EngineScene = lazy(() => import('../three/EngineScene'))
const SPAN = [0.16, 0.92] // same as in EngineScene: the scroll range that visits the pieces

const Icons = { Layers, LayoutDashboard, ShoppingBag, Plug, Server, Wrench, Sparkles }

// Plain cards, for visitors without 3D.
function Cards() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.svc-card', {
        y: 80, opacity: 0, rotateX: -15, duration: 1.1, ease: 'expo.out', stagger: 0.08,
        scrollTrigger: { trigger: '.svc-grid', start: 'top 80%' },
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  // gentle tilt; overwrite keeps only one live tween per card
  const tilt = (e) => {
    spotlightMove(e)
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(el, { rotateY: x * 6, rotateX: -y * 6, duration: 0.5, ease: 'power3', overwrite: 'auto' })
  }
  const reset = (e) => gsap.to(e.currentTarget, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'power3', overwrite: 'auto' })

  return (
    <section ref={ref} className="container-x py-24 md:py-32" data-buddy="Here's what I can build for you ⚡">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">What I do</p>
          <SplitReveal text="End-to-end, from *idea* to production." className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl" />
        </div>
        <p className="max-w-sm text-[var(--muted)]">I don’t stop at the UI. I build the API, the database, the integrations — and deploy it to a server I configure myself.</p>
      </div>

      <div className="svc-grid mt-14 grid gap-4 [perspective:1400px] sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s, i) => {
          const Icon = Icons[s.icon] || Icons.Sparkles
          return (
            <article
              key={s.title}
              onMouseMove={tilt}
              onMouseLeave={reset}
              className="svc-card spot group flex h-full min-h-[300px] flex-col rounded-3xl p-7 will-change-transform md:p-8"
            >
              <div className="flex items-start justify-between">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--accent-soft)] text-accent transition-all duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:bg-accent group-hover:text-white">
                  <Icon size={24} strokeWidth={1.6} />
                </span>
                <span className="mono text-xs text-[var(--muted)]">0{i + 1}</span>
              </div>
              <div className="mt-auto pt-12">
                <h3 className="text-2xl font-bold tracking-tight">{s.title}</h3>
                <p className="mt-3 min-h-[4.5em] text-sm leading-relaxed text-[var(--muted)]">{s.text}</p>
              </div>
              <span className="mt-6 block h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-700 ease-[cubic-bezier(.7,0,.2,1)] group-hover:scale-x-100" />
            </article>
          )
        })}
      </div>
    </section>
  )
}

// Scroll takes the engine apart; each piece carries one service.
function Engine() {
  const outer = useRef(null)
  const ctl = useRef({ p: 0, nx: 0, ny: 0 })
  const [i, setI] = useState(-1)
  const { mount, active } = useStage(outer)
  useProgress3D(outer, (p) => {
    ctl.current.p = p
    setI(p < SPAN[0] - 0.04 ? -1 : Math.max(0, Math.min(5, Math.floor(((p - SPAN[0]) / (SPAN[1] - SPAN[0])) * 6))))
  })
  useEffect(() => {
    if (!active) return
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      ctl.current.nx = (e.clientX / innerWidth) * 2 - 1
      ctl.current.ny = (e.clientY / innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [active])
  const go = (n) => {
    const r = outer.current.getBoundingClientRect()
    const y = r.top + window.scrollY + (r.height - innerHeight) * (SPAN[0] + ((n + 0.5) / 6) * (SPAN[1] - SPAN[0]))
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(y, { duration: 1.2 })
    else window.scrollTo(0, y)
  }
  const s = services[i]
  return (
    <section ref={outer} className="relative h-[620vh]" data-buddy="Here's what I can build for you ⚡">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          {mount && <Suspense fallback={null}><EngineScene ctl={ctl} active={active} /></Suspense>}
        </div>
        <div className="container-x pointer-events-none relative flex h-full flex-col justify-between pb-24 pt-24 md:pb-32 md:pt-28">
          <div>
            <p className="eyebrow">What I do</p>
            <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight md:text-5xl">End-to-end, from <span className="serif font-normal italic text-accent">idea</span> to production.</h2>
          </div>
          <div className="max-w-md lg:max-w-[23rem]">
            <AnimatePresence mode="wait">
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}>
                {s ? (
                  <>
                    <p className="mono text-xs text-accent">0{i + 1} / 06</p>
                    <h3 className="mt-2 text-2xl font-bold tracking-tight md:text-4xl">{s.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] md:text-base">{s.text}</p>
                  </>
                ) : (
                  <p className="text-base leading-relaxed text-[var(--muted)] md:text-lg">I don’t stop at the UI. I build the API, the database, the integrations, and deploy it to a server I configure myself.</p>
                )}
              </motion.div>
            </AnimatePresence>
            <div className="pointer-events-auto -ml-1.5 mt-5 flex">
              {services.map((x, n) => (
                <button key={x.title} onClick={() => go(n)} aria-label={x.title} aria-current={n === i} className="group grid h-11 w-11 cursor-pointer place-items-center">
                  <span className={`h-1.5 rounded-full transition-all duration-500 ${n === i ? 'w-8 bg-accent' : 'w-3 bg-[var(--muted)] opacity-50 group-hover:opacity-100'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <ul className="sr-only">{services.map((x) => <li key={x.title}>{x.title}: {x.text}</li>)}</ul>
      </div>
    </section>
  )
}

export default function Services() {
  const [ok] = useState(canRender3D)
  return ok ? <Guard fallback={<Cards />}><Engine /></Guard> : <Cards />
}
