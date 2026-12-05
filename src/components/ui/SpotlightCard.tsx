import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from 'framer-motion'
import { useEffect, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react'

type SpotlightElement = 'div' | 'article' | 'aside' | 'section'

export interface SpotlightCardProps extends HTMLAttributes<HTMLElement> {
  as?: SpotlightElement
  children: ReactNode
  spotlightColor?: string
}

/**
 * Elevated obsidian card surface with a 1px hairline border and a GPU-accelerated
 * radial spotlight glow on hover (disabled on touch devices and reduced motion).
 */
export function SpotlightCard({
  as = 'div',
  children,
  className = '',
  spotlightColor = 'rgba(16, 185, 129, 0.11)',
  onMouseMove,
  ...rest
}: SpotlightCardProps) {
  const prefersReducedMotion = useReducedMotion()
  const [canHover, setCanHover] = useState(false)
  const mouseX = useMotionValue(-999)
  const mouseY = useMotionValue(-999)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setCanHover(mq.matches)
    sync()
    mq.addEventListener?.('change', sync)
    return () => mq.removeEventListener?.('change', sync)
  }, [])

  const spotlightEnabled = canHover && !prefersReducedMotion

  const spotlightBackground = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, rgba(255, 255, 255, 0.03) 45%, transparent 75%)`

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (spotlightEnabled) {
      const rect = event.currentTarget.getBoundingClientRect()
      mouseX.set(event.clientX - rect.left)
      mouseY.set(event.clientY - rect.top)
    }
    onMouseMove?.(event)
  }

  const Tag = as

  return (
    <Tag
      className={`spotlight-card group/spotlight relative overflow-hidden ${className}`}
      onMouseMove={handleMouseMove}
      {...rest}
    >
      {spotlightEnabled && (
        <motion.div
          className="spotlight-glow pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
          style={{ background: spotlightBackground }}
          aria-hidden="true"
        />
      )}
      {children}
    </Tag>
  )
}
