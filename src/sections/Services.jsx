import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Layers, LayoutDashboard, ShoppingBag, Plug, Server, Wrench, Sparkles } from 'lucide-react'
import { services } from '../data/profile'
import { spotlightMove } from '../hooks/useSpotlight'
import SplitReveal from '../components/SplitReveal'

const Icons = { Layers, LayoutDashboard, ShoppingBag, Plug, Server, Wrench, Sparkles }

// Uniform 3D-tilt service cards with cursor spotlight borders.
export default function Services() {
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
