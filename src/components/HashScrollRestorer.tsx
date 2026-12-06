import { useEffect, useRef } from 'react'
import { useLocation, type Location } from 'react-router-dom'

const MAX_SETTLE_PASSES = 4

/** Keeps client-side route changes and in-page destinations predictable and accurate. */
export function HashScrollRestorer({ location: customLocation }: { location?: Location } = {}) {
  const routerLocation = useLocation()
  const { hash, key, pathname } = customLocation ?? routerLocation
  const prevPathnameRef = useRef(pathname)
  const isInitialMountRef = useRef(true)

  useEffect(() => {
    const isInitialMount = isInitialMountRef.current
    isInitialMountRef.current = false

    const isSamePage = prevPathnameRef.current === pathname
    prevPathnameRef.current = pathname

    // On initial mount at "/", avoid forced scroll calls when no hash is targeted
    if (isInitialMount && !hash) {
      return
    }

    let frameId = 0
    let retryTimer: number | undefined
    let fallbackTimer: number | undefined
    let settlePasses = 0
    let lookupAttempts = 0

    const getScrollPaddingTop = (): number => {
      const parsed = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
      return Number.isFinite(parsed) ? parsed : 92
    }

    const needsAdjustment = (target: HTMLElement): boolean => {
      const rect = target.getBoundingClientRect()
      const paddingTop = getScrollPaddingTop()
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4

      if (rect.top > paddingTop + 28) {
        return !atBottom
      }
      if (rect.top < paddingTop - 28) {
        return window.scrollY > 4
      }
      return false
    }

    const cleanupListeners = () => {
      window.removeEventListener('scrollend', handleScrollEnd)
      if (fallbackTimer) {
        window.clearTimeout(fallbackTimer)
        fallbackTimer = undefined
      }
    }

    let activeTarget: HTMLElement | null = null
    let activeBehavior: ScrollBehavior = 'auto'

    const handleScrollEnd = () => {
      cleanupListeners()
      if (!activeTarget || settlePasses >= MAX_SETTLE_PASSES) return

      if (needsAdjustment(activeTarget)) {
        settlePasses += 1
        triggerScroll(activeTarget, activeBehavior)
      }
    }

    const triggerScroll = (target: HTMLElement, behavior: ScrollBehavior) => {
      cleanupListeners()
      activeTarget = target
      activeBehavior = behavior

      const startY = window.scrollY
      target.scrollIntoView({ block: 'start', behavior })

      if (behavior === 'auto') {
        fallbackTimer = window.setTimeout(() => {
          if (!activeTarget || settlePasses >= MAX_SETTLE_PASSES) return
          if (needsAdjustment(activeTarget)) {
            settlePasses += 1
            triggerScroll(activeTarget, 'auto')
          }
        }, 60)
      } else {
        window.addEventListener('scrollend', handleScrollEnd, { once: true })
        // Fallback in case browser skips scrollend when already near target or during rapid layout changes
        fallbackTimer = window.setTimeout(() => {
          if (window.scrollY === startY && activeTarget && !needsAdjustment(activeTarget)) {
            cleanupListeners()
            return
          }
          handleScrollEnd()
        }, 900)
      }
    }

    const scrollNow = () => {
      if (!hash) {
        cleanupListeners()
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
        return
      }

      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (!target) {
        if (lookupAttempts < 5) {
          lookupAttempts += 1
          retryTimer = window.setTimeout(scrollNow, 50)
        }
        return
      }

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const behavior: ScrollBehavior = isSamePage && !prefersReducedMotion ? 'smooth' : 'auto'
      triggerScroll(target, behavior)
    }

    frameId = window.requestAnimationFrame(scrollNow)

    return () => {
      window.cancelAnimationFrame(frameId)
      if (retryTimer) window.clearTimeout(retryTimer)
      cleanupListeners()
    }
  }, [hash, key, pathname])

  return null
}
