import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Briefcase, GraduationCap } from 'lucide-react'
import { experience, education } from '../data/profile'
import SplitReveal from '../components/SplitReveal'

// Timeline whose spine draws itself as you scroll; nodes ignite as they pass.
export default function Experience() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.tl-line', { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.tl-wrap', start: 'top 70%', end: 'bottom 60%', scrub: true },
      })
      gsap.utils.toArray('.tl-item').forEach((el) => {
        gsap.from(el, { x: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 80%' } })
        igniteNode(el)
      })
      gsap.from('.tl-group', { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.tl-groups', start: 'top 80%' } })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="relative overflow-x-clip bg-[var(--bg-2)] py-24 md:py-32" data-buddy="This is where I work right now 💼">
      <div className="container-x">
        <p className="eyebrow">Experience</p>
        <SplitReveal text="Shipping *real* client software." className="mt-4 text-4xl font-bold tracking-tight md:text-6xl" />

        <div className="tl-wrap relative mt-16 pl-10 md:pl-16">
          <div className="absolute bottom-0 left-[11px] top-0 w-px bg-[var(--line)] md:left-[19px]" />
          <div className="tl-line absolute bottom-0 left-[11px] top-0 w-px origin-top bg-gradient-to-b from-accent to-accent-2 md:left-[19px]" />

          {experience.map((e) => (
            <div key={e.company} className="tl-item relative pb-16">
              <span className="tl-node absolute -left-10 top-1 grid h-6 w-6 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)] transition-all duration-500 md:-left-16 md:h-10 md:w-10 [&.on]:border-accent [&.on]:bg-accent [&.on]:text-white [&.on]:shadow-[0_0_30px_var(--glow)]">
                <Briefcase size={14} />
              </span>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <h3 className="text-3xl font-bold tracking-tight md:text-4xl">{e.role}</h3>
                {e.current && <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500">Current</span>}
              </div>
              <p className="mt-2 text-lg"><span className="serif text-2xl italic text-accent">@ {e.company}</span> <span className="mono ml-2 text-xs text-[var(--muted)]">{e.period}</span></p>
              <p className="mt-4 max-w-2xl text-[var(--muted)]">{e.summary}</p>

              <div className="tl-groups mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {e.groups.map((g) => (
                  <div key={g.title} className="tl-group rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 transition-transform duration-500 hover:-translate-y-1.5">
                    <p className="mono text-xs uppercase tracking-widest text-accent">{g.title}</p>
                    <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
                      {g.items.map((it) => <li key={it} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--ink)]" />{it}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="tl-item relative">
            <span className="tl-node absolute -left-10 top-1 grid h-6 w-6 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)] transition-all duration-500 md:-left-16 md:h-10 md:w-10 [&.on]:border-accent [&.on]:bg-accent [&.on]:text-white [&.on]:shadow-[0_0_30px_var(--glow)]">
              <GraduationCap size={14} />
            </span>
            <h3 className="text-2xl font-bold tracking-tight md:text-3xl">{education.degree}</h3>
            <p className="mt-2 text-[var(--muted)]">{education.college} · {education.university}</p>
            <p className="mono mt-2 text-xs text-[var(--muted)]">{education.period} · CGPA {education.cgpa}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function igniteNode(el) {
  const node = el.querySelector('.tl-node')
  gsap.timeline({
    scrollTrigger: {
      trigger: el, start: 'top 60%',
      onEnter: () => node.classList.add('on'),
      onLeaveBack: () => node.classList.remove('on'),
    },
  })
}
