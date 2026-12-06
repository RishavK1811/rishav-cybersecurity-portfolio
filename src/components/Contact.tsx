import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Code2,
  ContactRound,
  Copy,
  Loader2,
  Mail,
  MapPin,
  Send,
} from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { contactMetadata, profile } from '../data/portfolio'
import { MotionReveal } from './ui/MotionReveal'
import { SpotlightCard } from './ui/SpotlightCard'
import { copyToClipboard, useToast } from './ui/Toast'

type ContactField = 'name' | 'email' | 'subject' | 'message'
type ContactErrors = Partial<Record<ContactField, string>>
type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error'

interface FormState {
  name: string
  email: string
  subject: string
  message: string
}

const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || ''

if (!WEB3FORMS_ACCESS_KEY && import.meta.env.DEV) {
  console.warn(
    '[Web3Forms] Missing VITE_WEB3FORMS_ACCESS_KEY in environment variables. Please set it in your .env or Vercel dashboard.'
  )
}

export function Contact() {
  const [formData, setFormData] = useState<FormState>({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [status, setStatus] = useState<SubmissionStatus>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [fieldErrors, setFieldErrors] = useState<ContactErrors>({})
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const copyTimerRef = useRef<number | null>(null)
  const errorSummaryRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const { showToast } = useToast()

  const isSubmitting = status === 'submitting'

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  async function handleCopyChannel(id: string, label: string, value: string) {
    const copied = await copyToClipboard(value)
    if (!copied) {
      showToast({ message: `Could not copy ${label}` })
      return
    }
    setCopiedId(id)
    showToast({
      message: `${label} copied`,
      detail: id === 'email' ? value : 'Copied to clipboard',
    })
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
    }
    copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1800)
  }

  function handleInputChange(field: ContactField, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }))
    }
    if (status === 'error') {
      setStatus('idle')
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) return

    const name = formData.name.trim()
    const email = formData.email.trim()
    const subject = formData.subject.trim()
    const message = formData.message.trim()

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const errors: ContactErrors = {
      name: name ? undefined : 'Enter your name.',
      email: !email
        ? 'Enter your email address.'
        : !emailRegex.test(email)
          ? 'Enter a valid email address.'
          : undefined,
      subject: subject ? undefined : 'Enter a subject.',
      message: message ? undefined : 'Enter a message.',
    }

    if (Object.values(errors).some(Boolean)) {
      setFieldErrors(errors)
      window.setTimeout(() => errorSummaryRef.current?.focus(), 0)
      return
    }

    if (!WEB3FORMS_ACCESS_KEY) {
      setStatus('error')
      setErrorMessage(
        'Gateway configuration error: Missing access key. Please configure environment variable.'
      )
      return
    }

    setFieldErrors({})
    setStatus('submitting')
    setErrorMessage('')

    try {
      const formElement = event.currentTarget
      const payload = new FormData(formElement)

      payload.set('access_key', WEB3FORMS_ACCESS_KEY)
      payload.set('name', name)
      payload.set('email', email)
      payload.set(
        'subject',
        subject ? `[PORTFOLIO CONTACT] ${subject}` : `Portfolio Contact from ${name}`
      )
      payload.set('message', message)
      payload.set('from_name', name)

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: payload,
      })

      const data = (await response.json()) as { success?: boolean; message?: string }

      if (response.ok && data.success) {
        setStatus('success')
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: '',
        })
        if (formRef.current) {
          formRef.current.reset()
        }
      } else {
        setStatus('error')
        setErrorMessage(data.message || 'Connection timed out or invalid key.')
      }
    } catch (err) {
      setStatus('error')
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Connection timed out or network unreachable.'
      )
    }
  }

  const directChannels = [
    profile.email
      ? {
          id: 'email',
          label: 'Email',
          value: profile.email,
          href: `mailto:${profile.email}`,
          external: false,
          icon: Mail,
        }
      : null,
    profile.linkedin
      ? {
          id: 'linkedin',
          label: 'LinkedIn',
          value: 'in/rishav-kumar-317134368',
          copyValue: profile.linkedin,
          href: profile.linkedin,
          external: true,
          icon: ContactRound,
        }
      : null,
    profile.github
      ? {
          id: 'github',
          label: 'GitHub',
          value: 'github.com/RishavK1811',
          copyValue: profile.github,
          href: profile.github,
          external: true,
          icon: Code2,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null)

  return (
    <section id="contact" className="contact-section container" aria-labelledby="contact-title">
      <MotionReveal>
        <SpotlightCard className="contact-card grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 rounded-2xl border border-white/[0.08] bg-[#0B0F16]/85 backdrop-blur-xl p-6 sm:p-8 lg:p-11 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)]">
          {/* Left Column: Direct Channels, Availability & Metadata */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-7">
            <div>
              <p className="eyebrow">Get in Touch</p>
              <h2
                id="contact-title"
                className="mt-3 font-display text-[clamp(30px,3.8vw,46px)] font-bold tracking-tight leading-[1.08] text-[#F8FAFC]"
              >
                Let&apos;s start with
                <br />
                a conversation.
              </h2>
              <p className="mt-3.5 text-[14.5px] leading-[1.7] text-[#94A3B8]">
                Interested in a SOC internship, security engineering discussion, or defensive tooling collaboration? Connect directly below or transmit a message.
              </p>

              {/* Direct Contact Channels with One-Click Copy */}
              {directChannels.length > 0 && (
                <div className="mt-6 space-y-2.5">
                  {directChannels.map((channel) => {
                    const Icon = channel.icon
                    const copyTarget = 'copyValue' in channel && channel.copyValue ? channel.copyValue : channel.value
                    const isCopied = copiedId === channel.id

                    return (
                      <div
                        key={channel.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-white/[0.08] bg-[#070A10]/80 hover:border-white/[0.15] transition-colors"
                      >
                        <a
                          href={channel.href}
                          target={channel.external ? '_blank' : undefined}
                          rel={channel.external ? 'noreferrer' : undefined}
                          className="group/chan flex items-center gap-3 min-w-0 flex-1"
                        >
                          <span className="w-9 h-9 rounded-lg border border-white/[0.08] bg-white/[0.03] grid place-items-center text-[#10B981] shrink-0 group-hover/chan:border-emerald-500/40 transition-colors">
                            <Icon size={16} aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.07em] text-[#64748B]">
                              <span>{channel.label}</span>
                              <ArrowUpRight
                                size={11}
                                className="opacity-70 transition-transform duration-200 group-hover/chan:translate-x-0.5 group-hover/chan:-translate-y-0.5"
                                aria-hidden="true"
                              />
                            </span>
                            <span className="block text-[13px] font-medium text-[#E2E8F0] group-hover/chan:text-[#34D399] truncate transition-colors">
                              {channel.value}
                            </span>
                          </span>
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyChannel(
                              channel.id,
                              channel.id === 'email' ? 'Email' : `${channel.label} URL`,
                              copyTarget
                            )
                          }
                          aria-label={`Copy ${channel.label}`}
                          title={`Copy ${channel.label}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-emerald-500/[0.12] hover:border-emerald-500/40 text-[#94A3B8] hover:text-[#6EE7B7] font-mono text-[11px] shrink-0 transition-colors cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check size={12.5} className="text-[#10B981]" aria-hidden="true" />
                              <span className="text-[#6EE7B7]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12.5} aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Availability & Location Summary */}
            <div className="pt-5 border-t border-white/[0.07] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8]">
                <MapPin size={13.5} className="text-[#10B981] shrink-0" aria-hidden="true" />
                <span>Patna, India (IST) · Remote &amp; On-Site Internships</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {contactMetadata.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2 rounded-lg border border-white/[0.06] bg-white/[0.02]"
                  >
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#10B981]">
                      {item.label}
                    </span>
                    <span className="text-xs font-medium text-[#E2E8F0]">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Web3Forms Interactive Submission Form */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <form
              ref={formRef}
              className="contact-form"
              onSubmit={handleSubmit}
              noValidate
            >
              {/* Honeypot Botcheck trap for Web3Forms anti-spam */}
              <input
                type="checkbox"
                name="botcheck"
                className="hidden"
                style={{ display: 'none' }}
                tabIndex={-1}
                autoComplete="off"
              />

              {/* Validation Error Summary */}
              {Object.values(fieldErrors).some(Boolean) && (
                <div
                  className="form-error-summary rounded-lg font-mono text-xs"
                  ref={errorSummaryRef}
                  role="alert"
                  tabIndex={-1}
                >
                  [!] Validation Alert: Please correct the highlighted fields before transmitting packet.
                </div>
              )}

              <AnimatePresence mode="wait">
                {status === 'success' && (
                  <motion.div
                    key="contact-success"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-3 p-3.5 border border-emerald-500/40 bg-emerald-950/25 text-emerald-300 font-mono text-xs sm:text-sm rounded-lg shadow-[0_0_16px_rgba(16,185,129,0.12)]"
                  >
                    <CheckCircle2
                      size={18}
                      className="text-emerald-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5">
                      <div className="font-semibold text-emerald-300 tracking-wide">
                        [+] Transmission Ack: Message delivered successfully.
                      </div>
                      <p className="text-emerald-400/80 text-[11.5px]">
                        Packet routed via Web3Forms gateway. A response will follow shortly.
                      </p>
                    </div>
                  </motion.div>
                )}

                {status === 'error' && (
                  <motion.div
                    key="contact-error"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    role="alert"
                    aria-live="assertive"
                    className="flex items-start gap-3 p-3.5 border border-rose-500/40 bg-rose-950/25 text-rose-300 font-mono text-xs sm:text-sm rounded-lg shadow-[0_0_16px_rgba(244,63,94,0.12)]"
                  >
                    <AlertTriangle
                      size={18}
                      className="text-rose-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5">
                      <div className="font-semibold text-rose-300 tracking-wide">
                        [-] Transmission Failed: {errorMessage || 'Connection timed out or invalid key.'}
                      </div>
                      <p className="text-rose-400/80 text-[11.5px]">
                        Packet delivery failed. Please verify network access or retry transmission.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="contact-form-grid">
                <label htmlFor="contact-name">
                  <span>Name</span>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    disabled={isSubmitting}
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Your Name / Call Sign"
                    aria-invalid={fieldErrors.name ? true : undefined}
                    aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                    className="disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  {fieldErrors.name && (
                    <span className="field-error" id="contact-name-error">
                      {fieldErrors.name}
                    </span>
                  )}
                </label>

                <label htmlFor="contact-email">
                  <span>Email</span>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    disabled={isSubmitting}
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="contact@domain.com"
                    aria-invalid={fieldErrors.email ? true : undefined}
                    aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                    className="disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  {fieldErrors.email && (
                    <span className="field-error" id="contact-email-error">
                      {fieldErrors.email}
                    </span>
                  )}
                </label>
              </div>

              <label htmlFor="contact-subject">
                <span>Subject</span>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={formData.subject}
                  onChange={(e) => handleInputChange('subject', e.target.value)}
                  placeholder="e.g., Security Internship / Defensive Project Inquiry"
                  aria-invalid={fieldErrors.subject ? true : undefined}
                  aria-describedby={fieldErrors.subject ? 'contact-subject-error' : undefined}
                  className="disabled:opacity-50 disabled:cursor-not-allowed"
                />
                {fieldErrors.subject && (
                  <span className="field-error" id="contact-subject-error">
                    {fieldErrors.subject}
                  </span>
                )}
              </label>

              <label htmlFor="contact-message">
                <span>Message</span>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  disabled={isSubmitting}
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  placeholder="Compose your message..."
                  aria-invalid={fieldErrors.message ? true : undefined}
                  aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                  className="disabled:opacity-50 disabled:cursor-not-allowed"
                />
                {fieldErrors.message && (
                  <span className="field-error" id="contact-message-error">
                    {fieldErrors.message}
                  </span>
                )}
              </label>

              <motion.button
                whileTap={{ scale: 0.985 }}
                className="button rounded-lg disabled:opacity-60 disabled:cursor-not-allowed"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden="true" size={17} />
                    <span>[ TRANSMITTING_PACKET... ]</span>
                  </>
                ) : status === 'success' ? (
                  <>
                    <span>Transmit Another Message</span>
                    <Send aria-hidden="true" size={16} />
                  </>
                ) : (
                  <>
                    <span>Transmit Message</span>
                    <Send aria-hidden="true" size={16} />
                  </>
                )}
              </motion.button>
            </form>
          </div>
        </SpotlightCard>
      </MotionReveal>
    </section>
  )
}
