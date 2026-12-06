import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Maximize2, Minimize2, Terminal as TerminalIcon } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { Link } from 'react-router-dom'
import { profile, publishedProjects, skills, certifications } from '../data/portfolio'
import { MotionReveal } from './ui/MotionReveal'

interface TerminalLine {
  id: number
  type: 'input' | 'output' | 'error' | 'system' | 'link' | 'kv' | 'banner' | 'divider'
  content: string
  label?: string
  href?: string
  indent?: boolean
  panel?: boolean
  wideLabel?: boolean
}

const PROMPT = 'rishav@soc-workstation:~$ '
const MAX_HISTORY = 50
const BOOT_COMMAND = 'whoami'
const BOOT_PAUSE_MS = 350
const BOOT_CHAR_DELAY_MS = 65
const BOOT_SUBMIT_DELAY_MS = 120

const QUICK_COMMANDS = [
  'help',
  'whoami',
  'skills',
  'projects',
  'certs',
  'contact',
  'clear',
] as const

let lineIdCounter = 0
function nextId(): number {
  return ++lineIdCounter
}

function line(
  type: TerminalLine['type'],
  content: string,
  options?: Pick<TerminalLine, 'href' | 'indent' | 'panel' | 'label' | 'wideLabel'>
): TerminalLine {
  return { id: nextId(), type, content, ...options }
}

function kv(
  label: string,
  content: string,
  options?: Pick<TerminalLine, 'href' | 'panel' | 'wideLabel'>
): TerminalLine {
  return { id: nextId(), type: 'kv', label, content, ...options }
}

function divider(): TerminalLine {
  return { id: nextId(), type: 'divider', content: '' }
}

function lines(type: TerminalLine['type'], contents: string[]): TerminalLine[] {
  return contents.map((c) => line(type, c))
}

function cmdHelp(): TerminalLine[] {
  return [
    line('output', ''),
    line('system', 'Available defensive workstation commands:'),
    divider(),
    kv('help', 'List all available interactive commands', { wideLabel: true }),
    kv('whoami', "Display Rishav's cybersecurity analyst summary & focus", { wideLabel: true }),
    kv('skills', 'Display categorized security tools, protocols & skills', { wideLabel: true }),
    kv('projects', 'List verified projects & labs with clickable case studies', { wideLabel: true }),
    kv('certs', 'Display verified security certifications & credentials', { wideLabel: true }),
    kv('contact', 'Show direct contact channels, email & social links', { wideLabel: true }),
    kv('download-cv', 'Trigger immediate download of official resume / CV PDF', { wideLabel: true }),
    kv('clear', 'Clear the terminal screen buffer', { wideLabel: true }),
    line('output', ''),
  ]
}

function cmdWhoami(): TerminalLine[] {
  return [
    line('output', ''),
    line('system', 'Analyst Identity & Defensive Profile:'),
    divider(),
    kv('Identity', `${profile.name} (${profile.shortName})`, { panel: true }),
    kv('Role', profile.role, { panel: true }),
    kv('Academic', `${profile.academicStatus} (${profile.educationPeriod})`, { panel: true }),
    kv('Campus', profile.institution, { panel: true }),
    kv('Summary', profile.intro, { panel: true }),
    kv('Focus', 'Defensive Security · SOC Operations · Network Packet Triage', { panel: true }),
    kv('Tooling', 'Python 3 · Linux CLI (Debian/Kali) · SQL · Bash · Wireshark', { panel: true }),
    kv('Status', 'Open to cybersecurity internships & entry analyst roles', { panel: true }),
    line('output', ''),
  ]
}

function cmdSkills(): TerminalLine[] {
  const output: TerminalLine[] = [
    line('output', ''),
    line('system', 'Categorized Security Tooling & Competency Matrix:'),
    divider(),
  ]
  for (const group of skills) {
    if (group.items.length === 0) continue
    output.push(line('system', `[${group.title}]`))
    output.push(line('output', group.items.join(' · '), { indent: true }))
    output.push(line('output', ''))
  }
  return output
}

function cmdProjects(): TerminalLine[] {
  const output: TerminalLine[] = [
    line('output', ''),
    line('system', 'Published Cybersecurity Projects:'),
    divider(),
  ]

  if (publishedProjects.length === 0) {
    output.push(line('output', 'No published projects available yet.'))
    output.push(line('output', ''))
    return output
  }

  for (const p of publishedProjects) {
    output.push(line('output', `▸ ${p.title} [${p.category}]`))
    output.push(line('output', p.summary, { indent: true }))
    output.push(
      line('link', `→ Case Study & Scope: /projects/${p.slug}`, {
        href: `/projects/${p.slug}`,
        indent: true,
      })
    )
    if (p.github) {
      output.push(
        line('link', `→ GitHub Source Code: ${p.github}`, {
          href: p.github,
          indent: true,
        })
      )
    }
    output.push(line('output', ''))
  }

  return output
}

function cmdCerts(): TerminalLine[] {
  const output: TerminalLine[] = [
    line('output', ''),
    line('system', 'Verified Credentials & Certifications:'),
    divider(),
  ]

  if (certifications.length === 0) {
    output.push(line('output', 'No certifications published yet.'))
    output.push(line('output', ''))
    return output
  }

  for (const cert of certifications) {
    const dateStr = cert.issueDate ? ` (${cert.issueDate})` : ''
    output.push(line('output', `▸ ${cert.title}${dateStr}`))
    output.push(
      line(
        'output',
        `Issuer: ${cert.issuer}${cert.credentialId ? ` · Credential ID: ${cert.credentialId}` : ''}`,
        { indent: true }
      )
    )
    const targetUrl = cert.credentialUrl || cert.url
    if (targetUrl) {
      output.push(
        line('link', `→ Verify Online: ${targetUrl}`, {
          href: targetUrl,
          indent: true,
        })
      )
    }
    output.push(line('output', ''))
  }

  return output
}

function cmdContact(): TerminalLine[] {
  const output: TerminalLine[] = [
    line('output', ''),
    line('system', 'Contact Coordinates & Transmission Channels:'),
    divider(),
  ]

  if (profile.email) {
    output.push(kv('Email', profile.email, { href: `mailto:${profile.email}`, panel: true }))
  } else {
    output.push(kv('Email', '[Direct Web3Forms transmission form active below]', { panel: true }))
  }

  if (profile.github) {
    output.push(kv('GitHub', profile.github, { href: profile.github, panel: true }))
  }
  if (profile.linkedin) {
    output.push(kv('LinkedIn', profile.linkedin, { href: profile.linkedin, panel: true }))
  }

  output.push(
    kv('Form', 'Transmit message via #contact section below', {
      href: '#contact',
      panel: true,
    })
  )
  output.push(line('output', ''))
  return output
}

function cmdDownloadCv(): TerminalLine[] {
  const resumeUrl = profile.resumePath || '/resume.pdf'
  const anchor = document.createElement('a')
  anchor.href = resumeUrl
  anchor.download = 'Rishav_Kumar_CV.pdf'
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)

  return lines('output', [
    '',
    '  [+] Executing: GET /resume.pdf -> Rishav_Kumar_CV.pdf',
    '  [+] Status: 200 OK (Packet stream verified)',
    '  [+] Download initiated successfully. Check your browser downloads.',
    '',
  ])
}

function executeCommand(raw: string): TerminalLine[] {
  const trimmed = raw.trim()
  if (!trimmed) return []

  const lower = trimmed.toLowerCase()

  switch (lower) {
    case 'help':
      return cmdHelp()
    case 'whoami':
      return cmdWhoami()
    case 'skills':
      return cmdSkills()
    case 'projects':
      return cmdProjects()
    case 'certs':
    case 'certifications':
      return cmdCerts()
    case 'contact':
    case 'cat contact.txt':
    case 'contacts':
      return cmdContact()
    case 'download-cv':
    case 'cv':
    case 'resume':
      return cmdDownloadCv()
    case 'clear':
      return []
    default:
      return [
        line('error', `command not found: "${trimmed}". Type "help" or click quick-run chips above.`),
      ]
  }
}

function getWelcomeBanner(): TerminalLine[] {
  return [
    line(
      'banner',
      [
        'RISHAV-SEC SOC WORKSTATION v5.19.0-defensive-amd64 (tty1)',
        'Status: ONLINE // DEFENSIVE_SOC_MODE',
        'Type "help" or tap quick-run command chips to explore telemetry',
      ].join('\n')
    ),
  ]
}

function renderTerminalLink(href: string, content: string) {
  if (href.startsWith('/')) {
    return (
      <Link to={href} className="terminal-link">
        {content}
      </Link>
    )
  }

  return (
    <a
      href={href}
      target={href.startsWith('#') ? undefined : '_blank'}
      rel={href.startsWith('#') ? undefined : 'noreferrer'}
      className="terminal-link"
    >
      {content}
    </a>
  )
}

export interface TerminalProps {
  /** Render directly inside a grid/hero column without standalone section padding */
  embedded?: boolean
}

export function Terminal({ embedded = false }: TerminalProps = {}) {
  const [history, setHistory] = useState<TerminalLine[]>(getWelcomeBanner)
  const [input, setInput] = useState('')
  const [cmdHistory, setCmdHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [isCollapsed, setIsCollapsed] = useState(false)

  const prefersReducedMotion = useReducedMotion()

  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const bootTimersRef = useRef<number[]>([])
  const isAutoTypingRef = useRef(false)
  const userInteractedRef = useRef(false)
  const hasCompletedBootRef = useRef(false)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [history])

  const clearBootTimers = useCallback(() => {
    for (const timerId of bootTimersRef.current) {
      window.clearTimeout(timerId)
    }
    bootTimersRef.current = []
  }, [])

  const focusInput = useCallback(() => {
    inputRef.current?.focus()
  }, [])

  const runCommand = useCallback((cmdString: string) => {
    const trimmed = cmdString.trim()
    const inputLine = line('input', `${PROMPT}${trimmed}`)

    if (trimmed) {
      setCmdHistory((prev) => {
        const filtered = prev.filter((c) => c !== trimmed)
        return [...filtered, trimmed].slice(-MAX_HISTORY)
      })
    }

    if (trimmed.toLowerCase() === 'clear') {
      setHistory([])
      setInput('')
      setHistoryIndex(-1)
      return
    }

    const output = executeCommand(trimmed)
    setHistory((prev) => [...prev, inputLine, ...output])
    setInput('')
    setHistoryIndex(-1)
  }, [])

  const abortAutoType = useCallback(() => {
    userInteractedRef.current = true
    clearBootTimers()
    if (isAutoTypingRef.current) {
      isAutoTypingRef.current = false
      setInput('')
    }
  }, [clearBootTimers])

  useEffect(() => {
    if (!embedded || userInteractedRef.current || hasCompletedBootRef.current) {
      return
    }

    const mediaReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const shouldReduceMotion = Boolean(prefersReducedMotion) || mediaReduced

    if (shouldReduceMotion) {
      hasCompletedBootRef.current = true
      isAutoTypingRef.current = false
      setHistory([
        ...getWelcomeBanner(),
        line('input', `${PROMPT}${BOOT_COMMAND}`),
        ...cmdWhoami(),
      ])
      setCmdHistory((prev) =>
        prev.includes(BOOT_COMMAND) ? prev : [...prev, BOOT_COMMAND].slice(-MAX_HISTORY)
      )
      setInput('')
      return
    }

    isAutoTypingRef.current = true

    const timers: number[] = []
    for (let i = 1; i <= BOOT_COMMAND.length; i += 1) {
      const charTimer = window.setTimeout(() => {
        if (userInteractedRef.current || !isAutoTypingRef.current) return
        setInput(BOOT_COMMAND.slice(0, i))
      }, BOOT_PAUSE_MS + (i - 1) * BOOT_CHAR_DELAY_MS)
      timers.push(charTimer)
    }

    const execDelay =
      BOOT_PAUSE_MS + (BOOT_COMMAND.length - 1) * BOOT_CHAR_DELAY_MS + BOOT_SUBMIT_DELAY_MS
    const execTimer = window.setTimeout(() => {
      if (userInteractedRef.current || hasCompletedBootRef.current) return
      hasCompletedBootRef.current = true
      isAutoTypingRef.current = false
      runCommand(BOOT_COMMAND)
    }, execDelay)
    timers.push(execTimer)

    bootTimersRef.current = timers

    return () => {
      clearBootTimers()
      isAutoTypingRef.current = false
    }
  }, [embedded, prefersReducedMotion, runCommand, clearBootTimers])

  const handleSubmit = useCallback(() => {
    abortAutoType()
    runCommand(input)
  }, [abortAutoType, input, runCommand])

  const handleKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLInputElement>) => {
      if (isAutoTypingRef.current || !userInteractedRef.current) {
        abortAutoType()
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        handleSubmit()
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        if (cmdHistory.length === 0) return
        const newIndex =
          historyIndex === -1
            ? cmdHistory.length - 1
            : Math.max(0, historyIndex - 1)
        setHistoryIndex(newIndex)
        setInput(cmdHistory[newIndex])
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        if (historyIndex === -1) return
        const newIndex = historyIndex + 1
        if (newIndex >= cmdHistory.length) {
          setHistoryIndex(-1)
          setInput('')
        } else {
          setHistoryIndex(newIndex)
          setInput(cmdHistory[newIndex])
        }
      } else if (e.key === 'l' && e.ctrlKey) {
        e.preventDefault()
        setHistory([])
      }
    },
    [abortAutoType, handleSubmit, cmdHistory, historyIndex]
  )

  const terminalCard = (
    <div
      className="interactive-terminal border border-white/[0.08] bg-[#0B0F16]/95 backdrop-blur-xl shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)]"
      aria-label="Interactive Cybersecurity Terminal"
    >
      {/* Refined Window Chrome */}
      <div className="terminal-titlebar">
        <div className="terminal-titlebar-left flex items-center gap-2.5 min-w-0">
          <div className="terminal-titlebar-dots" aria-hidden="true">
            <span className="terminal-dot terminal-dot-muted" />
            <span className="terminal-dot terminal-dot-muted" />
            <span className="terminal-dot terminal-dot-muted" />
          </div>
          <span className="terminal-titlebar-text flex items-center gap-1.5 truncate">
            <TerminalIcon size={12.5} className="text-[#10B981] shrink-0" aria-hidden="true" />
            <span className="truncate">rishav@soc-workstation:~</span>
          </span>
        </div>

        <div className="terminal-titlebar-actions flex items-center gap-2.5 shrink-0">
          <div className="terminal-status-badge" aria-label="System status active SOC session">
            <span className="terminal-status-dot" aria-hidden="true" />
            <span className="terminal-status-text">SESSION: ACTIVE</span>
          </div>

          <button
            type="button"
            className="terminal-titlebar-btn"
            onClick={() => {
              abortAutoType()
              setIsCollapsed((c) => !c)
            }}
            aria-label={isCollapsed ? 'Expand terminal' : 'Collapse terminal'}
            title={isCollapsed ? 'Expand terminal' : 'Collapse terminal'}
          >
            {isCollapsed ? <Maximize2 size={12} aria-hidden="true" /> : <Minimize2 size={12} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Quick Command Pills */}
      {!isCollapsed && (
        <div className="terminal-quick-chips" role="group" aria-label="Quick terminal commands">
          <span className="terminal-chips-label">Run:</span>
          {QUICK_COMMANDS.map((cmd) => (
            <motion.button
              key={cmd}
              type="button"
              whileTap={{ scale: 0.96 }}
              className="terminal-chip-btn"
              onClick={() => {
                abortAutoType()
                runCommand(cmd)
                focusInput()
              }}
            >
              {cmd}
            </motion.button>
          ))}
        </div>
      )}

      {/* Terminal Body */}
      {!isCollapsed && (
        <div
          ref={scrollRef}
          className={`terminal-body ${embedded ? 'is-embedded' : ''}`}
          onClick={() => {
            abortAutoType()
            focusInput()
          }}
          role="log"
          aria-label="Terminal command execution output"
          aria-live="polite"
        >
          <AnimatePresence initial={false}>
            {history.map((entry) => {
              if (entry.type === 'divider') {
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.14 }}
                    className="terminal-divider"
                    aria-hidden="true"
                  />
                )
              }

              if (entry.type === 'banner') {
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="terminal-banner"
                  >
                    {entry.content}
                  </motion.div>
                )
              }

              if (entry.type === 'kv') {
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className={`terminal-kv-row ${entry.panel ? 'is-panel' : ''} ${
                      entry.wideLabel ? 'is-wide-label' : ''
                    }`}
                  >
                    <span className="terminal-kv-label">{entry.label}</span>
                    <span className="terminal-kv-sep" aria-hidden="true">:</span>
                    <span className="terminal-kv-value">
                      {entry.href ? renderTerminalLink(entry.href, entry.content) : entry.content}
                    </span>
                  </motion.div>
                )
              }

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className={`terminal-line terminal-line-${entry.type} ${
                    entry.indent ? 'is-indented' : ''
                  }`}
                >
                  {entry.type === 'link' && entry.href ? (
                    renderTerminalLink(entry.href, entry.content)
                  ) : (
                    <span>{entry.content}</span>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>

          {/* Prompt & Input Line */}
          <div className="terminal-input-line">
            <span className="terminal-prompt" aria-hidden="true">
              {PROMPT}
            </span>
            <input
              ref={inputRef}
              type="text"
              className="terminal-input"
              value={input}
              onPointerDown={abortAutoType}
              onFocus={abortAutoType}
              onChange={(e) => {
                if (isAutoTypingRef.current) {
                  abortAutoType()
                }
                setInput(e.target.value)
              }}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              aria-label="Terminal command prompt"
              placeholder="type 'help' or tap a chip..."
            />
            <span className="terminal-cursor" aria-hidden="true" />
          </div>
        </div>
      )}
    </div>
  )

  if (embedded) {
    return terminalCard
  }

  return (
    <section
      className="terminal-section container"
      aria-label="Interactive Cybersecurity Terminal"
    >
      <MotionReveal>{terminalCard}</MotionReveal>
    </section>
  )
}

// Alias export for versatility
export { Terminal as InteractiveTerminal }
