import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDownRight, Code2, ContactRound, FileDown, Mail, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { configuredProfileLinks, profile, type ProfileLink } from '../data/portfolio'
import { Terminal } from './Terminal'
import { MagneticButton } from './ui/MagneticButton'
import { MotionReveal } from './ui/MotionReveal'

const HERO_TELEMETRY = [
  { label: 'Focus', value: 'Defensive Security & SOC' },
  { label: 'Location', value: "Patna, IN · BCA '28" },
  { label: 'Status', value: 'Open to Internships' },
] as const

export function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : false
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener?.('change', sync)
    return () => mq.removeEventListener?.('change', sync)
  }, [])

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const terminalParallaxY = useTransform(scrollYProgress, [0, 1], [0, 16])
  const enableParallax = isDesktop && !prefersReducedMotion

  const socialIcons: Record<ProfileLink['kind'], LucideIcon> = {
    github: Code2,
    linkedin: ContactRound,
    email: Mail,
  }
  const socialLinks = configuredProfileLinks()

  return (
    <section
      ref={heroRef}
      className="hero container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
      aria-labelledby="hero-title"
    >
      {/* Left Column: Editorial Intro, CTAs & Compact Telemetry */}
      <MotionReveal className="hero-main lg:col-span-6 xl:col-span-7 flex flex-col justify-center min-w-0">
        <div className="hero-eyebrow-row mb-5">
          <span className="hero-status-pill">
            <span className="hero-status-ping" aria-hidden="true">
              <span className="hero-status-ping-ring" />
              <span className="hero-status-dot" />
            </span>
            <span>AVAILABLE FOR SOC / SECURITY ROLES</span>
          </span>
        </div>

        <h1
          id="hero-title"
          className="hero-title font-display text-[clamp(30px,3.3vw,46px)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#F8FAFC]"
        >
          Defending systems, dissecting logs, <br className="hero-break" />
          and building security tools.
        </h1>

        <div className="hero-identity-row mt-4">
          <span className="hero-name text-[#F8FAFC]">{profile.name}</span>
          <span className="hero-identity-sep" aria-hidden="true">/</span>
          <span className="hero-role-text text-[#10B981]">2nd-Year BCA Student · Aspiring SOC Analyst</span>
        </div>

        <p className="hero-intro mt-4 max-w-[560px] text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[#94A3B8]">
          Learning defensive security from the terminal up—writing Python utilities, inspecting packets in Wireshark, and working through blue-team labs.
        </p>

        {/* Primary CTA + Secondary Resume CTA + Socials */}
        <div className="hero-footer-row mt-7 flex flex-wrap items-center gap-5">
          <div className="hero-actions flex flex-wrap items-center gap-3">
            <MagneticButton className="max-[330px]:w-full">
              <Link
                className="button transition-transform duration-200 hover:-translate-y-0.5"
                to="#projects"
              >
                Explore Projects <ArrowDownRight aria-hidden="true" size={17} />
              </Link>
            </MagneticButton>
            {profile.resumePath && (
              <a
                className="button button-quiet transition-transform duration-200 hover:-translate-y-0.5"
                href={profile.resumePath}
                download
              >
                Download CV <FileDown aria-hidden="true" size={16} />
              </a>
            )}
          </div>

          {socialLinks.length > 0 && (
            <div className="social-row flex items-center gap-2" aria-label="Social links">
              {socialLinks.map(({ label, url, kind, opensInNewTab }) => {
                const Icon = socialIcons[kind]
                return (
                  <a
                    key={label}
                    href={url}
                    target={opensInNewTab ? '_blank' : undefined}
                    rel={opensInNewTab ? 'noreferrer' : undefined}
                    aria-label={label}
                    className="rounded-lg transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <Icon aria-hidden="true" size={17} />
                  </a>
                )
              })}
            </div>
          )}
        </div>

        {/* Sleek Compact Telemetry Strip */}
        <dl className="hero-telemetry mt-8 pt-6 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {HERO_TELEMETRY.map((item) => (
            <div key={item.label} className="hero-telemetry-item min-w-0">
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#64748B]">
                {item.label}
              </dt>
              <dd className="mt-1 text-[13.5px] font-medium text-[#E2E8F0] leading-snug">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </MotionReveal>

      {/* Right Column: Elevated Interactive Glass Terminal */}
      <MotionReveal delay={0.08} yOffset={12} className="hero-terminal-slot lg:col-span-6 xl:col-span-5 min-w-0 w-full">
        <motion.div
          style={enableParallax ? { y: terminalParallaxY } : undefined}
          className={enableParallax ? 'will-change-transform' : undefined}
        >
          <Terminal embedded />
        </motion.div>
      </MotionReveal>
    </section>
  )
}
