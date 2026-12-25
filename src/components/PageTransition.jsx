import { motion } from 'framer-motion'

const ease = [0.7, 0, 0.2, 1]

// Two-panel curtain that sweeps across on every route change.
export default function PageTransition({ children, label }) {
  return (
    <>
      <motion.div
        className="pointer-events-none fixed inset-0 z-[150] origin-bottom bg-accent"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.8, ease, delay: 0.1 } }}
        exit={{ scaleY: 1, transition: { duration: 0.6, ease } }}
        style={{ originY: 0 }}
      />
      <motion.div
        className="pointer-events-none fixed inset-0 z-[151] flex items-center justify-center bg-[#0b0b0f]"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.8, ease } }}
        exit={{ scaleY: 1, transition: { duration: 0.6, ease, delay: 0.1 } }}
        style={{ originY: 0 }}
      >
        <motion.span
          initial={{ opacity: 1 }}
          animate={{ opacity: 0, transition: { duration: 0.2 } }}
          className="serif text-5xl italic text-[#f2efe9]"
        >
          {label}
        </motion.span>
      </motion.div>
      {/* opacity only — a transform here would break GSAP pinning (position: fixed) */}
      <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.6, delay: 0.3 } }} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
        {children}
      </motion.main>
    </>
  )
}
