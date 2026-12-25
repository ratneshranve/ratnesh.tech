import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Paragraph whose words light up one by one as you scroll through it.
export default function ScrubText({ text, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current.querySelectorAll('span'),
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top 80%', end: 'bottom 50%', scrub: true },
        }
      )
    }, ref)
    return () => ctx.revert()
  }, [text])
  return (
    <p ref={ref} className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i}>{w} </span>
      ))}
    </p>
  )
}
