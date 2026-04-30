import { HeroCanvas } from '@/components/HeroCanvas'
import styles from './page.module.css'

const achievements = [
  'HEC Paris x ENSAE Paris, Applied Mathematics / MiM',
  'Voodoo x Anthropic 2026 winner, Track 2',
  'Mistral AI Worldwide 2026 Top 12 of 1,700+',
  'OpenAlpha: quant platform with Mistral AI agent and SSVI calibration'
] as const

const projects = [
  {
    title: 'OpenAlpha',
    label: 'Quant platform',
    detail:
      'Research and execution surface for volatility modeling, agentic analysis, and market workflows.'
  },
  {
    title: 'Distral AI',
    label: 'Narrative LLM game',
    detail:
      'Interactive fiction system where players shape branching worlds through language.'
  },
  {
    title: 'Voodoo playable-ad pipeline',
    label: 'LLM production system',
    detail:
      'End-to-end generation workflow for playable ad concepts, iteration, and shipping speed.'
  }
] as const

export default function Home() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-label="Mathis Villaret profile">
        <HeroCanvas />

        <nav className={styles.nav} aria-label="Primary">
          <a href="https://github.com/Mathis-14">GitHub</a>
          <a href="https://www.linkedin.com/in/mathis-villaret/">LinkedIn</a>
        </nav>

        <div className={styles.heroContent}>
          <p className={styles.kicker}>LLM products x quantitative systems</p>
          <h1>Mathis Villaret</h1>
          <p className={styles.lede}>
            HEC Paris x ENSAE dual-degree student building shipped AI
            applications, research-grade finance tooling, and interactive
            systems with strong product taste.
          </p>

          <div className={styles.actions} aria-label="External links">
            <a className={styles.primaryAction} href="https://github.com/Mathis-14">
              View GitHub
            </a>
            <a className={styles.secondaryAction} href="#work">
              Explore work
            </a>
          </div>
        </div>
      </section>

      <section className={styles.signalBand} aria-label="Profile signals">
        {achievements.map((achievement) => (
          <p key={achievement}>{achievement}</p>
        ))}
      </section>

      <section id="work" className={styles.work}>
        <div className={styles.sectionHeading}>
          <p>Selected work</p>
          <h2>Systems that move from model capability to shipped product.</h2>
        </div>

        <div className={styles.projectGrid}>
          {projects.map((project) => (
            <article className={styles.projectCard} key={project.title}>
              <p>{project.label}</p>
              <h3>{project.title}</h3>
              <span>{project.detail}</span>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
