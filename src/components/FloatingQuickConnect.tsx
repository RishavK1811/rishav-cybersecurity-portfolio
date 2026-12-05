import { Mail } from 'lucide-react'
import type { MouseEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { homeHashHref } from '../data/portfolio'

export function FloatingQuickConnect() {
  const location = useLocation()
  const contactHref = homeHashHref(location.pathname, '#contact')

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (location.pathname === '/') {
      const el = document.getElementById('contact')
      if (el) {
        e.preventDefault()
        const yOffset = -80
        const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
        window.scrollTo({ top: y, behavior: 'smooth' })
      }
    }
  }

  return (
    <aside className="fab-container" aria-label="Quick Connect Recruiter Action">
      <Link
        to={contactHref}
        onClick={handleClick}
        className="fab-button"
        title="Quick Connect — Jump to Contact Section"
        aria-label="Quick Connect — Jump to Contact Section"
      >
        <span className="fab-pulse-ring" aria-hidden="true" />
        <span className="fab-pulse-beacon" aria-hidden="true" />
        <Mail className="fab-icon" size={16} aria-hidden="true" />
        <span className="fab-text">Quick Connect</span>
      </Link>
    </aside>
  )
}
