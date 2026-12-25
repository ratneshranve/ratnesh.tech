import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { projects } from '../data/profile'
import { getLenis } from '../hooks/smooth'
import { canRender3D, useStage } from '../hooks/useStage'
import ProjectCard, { StatusPill } from '../components/ProjectCard'
import Button from '../components/Button'
import Guard from '../components/Guard'

const GalleryScene = lazy(() => import('../three/GalleryScene'))
const featured = projects.filter((p) => p.featured)
const last = featured.length - 1

const Heading = () => (
  <div>
    <p className="eyebrow">Selected work</p>
    <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">
      Things I’ve <span className="serif font-normal italic text-accent">built</span> & shipped
    </h2>
  </div>
)
const Note = ({ className = '' }) => (
  <p className={`text-xs text-[var(--muted)] ${className}`}>Built with the Appzeto team, except my academic project LeadGen. Screens shown are illustrations.</p>
)

// Scroll turns a curved gallery of devices; opening one dives into its screen.
function Gallery() {
  const outer = useRef(null)
  const stage = useRef(null)
  const ctl = useRef({ p: 0, nx: 0, ny: 0, spin: 0, vel: 0, drag: false, open: -1 })
  const trigger = useRef(null)
  const [i, setI] = useState(0)
  const [opening, setOpening] = useState(false)
  const { mount, active } = useStage(outer)
  const navigate = useNavigate()
  const timer = useRef(0)

  useEffect(() => {
    const st = trigger.current = ScrollTrigger.create({
      trigger: outer.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (self) => { ctl.current.p = self.progress; setI(Math.round(self.progress * last)) },
    })
    const el = stage.current
    const c = ctl.current
    let px = 0, pt = 0
    const down = (e) => { c.drag = true; c.vel = 0; px = e.clientX; pt = e.timeStamp }
    const move = (e) => {
      if (c.drag) {
        const dx = (e.clientX - px) * 0.01
        c.vel = Math.max(-12, Math.min(12, dx / Math.max((e.timeStamp - pt) / 1000, 0.008)))
        c.spin += dx; px = e.clientX; pt = e.timeStamp
      } else if (e.pointerType === 'mouse') {
        c.nx = (e.clientX / innerWidth) * 2 - 1
        c.ny = (e.clientY / innerHeight) * 2 - 1
      }
    }
    const up = () => { c.drag = false }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      st.kill(); clearTimeout(timer.current); document.body.style.cursor = ''
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])

  const go = useCallback((n) => {
    const st = trigger.current
    const y = st.start + ((st.end - st.start) * Math.max(0, Math.min(last, n))) / last
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(y, { duration: 1.1 })
    else window.scrollTo(0, y)
  }, [])

  const open = useCallback((n) => {
    const c = ctl.current
    if (c.open >= 0) return
    Object.assign(c, { open: n, spin: 0, vel: 0 })
    setOpening(true)
    timer.current = setTimeout(() => navigate(`/work/${featured[n].slug}`), 620)
  }, [navigate])
  const pick = useCallback((n) => (n === Math.round(ctl.current.p * last) ? open(n) : go(n)), [open, go])

  const p = featured[i]
  const fade = `transition-opacity duration-300 ${opening ? 'opacity-0' : ''}`
  return (
    <section ref={outer} className="relative" style={{ height: `${featured.length * 95}vh` }} data-buddy="Spin a phone, or tap it to step inside 👇">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* the name stands behind the devices */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 hidden -translate-y-1/2 text-center md:block" aria-hidden>
          <AnimatePresence mode="wait">
            <motion.p
              key={p.slug}
              initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              className="whitespace-nowrap text-[20vw] font-extrabold leading-none tracking-[-0.06em] text-[color-mix(in_srgb,var(--ink)_9%,transparent)]"
            >
              {p.name}
            </motion.p>
          </AnimatePresence>
        </div>

        <div ref={stage} className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing">
          {mount && <Suspense fallback={null}><GalleryScene items={featured} ctl={ctl} active={active} onPick={pick} /></Suspense>}
        </div>

        <div className={`container-x pointer-events-none relative flex items-start justify-between pt-24 md:pt-28 ${fade}`}>
          <Heading />
          <div className="pointer-events-auto hidden md:block"><Button to="/work" variant="ghost">All projects</Button></div>
        </div>

        <div className={`pointer-events-none absolute inset-x-0 bottom-5 flex flex-col items-center gap-3 px-4 text-center md:bottom-7 ${fade}`}>
          <div className="flex flex-col items-center gap-2 md:flex-row md:gap-4">
            <StatusPill project={p} />
            <h3 className="order-first text-3xl font-bold tracking-tight md:text-4xl">{p.name}</h3>
            <p className="order-last text-sm text-[var(--muted)]">{p.domain}</p>
          </div>
          <div className="pointer-events-auto flex items-center gap-3">
            <button onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous project" className="chip grid h-11 w-11 cursor-pointer place-items-center rounded-full transition-colors hover:text-accent disabled:cursor-default disabled:opacity-35"><ChevronLeft size={18} /></button>
            <Button onClick={() => open(i)}>View case study</Button>
            <button onClick={() => go(i + 1)} disabled={i === last} aria-label="Next project" className="chip grid h-11 w-11 cursor-pointer place-items-center rounded-full transition-colors hover:text-accent disabled:cursor-default disabled:opacity-35"><ChevronRight size={18} /></button>
          </div>
          <Note className="ml-16 max-w-[230px] md:ml-0 md:max-w-none" />
        </div>
      </div>
    </section>
  )
}

function Cards() {
  return (
    <section className="container-x py-24" data-buddy="Some client work I've been part of 👇">
      <Heading />
      <div className="mt-12 grid gap-14 md:grid-cols-2 md:gap-8">
        {featured.map((p, i) => <ProjectCard key={p.slug} project={p} index={i} />)}
      </div>
      <div className="mt-12"><Button to="/work" variant="ghost">All projects</Button></div>
      <Note className="mt-6" />
    </section>
  )
}

export default function FeaturedWork() {
  const [ok] = useState(canRender3D)
  return ok ? <Guard fallback={<Cards />}><Gallery /></Guard> : <Cards />
}
