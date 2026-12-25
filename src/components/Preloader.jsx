import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const words = ['Hello', 'नमस्ते', 'Hola', 'Bonjour', 'Ciao', 'Hallo', 'Ratnesh.']

export default function Preloader({ onDone }) {
  const ref = useRef(null)
  const word = useRef(null)
  const count = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: onDone })
      const obj = { v: 0 }
      tl.to(obj, {
        v: 100,
        duration: 2.2,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (!count.current || !word.current) return // GSAP renders once more while reverting on unmount
          count.current.textContent = String(Math.round(obj.v)).padStart(3, '0')
          word.current.textContent = words[Math.min(words.length - 1, Math.floor((obj.v / 100) * words.length))]
        },
      })
        .to('.pl-bar', { scaleX: 1, duration: 2.2, ease: 'power2.inOut' }, 0)
        .to('.pl-inner', { yPercent: -30, opacity: 0, duration: 0.6, ease: 'power3.in' })
        .to(ref.current, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=0.2')
    }, ref)
    return () => ctx.revert()
  }, [onDone])

  return (
    <div ref={ref} className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0b0b0f] text-[#f2efe9]" style={{ clipPath: 'inset(0 0 0 0)' }}>
      <div className="pl-inner flex w-full flex-col items-center">
        <p className="flex items-center gap-3 text-4xl font-semibold tracking-tight sm:text-6xl">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff6a3d]" />
          <span ref={word}>Hello</span>
        </p>
        <div className="mt-10 h-px w-48 overflow-hidden bg-white/10">
          <div className="pl-bar h-full origin-left scale-x-0 bg-[#ff6a3d]" />
        </div>
        <span ref={count} className="mono mt-4 text-xs tracking-widest text-white/50">000</span>
      </div>
    </div>
  )
}
