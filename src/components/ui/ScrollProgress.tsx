import { motion, useScroll, useSpring } from 'framer-motion'

/** Ultra-thin 2px Signal Emerald scroll-progress indicator pinned to the top edge. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  })

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 z-[60] h-[2px] origin-left pointer-events-none bg-gradient-to-r from-[#10B981] via-[#34D399] to-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.65)]"
      style={{ scaleX }}
      aria-hidden="true"
    />
  )
}
