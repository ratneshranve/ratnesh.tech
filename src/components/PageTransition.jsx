import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const ease = [0.65, 0, 0.25, 1]

// Metal louvres that turn shut over the old page and open on the new one.
export default function PageTransition({ children, label }) {
  const still = useReducedMotion()
  const [n] = useState(() => (window.innerWidth < 768 ? 5 : 9))
  const at = (i) => Math.abs(i - (n - 1) / 2) * 0.035 // from the middle outwards
  return (
    <>
      {!still && (
        <div className="pointer-events-none fixed inset-0 z-[150] flex" aria-hidden>
          {Array.from({ length: n }, (_, i) => (
            <motion.div
              key={i}
              className="slat -mr-px h-full flex-1"
              style={{ transformPerspective: 900 }}
              initial={{ rotateY: 0 }}
              animate={{ rotateY: 90, transition: { duration: 0.65, ease, delay: 0.12 + at(i) } }}
              exit={{ rotateY: [-90, 0], transition: { duration: 0.5, ease, delay: at(i) } }}
            />
          ))}
          <motion.span
            className="serif absolute inset-0 grid place-items-center text-6xl italic text-[#f2efe9] md:text-8xl"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0, transition: { duration: 0.2, delay: 0.12 } }}
            exit={{ opacity: [0, 0, 1], transition: { duration: 0.62, times: [0, 0.6, 1] } }}
          >
            {label}
          </motion.span>
        </div>
      )}
      {/* opacity only — a transform here would break GSAP pinning (position: fixed) */}
      <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.4, delay: still ? 0 : 0.1 } }} exit={{ opacity: 0, transition: { duration: 0.2, delay: still ? 0 : 0.5 } }}>
        {children}
      </motion.main>
    </>
  )
}
