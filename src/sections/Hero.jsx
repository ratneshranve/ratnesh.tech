import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowDown, MapPin } from 'lucide-react'
import { Github, Linkedin } from '../components/BrandIcons'
import { profile, roles } from '../data/profile'
import Character from '../components/Character'
import Button from '../components/Button'
import Magnetic from '../components/Magnetic'

function RoleRotator() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % roles.length), 2200)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="relative inline-block h-[1.5em] w-[11em] max-w-full overflow-hidden align-middle leading-[1.5em]">
      {roles.map((r, idx) => (
        <span
          key={r}
          className="absolute left-0 top-0 whitespace-nowrap font-semibold text-[var(--ink)] transition-all duration-700 ease-[cubic-bezier(.7,0,.2,1)]"
          style={{ transform: `translateY(${idx === i ? 0 : idx === (i - 1 + roles.length) % roles.length ? -110 : 110}%)`, opacity: idx === i ? 1 : 0 }}
        >
          {r}
        </span>
      ))}
    </span>
  )
}

export default function Hero({ play = true }) {
  const ref = useRef(null)
  const glow = useRef(null)

  useEffect(() => {
    if (!play || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.from('.h-badge', { y: 20, opacity: 0, duration: 1 })
        .from('.h-char', {
          yPercent: 120, rotate: 8, duration: 1.4, stagger: 0.035,
          // masks are only needed for the reveal — unclip so italic glyphs aren't cut
          onComplete: () => gsap.set('.h-mask', { overflow: 'visible' }),
        }, '-=0.7')
        .from('.h-fade', { y: 30, opacity: 0, duration: 1.1, stagger: 0.1 }, '-=1')

      // big name drifts apart on scroll
      gsap.to('.h-first', { xPercent: -8, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.h-last', { xPercent: 10, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
      // only the text fades: fading the 3D stage too means blending the whole canvas
      gsap.to('.h-text', { opacity: 0.2, y: -60, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'center center', end: 'bottom top', scrub: true } })
    }, ref)

    const gx = gsap.quickTo(glow.current, 'x', { duration: 1.2, ease: 'power3' })
    const gy = gsap.quickTo(glow.current, 'y', { duration: 1.2, ease: 'power3' })
    const move = (e) => { gx(e.clientX - 300); gy(e.clientY - 300) }
    window.addEventListener('mousemove', move)
    return () => { window.removeEventListener('mousemove', move); ctx.revert() }
  }, [play])

  const chars = (w, cls = '') =>
    w.split('').map((c, i) => (
      <span key={i} className="h-mask -mx-[0.12em] inline-block overflow-hidden px-[0.12em] pb-[0.14em] align-bottom">
        <span className={`h-char inline-block ${cls}`}>{c}</span>
      </span>
    ))

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden pt-28 md:pt-32">
      {/* backdrop */}
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="blob pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-accent/25" />
      <div className="blob pointer-events-none absolute -right-20 bottom-0 h-[380px] w-[380px] rounded-full bg-accent-2/25 [animation-delay:-6s]" />
      <div ref={glow} className="pointer-events-none fixed left-0 top-0 hidden h-[600px] w-[600px] rounded-full opacity-40 [background:radial-gradient(circle,var(--accent-soft),transparent_60%)] [@media(pointer:fine)]:block" />

      <div className="h-content container-x relative grid items-center gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-4">
        <div className="h-text relative z-10 order-2 min-w-0 will-change-transform lg:order-1">
          <div className="h-badge glass inline-flex items-center gap-2.5 rounded-full py-1.5 pl-2 pr-4 text-xs font-medium">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500/15"><span className="pulse-dot" /></span>
            {profile.available}
          </div>

          <h1 className="mt-6 font-extrabold leading-[0.86] tracking-[-0.05em]" aria-label={profile.name}>
            <span className="h-first block will-change-transform text-[17vw] sm:text-[14vw] lg:text-[8.6vw] xl:text-[132px]">{chars('Ratnesh')}</span>
            <span className="h-last block will-change-transform text-[17vw] sm:text-[14vw] lg:text-[8.6vw] xl:text-[132px]">
              {chars('Ranve', 'serif font-normal italic text-accent tracking-[-0.02em]')}
              <span className="h-char ml-1 inline-block h-[0.14em] w-[0.14em] rounded-full bg-accent-2 align-baseline" />
            </span>
          </h1>

          <p className="h-fade mt-6 flex flex-wrap items-center gap-x-2 text-lg text-[var(--muted)] sm:text-xl">
            <span>Full-stack developer —</span> <RoleRotator />
          </p>
          <p className="h-fade mt-4 max-w-xl text-base leading-relaxed text-[var(--muted)]">{profile.tagline}</p>

          <div className="h-fade mt-8 flex flex-wrap items-center gap-3">
            <Button to="/work" data-cursor="View">See my work</Button>
            <Button to="/contact" variant="ghost" icon={false}>Hire me</Button>
          </div>

          <div className="h-fade mt-10 flex items-center gap-5 text-sm text-[var(--muted)]">
            <span className="flex items-center gap-1.5"><MapPin size={14} className="text-accent" /> {profile.location}</span>
            <span className="h-4 w-px bg-[var(--line)]" />
            <Magnetic><a href={profile.links.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="transition-colors hover:text-accent"><Github size={18} /></a></Magnetic>
            <Magnetic><a href={profile.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="transition-colors hover:text-accent"><Linkedin size={18} /></a></Magnetic>
          </div>
        </div>

        <div className="relative order-1 w-full min-w-0 lg:order-2">
          <Character play={play} />
        </div>
      </div>

      <div className="h-fade absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[var(--muted)] md:flex">
        <span className="mono">Scroll</span>
        <span className="relative h-10 w-[1px] overflow-hidden bg-[var(--line)]">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_1.8s_ease-in-out_infinite] bg-accent" />
        </span>
        <ArrowDown size={12} />
      </div>
    </section>
  )
}
