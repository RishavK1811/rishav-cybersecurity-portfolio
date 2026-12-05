import {
  Code2,
  Cpu,
  Lock,
  Network,
  Search,
  Shield,
  Terminal,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useMemo, useState, type CSSProperties } from 'react'
import { skills } from '../data/portfolio'
import { useReveal } from '../hooks/useReveal'
import { SectionHeading } from './SectionHeading'

const categoryIcons: Record<string, LucideIcon> = {
  'Programming & Scripting': Code2,
  'Programming & Web': Code2,
  Programming: Code2,
  'Networking & Protocols': Network,
  Networking: Network,
  'Systems & Administration': Cpu,
  'Operating Systems & CLI': Cpu,
  'Operating Systems': Cpu,
  'Defensive Security & SOC': Shield,
  'Cybersecurity Concepts': Shield,
  Cybersecurity: Shield,
  'Tools & Utilities': Terminal,
  'Development Tools': Terminal,
  'Active Learning & Practice': Lock,
  'Currently Exploring': Lock,
  'Currently Learning': Lock,
}

export function Skills() {
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const activeSkills = skills.filter((group) => group.items.length > 0)
  const { ref, revealed } = useReveal<HTMLElement>()

  const totalSkillsCount = useMemo(() => {
    return activeSkills.reduce((acc, group) => acc + group.items.length, 0)
  }, [activeSkills])

  // Filter tabs with live tool counts
  const filterTabs = useMemo(() => {
    return [
      { id: 'all', label: 'All Domains', count: totalSkillsCount },
      ...activeSkills.map((group) => ({
        id: group.title,
        label: group.title,
        count: group.items.length,
      })),
    ]
  }, [activeSkills, totalSkillsCount])

  // Process category and search filtering
  const filteredGroups = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    let groups = activeSkills

    if (activeCategory !== 'all') {
      groups = groups.filter((g) => g.title === activeCategory)
    }

    if (!q) {
      return groups
    }

    return groups
      .map((group) => {
        const titleMatches = group.title.toLowerCase().includes(q)
        const matchingItems = group.items.filter((item) => item.toLowerCase().includes(q))
        if (titleMatches || matchingItems.length > 0) {
          return group
        }
        return null
      })
      .filter((g): g is (typeof activeSkills)[number] => g !== null)
  }, [activeSkills, activeCategory, searchQuery])

  // Live count of matching skills
  const matchingSkillsCount = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) {
      return filteredGroups.reduce((acc, g) => acc + g.items.length, 0)
    }
    return filteredGroups.reduce((acc, g) => {
      const matches = g.items.filter((item) => item.toLowerCase().includes(q))
      return acc + (matches.length > 0 ? matches.length : g.items.length)
    }, 0)
  }, [filteredGroups, searchQuery])

  const handleReset = () => {
    setActiveCategory('all')
    setSearchQuery('')
  }

  return (
    <section
      id="skills"
      ref={ref}
      className={`section section-surface reveal-section ${revealed ? 'is-revealed' : ''}`}
      aria-labelledby="skills-title"
    >
      <div className="container">
        <SectionHeading
          id="skills-title"
          eyebrow="Security Arsenal &amp; Technical Matrix"
          title={<>Tools, concepts,<br />and defensive capabilities.</>}
          description="A categorized matrix of practical technologies, network protocols, defensive systems, and security concepts verified through coursework, security labs, and ongoing CTF practice."
        />

        {activeSkills.length > 0 ? (
          <>
            {/* Interactive Search & Domain Filter Bar */}
            <div className="skills-matrix-controls">
              <div className="skills-filter-bar" role="group" aria-label="Filter skills by domain">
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

              <div className="skills-search-row">
                <div className="skills-search-box">
                  <Search aria-hidden="true" size={14} className="skills-search-icon" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter arsenal (e.g. Wireshark, Python, Linux, SOC)..."
                    aria-label="Filter technical arsenal"
                    className="skills-search-input"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="skills-search-clear"
                      aria-label="Clear search input"
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="skills-status-pill" aria-live="polite">
                  <span className="skills-status-dot" aria-hidden="true" />
                  <span>
                    {searchQuery.trim()
                      ? `${matchingSkillsCount} MATCHES FOUND`
                      : `${totalSkillsCount} ARSENAL NODES VERIFIED`}
                  </span>
                </div>
              </div>
            </div>

            {/* Categorized Security Matrix Grid */}
            {filteredGroups.length > 0 ? (
              <div className="skill-grid">
                {filteredGroups.map((group, index) => {
                  const Icon = categoryIcons[group.title] ?? Shield
                  const isFiltered = activeCategory === group.title
                  const q = searchQuery.toLowerCase().trim()

                  return (
                    <article
                      className={`skill-card reveal-card skill-card-animating ${isFiltered ? 'is-selected-category' : ''}`}
                      key={`${activeCategory}-${group.title}`}
                      style={{ '--stagger-index': index } as CSSProperties}
                    >
                      <div className="skill-card-top flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="skill-card-icon" aria-hidden="true">
                            <Icon size={17} />
                          </div>
                          <h3 className="skill-group-name">{group.title}</h3>
                        </div>
                        <span
                          className="skill-count-badge"
                          aria-label={`${group.items.length} tools in ${group.title}`}
                        >
                          [{group.items.length}]
                        </span>
                      </div>

                      <ul className="tag-list flex flex-wrap gap-2 mt-4" aria-label={`Skills in ${group.title}`}>
                        {group.items.map((skill) => {
                          const isMatch = Boolean(q && skill.toLowerCase().includes(q))
                          return (
                            <li
                              key={skill}
                              className={`skill-pill ${isMatch ? 'is-highlighted' : ''}`}
                            >
                              <span className="skill-pill-prefix" aria-hidden="true">&gt;</span>
                              <span className="skill-pill-text">{skill}</span>
                            </li>
                          )
                        })}
                      </ul>
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className="skills-empty-state">
                <p>
                  No tools or concepts found matching <code className="terminal-inline-code">"{searchQuery}"</code> in this category.
                </p>
                <button
                  type="button"
                  className="button button-small"
                  onClick={handleReset}
                >
                  Reset Filter &amp; Search
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="honest-placeholder" style={{ marginTop: '36px' }}>
            <p>Skill entries will appear once verified through coursework and projects.</p>
          </div>
        )}
      </div>
    </section>
  )
}
