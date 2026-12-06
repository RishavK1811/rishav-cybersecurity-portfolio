import { ArrowUp, Code2, Command, ContactRound, Mail, type LucideIcon } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import {
  configuredProfileLinks,
  homeHashHref,
  navItems,
  profile,
  type ProfileLink,
} from '../data/portfolio'
import { getCommandShortcutLabel } from './CommandPalette'

type FooterProps = {
  compact?: boolean
  onOpenCommandPalette?: () => void
}

export function Footer({ compact = false, onOpenCommandPalette }: FooterProps) {
  const location = useLocation()
  const socialIcons: Record<ProfileLink['kind'], LucideIcon> = {
    github: Code2,
    linkedin: ContactRound,
    email: Mail,
  }
  const socialLinks = configuredProfileLinks()
  const shortcutLabel = getCommandShortcutLabel()

  return (
    <footer className={`site-footer border-t border-white/[0.08] bg-[#05070A]/92 pb-28 ${compact ? 'footer-compact' : ''}`}>
      <div className="container">
        <div className="footer-head">
          <Link className="brand" to="/" aria-label="Rishav home">
            <span>{profile.shortName}</span>
          </Link>
          <p>{profile.academicStatus} exploring cybersecurity, network security, and software development.</p>
          <Link className="back-to-top" to={homeHashHref(location.pathname, '#main-content')}>
            Back to top <ArrowUp aria-hidden="true" size={16} />
          </Link>
        </div>

        {!compact && (
          <div className="footer-navigation flex flex-wrap gap-x-6 gap-y-4">
            {navItems.map((item) => (
              <Link to={homeHashHref(location.pathname, item.href)} key={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
        )}

        <div className="footer-bottom flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="footer-copyright">
              <span>© {new Date().getFullYear()} {profile.name}. Built with care.</span>
            </div>

            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#64748B] hover:text-[#CBD5E1] transition-colors cursor-pointer"
                aria-label={`Open command palette (${shortcutLabel})`}
              >
                <Command size={11} className="text-[#10B981]" aria-hidden="true" />
                <span>
                  Press <kbd className="px-1.5 py-0.5 rounded border border-white/[0.1] bg-white/[0.03] text-[#CBD5E1]">{shortcutLabel}</kbd> for quick actions
                </span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
            {/* Availability Status Badge */}
            <div
              className="footer-status-badge"
              role="status"
              aria-label="Open to SOC and Cybersecurity Internships in Patna, India"
            >
              <span className="footer-status-dot" aria-hidden="true" />
              <span className="footer-status-text">
                Open to SOC &amp; Cybersecurity Internships · Patna, IN
              </span>
            </div>

            {socialLinks.length > 0 && (
              <div className="footer-socials flex items-center gap-2">
                {socialLinks.map(({ label, url, kind, opensInNewTab }) => {
                  const Icon = socialIcons[kind]
                  return (
                    <a
                      key={label}
                      href={url}
                      target={opensInNewTab ? '_blank' : undefined}
                      rel={opensInNewTab ? 'noreferrer' : undefined}
                      aria-label={label}
                      className="rounded-lg"
                    >
                      <Icon aria-hidden="true" size={17} />
                    </a>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}
