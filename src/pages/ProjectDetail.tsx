import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  FileCode2,
  ShieldCheck,
  Terminal,
} from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { publishedProjects, type Project } from '../data/portfolio'
import { setProjectSeo } from '../utils/seo'

type CaseSectionProps = {
  num: string
  title: string
  id: string
  children: ReactNode
}

function CaseSection({ num, title, id, children }: CaseSectionProps) {
  return (
    <section className="case-section" aria-labelledby={id}>
      <div className="case-section-header">
        <span className="case-section-num">{num}</span>
        <h2 id={id}>{title}</h2>
      </div>
      <div className="case-section-body">{children}</div>
    </section>
  )
}

function CodeBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const textArea = document.createElement('textarea')
      textArea.value = code
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="code-block-wrapper">
      <div className="code-block-header flex items-center justify-between">
        <span className="code-block-label flex items-center gap-2">
          <Terminal size={12} className="text-[#b5a0f2]" aria-hidden="true" />
          <span>{label || 'Terminal Specification'}</span>
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="copy-btn"
          aria-label={copied ? 'Copied to clipboard' : 'Copy code to clipboard'}
        >
          {copied ? (
            <>
              <Check size={12} className="text-emerald-400" aria-hidden="true" />
              <span className="text-emerald-400 font-semibold">[ Copied! ]</span>
            </>
          ) : (
            <>
              <Copy size={12} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="case-code-block" tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  )
}

function isPlaceholderText(text: string): boolean {
  const trimmed = text.trim()
  if (!trimmed) return true
  const lower = trimmed.toLowerCase()
  return (
    lower.startsWith('replace') ||
    lower.startsWith('describe') ||
    lower.startsWith('document') ||
    lower.startsWith('explain') ||
    lower.startsWith('record') ||
    lower.startsWith('summarize') ||
    lower.startsWith('capture') ||
    lower.startsWith('define') ||
    lower.startsWith('clarify') ||
    lower.startsWith('list') ||
    lower.startsWith('state') ||
    lower.startsWith('add ') ||
    lower.startsWith('add\t') ||
    lower.startsWith('no results are published yet') ||
    lower.startsWith('awaiting') ||
    lower.startsWith('draft') ||
    lower.startsWith('todo') ||
    lower.startsWith('tbd') ||
    lower.includes('replace this with') ||
    lower.includes('add your real') ||
    lower.includes('editable project entry') ||
    lower.includes('editable record') ||
    lower.includes('editable entry') ||
    lower.includes('project details required') ||
    lower.includes('learning notes required')
  )
}

function getValidItems(items?: string[]): string[] {
  if (!items || !Array.isArray(items)) return []
  return items.filter((item) => typeof item === 'string' && !isPlaceholderText(item))
}

function isPlaceholder(value: unknown): boolean {
  if (!value) return true
  if (Array.isArray(value)) {
    if (value.length === 0) return true
    return value.every((item) => typeof item === 'string' && isPlaceholderText(item))
  }
  if (typeof value === 'string') {
    return isPlaceholderText(value)
  }
  return false
}

function getSecurityImpact(project: Project) {
  return (
    project.securityImpact ?? {
      focus: project.category,
      impact: project.summary,
      deliverable: project.status,
      scope: 'Authorized defensive testing scope',
    }
  )
}

export function ProjectDetail() {
  const { slug } = useParams()
  const projectIndex = publishedProjects.findIndex((entry) => entry.slug === slug)
  const project = projectIndex >= 0 ? publishedProjects[projectIndex] : undefined

  // Continuous inter-project navigation when multiple published projects exist
  const showPagination = publishedProjects.length > 1
  const prevProject = showPagination
    ? projectIndex > 0
      ? publishedProjects[projectIndex - 1]
      : publishedProjects[publishedProjects.length - 1]
    : undefined
  const nextProject = showPagination
    ? projectIndex >= 0 && projectIndex < publishedProjects.length - 1
      ? publishedProjects[projectIndex + 1]
      : publishedProjects[0]
    : undefined

  useEffect(() => {
    return setProjectSeo(project)
  }, [project])

  if (!project) {
    return (
      <section className="page-section container empty-page">
        <p className="eyebrow">Project not found</p>
        <h1>This case study doesn&apos;t exist.</h1>
        <Link className="button" to="/#projects">
          <ArrowLeft aria-hidden="true" size={18} /> Back to projects
        </Link>
      </section>
    )
  }

  const impactData = getSecurityImpact(project)

  const hasRealProblem = !isPlaceholder(project.problem)
  const hasRealObjective = !isPlaceholder(project.objective)
  const validApproach = getValidItems(project.approach)
  const hasRealApproach = validApproach.length > 0
  const validTools = getValidItems(project.tools)
  const hasRealTools = validTools.length > 0
  const hasRealImplementation = !isPlaceholder(project.implementation)
  const hasRealTesting = !isPlaceholder(project.testing)
  const hasRealChallenges = !isPlaceholder(project.challenges)
  const hasRealLimitations = !isPlaceholder(project.limitations)

  const hasAnyRealDetails =
    hasRealProblem ||
    hasRealObjective ||
    hasRealApproach ||
    hasRealTools ||
    hasRealImplementation ||
    hasRealTesting ||
    hasRealChallenges ||
    hasRealLimitations

  const sections: { id: string; title: string; content: ReactNode }[] = [
    {
      id: 'section-overview',
      title: 'Overview',
      content: <p>{project.summary}</p>,
    },
  ]

  if (hasRealProblem) {
    sections.push({
      id: 'section-problem',
      title: 'Problem statement',
      content: <p>{project.problem}</p>,
    })
  }

  if (hasRealObjective) {
    sections.push({
      id: 'section-objective',
      title: 'Objective',
      content: <p>{project.objective}</p>,
    })
  }

  if (hasRealApproach) {
    sections.push({
      id: 'section-approach',
      title: 'Technical approach',
      content: (
        <ol className="approach-list">
          {validApproach.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ),
    })
  }

  if (hasRealTools) {
    sections.push({
      id: 'section-tools',
      title: 'Tools used',
      content: (
        <ul className="tag-list flex flex-wrap gap-2">
          {validTools.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      ),
    })
  }

  if (hasRealImplementation) {
    sections.push({
      id: 'section-implementation',
      title: 'Implementation details',
      content: (
        <div className="case-implementation-stack">
          <p>{project.implementation}</p>
          {project.slug === 'password-security-checker' && (
            <>
              <CodeBlock
                label="Quick Run · Clone & Execute"
                code="git clone https://github.com/RishavK1811/Password-Security-Checker.git && cd Password-Security-Checker && python3 main.py"
              />
              <CodeBlock
                label="Python Core · 5-Rule Evaluation Pipeline (main.py)"
                code={`# Core 5-rule evaluation pipeline (main.py)
special_characters = "!@#$%^&*()-_=+[]{}|;:',.<>?/\`~"

has_min_length = len(password) >= 8
has_upper      = any(ch.isupper() for ch in password)
has_lower      = any(ch.islower() for ch in password)
has_digit      = any(ch.isdigit() for ch in password)
has_special    = any(ch in special_characters for ch in password)`}
              />
            </>
          )}
        </div>
      ),
    })
  }

  if (hasRealTesting) {
    sections.push({
      id: 'section-testing',
      title: 'Testing & verification',
      content: <p>{project.testing}</p>,
    })
  }

  if (hasRealChallenges) {
    sections.push({
      id: 'section-challenges',
      title: 'Challenges & lessons',
      content: <p>{project.challenges}</p>,
    })
  }

  if (hasRealLimitations) {
    sections.push({
      id: 'section-limitations',
      title: 'Known limitations (v1)',
      content: <p>{project.limitations}</p>,
    })
  }

  return (
    <article className="case-study">
      <header className="case-hero container">
        <div className="case-hero-grid">
          <div className="case-hero-content flex flex-col">
            <Link className="back-link flex items-center gap-2" to="/#projects">
              <ArrowLeft aria-hidden="true" size={16} /> All projects
            </Link>
            <span className="case-eyebrow">{project.category}</span>
            <h1 className="case-title">{project.title}</h1>
            <p className="case-lead">{project.summary}</p>
            <div className="case-status-row flex flex-wrap items-center gap-3 mt-5">
              <span className="case-status-pill">{project.status}</span>
            </div>
            {project.github && (
              <div className="case-actions flex flex-wrap items-center gap-3 mt-6">
                <a
                  className="button"
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`View ${project.title} repository on GitHub`}
                >
                  <Code2 aria-hidden="true" size={17} /> View GitHub Repository
                </a>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="case-content container">
        {/* Quick Takeaways / Security Impact Summary Box */}
        <div className="case-takeaways-card" aria-label="Quick Takeaways & Security Impact">
          <div className="case-takeaways-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-[#b5a0f2]" size={18} aria-hidden="true" />
              <span className="case-takeaways-title">Quick Takeaways &amp; Security Impact</span>
            </div>
            <span className="takeaways-status-pill">{impactData.deliverable}</span>
          </div>
          <div className="case-takeaways-grid">
            <div className="takeaway-item">
              <span className="takeaway-label">Core Defense Focus</span>
              <span className="takeaway-value">{impactData.focus}</span>
            </div>
            <div className="takeaway-item">
              <span className="takeaway-label">Operational Impact</span>
              <span className="takeaway-value">{impactData.impact}</span>
            </div>
            <div className="takeaway-item">
              <span className="takeaway-label">Authorized Scope</span>
              <span className="takeaway-value">{impactData.scope}</span>
            </div>
            <div className="takeaway-item">
              <span className="takeaway-label">Primary Tooling</span>
              <span className="takeaway-value">
                {project.tools && project.tools.length > 0
                  ? project.tools.join(', ')
                  : 'Python 3, Linux CLI, Virtual Lab'}
              </span>
            </div>
          </div>
        </div>

        {sections.map((sec, index) => (
          <CaseSection
            key={sec.id}
            num={String(index + 1).padStart(2, '0')}
            title={sec.title}
            id={sec.id}
          >
            {sec.content}
          </CaseSection>
        ))}

        {!hasAnyRealDetails && (
          <div className="case-progress-notice" role="status">
            <div className="progress-notice-header flex items-center gap-3">
              <div className="notice-icon-box">
                <FileCode2 aria-hidden="true" size={20} />
              </div>
              <div>
                <h3>Lab Blueprint — Documentation in Progress</h3>
                <span className="notice-sub">Awaiting verified lab execution &amp; source publication</span>
              </div>
            </div>
            <div className="progress-notice-body">
              <p>
                This entry represents an active architectural blueprint in the <strong>Labs in Progress</strong> track. It is intentionally separated from completed tools until full implementation and repeatable testing in an authorized virtual lab are finalized.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Case Study Inter-Project Navigation Cards */}
      {showPagination && prevProject && nextProject && (
        <nav className="container case-pagination" aria-label="Case study navigation">
          <div className="case-pagination-grid">
            <Link className="case-pagination-card prev" to={`/projects/${prevProject.slug}`}>
              <div className="pagination-card-meta">
                <span className="pagination-dir flex items-center gap-1.5">
                  <ArrowLeft aria-hidden="true" size={14} /> Previous Project
                </span>
                <span className="pagination-category">{prevProject.category}</span>
              </div>
              <span className="pagination-title">{prevProject.title}</span>
              <p className="pagination-desc">{prevProject.summary}</p>
            </Link>

            <Link className="case-pagination-card next" to={`/projects/${nextProject.slug}`}>
              <div className="pagination-card-meta justify-end">
                <span className="pagination-category">{nextProject.category}</span>
                <span className="pagination-dir flex items-center gap-1.5">
                  Next Project <ArrowRight aria-hidden="true" size={14} />
                </span>
              </div>
              <span className="pagination-title">{nextProject.title}</span>
              <p className="pagination-desc">{nextProject.summary}</p>
            </Link>
          </div>
        </nav>
      )}
    </article>
  )
}
