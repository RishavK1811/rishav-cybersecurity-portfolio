import { motion, useReducedMotion } from 'framer-motion'

export interface BorderBeamProps {
  /** Duration of one full perimeter sweep in seconds */
  duration?: number
  className?: string
}

/**
 * Restrained 1px traveling light streak (crisp white / Signal Emerald) clipped
 * exclusively to the parent's border ring using CSS mask-composite.
 */
export function BorderBeam({ duration = 8, className = '' }: BorderBeamProps) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return null
  }

  return (
    <div
      className={`border-beam flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <motion.div
        className="h-[1800px] w-[1800px] shrink-0 will-change-transform"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg 318deg, rgba(16, 185, 129, 0.22) 330deg, rgba(52, 211, 153, 0.72) 344deg, rgba(255, 255, 255, 0.88) 352deg, rgba(52, 211, 153, 0.32) 357deg, transparent 360deg)',
        }}
        animate={{ rotate: 360 }}
        transition={{
          repeat: Infinity,
          duration,
          ease: 'linear',
        }}
      />
    </div>
  )
}
