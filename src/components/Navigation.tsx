import { FileDown, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { homeHashHref, navItems, profile } from '../data/portfolio'

export function Navigation() {
  const [open, setOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 12 : false
  )
  const [activeSection, setActiveSection] = useState<string>('')
  const menuToggleRef = useRef<HTMLButtonElement>(null)
  const menuPanelRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const location = useLocation()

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

  // Smooth 60/120fps Scroll Progress & Scrolled-State Tracker
  useEffect(() => {
    let ticking = false

    const updateScrollState = () => {
      setIsScrolled(window.scrollY > 12)
      const el = progressRef.current
      if (el) {
        const doc = document.documentElement
        const scrollHeight = doc.scrollHeight - window.innerHeight
        const progress = scrollHeight > 0 ? Math.min(Math.max(window.scrollY / scrollHeight, 0), 1) : 0
        el.style.transform = `scaleX(${progress})`
      }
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
        threshold: [0.1, 0.25, 0.5, 0.75],
      }
    )

    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    const handleScrollBoundaries = () => {
      const doc = document.documentElement
      // If at very bottom of document, activate contact section
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 60) {
        setActiveSection('#contact')
      } else if (window.scrollY < 180) {
        // At hero / very top, clear active section
        setActiveSection('')
      }
    }

    window.addEventListener('scroll', handleScrollBoundaries, { passive: true })
    handleScrollBoundaries()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScrollBoundaries)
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
            ? 'is-scrolled bg-[#070a0f]/95 backdrop-blur-lg border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.65)]'
            : 'bg-[#070a0f]/80 backdrop-blur-md border-white/[0.06] shadow-none'
        }`}
      >
        {/* 2px glowing cyber scroll-progress indicator */}
        <div
          ref={progressRef}
          className="scroll-progress-bar"
          role="progressbar"
          aria-label="Page scroll progress"
          aria-valuemin={0}
          aria-valuemax={100}
        />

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

          <div id="main-navigation" ref={menuPanelRef} className={`nav-panel ${open ? 'is-open' : ''}`}>
            <div className="nav-links flex items-center">
              {navItems.map((item) => {
                const isActive = location.pathname === '/' && activeSection === item.href
                return (
                  <Link
                    key={item.href}
                    to={homeHashHref(location.pathname, item.href)}
                    onClick={closeMenuForNavigation}
                    className={isActive ? 'is-active' : ''}
                    aria-current={isActive ? 'location' : undefined}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </div>

            {/* Compact, prominent Resume / CV Action */}
            {resumeButton}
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
