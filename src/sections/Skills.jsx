import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { Layers, Shuffle } from 'lucide-react'
import { skills } from '../data/profile'
import { canRender3D, useStage } from '../hooks/useStage'
import Guard from '../components/Guard'

const SkillsScene = lazy(() => import('../three/SkillsScene'))
const blocks = Object.entries(skills).flatMap(([group, list]) => list.map((label) => ({ group, label })))
const dot = { Frontend: '#f0602f', Backend: '#4a4a55', Database: '#e9e2d3', DevOps: '#b9bcc4', Integrations: '#6a59f2' }

const List = () => (
  <div className="mt-12 space-y-8">
    {Object.entries(skills).map(([group, list]) => (
      <div key={group}>
        <h3 className="font-semibold">{group}</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {list.map((s) => <li key={s} className="rounded-full border border-[var(--line)] px-4 py-2 text-sm">{s}</li>)}
        </ul>
      </div>
    ))}
  </div>
)

function Playground() {
  const stage = useRef(null)
  const api = useRef(null)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const { mount, active } = useStage(stage)
  const [over] = useState(() => (window.innerWidth < 768 ? 330 : 260))
  const btn = 'chip flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent disabled:opacity-50'

  return (
    <>
      <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-5">
        <ul className="-ml-3 flex flex-wrap">
          {Object.keys(skills).map((g) => (
            <li key={g}>
              <button onClick={() => api.current?.hop(g)} disabled={!ready} aria-label={`Make the ${g} blocks jump`} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-medium transition-colors hover:text-accent">
                <span className="h-3 w-3 rounded-[4px] border border-[var(--line)]" style={{ background: dot[g] }} /> {g}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <button className={btn} disabled={!ready} onClick={() => api.current?.sort()}><Layers size={16} className="text-accent" /> Stack them</button>
          <button className={btn} disabled={!ready} onClick={() => api.current?.shake()}><Shuffle size={16} className="text-accent" /> Shake</button>
        </div>
      </div>
      <div ref={stage} className="relative left-1/2 mt-4 h-[72svh] min-h-[440px] md:h-[60svh] w-screen -translate-x-1/2 touch-pan-y select-none">
        <div className="absolute inset-x-0 bottom-0" style={{ top: -over }}>
          {mount && <Suspense fallback={null}><SkillsScene blocks={blocks} api={api} active={active} over={over} onReady={onReady} /></Suspense>}
        </div>
      </div>
      <ul className="sr-only">{blocks.map((b) => <li key={b.label}>{b.label} ({b.group})</li>)}</ul>
    </>
  )
}

export default function Skills() {
  const [ok] = useState(canRender3D)
  return (
    <section className="overflow-x-clip pt-24 md:pt-32" data-buddy="Go on, throw one 🧱">
      <div className="container-x">
        <p className="eyebrow">Toolkit</p>
        <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-6xl">
          Pick up my <span className="serif font-normal italic text-accent">stack</span>
        </h2>
        <p className="mt-4 max-w-md text-[var(--muted)]">Everything I build with, as blocks. Grab one and throw it.</p>
        {ok ? <Guard fallback={<List />}><Playground /></Guard> : <List />}
      </div>
    </section>
  )
}
