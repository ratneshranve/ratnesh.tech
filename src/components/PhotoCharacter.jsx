import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { profile } from '../data/profile'

// Fallback portrait (no WebGL / reduced motion). Layered: tilts toward the cursor, layers drift at different depths,
// and the whole stage drifts/scales away as the hero scrolls out.
export default function PhotoCharacter({ play = true }) {
  const stage = useRef(null)
  const card = useRef(null)
  const [src, setSrc] = useState(profile.photo)
  const [cutout, setCutout] = useState(true)

  useEffect(() => {
    if (!play || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = stage.current
    const ctx = gsap.context(() => {
      // entrance
      gsap.from('.ch-person', { yPercent: 18, opacity: 0, scale: 0.92, duration: 1.6, ease: 'expo.out', delay: 0.2 })
      gsap.from('.ch-ring', { scale: 0.4, opacity: 0, duration: 1.8, ease: 'expo.out' })
      gsap.from('.ch-chip', { scale: 0, opacity: 0, duration: 1, ease: 'back.out(2)', stagger: 0.12, delay: 0.9 })

      // idle float
      gsap.to('.ch-chip', { y: '+=10', duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.4, from: 'random' } })

      // scroll out: person rises and shrinks, chips scatter
      gsap.to('.ch-person', {
        yPercent: -8, scale: 0.86, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top+=80', end: 'bottom top', scrub: true },
      })
      gsap.utils.toArray('.ch-chip').forEach((c, i) => {
        gsap.to(c, {
          x: (i % 2 ? 1 : -1) * (80 + i * 20), y: -120 - i * 30, rotate: (i % 2 ? 1 : -1) * 25, opacity: 0, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top+=80', end: 'bottom top', scrub: true },
        })
      })
    }, el)

    if (!window.matchMedia('(pointer: fine)').matches) return () => ctx.revert()

    const rx = gsap.quickTo(card.current, 'rotationX', { duration: 0.8, ease: 'power3' })
    const ry = gsap.quickTo(card.current, 'rotationY', { duration: 0.8, ease: 'power3' })
    const layers = gsap.utils.toArray(el.querySelectorAll('[data-depth]')).map((l) => ({
      d: parseFloat(l.dataset.depth),
      x: gsap.quickTo(l, 'x', { duration: 1, ease: 'power3' }),
      y: gsap.quickTo(l, 'y', { duration: 1, ease: 'power3' }),
    }))
    const move = (e) => {
      const nx = e.clientX / innerWidth - 0.5
      const ny = e.clientY / innerHeight - 0.5
      ry(nx * 14)
      rx(-ny * 10)
      layers.forEach((l) => { l.x(nx * l.d * 60); l.y(ny * l.d * 60) })
    }
    window.addEventListener('mousemove', move)
    return () => { window.removeEventListener('mousemove', move); ctx.revert() }
  }, [play])

  const chips = [
    { t: 'React', c: '#61dafb', pos: 'left-[2%] top-[22%]', d: 1.2 },
    { t: 'Node.js', c: '#68a063', pos: 'right-[0%] top-[14%]', d: 1.6 },
    { t: 'MongoDB', c: '#47a248', pos: 'left-[-4%] bottom-[30%]', d: 0.8 },
    { t: 'Nginx · PM2', c: '#ff6a3d', pos: 'right-[-2%] bottom-[38%]', d: 1.4 },
  ]

  return (
    <div ref={stage} className="relative mx-auto aspect-[4/5] w-full max-w-[520px] [perspective:1200px]">
      <div ref={card} className="relative h-full w-full [transform-style:preserve-3d]">
        {/* back glow + rotating ring */}
        <div data-depth="-0.4" className="absolute inset-0 grid place-items-center">
          <div className="ch-ring relative aspect-square w-[88%]">
            <div className="spin-slow absolute inset-0 rounded-full opacity-80 will-change-transform" style={{ background: 'conic-gradient(from 0deg, var(--accent), transparent 30%, var(--accent-2) 60%, transparent 80%, var(--accent))', mask: 'radial-gradient(circle, transparent 66%, #000 67%, #000 68%, transparent 69%)', WebkitMask: 'radial-gradient(circle, transparent 66%, #000 67%, #000 68%, transparent 69%)' }} />
            <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle at 40% 40%, var(--accent-soft), transparent 62%), radial-gradient(circle at 65% 65%, color-mix(in srgb, var(--accent-2) 22%, transparent), transparent 60%)' }} />
            <div className="absolute inset-[14%] rounded-full border border-[var(--line)]" />
          </div>
        </div>

        {/* dotted orbit */}
        <svg data-depth="-0.2" className="absolute inset-0 h-full w-full opacity-50" viewBox="0 0 400 500" fill="none">
          <ellipse cx="200" cy="270" rx="190" ry="70" stroke="var(--muted)" strokeDasharray="2 8" transform="rotate(-12 200 270)" />
        </svg>

        {/* the person */}
        <div data-depth="0.15" className="ch-person absolute inset-x-0 bottom-0 top-[4%] flex items-end justify-center will-change-transform [transform:translateZ(40px)]">
          {cutout ? (
            <img
              src={src}
              alt="Ratnesh Ranve"
              onError={() => { setCutout(false); setSrc(profile.photoFallback) }}
              className="h-full w-auto max-w-none object-contain object-bottom"
              style={{ maskImage: 'linear-gradient(to bottom, #000 80%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, #000 80%, transparent 100%)' }}
              draggable={false}
            />
          ) : (
            <img src={src} alt="Ratnesh Ranve" className="aspect-square w-[78%] self-center rounded-full object-cover object-top shadow-2xl" />
          )}
        </div>

        {/* floating chips */}
        {chips.map((c) => (
          <div key={c.t} data-depth={c.d} className={`ch-chip absolute ${c.pos} will-change-transform [transform:translateZ(90px)]`}>
            <div className="chip flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full" style={{ background: c.c, boxShadow: `0 0 12px ${c.c}` }} />
              {c.t}
            </div>
          </div>
        ))}

        {/* terminal badge */}
        <div data-depth="2" className="ch-chip absolute bottom-[8%] left-1/2 -translate-x-1/2 [transform:translateZ(120px)]">
          <div className="chip mono flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[11px]">
            <span className="text-accent">$</span> pm2 status <span className="text-emerald-400">● online</span>
          </div>
        </div>
      </div>
    </div>
  )
}
