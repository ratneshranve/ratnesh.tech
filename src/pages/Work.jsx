import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, LayoutGrid, List } from 'lucide-react'
import { projects } from '../data/profile'
import PageHeader from '../components/PageHeader'
import ProjectCard, { StatusPill } from '../components/ProjectCard'
import ProjectMock from '../components/ProjectMock'

const filters = [
  { k: 'all', l: 'All' },
  { k: 'live', l: 'Live' },
  { k: 'delivered', l: 'Delivered' },
  { k: 'ongoing', l: 'Active' },
  { k: 'academic', l: 'Academic' },
]

// List view: a preview card trails the cursor while hovering rows.
function ListView({ items }) {
  const preview = useRef(null)
  const [hover, setHover] = useState(null)
  useEffect(() => {
    const xTo = gsap.quickTo(preview.current, 'x', { duration: 0.6, ease: 'power3' })
    const yTo = gsap.quickTo(preview.current, 'y', { duration: 0.6, ease: 'power3' })
    const move = (e) => { xTo(e.clientX + 24); yTo(e.clientY - 120) }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])
  return (
    <div onMouseLeave={() => setHover(null)}>
      {items.map((p, i) => (
        <Link
          key={p.slug}
          to={`/work/${p.slug}`}
          onMouseEnter={() => setHover(p)}
          className="group relative flex flex-col gap-3 border-t border-[var(--line)] py-8 md:flex-row md:items-center md:justify-between"
        >
          <span className="absolute inset-0 origin-bottom scale-y-0 bg-[var(--bg-2)] transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:scale-y-100" />
          <div className="relative flex items-baseline gap-6 transition-transform duration-500 group-hover:translate-x-4">
            <span className="mono text-xs text-[var(--muted)]">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="text-3xl font-bold tracking-tight md:text-5xl">{p.name}</h3>
          </div>
          <div className="relative flex items-center gap-4 pl-12 md:pl-0">
            <span className="hidden text-sm text-[var(--muted)] lg:block">{p.domain}</span>
            <StatusPill project={p} />
            <ArrowUpRight className="transition-transform duration-500 group-hover:rotate-45 group-hover:text-accent" />
          </div>
        </Link>
      ))}
      <div ref={preview} className="pointer-events-none fixed left-0 top-0 z-50 hidden h-[200px] w-[280px] [@media(pointer:fine)]:block">
        <AnimatePresence>
          {hover && (
            <motion.div
              key={hover.slug}
              initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0 overflow-hidden rounded-2xl border border-[var(--line)] shadow-2xl"
            >
              <ProjectMock project={hover} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default function Work() {
  const [filter, setFilter] = useState('all')
  const [view, setView] = useState('grid')
  const items = filter === 'all' ? projects : projects.filter((p) => p.status === filter)

  useEffect(() => { requestAnimationFrame(() => ScrollTrigger.refresh()) }, [filter, view])

  return (
    <>
      <PageHeader
        eyebrow="Work · Case studies"
        title="Real projects for *real* businesses."
        text="Client applications I’ve worked on at Appzeto, plus my academic major project. Built with the team — each case study explains my part."
      />
      <section className="container-x pb-28" data-buddy="Click any project for the details 🔍">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="glass flex flex-wrap gap-1 rounded-full p-1">
            {filters.map((f) => (
              <button key={f.k} onClick={() => setFilter(f.k)} className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${filter === f.k ? 'text-[var(--bg)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`}>
                {filter === f.k && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-[var(--ink)]" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className="relative">{f.l}</span>
              </button>
            ))}
          </div>
          <div className="glass flex rounded-full p-1">
            {[['grid', LayoutGrid], ['list', List]].map(([k, Icon]) => (
              <button key={k} onClick={() => setView(k)} aria-label={`${k} view`} className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${view === k ? 'bg-accent text-white' : 'text-[var(--muted)]'}`}>
                <Icon size={16} />
              </button>
            ))}
          </div>
        </div>

        {view === 'grid' ? (
          <motion.div layout className="grid gap-x-8 gap-y-16 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {items.map((p, i) => (
                <motion.div
                  layout
                  key={p.slug}
                  initial={{ opacity: 0, y: 40, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.6, delay: i * 0.05, ease: [0.2, 0.8, 0.2, 1] }}
                  className={i % 2 === 1 ? 'md:mt-24' : ''}
                >
                  <ProjectCard project={p} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <ListView items={items} />
        )}
        {items.length === 0 && <p className="py-20 text-center text-[var(--muted)]">Nothing here yet.</p>}
      </section>
    </>
  )
}
