import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Link } from 'react-router-dom'
import { profile } from '../data/profile'
import Marquee from '../components/Marquee'
import Magnetic from '../components/Magnetic'

// Giant marquee + a magnetic orb button that scales up as the section enters.
export default function CTA() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.cta-orb', { scale: 0.4, rotate: -30 }, {
        scale: 1, rotate: 0, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'center center', scrub: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="relative overflow-hidden py-24 md:py-36" data-buddy="Got an idea? Let's build it together ✉️">
      <Marquee
        items={["Let's work together", 'Start a project', 'Say hello']}
        speed={28}
        render={(t) => (
          <span className="flex items-center gap-12 text-[14vw] font-extrabold leading-none tracking-[-0.05em] md:text-[9vw]">
            {t}
            <span className="serif font-normal italic text-accent">✺</span>
          </span>
        )}
      />
      <div className="container-x relative mt-10 flex flex-col items-center gap-8 text-center md:-mt-6">
        <Magnetic strength={0.5}>
          <Link
            to="/contact"
            data-cursor="Go"
            className="cta-orb group relative grid h-44 w-44 place-items-center rounded-full bg-accent text-white shadow-[0_20px_80px_var(--glow)] md:h-56 md:w-56"
          >
            <span className="absolute inset-0 scale-0 rounded-full bg-[var(--ink)] transition-transform duration-700 ease-[cubic-bezier(.7,0,.2,1)] group-hover:scale-100" />
            <span className="relative text-lg font-bold transition-colors duration-500 group-hover:text-[var(--bg)]">Get in touch</span>
          </Link>
        </Magnetic>
        <a href={`mailto:${profile.email}`} className="u-link text-lg font-medium text-[var(--muted)] hover:text-[var(--ink)]">{profile.email}</a>
      </div>
    </section>
  )
}
