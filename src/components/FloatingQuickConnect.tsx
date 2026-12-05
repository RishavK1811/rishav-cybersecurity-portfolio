import { AnimatePresence, motion } from 'framer-motion'
import { Command, Copy, Mail, Send, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { profile } from '../data/portfolio'
import { getCommandShortcutLabel } from './CommandPalette'
import { copyToClipboard, useToast } from './ui/Toast'

export interface FloatingQuickConnectProps {
  onOpenCommandPalette?: () => void
}

export function FloatingQuickConnect({ onOpenCommandPalette }: FloatingQuickConnectProps = {}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const containerRef = useRef<HTMLElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const { showToast } = useToast()

  useEffect(() => {
    if (!menuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node | null)) {
        setMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [menuOpen])

  const jumpToContact = () => {
    setMenuOpen(false)
    if (location.pathname !== '/') {
      navigate('/#contact')
      return
    }
    const el = document.getElementById('contact')
    if (el) {
      const yOffset = -80
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
      window.scrollTo({ top: y, behavior: 'smooth' })
      window.setTimeout(() => {
        document.getElementById('contact-name')?.focus({ preventScroll: true })
      }, 350)
    }
  }

  const handleCopy = async (label: string, value: string, detail: string) => {
    setMenuOpen(false)
    const copied = await copyToClipboard(value)
    showToast(
      copied
        ? { message: `${label} copied`, detail }
        : { message: `Could not copy ${label}` }
    )
  }

  return (
    <aside
      ref={containerRef}
      className="fab-container"
      aria-label="Quick Connect Recruiter Action"
    >
      <div className="relative flex flex-col items-end">
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 6 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              role="menu"
              aria-label="Quick Connect options"
              className="pointer-events-auto mb-2.5 w-[236px] origin-bottom-right rounded-xl border border-white/[0.12] bg-[#0B0F16]/95 backdrop-blur-xl p-1.5 shadow-[0_22px_50px_-10px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.06)]"
            >
              <button
                type="button"
                role="menuitem"
                onClick={jumpToContact}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs font-medium text-[#F8FAFC] hover:bg-emerald-500/[0.12] hover:text-[#6EE7B7] transition-colors cursor-pointer"
              >
                <Send size={13.5} className="text-[#10B981] shrink-0" aria-hidden="true" />
                <span>Send Message</span>
              </button>

              {profile.email ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleCopy('Email', profile.email, profile.email)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs font-medium text-[#CBD5E1] hover:bg-white/[0.06] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                >
                  <Copy size={13.5} className="text-[#10B981] shrink-0" aria-hidden="true" />
                  <span>Copy Email Address</span>
                </button>
              ) : (
                <>
                  {profile.linkedin && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        void handleCopy('LinkedIn URL', profile.linkedin, 'Copied to clipboard')
                      }
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs font-medium text-[#CBD5E1] hover:bg-white/[0.06] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      <Copy size={13.5} className="text-[#10B981] shrink-0" aria-hidden="true" />
                      <span>Copy LinkedIn URL</span>
                    </button>
                  )}
                  {profile.github && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        void handleCopy('GitHub URL', profile.github, 'Copied to clipboard')
                      }
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs font-medium text-[#CBD5E1] hover:bg-white/[0.06] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      <Copy size={13.5} className="text-[#10B981] shrink-0" aria-hidden="true" />
                      <span>Copy GitHub URL</span>
                    </button>
                  )}
                </>
              )}

              {onOpenCommandPalette && (
                <>
                  <div className="my-1 h-px bg-white/[0.07]" aria-hidden="true" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      onOpenCommandPalette()
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs font-medium text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Command size={13} className="text-[#10B981] shrink-0" aria-hidden="true" />
                      <span>Command Palette</span>
                    </span>
                    <kbd className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/[0.08] font-mono text-[10px] text-[#CBD5E1]">
                      {getCommandShortcutLabel()}
                    </kbd>
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className={`fab-button ${menuOpen ? 'is-open' : ''}`}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          title="Quick Connect — Contact & Quick Actions"
          aria-label="Quick Connect — Contact & Quick Actions"
        >
          <span className="fab-pulse-ring" aria-hidden="true" />
          <span className="fab-pulse-beacon" aria-hidden="true" />
          {menuOpen ? (
            <X className="fab-icon" size={16} aria-hidden="true" />
          ) : (
            <Mail className="fab-icon" size={16} aria-hidden="true" />
          )}
          <span className="fab-text">Quick Connect</span>
        </button>
      </div>
    </aside>
  )
}
