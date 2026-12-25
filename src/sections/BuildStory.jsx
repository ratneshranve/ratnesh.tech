import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Guard from '../components/Guard'

// three.js only downloads when this section approaches the viewport
const BuildScene = lazy(() => import('../three/BuildScene'))

const steps = [
  { k: 'Plan & design', t: 'Every build starts with structure — pages, user flows and a wireframe of what people will actually see.' },
  { k: 'Frontend', t: 'React components turn the wireframe into a real, responsive interface that works on every screen.' },
  { k: 'Backend & database', t: 'Node & Express APIs talk to MongoDB — authentication, roles, orders, subscriptions and business logic.' },
  { k: 'Integrations', t: 'Payments, maps, push notifications and media storage plug into the backend.' },
  { k: 'Deploy & go live', t: 'Linux VPS, Nginx and PM2 put it on the internet — and I keep it running after launch.' },
]

// Tall section (≈5 screens of scroll) with a sticky full-screen 3D stage.
export default function BuildStory() {
  const outer = useRef(null)
  const bar = useRef(null)
  const progress = useRef(0)
  const [mount, setMount] = useState(false)
  const [active, setActive] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const el = outer.current
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setMount(true), { rootMargin: '150% 0px' })
    const vis = new IntersectionObserver(([e]) => setActive(e.isIntersecting))
    near.observe(el)
    vis.observe(el)

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progress.current = self.progress
        if (bar.current) bar.current.style.transform = `scaleY(${self.progress})`
        const s = Math.min(steps.length - 1, Math.floor(self.progress * steps.length))
        setStep((prev) => (prev === s ? prev : s))
      },
    })
    return () => { near.disconnect(); vis.disconnect(); st.kill() }
  }, [])

  return (
    <section id="build-story" ref={outer} className="relative h-[600vh]" data-buddy="Watch how I build a website, step by step 🛠️">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* soft stage backdrop */}
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 55% at 60% 55%, var(--accent-soft), transparent 70%), radial-gradient(50% 50% at 30% 70%, color-mix(in srgb, var(--accent-2) 12%, transparent), transparent 70%)' }} />

        <div className="absolute inset-0">
          {mount && (
            <Guard>
              <Suspense fallback={null}>
                <BuildScene progress={progress} active={active} />
              </Suspense>
            </Guard>
          )}
        </div>

        {/* heading */}
        <div className="container-x pointer-events-none relative pt-24 md:pt-28">
          <p className="eyebrow">The process</p>
          <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight md:text-5xl">
            How a website <span className="serif font-normal italic text-accent">comes to life</span>
          </h2>
        </div>

        {/* caption card */}
        <div className="container-x pointer-events-none absolute inset-x-0 bottom-24 md:bottom-32">
          <div className="glass max-w-md rounded-3xl p-5 shadow-xl md:p-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <div className="flex items-center gap-3">
                  <span className="mono text-xs text-accent">0{step + 1} / 05</span>
                  {step === steps.length - 1 && (
                    <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
                      <span className="pulse-dot" /> Live
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">{steps[step].k}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] md:text-base">{steps[step].t}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* step rail */}
        <div className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 items-stretch gap-4 md:right-8 md:flex">
          <ul className="flex flex-col justify-between gap-7 py-1 text-right">
            {steps.map((s, i) => (
              <li key={s.k} className={`text-xs font-medium transition-all duration-500 ${i === step ? 'text-[var(--ink)]' : 'text-[var(--muted)] opacity-50'}`}>
                {s.k}
              </li>
            ))}
          </ul>
          <div className="relative w-px bg-[var(--line)]">
            <div ref={bar} className="absolute inset-0 origin-top bg-gradient-to-b from-accent to-accent-2" style={{ transform: 'scaleY(0)' }} />
          </div>
        </div>
      </div>
    </section>
  )
}
