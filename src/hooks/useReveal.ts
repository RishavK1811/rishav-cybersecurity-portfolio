import { useEffect, useRef, useState } from 'react'

export interface RevealOptions {
  threshold?: number
  rootMargin?: string
  once?: boolean
}

export function useReveal<T extends HTMLElement = HTMLElement>(
  thresholdOrOptions: number | RevealOptions = 0.08
) {
  const ref = useRef<T | null>(null)

  const options: RevealOptions =
    typeof thresholdOrOptions === 'number'
      ? { threshold: thresholdOrOptions, rootMargin: '0px 0px -30px 0px' }
      : {
          threshold: thresholdOrOptions.threshold ?? 0.08,
          rootMargin: thresholdOrOptions.rootMargin ?? '0px 0px -30px 0px',
          once: thresholdOrOptions.once ?? true,
        }

  const [revealed, setRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches) {
      setRevealed(true)
      return
    }

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setRevealed(true)
      }
    }

    mq.addEventListener?.('change', handleMotionChange)

    const node = ref.current
    if (!node) {
      return () => {
        mq.removeEventListener?.('change', handleMotionChange)
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true)
          if (options.once !== false) {
            observer.disconnect()
          }
        } else if (options.once === false) {
          setRevealed(false)
        }
      },
      {
        threshold: options.threshold,
        rootMargin: options.rootMargin,
      }
    )

    observer.observe(node)

    return () => {
      observer.disconnect()
      mq.removeEventListener?.('change', handleMotionChange)
    }
  }, [options.threshold, options.rootMargin, options.once])

  return { ref, revealed }
}
