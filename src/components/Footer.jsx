import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react'
import { Github, Linkedin } from './BrandIcons'
import { nav, profile } from '../data/profile'
import { scrollToTop, getLenis } from '../hooks/smooth'
import Magnetic from './Magnetic'

function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }))
    f()
    const id = setInterval(f, 15000)
    return () => clearInterval(id)
  }, [])
  return <span>{t} IST</span>
}

export default function Footer() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.ft-letter', {
        yPercent: 100,
        ease: 'expo.out',
        duration: 1.4,
        stagger: 0.04,
        scrollTrigger: { trigger: '.ft-big', start: 'top 95%' },
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  const socials = [
    { href: profile.links.github, icon: Github, label: 'GitHub' },
    { href: profile.links.linkedin, icon: Linkedin, label: 'LinkedIn' },
    { href: `mailto:${profile.email}`, icon: Mail, label: 'Email' },
  ]

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-[var(--line)] bg-[var(--bg-2)] pt-20">
      <div className="container-x">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="eyebrow">Have a project in mind?</p>
            <a href={`mailto:${profile.email}`} className="group mt-5 block text-2xl font-bold tracking-tight sm:text-4xl" data-cursor="Write">
              <span className="u-link">{profile.email}</span>
              <ArrowUpRight className="ml-1 inline transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </a>
            <p className="mt-4 max-w-sm text-sm text-[var(--muted)]">{profile.available}.</p>
          </div>
          <div>
            <p className="mono text-xs uppercase tracking-widest text-[var(--muted)]">Pages</p>
            <ul className="mt-4 space-y-2">
              {nav.map((n) => (
                <li key={n.to}><Link to={n.to} className="u-link text-sm font-medium">{n.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mono text-xs uppercase tracking-widest text-[var(--muted)]">Elsewhere</p>
            <div className="mt-4 flex gap-3">
              {socials.map(({ href, icon: Icon, label }) => (
                <Magnetic key={label}>
                  <a
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer"
                    aria-label={label}
                    className="grid h-12 w-12 place-items-center rounded-full border border-[var(--line)] transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-white"
                  >
                    <Icon size={18} />
                  </a>
                </Magnetic>
              ))}
            </div>
            <p className="mono mt-6 text-xs text-[var(--muted)]">{profile.location} · <Clock /></p>
          </div>
        </div>

        <div className="ft-big mt-16 select-none overflow-hidden">
          <p className="flex justify-between text-[17vw] font-extrabold leading-[0.8] tracking-[-0.06em] md:text-[15vw]">
            {'RATNESH'.split('').map((l, i) => (
              <span key={i} className="ft-letter inline-block bg-gradient-to-b from-[var(--ink)] to-transparent bg-clip-text text-transparent opacity-90">{l}</span>
            ))}
          </p>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-[var(--line)] py-6 text-xs text-[var(--muted)] sm:flex-row">
          <p>© {new Date().getFullYear()} {profile.name}. Designed & built by me.</p>
          <button onClick={() => (getLenis() ? getLenis().scrollTo(0, { duration: 1.6 }) : scrollToTop())} className="group flex items-center gap-2 font-medium text-[var(--ink)]">
            Back to top
            <span className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line)] transition-colors group-hover:bg-accent group-hover:text-white">
              <ArrowUp size={14} className="transition-transform group-hover:-translate-y-0.5" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}
