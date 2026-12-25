import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun, ArrowUpRight } from 'lucide-react'
import { nav, profile } from '../data/profile'
import { getLenis } from '../hooks/smooth'
import Magnetic from './Magnetic'

export default function Navbar({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const last = useRef(0)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    const lenis = getLenis()
    if (!lenis) return
    // only touch React state when the value actually flips, not every frame
    const state = { scrolled: false, hidden: false }
    const on = ({ scroll }) => {
      const s = scroll > 40
      const h = scroll > last.current + 2 && scroll > 300 ? true : scroll < last.current - 2 ? false : state.hidden
      last.current = scroll
      if (s !== state.scrolled) { state.scrolled = s; setScrolled(s) }
      if (h !== state.hidden) { state.hidden = h; setHidden(h) }
    }
    lenis.on('scroll', on)
    return () => lenis.off('scroll', on)
  }, [])

  useEffect(() => {
    const lenis = getLenis()
    open ? lenis?.stop() : lenis?.start()
  }, [open])

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[75] transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] ${hidden && !open ? '-translate-y-full' : ''}`}
      >
        <div className="container-x pt-4">
          <nav
            className={`flex items-center justify-between rounded-full px-3 py-2 transition-all duration-500 ${scrolled || open ? 'glass-blur shadow-lg shadow-black/5' : 'border border-transparent'}`}
          >
            <Link to="/" className="group flex items-center gap-2.5 pl-2" data-cursor="Home">
              <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-[var(--ink)] text-[var(--bg)]">
                <span className="serif text-xl italic transition-transform duration-500 group-hover:-translate-y-8">R</span>
                <span className="serif absolute translate-y-8 text-xl italic text-accent transition-transform duration-500 group-hover:translate-y-0">R</span>
              </span>
              <span className="hidden text-sm font-bold tracking-tight sm:block">
                ratnesh<span className="text-accent">.</span>tech
              </span>
            </Link>

            <ul className="hidden items-center gap-1 md:flex">
              {nav.map((n) => (
                <li key={n.to}>
                  <NavLink
                    to={n.to}
                    end={n.to === '/'}
                    className={({ isActive }) =>
                      `relative block rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive ? 'text-[var(--ink)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-[var(--line)]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                        )}
                        <span className="relative">{n.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2">
              <Magnetic strength={0.4}>
                <button
                  onClick={onToggleTheme}
                  aria-label="Toggle theme"
                  data-cursor={theme === 'dark' ? 'Light' : 'Dark'}
                  className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-[var(--line)]"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={theme}
                      initial={{ y: 20, rotate: -90, opacity: 0 }}
                      animate={{ y: 0, rotate: 0, opacity: 1 }}
                      exit={{ y: -20, rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.35 }}
                    >
                      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </Magnetic>
              <Link
                to="/contact"
                className="group hidden items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2.5 text-sm font-semibold text-[var(--bg)] transition-colors hover:bg-accent hover:text-white sm:flex"
              >
                <span className="pulse-dot" /> Let’s talk
              </Link>
              <button
                onClick={() => setOpen((o) => !o)}
                aria-label="Menu"
                className="relative grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] md:hidden"
              >
                <span className={`absolute h-[1.5px] w-4 bg-[var(--ink)] transition-transform duration-300 ${open ? 'rotate-45' : '-translate-y-1'}`} />
                <span className={`absolute h-[1.5px] w-4 bg-[var(--ink)] transition-transform duration-300 ${open ? '-rotate-45' : 'translate-y-1'}`} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: 'circle(0% at 92% 4%)' }}
            animate={{ clipPath: 'circle(150% at 92% 4%)' }}
            exit={{ clipPath: 'circle(0% at 92% 4%)' }}
            transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}
            className="fixed inset-0 z-[72] flex flex-col justify-between bg-[var(--bg-2)] px-6 pb-10 pt-28 md:hidden"
          >
            <ul className="space-y-2">
              {nav.map((n, i) => (
                <motion.li key={n.to} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.07 }}>
                  <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => `flex items-baseline gap-4 text-5xl font-bold tracking-tight ${isActive ? 'text-accent' : ''}`}>
                    <span className="mono text-xs text-[var(--muted)]">0{i + 1}</span>
                    {n.label}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
            <div className="space-y-2 text-sm">
              <a href={`mailto:${profile.email}`} className="block font-semibold">{profile.email}</a>
              <div className="flex gap-4 text-[var(--muted)]">
                <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center gap-1">GitHub <ArrowUpRight size={12} /></a>
                <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-1">LinkedIn <ArrowUpRight size={12} /></a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
