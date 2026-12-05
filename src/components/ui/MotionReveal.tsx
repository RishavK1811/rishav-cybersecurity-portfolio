import { motion, useReducedMotion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'

export interface MotionRevealProps {
  children: ReactNode
  className?: string
  delay?: number
  yOffset?: number
  amount?: number | 'some' | 'all'
}

/**
 * Spring-based scroll reveal with subtle upward translation and blur-to-sharp entrance.
 */
export function MotionReveal({
  children,
  className = '',
  delay = 0,
  yOffset = 16,
  amount = 0.15,
}: MotionRevealProps) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: yOffset, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount }}
      transition={{
        type: 'spring',
        stiffness: 220,
        damping: 26,
        mass: 0.9,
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
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
}

const staggerItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
    filter: 'blur(5px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      type: 'spring',
      stiffness: 230,
      damping: 26,
      mass: 0.85,
    },
  },
}

export interface MotionStaggerProps {
  children: ReactNode
  className?: string
  amount?: number | 'some' | 'all'
}

/** Staggered scroll-reveal container for card grids and lists. */
export function MotionStagger({ children, className = '', amount = 0.15 }: MotionStaggerProps) {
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

/** Child item paired with MotionStagger for sequenced spring entrances. */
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
