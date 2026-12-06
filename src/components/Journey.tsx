import { journey } from '../data/portfolio'
import { SectionHeading } from './SectionHeading'
import { MotionReveal, MotionStagger, MotionStaggerItem } from './ui/MotionReveal'
import { SpotlightCard } from './ui/SpotlightCard'

export function Journey() {
  return (
    <section id="journey" className="section section-surface" aria-labelledby="journey-title">
      <div className="container journey-layout">
        <MotionReveal>
          <SectionHeading
            id="journey-title"
            eyebrow="Journey &amp; Direction"
            title={<>Education &amp; hands-on<br />progression.</>}
            description="Where I am in my degree, what I am practicing right now, and the SOC or security internships I am working toward."
          />
        </MotionReveal>
        <MotionStagger>
          <ol className="timeline">
            {journey.map((item) => (
              <li key={item.title}>
                <div className="timeline-badge-col">
                  <span className="timeline-node" />
                  <span className="timeline-label">{item.label}</span>
                </div>
                <MotionStaggerItem>
                  <SpotlightCard className="timeline-card">
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </SpotlightCard>
                </MotionStaggerItem>
              </li>
            ))}
          </ol>
        </MotionStagger>
      </div>
    </section>
  )
}
