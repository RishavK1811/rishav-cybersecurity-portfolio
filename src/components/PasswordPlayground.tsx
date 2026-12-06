import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, Eye, EyeOff, Lock, ShieldAlert, ShieldCheck, X } from 'lucide-react'
import { useMemo, useState } from 'react'

// Mirrors Python CLI special_characters lookup in main.py
const SPECIAL_CHARACTERS = "!@#$%^&*()-_=+[]{}|;:',.<>?/`~"

const PRESETS = [
  { value: 'admin123', tone: 'Weak' },
  { value: 'CyberLab26', tone: 'Moderate' },
  { value: 'K9#vL2!mQ8$xR4', tone: 'Strong' },
] as const

interface RuleEvaluation {
  id: string
  label: string
  passed: boolean
  wide?: boolean
}

type StrengthTone = 'idle' | 'weak' | 'moderate' | 'strong'

interface EntropyAnalysis {
  rules: RuleEvaluation[]
  passedCount: number
  entropyBits: number
  crackTimeLabel: string
  strengthLabel: string
  tone: StrengthTone
  fillRatio: number
}

function estimateCrackTime(rawEntropyBits: number): string {
  if (rawEntropyBits <= 0) return '—'

  // Approximate average brute-force time at ~10^13 guesses/sec (offline fast-hash cluster)
  const guessesPerSecond = 1e13
  const averageSeconds = (0.5 * Math.pow(2, rawEntropyBits)) / guessesPerSecond

  if (averageSeconds < 60) return 'Instant'
  if (averageSeconds < 3600) return 'Minutes'
  if (averageSeconds < 86400) return 'Hours'
  if (averageSeconds < 86400 * 30) return 'Days'
  if (averageSeconds < 86400 * 365) return 'Months'
  if (averageSeconds < 86400 * 365 * 100) return 'Years'
  return 'Centuries'
}

function evaluatePassword(password: string): EntropyAnalysis {
  const hasMinLength = password.length >= 8
  const hasUpper = /[A-Z]/.test(password)
  const hasLower = /[a-z]/.test(password)
  const hasDigit = /[0-9]/.test(password)
  const chars = Array.from(password)
  const hasSpecial = chars.some((ch) => SPECIAL_CHARACTERS.includes(ch))

  const rules: RuleEvaluation[] = [
    { id: 'length', label: 'Length ≥ 8', passed: hasMinLength },
    { id: 'upper', label: 'Uppercase A–Z', passed: hasUpper },
    { id: 'lower', label: 'Lowercase a–z', passed: hasLower },
    { id: 'digit', label: 'Digit 0–9', passed: hasDigit },
    { id: 'special', label: 'Special Symbol !@#$%...', passed: hasSpecial, wide: true },
  ]

  const passedCount = rules.filter((rule) => rule.passed).length

  if (password.length === 0) {
    return {
      rules,
      passedCount: 0,
      entropyBits: 0,
      crackTimeLabel: '—',
      strengthLabel: 'Awaiting input',
      tone: 'idle',
      fillRatio: 0,
    }
  }

  let pool = 0
  if (hasLower) pool += 26
  if (hasUpper) pool += 26
  if (hasDigit) pool += 10
  if (hasSpecial) pool += SPECIAL_CHARACTERS.length

  const hasOtherChars = chars.some(
    (ch) => !/[a-zA-Z0-9]/.test(ch) && !SPECIAL_CHARACTERS.includes(ch)
  )
  if (hasOtherChars || pool === 0) {
    pool += 32
  }

  const rawEntropy = password.length * Math.log2(pool)
  const entropyBits = Math.round(rawEntropy)
  const crackTimeLabel = estimateCrackTime(rawEntropy)

  let tone: StrengthTone = 'weak'
  let strengthLabel = 'Weak'

  if (passedCount === 5 && rawEntropy >= 72) {
    tone = 'strong'
    strengthLabel = 'Strong'
  } else if (
    (passedCount >= 4 && rawEntropy >= 48) ||
    (passedCount >= 3 && rawEntropy >= 55)
  ) {
    tone = 'moderate'
    strengthLabel = 'Moderate'
  }

  const fillRatio = Math.max(0.08, Math.min(1, rawEntropy / 96))

  return {
    rules,
    passedCount,
    entropyBits,
    crackTimeLabel,
    strengthLabel,
    tone,
    fillRatio,
  }
}

const TONE_STYLES: Record<
  StrengthTone,
  {
    barColor: string
    textClass: string
    badgeClass: string
  }
> = {
  idle: {
    barColor: 'rgba(148, 163, 184, 0.25)',
    textClass: 'text-[#64748B]',
    badgeClass: 'border-white/[0.08] bg-white/[0.03] text-[#94A3B8]',
  },
  weak: {
    barColor: '#F43F5E',
    textClass: 'text-rose-400',
    badgeClass: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  },
  moderate: {
    barColor: '#F59E0B',
    textClass: 'text-amber-400',
    badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
  strong: {
    barColor: '#10B981',
    textClass: 'text-[#34D399]',
    badgeClass: 'border-[#10B981]/35 bg-[#10B981]/10 text-[#6EE7B7]',
  },
}

/**
 * Interactive browser playground mirroring the Python Password Security Checker's
 * 5 core composition rules alongside live client-side pool entropy feedback.
 */
export function PasswordPlayground() {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  const analysis = useMemo(() => evaluatePassword(password), [password])
  const toneStyle = TONE_STYLES[analysis.tone]
  const hasInput = password.length > 0

  return (
    <div
      className="project-tech-preview w-full min-w-0 transition-[border-color,transform] duration-300 group-hover:border-white/[0.15]"
      aria-label="Interactive Password Security Checker Playground"
    >
      {/* Window Header */}
      <div className="tech-preview-header">
        <div className="tech-preview-controls flex items-center gap-1.5">
          <span className="control-dot active" />
          <span className="control-dot" />
          <span className="control-dot" />
        </div>
        <span className="tech-preview-title">Rule Engine · Live Sandbox</span>
        <span
          className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold tracking-[0.04em] transition-colors ${toneStyle.badgeClass}`}
        >
          {analysis.passedCount === 5 ? (
            <ShieldCheck size={11} aria-hidden="true" />
          ) : hasInput ? (
            <ShieldAlert size={11} aria-hidden="true" />
          ) : (
            <Lock size={10} aria-hidden="true" />
          )}
          <span>{analysis.passedCount}/5 PASS</span>
        </span>
      </div>

      {/* Playground Body */}
      <div className="tech-preview-content min-w-0">
        {/* Input Box */}
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex min-w-0 items-center gap-2 rounded-lg border border-white/[0.09] bg-[#05070A] px-3 py-2 transition-colors focus-within:border-[#10B981]/50 focus-within:ring-1 focus-within:ring-[#10B981]/20">
            <span className="select-none font-mono text-xs font-bold text-[#10B981]" aria-hidden="true">
              $
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Test a password or select a preset..."
              aria-label="Password to evaluate"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="min-w-0 flex-1 border-0 bg-transparent p-0 font-mono text-[13.5px] sm:text-xs text-[#F8FAFC] placeholder:text-[#64748B]/75 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent text-[#94A3B8] transition-colors hover:border-white/[0.08] hover:bg-white/[0.05] hover:text-[#F8FAFC]"
            >
              {showPassword ? (
                <EyeOff size={14} aria-hidden="true" />
              ) : (
                <Eye size={14} aria-hidden="true" />
              )}
            </button>
          </div>

          {/* One-Click Presets */}
          <div className="flex min-w-0 flex-wrap items-center gap-1.5" role="group" aria-label="Sample password presets">
            <span className="mr-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#64748B]">
              Presets:
            </span>
            {PRESETS.map((preset) => {
              const isSelected = password === preset.value
              return (
                <button
                  key={preset.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setPassword(preset.value)}
                  className={`max-w-full cursor-pointer truncate rounded-md border px-2.5 py-1 font-mono text-[10.5px] leading-none transition-colors ${
                    isSelected
                      ? 'border-[#10B981]/45 bg-[#10B981]/12 text-[#6EE7B7]'
                      : 'border-white/[0.08] bg-white/[0.03] text-[#CBD5E1] hover:border-white/[0.16] hover:bg-white/[0.06] hover:text-[#F8FAFC]'
                  }`}
                >
                  {preset.value}
                </button>
              )
            })}
          </div>
        </div>

        {/* Entropy Bar & Crack-Time Readout */}
        <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-white/[0.06] bg-[#0B0F16]/80 px-3 py-2.5">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[10.5px]">
            <div className="flex items-center gap-2">
              <span className="uppercase tracking-[0.06em] text-[#64748B]">Strength</span>
              <span className={`font-semibold transition-colors ${toneStyle.textClass}`}>
                {analysis.strengthLabel}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 text-[#94A3B8]">
              <span>
                Entropy:{' '}
                <strong className="font-semibold text-[#F8FAFC]">
                  {analysis.entropyBits} bits
                </strong>
              </span>
              <span className="text-white/15" aria-hidden="true">
                |
              </span>
              <span>
                Est. Crack:{' '}
                <strong className={`font-semibold transition-colors ${hasInput ? toneStyle.textClass : 'text-[#64748B]'}`}>
                  {analysis.crackTimeLabel}
                </strong>
              </span>
            </div>
          </div>

          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]"
            role="progressbar"
            aria-label="Estimated password strength"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(analysis.fillRatio * 100)}
          >
            <motion.div
              className="h-full w-full origin-left rounded-full will-change-transform"
              initial={false}
              animate={{
                scaleX: analysis.fillRatio,
                backgroundColor: toneStyle.barColor,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      scaleX: { type: 'spring', stiffness: 260, damping: 28, mass: 0.7 },
                      backgroundColor: { duration: 0.22 },
                    }
              }
            />
          </div>
        </div>

        {/* 5 Core Policy Rules */}
        <ul
          className="grid min-w-0 grid-cols-1 gap-1.5 min-[420px]:grid-cols-2"
          aria-label="Password policy rule checks"
        >
          {analysis.rules.map((rule) => {
            const stateClass = !hasInput
              ? 'border-white/[0.06] bg-white/[0.02] text-[#94A3B8]'
              : rule.passed
              ? 'border-[#10B981]/30 bg-[#10B981]/[0.07] text-[#E2E8F0]'
              : 'border-rose-500/20 bg-rose-500/[0.05] text-[#CBD5E1]'

            return (
              <li
                key={rule.id}
                className={`flex min-w-0 items-center gap-2 rounded-md border px-2.5 py-1.5 font-mono text-[10.5px] leading-snug transition-colors ${stateClass} ${
                  rule.wide ? 'min-[420px]:col-span-2' : ''
                }`}
              >
                <span
                  className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    !hasInput
                      ? 'border-white/[0.12] bg-white/[0.03] text-[#64748B]'
                      : rule.passed
                      ? 'border-[#10B981]/45 bg-[#10B981]/20 text-[#34D399]'
                      : 'border-rose-500/35 bg-rose-500/15 text-rose-400'
                  }`}
                  aria-hidden="true"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {rule.passed ? (
                      <motion.span
                        key="pass"
                        initial={prefersReducedMotion ? false : { scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={prefersReducedMotion ? undefined : { scale: 0.5, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                        className="inline-flex"
                      >
                        <Check size={10} strokeWidth={2.75} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="fail"
                        initial={prefersReducedMotion ? false : { scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={prefersReducedMotion ? undefined : { scale: 0.7, opacity: 0 }}
                        transition={{ duration: 0.14 }}
                        className="inline-flex"
                      >
                        <X size={10} strokeWidth={2.5} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className="min-w-0 truncate" title={rule.label}>
                  {rule.label}
                </span>
                <span className="sr-only">{rule.passed ? 'Passed' : 'Unmet'}</span>
              </li>
            )
          })}
        </ul>

        {/* Local Privacy Note */}
        <p className="m-0 border-t border-white/[0.06] pt-2 font-mono text-[10px] leading-relaxed text-[#64748B]">
          Runs 100% locally in your browser — nothing is sent or stored.
        </p>
      </div>
    </div>
  )
}
