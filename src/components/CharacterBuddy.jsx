import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getLenis } from '../hooks/smooth'
import { profile } from '../data/profile'

// A mini Ratnesh that docks in the corner once the hero scrolls away.
// It leans toward the cursor, bounces with scroll velocity, and comments on
// whichever section is in view (sections opt in with data-buddy="message").
export default function CharacterBuddy() {
  const wrap = useRef(null)
  const head = useRef(null)
  const bubble = useRef(null)
  const [msg, setMsg] = useState('')
  const { pathname } = useLocation()
  const navigate = useNavigate()

  // show / hide + section messages
  useEffect(() => {
    const el = wrap.current
    gsap.set(el, { autoAlpha: 0, y: 80, scale: 0.6 })
    const show = (v) => gsap.to(el, { autoAlpha: v ? 1 : 0, y: v ? 0 : 80, scale: v ? 1 : 0.6, duration: 0.8, ease: v ? 'back.out(1.6)' : 'power3.in' })

    const triggers = []
    const t = setTimeout(() => {
      triggers.push(
        ScrollTrigger.create({ start: () => innerHeight * 0.6, end: 'max', onToggle: (s) => show(s.isActive) })
      )
      document.querySelectorAll('[data-buddy]').forEach((sec) => {
        triggers.push(
          ScrollTrigger.create({
            trigger: sec,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (s) => s.isActive && setMsg(sec.dataset.buddy),
          })
        )
      })
    }, 300)
    return () => { clearTimeout(t); triggers.forEach((x) => x.kill()) }
  }, [pathname])

  // bubble pop on message change
  useEffect(() => {
    if (!msg || !bubble.current) return
    gsap.fromTo(bubble.current, { scale: 0.6, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: 'back.out(2)' })
    const hide = gsap.to(bubble.current, { opacity: 0, y: -6, duration: 0.4, delay: 4.5 })
    return () => hide.kill()
  }, [msg])

  // cursor lean + scroll bounce
  useEffect(() => {
    const rot = gsap.quickTo(head.current, 'rotation', { duration: 0.8, ease: 'power3' })
    const hx = gsap.quickTo(head.current, 'x', { duration: 0.8, ease: 'power3' })
    const hy = gsap.quickTo(head.current, 'y', { duration: 0.8, ease: 'power3' })
    const move = (e) => {
      const r = head.current.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      rot(gsap.utils.clamp(-18, 18, dx / 40))
      hx(gsap.utils.clamp(-10, 10, dx / 60))
      hy(gsap.utils.clamp(-8, 8, dy / 60))
    }
    window.addEventListener('mousemove', move)
    const lenis = getLenis()
    const sy = gsap.quickTo(wrap.current, 'scaleY', { duration: 0.4, ease: 'power2' })
    const onScroll = ({ velocity }) => sy(1 - gsap.utils.clamp(-0.12, 0.12, Math.abs(velocity) * 0.006))
    lenis?.on('scroll', onScroll)
    return () => { window.removeEventListener('mousemove', move); lenis?.off('scroll', onScroll) }
  }, [])

  return (
    <div ref={wrap} className="invisible fixed bottom-5 left-4 z-[70] origin-bottom will-change-transform md:bottom-8 md:left-8">
      {msg && (
        <div
          ref={bubble}
          className="glass absolute bottom-[calc(100%+12px)] left-2 hidden w-max md:block max-w-[220px] origin-bottom-left rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs font-medium leading-snug shadow-xl"
        >
          {msg}
        </div>
      )}
      <button
        onClick={() => navigate('/contact')}
        data-cursor="Say hi"
        aria-label="Contact Ratnesh"
        className="group relative block h-16 w-16 md:h-20 md:w-20"
      >
        <span className="absolute inset-0 rounded-full bg-gradient-to-br from-accent to-accent-2 shadow-[0_10px_40px_var(--glow)] transition-transform duration-500 group-hover:scale-110" />
        <span className="absolute inset-[3px] overflow-hidden rounded-full bg-[var(--bg-2)]">
          <img
            ref={head}
            src={profile.photo}
            onError={(e) => { e.currentTarget.src = profile.photoFallback }}
            alt=""
            className="absolute left-[-22%] top-[-1%] origin-[38%_30%] w-[190%] max-w-none select-none"
            draggable={false}
          />
        </span>
        <span className="absolute -right-0.5 top-1 h-3.5 w-3.5 rounded-full border-2 border-[var(--bg)] bg-emerald-500" />
      </button>
    </div>
  )
}
