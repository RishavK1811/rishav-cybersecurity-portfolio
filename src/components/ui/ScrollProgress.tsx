import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { MOBILE_OR_COARSE_QUERY, useMediaQuery } from '../../hooks/useMediaQuery'

function SpringScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  })

  return (
    <motion.div
      className="scroll-progress-bar fixed top-0 left-0 right-0 z-[60] h-[2px] origin-left pointer-events-none bg-gradient-to-r from-[#10B981] via-[#34D399] to-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.65)]"
      style={{ scaleX }}
      aria-hidden="true"
    />
  )
}

function DirectScrollProgress() {
  const { scrollYProgress } = useScroll()

  return (
    <motion.div
      className="scroll-progress-bar fixed top-0 left-0 right-0 z-[60] h-[2px] origin-left pointer-events-none bg-gradient-to-r from-[#10B981] via-[#34D399] to-[#10B981]"
      style={{ scaleX: scrollYProgress }}
      aria-hidden="true"
    />
  )
}

/** Ultra-thin 2px Signal Emerald scroll-progress indicator pinned to the top edge. */
export function ScrollProgress() {
  const prefersReducedMotion = useReducedMotion()
  const isMobileOrCoarse = useMediaQuery(MOBILE_OR_COARSE_QUERY)

  if (prefersReducedMotion) {
    return null
  }

  return isMobileOrCoarse ? <DirectScrollProgress /> : <SpringScrollProgress />
}
