import { useEffect, useRef } from 'react'
import { getLenis } from '../hooks/smooth'

export default function ScrollProgress() {
  const ref = useRef(null)
  useEffect(() => {
    const lenis = getLenis()
    if (!lenis) return
    const on = ({ progress }) => { if (ref.current) ref.current.style.transform = `scaleX(${progress || 0})` }
    lenis.on('scroll', on)
    return () => lenis.off('scroll', on)
  }, [])
  return (
    <div className="fixed inset-x-0 top-0 z-[80] h-[2px]">
      <div ref={ref} className="h-full origin-left bg-gradient-to-r from-accent to-accent-2" style={{ transform: 'scaleX(0)' }} />
    </div>
  )
}
