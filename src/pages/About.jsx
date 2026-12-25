import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { BookOpen, GraduationCap, Sparkles } from 'lucide-react'
import { about, education, learning, profile, skills } from '../data/profile'
import PageHeader from '../components/PageHeader'
import ScrubText from '../components/ScrubText'
import Button from '../components/Button'
import { spotlightMove } from '../hooks/useSpotlight'

const values = [
  { t: 'Own the whole flow', d: 'Frontend, backend, database, integrations and deployment — I can carry a feature end to end.' },
  { t: 'Respect what works', d: 'Audit first, change carefully. Preserve business logic, API contracts and live data.' },
  { t: 'Production mindset', d: 'Local and production are different worlds. I think about logs, restarts, and what happens at 2 AM.' },
  { t: 'Clear communication', d: 'Understand the client’s real need, explain trade-offs plainly, and keep them in the loop.' },
]

export default function About() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      // photo frame: parallax image inside a tilted frame that straightens on scroll
      gsap.fromTo('.ab-frame', { rotate: -6, scale: 0.9 }, { rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.ab-frame', start: 'top bottom', end: 'center center', scrub: true } })
      gsap.fromTo('.ab-img', { yPercent: -10 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.ab-frame', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.utils.toArray('.sk-row').forEach((row) => {
        gsap.from(row.querySelectorAll('.sk-chip'), { y: 30, opacity: 0, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.04, scrollTrigger: { trigger: row, start: 'top 85%' } })
      })
      gsap.from('.val-card', { y: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.val-grid', start: 'top 80%' } })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={ref}>
      <PageHeader eyebrow="About" title="Developer who *ships* — and stays for production." />

      <section className="container-x grid items-center gap-14 pb-24 lg:grid-cols-[0.9fr_1.1fr]" data-buddy="That's me — the real photo 😄">
        <div className="ab-frame relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[2rem] border border-[var(--line)] shadow-2xl">
          <img src={profile.photoFallback} alt="Ratnesh Ranve" className="ab-img absolute inset-0 h-[120%] w-full object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white">
            <div>
              <p className="text-lg font-bold">{profile.name}</p>
              <p className="text-xs opacity-80">{profile.role}</p>
            </div>
            <span className="glass rounded-full px-3 py-1 text-xs">{profile.location}</span>
          </div>
        </div>
        <div>
          <ScrubText text={about.intro} className="text-2xl font-semibold leading-snug tracking-tight md:text-4xl" />
          {about.long.map((p) => <p key={p} className="mt-6 text-[var(--muted)]">{p}</p>)}
          <div className="mt-10 flex flex-wrap gap-3">
            <Button href={profile.links.github}>GitHub</Button>
            <Button href={profile.links.linkedin} variant="ghost">LinkedIn</Button>
          </div>
        </div>
      </section>

      {/* skills */}
      <section className="bg-[var(--bg-2)] py-24 md:py-32" data-buddy="My everyday toolkit 🧰">
        <div className="container-x">
          <p className="eyebrow">Toolkit</p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-6xl">What I use <span className="serif font-normal italic text-accent">professionally</span></h2>
          <div className="mt-14 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {Object.entries(skills).map(([group, list]) => (
              <div key={group} className="sk-row grid gap-5 py-8 md:grid-cols-[220px_1fr]">
                <p className="mono text-sm uppercase tracking-widest text-[var(--muted)]">{group}</p>
                <div className="flex flex-wrap gap-2.5">
                  {list.map((s) => (
                    <span key={s} className="sk-chip cursor-default rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 py-2 text-sm font-medium transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:bg-accent hover:text-white hover:shadow-[0_10px_30px_var(--glow)]">{s}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-2">
            <div className="spot rounded-3xl p-8" onMouseMove={spotlightMove}>
              <Sparkles className="text-accent-2" />
              <h3 className="mt-6 text-2xl font-bold tracking-tight">Currently learning</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">Skills I’m actively building — not yet claiming as professional expertise.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {learning.map((l) => <span key={l} className="rounded-full border border-dashed border-[var(--muted)]/50 px-3.5 py-1.5 text-sm">{l}</span>)}
              </div>
            </div>
            <div className="spot rounded-3xl p-8" onMouseMove={spotlightMove}>
              <GraduationCap className="text-accent" />
              <h3 className="mt-6 text-2xl font-bold tracking-tight">{education.degree}</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">{education.college}</p>
              <p className="text-sm text-[var(--muted)]">{education.university}</p>
              <div className="mt-6 flex gap-8">
                <div><p className="text-4xl font-extrabold">{education.cgpa}</p><p className="text-xs text-[var(--muted)]">CGPA</p></div>
                <div><p className="text-4xl font-extrabold">2027</p><p className="text-xs text-[var(--muted)]">Graduating</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* values */}
      <section className="container-x py-24 md:py-32" data-buddy="How I like to work 🤝">
        <p className="eyebrow">Principles</p>
        <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-6xl">How I <span className="serif font-normal italic text-accent">work</span></h2>
        <div className="val-grid mt-14 grid gap-4 sm:grid-cols-2">
          {values.map((v, i) => (
            <div key={v.t} onMouseMove={spotlightMove} className="val-card spot group rounded-3xl p-8 md:p-10">
              <div className="flex items-center justify-between">
                <span className="serif text-6xl italic text-accent/80 transition-transform duration-500 group-hover:-translate-y-1">0{i + 1}</span>
                <BookOpen size={18} className="text-[var(--muted)] opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <h3 className="mt-6 text-2xl font-bold tracking-tight">{v.t}</h3>
              <p className="mt-3 text-[var(--muted)]">{v.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 flex justify-center"><Button to="/contact">Let’s work together</Button></div>
      </section>
    </div>
  )
}
