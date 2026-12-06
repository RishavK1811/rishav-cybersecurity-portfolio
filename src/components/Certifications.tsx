import { motion } from 'framer-motion'
import { ArrowUpRight, Award, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { certifications } from '../data/portfolio'
import { SectionHeading } from './SectionHeading'
import { MotionReveal } from './ui/MotionReveal'
import { SpotlightCard } from './ui/SpotlightCard'

export function Certifications() {
  const [isExpanded, setIsExpanded] = useState(false)

  const showToggleButton = certifications.length > 3
  const displayedCerts = isExpanded ? certifications : certifications.slice(0, 3)
  const remainingCount = Math.max(0, certifications.length - 3)

  const handleToggle = () => {
    if (isExpanded) {
      setIsExpanded(false)
      window.requestAnimationFrame(() => {
        const el = document.getElementById('certifications')
        if (el) {
          const yOffset = -90
          const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
          window.scrollTo({ top: y, behavior: 'smooth' })
        }
      })
    } else {
      setIsExpanded(true)
    }
  }

  return (
    <section
      id="certifications"
      className="section container"
      aria-labelledby="certifications-heading"
    >
      <MotionReveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            id="certifications-heading"
            eyebrow="Verified Credentials"
            title={
              <>
                Licenses &amp;
                <br />
                certifications.
              </>
            }
          />
          <span className="inline-flex items-center gap-2 font-mono text-xs text-[#6EE7B7] bg-emerald-500/[0.08] px-3 py-1.5 rounded-full border border-emerald-500/25">
            <Award size={14} className="text-[#10B981]" aria-hidden="true" />
            <span>{certifications.length} VERIFIED CREDENTIALS</span>
          </span>
        </div>
      </MotionReveal>

      {/* Certificates Grid */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
        {displayedCerts.map((cert, index) => {
          const targetUrl = cert.credentialUrl || cert.url
          const displayDate = cert.issueDate || cert.issued

          return (
            <motion.div
              key={cert.title || index}
              initial={{ opacity: 0, y: 10 }}
              animate={isExpanded && index >= 3 ? { opacity: 1, y: 0 } : undefined}
              whileInView={index < 3 ? { opacity: 1, y: 0 } : undefined}
              viewport={{ once: true, amount: 0.08 }}
              transition={{
                duration: 0.24,
                delay: Math.min((index % 3) * 0.04, 0.12),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="h-full"
            >
              <SpotlightCard
                as="article"
                className="cert-card h-full bg-[#0B0F16]/85 backdrop-blur-md border border-white/[0.08] hover:border-white/[0.16] p-6 rounded-xl flex flex-col justify-between transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.55)] group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/[0.06]">
                    <div className="inline-flex items-start gap-1.5 text-[#10B981] min-w-0">
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="text-xs font-mono uppercase tracking-[0.06em] leading-snug">
                        {cert.issuer}
                      </span>
                    </div>
                    {displayDate && (
                      <span className="text-[11px] font-mono text-[#64748B] shrink-0 whitespace-nowrap pt-0.5">
                        {displayDate}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-display text-[18px] font-bold leading-snug text-[#F8FAFC] group-hover:text-[#34D399] transition-colors">
                    {cert.title}
                  </h3>

                  {cert.credentialId && (
                    <p className="mt-2 font-mono text-[11px] text-[#64748B] break-all">
                      ID · {cert.credentialId}
                    </p>
                  )}

                  {cert.skills && cert.skills.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Skills">
                      {cert.skills.map((skill, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-mono text-[#CBD5E1] bg-white/[0.03] px-2 py-0.5 rounded-md border border-white/[0.07]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {targetUrl ? (
                  <a
                    href={targetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group/verify mt-6 flex items-center justify-between gap-2 w-full px-3.5 py-2.5 bg-white/[0.03] hover:bg-emerald-500/[0.1] text-[#E2E8F0] hover:text-[#6EE7B7] border border-white/[0.08] hover:border-emerald-500/40 rounded-lg transition-all font-mono text-xs"
                  >
                    <span>Verify Credential</span>
                    <ArrowUpRight
                      className="w-4 h-4 text-[#94A3B8] group-hover/verify:text-[#34D399] transition-transform duration-200 group-hover/verify:translate-x-0.5 group-hover/verify:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <div className="mt-6 flex items-center justify-center gap-2 w-full px-3.5 py-2.5 bg-white/[0.02] text-[#94A3B8] border border-white/[0.07] rounded-lg font-mono text-xs">
                    <span>Verified Credential</span>
                  </div>
                )}
              </SpotlightCard>
            </motion.div>
          )
        })}
      </div>

      {/* View More / Show Less Toggle Button */}
      {showToggleButton && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={handleToggle}
            className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B0F16]/90 border border-white/[0.12] hover:border-emerald-500/45 text-[#E2E8F0] hover:text-[#6EE7B7] hover:bg-emerald-500/[0.08] font-mono text-xs uppercase tracking-[0.06em] transition-all duration-200 cursor-pointer"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
                <span>Show Less</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
                <span>View All (+{remainingCount} More)</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  )
}

export default Certifications
