import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function Counter({ value, decimals = 0, suffix = '', plain = false }) {
  const ref = useRef(null)
  const start = plain ? value - 12 : 0
  useEffect(() => {
    const obj = { v: start }
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        v: value,
        duration: 2.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 92%' },
        onUpdate: () => { if (ref.current) ref.current.textContent = obj.v.toFixed(decimals) + suffix },
      })
    })
    return () => ctx.revert()
  }, [value, decimals, suffix, start])
  return <span ref={ref}>{start.toFixed(decimals)}{suffix}</span>
}
