import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { getLenis } from '../hooks/smooth'

// Infinite marquee that skews with scroll velocity.
export default function Marquee({ items, speed = 30, reverse = false, className = '', render }) {
  const ref = useRef(null)
  useEffect(() => {
    const lenis = getLenis()
    if (!lenis) return
    const skew = gsap.quickTo(ref.current, 'skewX', { duration: 0.5, ease: 'power3' })
    const onScroll = ({ velocity }) => skew(gsap.utils.clamp(-10, 10, velocity * -0.35))
    lenis.on('scroll', onScroll)
    return () => lenis.off('scroll', onScroll)
  }, [])
  const track = (hidden) => (
    <div
      aria-hidden={hidden}
      className="marquee__track"
      style={{ '--speed': `${speed}s`, animationDirection: reverse ? 'reverse' : 'normal' }}
    >
      {items.map((it, i) => (
        <div key={i} className="flex shrink-0 items-center">{render ? render(it, i) : it}</div>
      ))}
    </div>
  )
  return (
    <div ref={ref} className={`marquee ${className}`}>
      {track(false)}
      {track(true)}
    </div>
  )
}
