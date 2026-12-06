import { motion } from 'framer-motion'
import { FileDown, Menu, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { homeHashHref, navItems, profile } from '../data/portfolio'
import { MOBILE_OR_COARSE_QUERY, useMediaQuery } from '../hooks/useMediaQuery'
import { getCommandShortcutLabel } from './CommandPalette'

export interface NavigationProps {
  onOpenCommandPalette?: () => void
}

export function Navigation({ onOpenCommandPalette }: NavigationProps = {}) {
  const [open, setOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 12 : false
  )
  const [activeSection, setActiveSection] = useState<string>('')
  const menuToggleRef = useRef<HTMLButtonElement>(null)
  const menuPanelRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const isMobileOrCoarse = useMediaQuery(MOBILE_OR_COARSE_QUERY)

  const resumeUrl = profile.resumePath
  const hasResume = Boolean(resumeUrl)

  const returnFocusToToggle = () => {
    menuToggleRef.current?.focus({ preventScroll: true })
  }

  const dismissMenu = () => {
    setOpen(false)
    window.requestAnimationFrame(returnFocusToToggle)
  }

  const closeMenuForNavigation = () => {
    setOpen(false)
  }

  // Smooth 60/120fps Scrolled-State Tracker
  useEffect(() => {
    let ticking = false

    const updateScrollState = () => {
      setIsScrolled(window.scrollY > 12)
      ticking = false
    }

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollState)
        ticking = true
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    updateScrollState()

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [location.pathname])

  // Active Section Scroll-Spy via IntersectionObserver & Scroll Boundaries
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection('')
      return
    }

    const sectionIds = navItems.map((item) => item.href.replace('#', ''))
    const visibleMap = new Map<string, number>()

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleMap.set(entry.target.id, entry.intersectionRatio)
          } else {
            visibleMap.delete(entry.target.id)
          }
        })

        if (visibleMap.size > 0) {
          let bestId = ''
          let maxRatio = -1
          for (const [id, ratio] of visibleMap.entries()) {
            if (ratio > maxRatio) {
              maxRatio = ratio
              bestId = id
            }
          }
          if (bestId) {
            setActiveSection(`#${bestId}`)
          }
        }
      },
      {
        rootMargin: '-80px 0px -40% 0px',
        threshold: [0.15, 0.5],
      }
    )

    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    let boundaryRaf = 0
    const updateScrollBoundaries = () => {
      boundaryRaf = 0
      const scrollY = window.scrollY
      if (scrollY < 180) {
        setActiveSection('')
        return
      }
      const doc = document.documentElement
      if (window.innerHeight + scrollY >= doc.scrollHeight - 60) {
        setActiveSection('#contact')
      }
    }

    const handleScrollBoundaries = () => {
      if (!boundaryRaf) {
        boundaryRaf = window.requestAnimationFrame(updateScrollBoundaries)
      }
    }

    window.addEventListener('scroll', handleScrollBoundaries, { passive: true })
    updateScrollBoundaries()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScrollBoundaries)
      if (boundaryRaf) {
        window.cancelAnimationFrame(boundaryRaf)
      }
    }
  }, [location.pathname])

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        dismissMenu()
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (
        menuPanelRef.current &&
        !menuPanelRef.current.contains(target) &&
        menuToggleRef.current &&
        !menuToggleRef.current.contains(target)
      ) {
        dismissMenu()
      }
    }

    const handleResize = () => {
      if (window.innerWidth > 800) {
        setOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('resize', handleResize)
    }
  }, [open])

  // Resume / CV Button (downloads file or jumps to #contact)
  const resumeButton = hasResume ? (
    <a
      className="button button-small nav-resume-btn"
      href={resumeUrl}
      download="Rishav_Kumar_CV.pdf"
      onClick={closeMenuForNavigation}
      aria-label="Download Resume / CV"
    >
      <FileDown aria-hidden="true" size={14} />
      <span>Resume / CV</span>
    </a>
  ) : (
    <Link
      className="button button-small nav-resume-btn"
      to={homeHashHref(location.pathname, '#contact')}
      onClick={closeMenuForNavigation}
      aria-label="Request Resume / CV"
    >
      <FileDown aria-hidden="true" size={14} />
      <span>Resume / CV</span>
    </Link>
  )

  const hasSolidHeader = isScrolled || open

  return (
    <>
      <header
        className={`site-header z-50 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-out ${
          hasSolidHeader
            ? 'is-scrolled bg-[#05070A]/92 backdrop-blur-xl border-white/[0.11] shadow-[0_12px_36px_rgba(0,0,0,0.72)]'
            : 'bg-[#05070A]/85 backdrop-blur-xl border-white/[0.08] shadow-none'
        }`}
      >
        <nav className="nav container" aria-label="Primary navigation">
          <div className="brand-wrapper flex items-center gap-3">
            <Link className="brand" to="/" onClick={closeMenuForNavigation} aria-label="Rishav home">
              <span>{profile.shortName}</span>
            </Link>
            {profile.statusMessage && (
              <div className="nav-status-pill" aria-hidden="true">
                <span className="nav-status-dot" />
                <span>{profile.statusMessage}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Open command palette"
                title={`Open Command Palette (${getCommandShortcutLabel()})`}
                className="cmd-trigger-mobile inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/[0.08] bg-[#0B0F16] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-white/20 transition-colors cursor-pointer"
              >
                <Search size={17} aria-hidden="true" />
              </button>
            )}

            <button
              className="menu-toggle"
              type="button"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={open}
              aria-controls="main-navigation"
              onClick={() => setOpen((current) => !current)}
              ref={menuToggleRef}
            >
              {open ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
            </button>
          </div>

          <div id="main-navigation" ref={menuPanelRef} className={`nav-panel ${open ? 'is-open' : ''}`}>
            <div className="nav-links flex items-center">
              {navItems.map((item) => {
                const isActive = location.pathname === '/' && activeSection === item.href
                return (
                  <Link
                    key={item.href}
                    to={homeHashHref(location.pathname, item.href)}
                    onClick={closeMenuForNavigation}
                    className={`relative ${isActive ? 'is-active' : ''}`}
                    aria-current={isActive ? 'location' : undefined}
                  >
                    {isActive && !isMobileOrCoarse && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="nav-active-pill"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                )
              })}
            </div>

            <div className="nav-right-actions flex items-center gap-2.5">
              {onOpenCommandPalette && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenuForNavigation()
                    onOpenCommandPalette()
                  }}
                  aria-label="Open command palette"
                  title={`Quick Actions (${getCommandShortcutLabel()})`}
                  className="cmd-trigger-desktop inline-flex items-center gap-2 h-9 px-2.5 rounded-lg border border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.07] hover:border-white/[0.18] text-[#94A3B8] hover:text-[#F8FAFC] font-mono text-[11px] transition-colors cursor-pointer"
                >
                  <Search size={13} className="text-[#10B981]" aria-hidden="true" />
                  <kbd className="font-mono text-[10.5px] text-[#CBD5E1]">
                    {getCommandShortcutLabel()}
                  </kbd>
                </button>
              )}

              {/* Compact, prominent Resume / CV Action */}
              {resumeButton}
            </div>
          </div>
        </nav>
      </header>

      {/* Persistent mobile backdrop outside header stacking/backdrop root */}
      <div
        className={`nav-backdrop ${open ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={dismissMenu}
      />
    </>
  )
}
