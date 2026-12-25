import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { CircleDot, Rocket, Type } from 'lucide-react'
import { getLenis } from '../hooks/smooth'
import { canRender3D } from '../hooks/useStage'
import Guard from './Guard'
import PhotoCharacter from './PhotoCharacter'

const HeroScene = lazy(() => import('../three/HeroScene'))

const acts = [
  { id: 'assemble', label: 'Build my name', Icon: Type },
  { id: 'header', label: 'Juggle the stack', Icon: CircleDot },
  { id: 'launch', label: 'Launch', Icon: Rocket },
]

function Stage({ play }) {
  const stage = useRef(null)
  const ctl = useRef({ nx: 0, ny: 0, idle: true, spin: 0, vel: 0, drag: false, act: null, t0: 0, only: null, kick: 0, look: null, now: null })
  const [active, setActive] = useState(true)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const timer = useRef(0)

  const perform = useCallback((id, only = null) => {
    const c = ctl.current
    if (!c.now || c.act) return
    Object.assign(c, { act: id, only, t0: c.now() })
    if (id === 'launch') {
      // ride the launch down to the live Earth at the end of the build story
      timer.current = setTimeout(() => {
        const el = document.getElementById('build-story')
        if (!el) return
        const y = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - innerHeight) * 0.98
        const lenis = getLenis()
        if (lenis) lenis.scrollTo(y, { duration: 3.6, easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2) })
        else window.scrollTo(0, y)
      }, 1700)
    }
  }, [])

  // stop rendering completely while off screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting))
    io.observe(stage.current)
    return () => { io.disconnect(); clearTimeout(timer.current) }
  }, [])

  // opening performance, once the preloader has gone
  useEffect(() => {
    if (!ready || !play) return
    const id = setTimeout(() => perform('assemble'), 700)
    return () => clearTimeout(id)
  }, [ready, play, perform])

  useEffect(() => {
    const el = stage.current
    const c = ctl.current
    let px = 0, pt = 0
    const move = (e) => {
      if (c.drag) {
        const dx = (e.clientX - px) * 0.009
        const dt = Math.max((e.timeStamp - pt) / 1000, 0.008)
        c.spin += dx
        c.vel = Math.max(-9, Math.min(9, dx / dt))
        px = e.clientX; pt = e.timeStamp
        return
      }
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      c.idle = false
      c.nx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (innerWidth * 0.45)))
      c.ny = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height * 0.36) / (innerHeight * 0.5)))
    }
    const down = (e) => { c.drag = true; c.vel = 0; px = e.clientX; pt = e.timeStamp }
    const up = (e) => { if (c.drag && e.timeStamp - pt > 90) c.vel = 0; c.drag = false }
    const leave = () => { c.idle = true }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    document.documentElement.addEventListener('mouseleave', leave)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      document.documentElement.removeEventListener('mouseleave', leave)
    }
  }, [])

  return (
    <div className="relative mx-auto w-full max-w-[460px] lg:max-w-none">
      <div
        ref={stage}
        role="img"
        aria-label="Ratnesh Ranve"
        className="relative aspect-[1/1.08] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing lg:-mx-[6%] lg:aspect-auto lg:h-[min(66svh,680px)] lg:w-[112%]"
      >
        <div className="pointer-events-none absolute inset-[6%] rounded-full" style={{ background: 'radial-gradient(closest-side at 58% 45%, var(--accent-soft), transparent), radial-gradient(closest-side at 42% 55%, color-mix(in srgb, var(--accent-2) 20%, transparent), transparent)' }} />
        {!ready && (
          <div className="absolute inset-0 grid place-items-center">
            <span className="mono animate-pulse text-[11px] uppercase tracking-widest text-[var(--muted)]">Setting the stage</span>
          </div>
        )}
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}>
          <Suspense fallback={null}>
            <HeroScene ctl={ctl} active={active} onReady={onReady} onHeader={(i) => perform('header', i)} />
          </Suspense>
        </div>
      </div>

      <div className="relative z-10 mt-2 flex flex-wrap items-center justify-center gap-2">
        {acts.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => perform(id)}
            disabled={!ready}
            className="chip flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-[transform,border-color,color] duration-300 hover:-translate-y-0.5 hover:border-accent hover:text-accent active:translate-y-0 active:scale-95 disabled:opacity-50"
          >
            <Icon size={14} className="text-accent" /> {label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-[var(--muted)]">Drag to tilt. Tap a ball to pass it.</p>
    </div>
  )
}

export default function Character({ play = true }) {
  const [ok] = useState(canRender3D)
  const photo = <div className="mx-auto w-[78%] max-w-[360px] lg:w-full lg:max-w-none"><PhotoCharacter play={play} /></div>
  return ok ? <Guard fallback={photo}><Stage play={play} /></Guard> : photo
}
