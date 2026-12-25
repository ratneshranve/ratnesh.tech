import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Trophy, GitPullRequest, Award } from 'lucide-react'
import { achievements } from '../data/profile'

const icon = { 'Open Source': GitPullRequest, Hackathon: Trophy, Recognition: Award }
const tints = ['#ff6a3d', '#8b7dff', '#10b981', '#0ea5e9', '#f59e0b']

// Sticky stacking cards: each card pins and the one behind shrinks & dims.
export default function Achievements() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.ac-card')
      cards.forEach((c, i) => {
        if (i === cards.length - 1) return
        gsap.to(c.querySelector('.ac-inner'), {
          scale: 0.92, opacity: 0.45, ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 20%', scrub: true },
        })
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="relative bg-[var(--bg-2)] py-24 md:py-32" data-buddy="A few things I'm proud of 🏆">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-32 lg:h-fit">
          <p className="eyebrow">Recognition</p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-6xl">
            Open source, <span className="serif font-normal italic text-accent">hackathons</span> & more.
          </h2>
          <p className="mt-6 max-w-sm text-[var(--muted)]">Outside client work I contribute to open source and build under pressure at hackathons.</p>
        </div>
        <div className="space-y-6">
          {achievements.map((a, i) => {
            const Icon = icon[a.tag] || Award
            return (
              <div key={a.title} className="ac-card sticky" style={{ top: `${110 + i * 18}px` }}>
                <div className="ac-inner relative overflow-hidden will-change-transform rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-8 shadow-xl md:p-10" style={{ transformOrigin: 'center top' }}>
                  <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25" style={{ background: `radial-gradient(circle, ${tints[i % tints.length]}, transparent 65%)` }} />
                  <div className="relative flex items-start justify-between gap-6">
                    <div>
                      <span className="mono text-xs uppercase tracking-widest" style={{ color: tints[i % tints.length] }}>{a.tag}</span>
                      <h3 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{a.title}</h3>
                      <p className="serif mt-1 text-xl italic text-[var(--muted)]">{a.sub}</p>
                      <p className="mt-4 text-sm text-[var(--muted)]">{a.text}</p>
                    </div>
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white" style={{ background: tints[i % tints.length] }}>
                      <Icon size={22} />
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
