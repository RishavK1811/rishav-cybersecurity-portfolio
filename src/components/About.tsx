import { BookOpen, FileCheck2, FlaskConical, GraduationCap, ShieldAlert, TerminalSquare } from 'lucide-react'
import { certifications, profile, publishedProjects, skills } from '../data/portfolio'
import { SectionHeading } from './SectionHeading'
import { MotionReveal, MotionStagger, MotionStaggerItem } from './ui/MotionReveal'
import { SpotlightCard } from './ui/SpotlightCard'

const METHODOLOGY_PILLARS = [
  {
    icon: FlaskConical,
    tag: '01 // ISOLATION',
    title: 'Controlled Lab Practice',
    description:
      'Grounding concepts in isolated, virtualized practice environments to study defensive controls and protocol behaviors from first principles.',
  },
  {
    icon: ShieldAlert,
    tag: '02 // GOVERNANCE',
    title: 'Strict Authorized Scope',
    description:
      'Uncompromising commitment to authorized boundaries, documented testing targets, and responsible security standards.',
  },
  {
    icon: FileCheck2,
    tag: '03 // AUDITABILITY',
    title: 'Evidence & Remediation',
    description:
      'Every exploration pairs findings with verifiable observations, root-cause analysis, and practical mitigation steps.',
  },
] as const

export function About() {
  const totalSkillsCount = skills.reduce((sum, group) => sum + group.items.length, 0)

  return (
    <section id="about" className="section container" aria-labelledby="about-title">
      <MotionReveal>
        <SectionHeading
          id="about-title"
          eyebrow="About &amp; Approach"
          title={
            <>
              Learning by building,
              <br />
              not by claiming.
            </>
          }
        />
      </MotionReveal>

      <MotionStagger
        className="about-bento-grid mt-10 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch"
        amount={0.12}
      >
        {/* Row 1 Left (7 cols): Primary Defensive Narrative */}
        <MotionStaggerItem className="md:col-span-12 lg:col-span-7 h-full">
          <SpotlightCard
            as="article"
            className="bento-tile h-full flex flex-col justify-between p-6 sm:p-7 rounded-xl border border-white/[0.08] bg-[#0B0F16]/85 backdrop-blur-md"
          >
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.09em] text-[#10B981]">
                <TerminalSquare size={14} aria-hidden="true" />
                <span>Defensive Engineering Focus</span>
              </div>
              <h3 className="mt-3 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F8FAFC]">
                From protocol fundamentals to verifiable tools
              </h3>
              <p className="mt-3.5 text-[15px] leading-[1.75] text-[#94A3B8]">
                {profile.about}
              </p>
              <p className="mt-3 text-[14px] leading-[1.7] text-[#64748B]">
                Every project here is designed to become a clear record of the problem, the approach, the evidence, and the next thing to improve.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/[0.07] flex flex-wrap gap-2">
              {['Blue Team Workflow', 'Python Automation', 'Linux Systems', 'Packet Triage'].map((chip) => (
                <span
                  key={chip}
                  className="px-2.5 py-1 rounded-md border border-white/[0.08] bg-white/[0.03] font-mono text-[11px] text-[#CBD5E1]"
                >
                  {chip}
                </span>
              ))}
            </div>
          </SpotlightCard>
        </MotionStaggerItem>

        {/* Row 1 Right (5 cols): Education & Quantified Readiness Tile */}
        <MotionStaggerItem className="md:col-span-12 lg:col-span-5 h-full">
          <SpotlightCard
            as="article"
            className="bento-tile h-full flex flex-col justify-between p-6 sm:p-7 rounded-xl border border-white/[0.08] bg-[#0B0F16]/85 backdrop-blur-md"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.09em] text-[#10B981]">
                  <GraduationCap size={15} aria-hidden="true" />
                  <span>Education &amp; Telemetry</span>
                </span>
                <span className="px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 font-mono text-[10.5px] text-[#6EE7B7]">
                  {profile.educationPeriod}
                </span>
              </div>

              <h3 className="mt-3 font-display text-lg sm:text-xl font-bold tracking-tight text-[#F8FAFC]">
                {profile.academicStatus} — Computer Applications
              </h3>
              <p className="mt-1.5 text-[13.5px] text-[#94A3B8] flex items-center gap-1.5">
                <BookOpen size={13.5} className="text-[#64748B] shrink-0" aria-hidden="true" />
                <span>{profile.institution}</span>
              </p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2.5 pt-4 border-t border-white/[0.07]">
              <div className="p-3 rounded-lg border border-white/[0.06] bg-white/[0.02]">
                <div className="font-mono text-lg font-bold text-[#F8FAFC]">{totalSkillsCount}</div>
                <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                  Core Skills
                </div>
              </div>
              <div className="p-3 rounded-lg border border-white/[0.06] bg-white/[0.02]">
                <div className="font-mono text-lg font-bold text-[#10B981]">{certifications.length}</div>
                <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                  Credentials
                </div>
              </div>
              <div className="p-3 rounded-lg border border-white/[0.06] bg-white/[0.02]">
                <div className="font-mono text-lg font-bold text-[#F8FAFC]">{publishedProjects.length}</div>
                <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                  Shipped Tool
                </div>
              </div>
            </div>
          </SpotlightCard>
        </MotionStaggerItem>

        {/* Row 2 (4 + 4 + 4 cols): Defensive Workflow Pillars */}
        {METHODOLOGY_PILLARS.map(({ icon: Icon, tag, title, description }, index) => (
          <MotionStaggerItem
            key={title}
            className={`${
              index === 2 ? 'md:col-span-12 lg:col-span-4' : 'md:col-span-6 lg:col-span-4'
            } h-full`}
          >
            <SpotlightCard
              as="article"
              className="bento-tile h-full flex flex-col justify-between p-5 sm:p-6 rounded-xl border border-white/[0.08] bg-[#0B0F16]/85 backdrop-blur-md transition-[border-color,transform] duration-200 hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-[#64748B]">
                    {tag}
                  </span>
                  <span className="w-7 h-7 rounded-md border border-white/[0.08] bg-white/[0.03] grid place-items-center text-[#10B981]">
                    <Icon size={14} aria-hidden="true" />
                  </span>
                </div>
                <h4 className="mt-3 font-display text-[16px] font-bold text-[#F8FAFC]">{title}</h4>
                <p className="mt-2 text-[13.5px] leading-[1.65] text-[#94A3B8]">{description}</p>
              </div>
            </SpotlightCard>
          </MotionStaggerItem>
        ))}
      </MotionStagger>
    </section>
  )
}
