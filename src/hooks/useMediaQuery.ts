import { useEffect, useState } from 'react'

export const MOBILE_OR_COARSE_QUERY = '(max-width: 768px), (hover: none) and (pointer: coarse)'
export const DESKTOP_FINE_QUERY = '(min-width: 1024px) and (hover: hover) and (pointer: fine)'

/** Subscribes to a CSS media query safely in client environments. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia(query)
    const sync = () => setMatches(mq.matches)
    sync()
    mq.addEventListener?.('change', sync)
    return () => mq.removeEventListener?.('change', sync)
  }, [query])

  return matches
}
