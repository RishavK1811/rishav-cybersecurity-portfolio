import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Copy, FileDown, RotateCcw, Send, ShieldCheck, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { profile } from '../data/portfolio'
import { copyToClipboard, useToast } from './ui/Toast'

interface UiMessage {
  id: number
  role: 'user' | 'model'
  text: string
  isError?: boolean
}

const MAX_MESSAGE_CHARS = 300
const MAX_HISTORY_TO_SEND = 6

const QUESTION_CHIPS = [
  { label: 'SOC Skills?', prompt: "What are Rishav's SOC and defensive security skills?" },
  { label: 'Projects?', prompt: 'What cybersecurity projects has Rishav built?' },
  { label: 'Certifications?', prompt: 'Which verified cybersecurity certifications does Rishav hold?' },
] as const

let msgIdCounter = 0
function nextMessageId(): number {
  msgIdCounter += 1
  return msgIdCounter
}

/**
 * Hardened obsidian AI Portfolio Assistant floating widget.
 * Communicates strictly with the server-side /api/chat proxy.
 */
export function PortfolioAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<UiMessage[]>([])
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)

  const containerRef = useRef<HTMLElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const prefersReducedMotion = useReducedMotion()
  const { showToast } = useToast()

  useEffect(() => {
    if (!isOpen) return

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true })
    })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node | null)) {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [isOpen])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' })
  }, [messages, isSending, isOpen])

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  const handleCopyEmail = async () => {
    const email = profile.email
    if (!email) return
    const copied = await copyToClipboard(email)
    showToast(
      copied
        ? { message: 'Email copied', detail: email }
        : { message: 'Could not copy Email' }
    )
  }

  const handleDownloadCv = () => {
    const resumeUrl = profile.resumePath || '/resume.pdf'
    const anchor = document.createElement('a')
    anchor.href = resumeUrl
    anchor.download = 'Rishav_Kumar_CV.pdf'
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    showToast({ message: 'Downloading CV', detail: 'Rishav_Kumar_CV.pdf' })
  }

  const sendQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim().slice(0, MAX_MESSAGE_CHARS)
    if (!trimmed || isSending) return

    const userMsg: UiMessage = {
      id: nextMessageId(),
      role: 'user',
      text: trimmed,
    }

    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setInput('')
    setIsSending(true)

    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    const apiPayload = nextMessages
      .filter((msg) => !msg.isError)
      .slice(-MAX_HISTORY_TO_SEND)
      .map(({ role, text }) => ({ role, text }))

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: apiPayload }),
        signal: controller.signal,
      })

      const contentType = response.headers.get('content-type') || ''
      const isJson = contentType.includes('application/json')
      const payload = isJson
        ? ((await response.json()) as { reply?: string; error?: string })
        : null

      if (!response.ok) {
        const fallbackMsg =
          payload?.error ||
          (response.status === 404
            ? 'Live AI replies run on the deployed Vercel /api/chat function. You can still use Copy Email or Download CV above.'
            : 'Unable to reach the assistant right now. Please try again shortly.')

        setMessages((prev) => [
          ...prev,
          { id: nextMessageId(), role: 'model', text: fallbackMsg, isError: true },
        ])
        return
      }

      const replyText =
        typeof payload?.reply === 'string' && payload.reply.trim()
          ? payload.reply.trim()
          : "I can only answer questions about Rishav Kumar's cybersecurity portfolio, skills, projects, certifications, and internship availability."

      setMessages((prev) => [
        ...prev,
        { id: nextMessageId(), role: 'model', text: replyText },
      ])
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return
      setMessages((prev) => [
        ...prev,
        {
          id: nextMessageId(),
          role: 'model',
          text: 'Network connection interrupted. Please try again or reach out via the contact section.',
          isError: true,
        },
      ])
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
      }
      setIsSending(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void sendQuestion(input)
  }

  const handleReset = () => {
    abortControllerRef.current?.abort()
    setIsSending(false)
    setMessages([])
  }

  const remainingChars = MAX_MESSAGE_CHARS - input.length

  return (
    <aside
      ref={containerRef}
      className="fab-container"
      aria-label="AI Portfolio Assistant"
    >
      <div className="relative flex flex-col items-end">
        <AnimatePresence>
          {isOpen && (
            <motion.section
              aria-label="Rishav's AI Assistant chat"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="assistant-panel pointer-events-auto mb-2.5 flex w-[min(calc(100vw-32px),360px)] max-w-[360px] max-h-[min(510px,calc(100dvh-100px))] flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0F16] md:bg-[#0B0F16]/95 md:backdrop-blur-xl shadow-[0_18px_42px_-10px_rgba(0,0,0,0.82)]"
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#070A10] px-3.5 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Sparkles size={14} className="shrink-0 text-[#10B981]" aria-hidden="true" />
                    <h2 className="truncate font-display text-[13.5px] font-bold tracking-tight text-[#F8FAFC]">
                      Rishav&apos;s AI Assistant
                    </h2>
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1 rounded border border-[#10B981]/25 bg-[#10B981]/[0.08] px-1.5 py-0.5 font-mono text-[9.5px] tracking-[0.04em] text-[#6EE7B7]">
                    <ShieldCheck size={10} aria-hidden="true" />
                    <span>Guardrailed · Public Info Only</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={handleReset}
                      aria-label="Clear conversation"
                      title="Clear conversation"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-transparent text-[#94A3B8] transition-colors hover:border-white/[0.08] hover:bg-white/[0.05] hover:text-[#F8FAFC]"
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close AI assistant"
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-transparent text-[#94A3B8] transition-colors hover:border-white/[0.08] hover:bg-white/[0.05] hover:text-[#F8FAFC]"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Messages & Empty State */}
              <div
                className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 text-[12.5px]"
                role="log"
                aria-live="polite"
                aria-label="Assistant messages"
              >
                {messages.length === 0 ? (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-[12.5px] leading-relaxed text-[#CBD5E1]">
                      Ask anything about Rishav&apos;s cybersecurity skills, Python CLI tooling, verified certifications, or internship availability.
                    </div>

                    <div className="space-y-1.5">
                      <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#64748B]">
                        Quick Starters
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {QUESTION_CHIPS.map((chip) => (
                          <button
                            key={chip.label}
                            type="button"
                            onClick={() => void sendQuestion(chip.prompt)}
                            className="cursor-pointer rounded-lg border border-white/[0.09] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-[#E2E8F0] transition-colors hover:border-[#10B981]/45 hover:bg-[#10B981]/10 hover:text-[#6EE7B7]"
                          >
                            {chip.label}
                          </button>
                        ))}
                        {profile.email && (
                          <button
                            type="button"
                            onClick={() => void handleCopyEmail()}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-[#CBD5E1] transition-colors hover:border-[#10B981]/45 hover:bg-[#10B981]/10 hover:text-[#6EE7B7]"
                          >
                            <Copy size={11} className="text-[#10B981]" aria-hidden="true" />
                            <span>Copy Email</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleDownloadCv}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-[#CBD5E1] transition-colors hover:border-[#10B981]/45 hover:bg-[#10B981]/10 hover:text-[#6EE7B7]"
                        >
                          <FileDown size={11} className="text-[#10B981]" aria-hidden="true" />
                          <span>Download CV</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-xl px-3 py-2 text-[12.5px] leading-relaxed whitespace-pre-wrap break-words ${
                          msg.role === 'user'
                            ? 'border border-[#10B981]/30 bg-[#10B981]/14 text-[#F8FAFC]'
                            : msg.isError
                              ? 'border border-amber-500/30 bg-amber-500/10 text-amber-200'
                              : 'border border-white/[0.08] bg-white/[0.04] text-[#E2E8F0]'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))
                )}

                {isSending && (
                  <div className="flex justify-start" aria-label="Assistant is typing">
                    <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] opacity-90" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] opacity-60" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] opacity-35" />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Composer */}
              <form
                onSubmit={handleSubmit}
                className="border-t border-white/[0.08] bg-[#070A10] p-2.5"
              >
                <div className="flex items-center gap-2 rounded-xl border border-white/[0.09] bg-[#05070A] px-2.5 py-1.5 focus-within:border-[#10B981]/50 focus-within:ring-1 focus-within:ring-[#10B981]/20">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value.slice(0, MAX_MESSAGE_CHARS))}
                    maxLength={MAX_MESSAGE_CHARS}
                    disabled={isSending}
                    placeholder="Ask about skills, projects, certs..."
                    aria-label="Ask AI Assistant"
                    autoComplete="off"
                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13.5px] sm:text-xs text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !input.trim()}
                    aria-label="Send message"
                    className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#10B981] text-[#04110B] transition-colors hover:bg-[#34D399] disabled:cursor-not-allowed disabled:bg-white/[0.06] disabled:text-[#64748B]"
                  >
                    <Send size={13} aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-1.5 flex items-center justify-between px-1 font-mono text-[10px] text-[#64748B]">
                  <span>Enter to send · Esc to close</span>
                  <span className={remainingChars <= 30 ? 'text-amber-400' : ''}>
                    {input.length}/{MAX_MESSAGE_CHARS}
                  </span>
                </div>
              </form>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Bottom-Right Trigger Pill */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`fab-button ${isOpen ? 'is-open' : ''}`}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          title="Ask AI — Portfolio Assistant"
          aria-label={isOpen ? 'Close AI Assistant' : 'Ask AI — Portfolio Assistant'}
        >
          <span className="fab-pulse-ring" aria-hidden="true" />
          <span className="fab-pulse-beacon" aria-hidden="true" />
          {isOpen ? (
            <X className="fab-icon" size={16} aria-hidden="true" />
          ) : (
            <Sparkles className="fab-icon" size={16} aria-hidden="true" />
          )}
          <span className="fab-text">Ask AI</span>
        </button>
      </div>
    </aside>
  )
}
