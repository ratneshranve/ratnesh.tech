import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { projects } from '../data/profile'
import ProjectMock from '../components/ProjectMock'
import { StatusPill } from '../components/ProjectCard'
import SplitReveal from '../components/SplitReveal'
import NotFound from './NotFound'

export default function ProjectDetail() {
  const { slug } = useParams()
  const idx = projects.findIndex((p) => p.slug === slug)
  const p = projects[idx]
  const next = projects[(idx + 1) % projects.length]
  const ref = useRef(null)

  useEffect(() => {
    if (!p) return
    const ctx = gsap.context(() => {
      // hero mock expands from a rounded card to full-bleed as you scroll
      gsap.fromTo('.pd-media', { clipPath: 'inset(8% 6% 8% 6% round 32px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: '.pd-media', start: 'top 80%', end: 'top 10%', scrub: true },
      })
      gsap.fromTo('.pd-media-inner', { scale: 1.15 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: '.pd-media', start: 'top bottom', end: 'bottom top', scrub: true },
      })
      gsap.from('.pd-li', { x: -30, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.pd-list', start: 'top 80%' } })
      gsap.from('.pd-tech', { scale: 0, opacity: 0, duration: 0.6, ease: 'back.out(2)', stagger: 0.05, scrollTrigger: { trigger: '.pd-techs', start: 'top 85%' } })
    }, ref)
    return () => ctx.revert()
  }, [p])

  if (!p) return <NotFound />

  return (
    <div ref={ref}>
      <section className="container-x pb-12 pt-36 md:pt-44">
        <Link to="/work" className="group inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--ink)]">
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> All work
        </Link>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <StatusPill project={p} />
          <span className="mono text-xs text-[var(--muted)]">{p.year}</span>
        </div>
        <SplitReveal as="h1" text={p.name} immediate delay={0.5} className="mt-4 text-6xl font-extrabold tracking-[-0.05em] sm:text-8xl md:text-9xl" />
        <p className="serif mt-2 text-2xl italic text-accent md:text-3xl">{p.domain}</p>
      </section>

      <div className="pd-media relative h-[60vh] overflow-hidden md:h-[88vh]">
        <div className="pd-media-inner h-full w-full"><ProjectMock project={p} /></div>
      </div>

      <section className="container-x grid gap-16 py-24 lg:grid-cols-[1fr_1.3fr]" data-buddy="Here's exactly what I worked on 🛠️">
        <div className="space-y-10 lg:sticky lg:top-32 lg:h-fit">
          <div>
            <p className="eyebrow">Overview</p>
            <p className="mt-4 text-xl leading-relaxed md:text-2xl">{p.summary}</p>
          </div>
          <div className="pd-techs">
            <p className="eyebrow">Stack</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {p.tech.map((t) => <span key={t} className="pd-tech rounded-full border border-[var(--line)] px-4 py-2 text-sm font-medium transition-colors hover:border-accent hover:text-accent">{t}</span>)}
            </div>
          </div>
          <p className="rounded-2xl border border-dashed border-[var(--line)] p-5 text-sm text-[var(--muted)]">
            {p.status === 'academic'
              ? 'Academic project — features describe the approved scope and are being built through the final year.'
              : 'Built with the Appzeto team for a client. Screenshots and confidential details are withheld; the list shows my personal contribution.'}
          </p>
        </div>

        <div>
          <p className="eyebrow">My contribution</p>
          <ul className="pd-list mt-6">
            {p.contributions.map((c, i) => (
              <li key={c} className="pd-li group flex items-start gap-5 border-t border-[var(--line)] py-5">
                <span className="mono mt-1 text-xs text-[var(--muted)]">{String(i + 1).padStart(2, '0')}</span>
                <span className="flex-1 text-lg transition-transform duration-500 group-hover:translate-x-2">{c}</span>
                <Check size={18} className="mt-1 text-accent opacity-0 transition-opacity group-hover:opacity-100" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Link to={`/work/${next.slug}`} className="group relative block overflow-hidden border-t border-[var(--line)] py-20 md:py-28" data-cursor="Next">
        <span className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-700 ease-[cubic-bezier(.7,0,.2,1)] group-hover:scale-y-100" />
        <div className="container-x relative flex items-center justify-between gap-6 transition-colors duration-500 group-hover:text-white">
          <div>
            <p className="mono text-xs uppercase tracking-widest opacity-60">Next project</p>
            <p className="mt-3 text-5xl font-extrabold tracking-tight md:text-8xl">{next.name}</p>
          </div>
          <ArrowRight size={56} className="shrink-0 transition-transform duration-500 group-hover:translate-x-3" />
        </div>
      </Link>
    </div>
  )
}
