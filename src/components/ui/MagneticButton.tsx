import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'

export interface MagneticButtonProps {
  children: ReactNode
  className?: string
  /** Max pixel offset toward cursor on hover (default: 5px) */
  strength?: number
  disabled?: boolean
}

/**
 * Lightweight spring-based magnetic hover wrapper.
 * Applies a subtle 4-6px pull toward the cursor on fine-pointer desktop devices;
 * automatically disabled on touch devices and when reduced motion is preferred.
 */
export function MagneticButton({
  children,
  className = '',
  strength = 5,
  disabled = false,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const [canHover, setCanHover] = useState(false)

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const springX = useSpring(rawX, { stiffness: 300, damping: 22, mass: 0.45 })
  const springY = useSpring(rawY, { stiffness: 300, damping: 22, mass: 0.45 })

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setCanHover(mq.matches)
    sync()
    mq.addEventListener?.('change', sync)
    return () => mq.removeEventListener?.('change', sync)
  }, [])

  const isEnabled = canHover && !prefersReducedMotion && !disabled

  useEffect(() => {
    if (!isEnabled) {
      rawX.set(0)
      rawY.set(0)
    }
  }, [isEnabled, rawX, rawY])

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!isEnabled || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const normX = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)))
    const normY = Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)))

    rawX.set(normX * strength)
    rawY.set(normY * strength)
  }

  const handleMouseLeave = () => {
    rawX.set(0)
    rawY.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className={`inline-flex ${className}`}
      style={isEnabled ? { x: springX, y: springY } : undefined}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.div>
  )
}
