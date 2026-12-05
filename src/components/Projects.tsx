import { ArrowUpRight, Code2, FlaskConical, MoveRight, ShieldCheck } from 'lucide-react'
import { useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { publishedProjects, type Project } from '../data/portfolio'
import { SectionHeading } from './SectionHeading'
import { MotionReveal } from './ui/MotionReveal'
import { SpotlightCard } from './ui/SpotlightCard'

export function getProjectCategory(project: Project): string {
  const cat = project.category.toLowerCase()
  const slug = project.slug.toLowerCase()
  if (slug.includes('log') || cat.includes('soc') || cat.includes('blue team')) {
    return 'Blue Team & SOC'
  }
  if (slug.includes('network') || slug.includes('netscan') || cat.includes('network')) {
    return 'Network Analysis'
  }
  if (slug.includes('password') || cat.includes('python') || cat.includes('script') || cat.includes('tooling')) {
    return 'Automation & Scripts'
  }
  if (slug.includes('web') || cat.includes('web') || cat.includes('appsec')) {
    return 'Web Security'
  }
  return project.category.split('·')[0].trim() || 'General Security'
}

export function Projects() {
  const [activeCategory, setActiveCategory] = useState<string>('all')

  const featuredProject =
    publishedProjects.find((p) => p.slug === 'password-security-checker') ?? publishedProjects[0]

  // Dynamically derive unique categories from published portfolio projects
  const categories = useMemo(() => {
    const list: string[] = []
    for (const p of publishedProjects) {
      const c = getProjectCategory(p)
      if (!list.includes(c)) {
        list.push(c)
      }
    }
    return list
  }, [])

  // Build filter options with live counter badges only when multiple categories exist
  const filterTabs = useMemo(() => {
    if (categories.length <= 1) return []
    return [
      { id: 'all', label: 'All', count: publishedProjects.length },
      ...categories.map((cat) => ({
        id: cat,
        label: cat,
        count: publishedProjects.filter((p) => getProjectCategory(p) === cat).length,
      })),
    ]
  }, [categories])

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return publishedProjects
    return publishedProjects.filter((p) => getProjectCategory(p) === activeCategory)
  }, [activeCategory])

  const showFeatured = Boolean(
    featuredProject && filteredProjects.some((p) => p.slug === featuredProject.slug)
  )
  const filteredLabs = featuredProject
    ? filteredProjects.filter((p) => p.slug !== featuredProject.slug)
    : filteredProjects
  const hasSecondaryProjects = publishedProjects.length > 1

  return (
    <section
      id="projects"
      className="section container"
      aria-labelledby="projects-title"
    >
      <MotionReveal>
      <div className="section-topline">
        <SectionHeading
          id="projects-title"
          eyebrow="Selected Work"
          title={<>Projects with<br />room for proof.</>}
          description={
            hasSecondaryProjects
              ? 'Implemented security utilities alongside structured lab work. Verified repositories link directly to source code and implementation notes.'
              : 'Verified security tooling built with Python and clean CLI diagnostics, linking directly to source repositories and implementation case studies.'
          }
        />
        {filterTabs.length > 0 && (
          <div className="project-filter-bar" role="group" aria-label="Filter projects by category">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`filter-chip ${activeCategory === tab.id ? 'is-active' : ''}`}
                aria-pressed={activeCategory === tab.id}
                onClick={() => setActiveCategory(tab.id)}
              >
                <span>{tab.label}</span>
                <span className="filter-count">[{tab.count}]</span>
              </button>
            ))}
          </div>
        )}
      </div>
      </MotionReveal>

      {/* Featured Implemented Project */}
      {showFeatured && featuredProject && (
        <MotionReveal className="featured-project-container mt-10">
          <SpotlightCard
            as="article"
            key={`${activeCategory}-${featuredProject.slug}`}
            className="project-card featured-project-card group"
          >
            <div className="project-card-info">
              <div>
                <div className="project-meta-top flex flex-wrap items-center gap-2.5">
                  <span className="featured-badge">
                    <ShieldCheck aria-hidden="true" size={13} /> Flagship Utility
                  </span>
                  <span className="project-category">{featuredProject.category}</span>
                </div>
                <h3 className="font-display tracking-tight">{featuredProject.title}</h3>
                <p>{featuredProject.summary}</p>

                {featuredProject.securityImpact && (
                  <div className="mt-5 rounded-lg border border-white/[0.08] bg-white/[0.025] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.08em]">
                      <span className="text-[#10B981]">Security Impact</span>
                      <span className="text-[#64748B]">{featuredProject.securityImpact.deliverable}</span>
                    </div>
                    <p className="!mt-1.5 !text-[13.5px] !leading-[1.6] text-[#CBD5E1]">
                      {featuredProject.securityImpact.impact}
                    </p>
                  </div>
                )}

                <div className="project-tags flex flex-wrap gap-2">
                  <span className="tag-verified rounded-md">{featuredProject.status}</span>
                  {featuredProject.tools.map((tool) => (
                    <span key={tool} className="rounded-md">{tool}</span>
                  ))}
                </div>
              </div>
              <div className="project-actions flex flex-wrap items-center gap-3">
                {featuredProject.github && (
                  <a
                    className="button rounded-lg transition-transform duration-200 hover:-translate-y-0.5"
                    href={featuredProject.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`View ${featuredProject.title} repository on GitHub`}
                  >
                    <Code2 aria-hidden="true" size={17} /> View Repository
                  </a>
                )}
                <Link
                  className="project-link group/link rounded-lg"
                  to={`/projects/${featuredProject.slug}`}
                  aria-label={`Read case study for ${featuredProject.title}`}
                >
                  <span>Case Study</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    size={16}
                    className="transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                  />
                </Link>
              </div>
            </div>

            <div
              className="project-tech-preview transition-[border-color,transform] duration-300 group-hover:border-white/[0.15] group-hover:-translate-y-0.5"
              aria-hidden="true"
            >
              <div className="tech-preview-header">
                <div className="tech-preview-controls flex items-center gap-1.5">
                  <span className="control-dot active" />
                  <span className="control-dot" />
                  <span className="control-dot" />
                </div>
                <span className="tech-preview-title">CLI Terminal · Rule-Based Validation</span>
                <span className="stat-value">Interactive Spec</span>
              </div>
              <div className="tech-preview-content">
                <div className="tech-preview-suite">
                  <div className="tech-cmd-line flex items-center gap-2">
                    <span className="tech-prompt">$</span>
                    <span className="tech-cmd">python3 main.py</span>
                  </div>
                  <div className="tech-cli-terminal">
                    <div className="cli-line">Please enter your password: **********</div>
                    <div className="cli-result-pass mt-1.5 flex items-center gap-1.5">
                      <span className="cli-status pass">Result: Meets basic rules [5/5 PASS]</span>
                    </div>
                    <div className="cli-divider my-2" />
                    <div className="cli-line">Please enter your password: mypass1</div>
                    <div className="cli-result-fail mt-1">
                      <div className="cli-status fail">Result: Does not meet basic rules [FAIL]</div>
                      <div className="cli-subtext">Unmet configured checks:</div>
                      <div className="cli-rule-item">• At least 8 characters</div>
                      <div className="cli-rule-item">• At least 1 uppercase letter</div>
                      <div className="cli-rule-item">• At least 1 special character</div>
                    </div>
                  </div>
                  <div className="tech-metric-bar flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="metric-tag">Rule Engine</span>
                    <span>Evaluates five configured checks: Length, Uppercase, Lowercase, Digits, Symbols</span>
                  </div>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </MotionReveal>
      )}

      {/* Labs in Progress Section */}
      {filteredLabs.length > 0 && (
        <div className="labs-section mt-14">
          <div className="labs-heading mb-6">
            <div className="flex items-center gap-2 mb-1.5">
              <FlaskConical aria-hidden="true" size={16} className="text-[#10B981]" />
              <span className="eyebrow m-0 text-xs">Active Research &amp; Practice</span>
            </div>
            <h3 className="text-xl font-bold text-[#F8FAFC]">Labs in Progress</h3>
            <p className="labs-description mt-2 text-sm text-[#94A3B8] max-w-2xl">
              Controlled architectural blueprints and planned utilities exploring network discovery, authentication log parsing, and defensive HTTP boundaries in isolated lab environments.
            </p>
          </div>

          <div className="project-cards">
            {filteredLabs.map((project, index) => (
              <SpotlightCard
                as="article"
                className="project-card lab-card project-card-animating"
                key={`${activeCategory}-${project.slug}`}
                style={{ '--stagger-index': showFeatured ? index + 1 : index } as CSSProperties}
              >
                <div className="project-card-info">
                  <div>
                    <div className="project-meta-top flex items-center gap-2.5">
                      <span className="lab-badge">Lab Blueprint</span>
                      <span className="project-category">{project.category}</span>
                    </div>
                    <h3>{project.title}</h3>
                    <p>{project.summary}</p>
                    <div className="project-tags flex flex-wrap gap-2">
                      <span className="tag-draft">{project.status}</span>
                      {project.tools.map((tool) => (
                        <span key={tool}>{tool}</span>
                      ))}
                    </div>
                  </div>
                  <div className="project-actions flex items-center gap-3">
                    {project.github && (
                      <a
                        className="icon-link"
                        href={project.github}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`View ${project.title} on GitHub`}
                      >
                        <Code2 aria-hidden="true" size={19} />
                      </a>
                    )}
                    {project.demo && (
                      <a
                        className="icon-link"
                        href={project.demo}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`View ${project.title} demo`}
                      >
                        <ArrowUpRight aria-hidden="true" size={19} />
                      </a>
                    )}
                    <Link
                      className="project-link"
                      to={`/projects/${project.slug}`}
                      aria-label={`View blueprint and scope for ${project.title}`}
                    >
                      Blueprint &amp; Scope <MoveRight aria-hidden="true" size={17} />
                    </Link>
                  </div>
                </div>

                <div className="project-tech-preview" aria-hidden="true">
                  <div className="tech-preview-header">
                    <div className="tech-preview-controls flex items-center gap-1.5">
                      <span className="control-dot" />
                      <span className="control-dot" />
                      <span className="control-dot" />
                    </div>
                    <span className="tech-preview-title">
                      {project.slug === 'network-scanner'
                        ? 'Host Discovery Matrix'
                        : project.slug === 'security-log-analyzer'
                        ? 'Parser Engine Stream'
                        : 'Defense Sandbox Inspector'}
                    </span>
                    <span className="stat-value">Sample Spec · Non-Executed</span>
                  </div>
                  <div className="tech-preview-content">
                    {project.slug === 'network-scanner' ? (
                      <div className="tech-preview-suite">
                        <div className="tech-cmd-line flex items-center gap-2">
                          <span className="tech-prompt">$</span>
                          <span className="tech-cmd">./netscan --range 192.168.1.0/24 --ports 22,80,443</span>
                        </div>
                        <div className="tech-matrix-wrap">
                          <div className="tech-matrix-row tech-matrix-head">
                            <span>Target Host</span>
                            <span>RTT</span>
                            <span>Port 22 (SSH)</span>
                            <span>Port 80 (HTTP)</span>
                            <span>Port 443 (TLS)</span>
                          </div>
                          <div className="tech-matrix-row">
                            <span className="host-name">192.168.1.1 [GW]</span>
                            <span className="host-rtt">0.4ms</span>
                            <span className="port-state port-filtered">FILTERED</span>
                            <span className="port-state port-open">OPEN (HTTP/2)</span>
                            <span className="port-state port-open">OPEN (TLS 1.3)</span>
                          </div>
                          <div className="tech-matrix-row">
                            <span className="host-name">192.168.1.10 [SRV]</span>
                            <span className="host-rtt">1.1ms</span>
                            <span className="port-state port-open">OPEN (OpenSSH)</span>
                            <span className="port-state port-closed">CLOSED</span>
                            <span className="port-state port-closed">CLOSED</span>
                          </div>
                          <div className="tech-matrix-row">
                            <span className="host-name">192.168.1.24 [LAB]</span>
                            <span className="host-rtt">0.8ms</span>
                            <span className="port-state port-filtered">FILTERED</span>
                            <span className="port-state port-open">OPEN (DevApp)</span>
                            <span className="port-state port-closed">CLOSED</span>
                          </div>
                        </div>
                        <div className="tech-metric-bar flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="metric-tag">Spec Model</span>
                          <span>Illustrative port discovery matrix · Simulated RFC 1918 virtual lab</span>
                        </div>
                      </div>
                    ) : project.slug === 'security-log-analyzer' ? (
                      <div className="tech-preview-suite">
                        <div className="tech-cmd-line flex items-center gap-2">
                          <span className="tech-prompt">$</span>
                          <span className="tech-cmd">./log-analyzer --source /var/log/auth.log</span>
                        </div>
                        <div className="tech-events-stream">
                          <div className="tech-event-item">
                            <span className="event-time">14:22:01.402</span>
                            <span className="event-badge badge-warn">AUTH_FAIL</span>
                            <span className="event-desc">src=10.0.0.45:51224 user=admin [Failed password]</span>
                          </div>
                          <div className="tech-event-item">
                            <span className="event-time">14:22:03.811</span>
                            <span className="event-badge badge-warn">AUTH_FAIL</span>
                            <span className="event-desc">src=10.0.0.45:51228 user=root [Invalid credential]</span>
                          </div>
                          <div className="tech-event-item event-spike">
                            <span className="event-time">14:22:05.190</span>
                            <span className="event-badge badge-alert">SPIKE_TRIGGER</span>
                            <span className="event-desc">rule=MultipleAuthFailuresThreshold count=5/30s</span>
                          </div>
                        </div>
                        <div className="tech-metric-bar flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="metric-tag">Spec Model</span>
                          <span>Illustrative log anomaly parser · Synthetic test events</span>
                        </div>
                      </div>
                    ) : (
                      <div className="tech-preview-suite">
                        <div className="tech-cmd-line flex items-center gap-2">
                          <span className="tech-prompt">$</span>
                          <span className="tech-cmd">curl -i -X POST http://localhost:8080/api/transfer</span>
                        </div>
                        <div className="tech-sandbox-grid">
                          <div className="sandbox-card sandbox-req">
                            <div className="sandbox-card-header">
                              <span className="sandbox-tag tag-req">TEST REQUEST</span>
                              <span className="sandbox-method">POST /api/transfer</span>
                            </div>
                            <div className="sandbox-body">
                              <div>Origin: https://untrusted.test</div>
                              <div className="sandbox-warn">CSRF Token: [MISSING / INVALID]</div>
                            </div>
                          </div>
                          <div className="sandbox-card sandbox-res">
                            <div className="sandbox-card-header">
                              <span className="sandbox-tag tag-res">DEFENSIVE RESPONSE</span>
                              <span className="sandbox-status">403 FORBIDDEN</span>
                            </div>
                            <div className="sandbox-body">
                              <div>CSP: default-src &apos;self&apos; · XFO: DENY</div>
                              <div>X-Content-Type-Options: nosniff</div>
                            </div>
                          </div>
                        </div>
                        <div className="tech-metric-bar flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="metric-tag">Spec Model</span>
                          <span>Defensive HTTP header verification · Local sandbox suite</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      )}

      {filteredProjects.length === 0 && (
        <div className="honest-placeholder mt-10">
          <p>No projects currently match the &quot;{activeCategory}&quot; category filter.</p>
        </div>
      )}
    </section>
  )
}
