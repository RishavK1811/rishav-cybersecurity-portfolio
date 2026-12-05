import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  Code2,
  Compass,
  ContactRound,
  Copy,
  CornerDownLeft,
  FileDown,
  FolderGit2,
  Home,
  Mail,
  Search,
  Shield,
  Terminal as TerminalIcon,
  User,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { profile, publishedProjects } from '../data/portfolio'
import { copyToClipboard, useToast } from './ui/Toast'

export type CommandGroup = 'Navigation' | 'Quick Actions' | 'Projects'

export interface CommandItem {
  id: string
  group: CommandGroup
  label: string
  subtitle?: string
  keywords: string
  icon: LucideIcon
  shortcutHint?: string
  perform: () => void | Promise<void>
}

export interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const GROUP_ORDER: readonly CommandGroup[] = ['Navigation', 'Quick Actions', 'Projects']

export function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)
}

export function getCommandShortcutLabel(): string {
  return isMacPlatform() ? '⌘K' : 'Ctrl K'
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const navigate = useNavigate()
  const location = useLocation()
  const { showToast } = useToast()

  const dialogRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const closePalette = useCallback(() => {
    onOpenChange(false)
  }, [onOpenChange])

  const scrollToHomeSection = useCallback(
    (hash: string) => {
      closePalette()
      if (!hash) {
        if (location.pathname !== '/') {
          navigate('/')
        }
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        })
        return
      }

      if (location.pathname !== '/') {
        navigate(`/${hash}`)
        return
      }

      const id = hash.replace('#', '')
      const targetEl = document.getElementById(id)
      if (targetEl) {
        const yOffset = -80
        const top = targetEl.getBoundingClientRect().top + window.pageYOffset + yOffset
        window.scrollTo({ top, behavior: 'smooth' })
        if (id === 'contact') {
          window.setTimeout(() => {
            document.getElementById('contact-name')?.focus({ preventScroll: true })
          }, 350)
        }
      }
    },
    [closePalette, location.pathname, navigate]
  )

  const commands = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [
      {
        id: 'nav-home',
        group: 'Navigation',
        label: 'Home / Terminal',
        subtitle: 'Jump to asymmetric split hero & interactive workstation',
        keywords: 'home hero terminal top soc workstation',
        icon: Home,
        perform: () => scrollToHomeSection(''),
      },
      {
        id: 'nav-about',
        group: 'Navigation',
        label: 'About',
        subtitle: 'Defensive engineering methodology & BCA focus',
        keywords: 'about methodology approach education bca',
        icon: User,
        perform: () => scrollToHomeSection('#about'),
      },
      {
        id: 'nav-skills',
        group: 'Navigation',
        label: 'Skills',
        subtitle: 'Categorized cybersecurity & tooling matrix',
        keywords: 'skills arsenal matrix python wireshark linux soc',
        icon: Wrench,
        perform: () => scrollToHomeSection('#skills'),
      },
      {
        id: 'nav-projects',
        group: 'Navigation',
        label: 'Projects',
        subtitle: 'Published defensive utilities & proof',
        keywords: 'projects password checker python repository',
        icon: FolderGit2,
        perform: () => scrollToHomeSection('#projects'),
      },
      {
        id: 'nav-certifications',
        group: 'Navigation',
        label: 'Certifications',
        subtitle: 'Verified credentials & licenses',
        keywords: 'certifications google tryhackme nptel cisco',
        icon: Award,
        perform: () => scrollToHomeSection('#certifications'),
      },
      {
        id: 'nav-contact',
        group: 'Navigation',
        label: 'Contact',
        subtitle: 'Send direct Web3Forms inquiry or inspect channels',
        keywords: 'contact message form inquiry email',
        icon: Mail,
        perform: () => scrollToHomeSection('#contact'),
      },
    ]

    if (profile.resumePath) {
      items.push({
        id: 'action-resume',
        group: 'Quick Actions',
        label: 'Download Resume',
        subtitle: 'Save official CV PDF (Rishav_Kumar_CV.pdf)',
        keywords: 'resume cv pdf download',
        icon: FileDown,
        shortcutHint: 'PDF',
        perform: () => {
          closePalette()
          const anchor = document.createElement('a')
          anchor.href = profile.resumePath
          anchor.download = 'Rishav_Kumar_CV.pdf'
          document.body.appendChild(anchor)
          anchor.click()
          document.body.removeChild(anchor)
          showToast({
            message: 'Resume download started',
            detail: 'Rishav_Kumar_CV.pdf',
          })
        },
      })
    }

    if (profile.email) {
      items.push({
        id: 'action-copy-email',
        group: 'Quick Actions',
        label: 'Copy Email',
        subtitle: profile.email,
        keywords: 'copy email address mail',
        icon: Copy,
        shortcutHint: 'Copy',
        perform: async () => {
          closePalette()
          const copied = await copyToClipboard(profile.email)
          showToast(
            copied
              ? { message: 'Email copied to clipboard', detail: profile.email }
              : { message: 'Could not copy email' }
          )
        },
      })
    }

    if (profile.linkedin) {
      items.push({
        id: 'action-copy-linkedin',
        group: 'Quick Actions',
        label: 'Copy LinkedIn URL',
        subtitle: 'Copy direct LinkedIn profile link to clipboard',
        keywords: 'copy linkedin profile url social link',
        icon: Copy,
        shortcutHint: 'Copy',
        perform: async () => {
          closePalette()
          const copied = await copyToClipboard(profile.linkedin)
          showToast(
            copied
              ? { message: 'LinkedIn URL copied', detail: 'Copied to clipboard' }
              : { message: 'Could not copy LinkedIn URL' }
          )
        },
      })
    }

    if (profile.github) {
      items.push({
        id: 'action-copy-github',
        group: 'Quick Actions',
        label: 'Copy GitHub URL',
        subtitle: 'Copy GitHub profile link to clipboard',
        keywords: 'copy github profile url code',
        icon: Copy,
        shortcutHint: 'Copy',
        perform: async () => {
          closePalette()
          const copied = await copyToClipboard(profile.github)
          showToast(
            copied
              ? { message: 'GitHub URL copied', detail: 'Copied to clipboard' }
              : { message: 'Could not copy GitHub URL' }
          )
        },
      })
      items.push({
        id: 'action-open-github',
        group: 'Quick Actions',
        label: 'Open GitHub',
        subtitle: profile.github.replace(/^https?:\/\//, ''),
        keywords: 'github code source repositories open',
        icon: Code2,
        shortcutHint: 'External',
        perform: () => {
          closePalette()
          window.open(profile.github, '_blank', 'noreferrer')
        },
      })
    }

    if (profile.linkedin) {
      items.push({
        id: 'action-open-linkedin',
        group: 'Quick Actions',
        label: 'Open LinkedIn',
        subtitle: 'Connect on LinkedIn',
        keywords: 'linkedin network connect profile open',
        icon: ContactRound,
        shortcutHint: 'External',
        perform: () => {
          closePalette()
          window.open(profile.linkedin, '_blank', 'noreferrer')
        },
      })
    }

    for (const project of publishedProjects) {
      items.push({
        id: `project-${project.slug}`,
        group: 'Projects',
        label: project.title,
        subtitle: project.summary,
        keywords: `${project.title} ${project.category} ${project.tools.join(' ')} case study`,
        icon: Shield,
        shortcutHint: 'Case Study',
        perform: () => {
          closePalette()
          navigate(`/projects/${project.slug}`)
        },
      })
    }

    return items
  }, [closePalette, navigate, scrollToHomeSection, showToast])

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter((item) =>
      `${item.label} ${item.subtitle ?? ''} ${item.group} ${item.keywords}`
        .toLowerCase()
        .includes(q)
    )
  }, [commands, query])

  const groupedCommands = useMemo(() => {
    const groups: { group: CommandGroup; items: CommandItem[] }[] = []
    for (const groupName of GROUP_ORDER) {
      const items = filteredCommands.filter((item) => item.group === groupName)
      if (items.length > 0) {
        groups.push({ group: groupName, items })
      }
    }
    return groups
  }, [filteredCommands])

  // Flat list in display group order for deterministic keyboard indexing
  const flatCommands = useMemo(
    () => groupedCommands.flatMap((g) => g.items),
    [groupedCommands]
  )

  useEffect(() => {
    setActiveIndex(flatCommands.length > 0 ? 0 : -1)
  }, [query, open, flatCommands.length])

  // Global Cmd+K / Ctrl+K shortcut & Escape closer (respects external inputs)
  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        event.preventDefault()
        closePalette()
        return
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        const insidePalette = Boolean(
          open && dialogRef.current?.contains(event.target as Node | null)
        )
        if (isEditableElement(event.target) && !insidePalette) {
          return
        }

        event.preventDefault()
        onOpenChange(!open)
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [closePalette, onOpenChange, open])

  // Manage body scroll lock and focus restoration
  useEffect(() => {
    if (open) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      setQuery('')
      setActiveIndex(0)
      document.body.style.overflow = 'hidden'
      const frame = window.requestAnimationFrame(() => {
        inputRef.current?.focus()
      })
      return () => {
        window.cancelAnimationFrame(frame)
        document.body.style.overflow = ''
      }
    }

    document.body.style.overflow = ''
    if (previousFocusRef.current) {
      previousFocusRef.current.focus({ preventScroll: true })
      previousFocusRef.current = null
    }
  }, [open])

  const executeActive = useCallback(
    (index: number) => {
      const item = flatCommands[index]
      if (!item) return
      void item.perform()
    },
    [flatCommands]
  )

  const handlePaletteKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closePalette()
      return
    }

    if (flatCommands.length === 0) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const next = activeIndex < 0 ? 0 : (activeIndex + 1) % flatCommands.length
      setActiveIndex(next)
      itemRefs.current[flatCommands[next].id]?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      const next =
        activeIndex < 0
          ? flatCommands.length - 1
          : (activeIndex - 1 + flatCommands.length) % flatCommands.length
      setActiveIndex(next)
      itemRefs.current[flatCommands[next].id]?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'Enter') {
      event.preventDefault()
      executeActive(activeIndex >= 0 ? activeIndex : 0)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="command-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh] sm:pt-[14vh] bg-[#05070A]/75 backdrop-blur-sm"
          onClick={closePalette}
          role="presentation"
        >
          <motion.div
            ref={dialogRef}
            key="command-palette-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handlePaletteKeyDown}
            className="w-full max-w-[600px] overflow-hidden rounded-2xl border border-white/10 bg-[#0B0F16]/95 backdrop-blur-xl shadow-[0_28px_72px_-12px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.06)]"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.08]">
              <Search size={17} className="text-[#10B981] shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search sections, actions, projects..."
                aria-label="Search commands"
                aria-activedescendant={
                  activeIndex >= 0 && flatCommands[activeIndex]
                    ? `cmd-item-${flatCommands[activeIndex].id}`
                    : undefined
                }
                className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none font-sans"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search query"
                  className="p-1 rounded-md text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close command palette"
                className="px-2 py-0.5 rounded-md border border-white/[0.1] bg-white/[0.03] font-mono text-[10px] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-white/20 transition-colors cursor-pointer"
              >
                ESC
              </button>
            </div>

            {/* Command List */}
            <div
              className="max-h-[360px] overflow-y-auto p-2.5 space-y-3"
              role="listbox"
              aria-label="Available commands"
            >
              {groupedCommands.length > 0 ? (
                groupedCommands.map((section) => (
                  <div key={section.group}>
                    <div className="px-2.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.09em] text-[#64748B] flex items-center gap-2">
                      {section.group === 'Navigation' && <Compass size={11} aria-hidden="true" />}
                      {section.group === 'Quick Actions' && <TerminalIcon size={11} aria-hidden="true" />}
                      {section.group === 'Projects' && <Shield size={11} aria-hidden="true" />}
                      <span>{section.group}</span>
                    </div>
                    <div className="space-y-1">
                      {section.items.map((item) => {
                        const flatIdx = flatCommands.findIndex((c) => c.id === item.id)
                        const isSelected = flatIdx === activeIndex
                        const Icon = item.icon

                        return (
                          <button
                            key={item.id}
                            id={`cmd-item-${item.id}`}
                            ref={(el) => {
                              itemRefs.current[item.id] = el
                            }}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onMouseEnter={() => setActiveIndex(flatIdx)}
                            onClick={() => executeActive(flatIdx)}
                            className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer border ${
                              isSelected
                                ? 'bg-emerald-500/[0.12] border-emerald-500/35 text-[#F8FAFC]'
                                : 'bg-transparent border-transparent text-[#CBD5E1] hover:bg-white/[0.04]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-8 h-8 rounded-lg grid place-items-center shrink-0 border ${
                                  isSelected
                                    ? 'bg-emerald-500/15 border-emerald-500/40 text-[#34D399]'
                                    : 'bg-white/[0.03] border-white/[0.08] text-[#94A3B8]'
                                }`}
                              >
                                <Icon size={15} aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-[13.5px] font-medium truncate">
                                  {item.label}
                                </div>
                                {item.subtitle && (
                                  <div className="text-[11.5px] text-[#64748B] truncate">
                                    {item.subtitle}
                                  </div>
                                )}
                              </div>
                            </div>

                            {item.shortcutHint && (
                              <span
                                className={`shrink-0 px-2 py-0.5 rounded-md font-mono text-[10px] border ${
                                  isSelected
                                    ? 'border-emerald-500/35 bg-emerald-500/10 text-[#6EE7B7]'
                                    : 'border-white/[0.08] bg-white/[0.03] text-[#64748B]'
                                }`}
                              >
                                {item.shortcutHint}
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-10 px-4 text-center text-sm text-[#94A3B8]">
                  No commands matching <code className="font-mono text-[#6EE7B7]">"{query}"</code>
                </div>
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-white/[0.08] bg-[#070A10]/85 font-mono text-[10.5px] text-[#64748B]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/[0.08] text-[#CBD5E1]">
                    ↑↓
                  </kbd>
                  <span>Navigate</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/[0.08] text-[#CBD5E1]">
                    <CornerDownLeft size={10} className="inline" aria-hidden="true" />
                  </kbd>
                  <span>Select</span>
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/[0.08] text-[#CBD5E1]">
                  {getCommandShortcutLabel()}
                </kbd>
                <span>Toggle</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
