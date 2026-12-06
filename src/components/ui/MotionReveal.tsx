import { motion, useReducedMotion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'

export interface MotionRevealProps {
  children: ReactNode
  className?: string
  delay?: number
  yOffset?: number
  amount?: number | 'some' | 'all'
}

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const

/**
 * GPU-composited scroll reveal animating only opacity and translateY (zero filter blur).
 */
export function MotionReveal({
  children,
  className = '',
  delay = 0,
  yOffset = 10,
  amount = 0.08,
}: MotionRevealProps) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{
        duration: 0.28,
        ease: REVEAL_EASE,
        delay,
      }}
    >
      {children}
    </motion.div>
  )
}

const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
}

const staggerItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.26,
      ease: REVEAL_EASE,
    },
  },
}

export interface MotionStaggerProps {
  children: ReactNode
  className?: string
  amount?: number | 'some' | 'all'
}

/** Staggered scroll-reveal container for card grids and lists. */
export function MotionStagger({ children, className = '', amount = 0.08 }: MotionStaggerProps) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      variants={staggerContainerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
    >
      {children}
    </motion.div>
  )
}

/** Child item paired with MotionStagger for sequenced GPU-composited entrances. */
export function MotionStaggerItem({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div className={className} variants={staggerItemVariants}>
      {children}
    </motion.div>
  )
}
