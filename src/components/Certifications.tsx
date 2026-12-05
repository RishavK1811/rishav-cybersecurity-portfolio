import { Award, ChevronDown, ChevronUp, ExternalLink, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { certifications } from '../data/portfolio'
import { useReveal } from '../hooks/useReveal'

export function Certifications() {
  const [isExpanded, setIsExpanded] = useState(false)
  const { ref, revealed } = useReveal<HTMLElement>()

  // By default show top 3
  const showToggleButton = certifications.length > 3
  const displayedCerts = isExpanded ? certifications : certifications.slice(0, 3)
  const remainingCount = Math.max(0, certifications.length - 3)

  const handleToggle = () => {
    if (isExpanded) {
      setIsExpanded(false)
      window.requestAnimationFrame(() => {
        const el = document.getElementById('certifications')
        if (el) {
          const yOffset = -90 // compensate for sticky navbar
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
      ref={ref}
      className={`py-20 px-6 relative reveal-section ${revealed ? 'is-revealed' : ''}`}
      aria-labelledby="certifications-heading"
    >
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="flex items-center gap-4 mb-12">
          <Award className="w-8 h-8 text-cyan-400" aria-hidden="true" />
          <h2 id="certifications-heading" className="text-3xl md:text-4xl font-bold text-white flex flex-wrap items-center gap-3">
            <span>Licenses &amp; Certifications</span>
            <span className="text-sm font-mono text-cyan-400/80 bg-cyan-400/10 px-3 py-1 rounded-full border border-cyan-400/20">
              TOTAL: {certifications.length}
            </span>
          </h2>
        </div>

        {/* Certificates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-500">
          {displayedCerts.map((cert, index) => {
            const targetUrl = cert.credentialUrl || cert.url
            const displayDate = cert.issueDate || cert.issued

            return (
              <div
                key={cert.title || index}
                className="bg-slate-900/50 border border-slate-800 hover:border-cyan-500/50 p-6 rounded-lg flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 group"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2 text-cyan-400">
                      <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span className="text-sm font-mono">{cert.issuer}</span>
                    </div>
                    {displayDate && (
                      <span className="text-xs font-mono text-slate-400 shrink-0 ml-2">
                        {displayDate}
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                    {cert.title}
                  </h3>

                  {cert.credentialId && (
                    <p className="text-xs font-mono text-slate-500 mb-4 break-all">
                      ID: {cert.credentialId}
                    </p>
                  )}

                  {cert.skills && cert.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-6" aria-label="Skills">
                      {cert.skills.map((skill, i) => (
                        <span
                          key={i}
                          className="text-xs font-mono text-slate-300 bg-slate-800 px-2 py-1 rounded border border-slate-700"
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
                    className="flex items-center justify-center gap-2 w-full py-2 bg-slate-800 hover:bg-cyan-950 text-cyan-400 border border-slate-700 hover:border-cyan-500/50 rounded transition-colors font-mono text-sm mt-auto"
                  >
                    <span>Verify Credential</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                ) : (
                  <div className="flex items-center justify-center gap-2 w-full py-2 bg-slate-800/50 text-slate-400 border border-slate-800 rounded font-mono text-sm mt-auto">
                    <span>Verified Credential</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* View More / Show Less Toggle Button */}
        {showToggleButton && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={handleToggle}
              className="group relative px-6 py-3 bg-transparent border border-cyan-500 text-cyan-400 font-mono text-sm uppercase tracking-wider hover:bg-cyan-500 hover:text-slate-900 transition-all duration-300 flex items-center gap-2 overflow-hidden rounded cursor-pointer"
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="w-4 h-4 group-hover:-translate-y-1 transition-transform" aria-hidden="true" />
                  <span>Show Less</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" aria-hidden="true" />
                  <span>View All (+{remainingCount} More)</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default Certifications
