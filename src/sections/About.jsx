import SectionHeading from '../components/SectionHeading';
import { useReveal } from '../hooks/useReveal';

export default function About({ profile, sectionNumber = '02' }) {
  const { ref, isVisible } = useReveal();

  const detailItems = [
    { label: 'Name', value: profile?.name },
    { label: 'Location', value: profile?.location },
    { label: 'Degree', value: profile?.degree },
    { label: 'University', value: profile?.university },
    { label: 'Graduation Period', value: profile?.graduationPeriod },
    { label: 'CGPA', value: profile?.cgpa, tabular: true },
  ].filter((item) => item.value);

  return (
    <section id="about" className="portfolio-section">
      <div
        ref={ref}
        className={`portfolio-container reveal-block ${isVisible ? 'is-visible' : ''}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5">
            <SectionHeading
              number={sectionNumber}
              label="About"
              title="A little about me."
              subtitle="Grounded in programming fundamentals, structured problem-solving, and clean frontend engineering."
            />
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7 space-y-8">
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-[1.75]">
              {profile?.professionalSummary}
            </p>

            {/* Compact Key Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-l border-[var(--border-hairline)] rounded-lg overflow-hidden">
              {detailItems.map((item) => (
                <div
                  key={item.label}
                  className="p-4 sm:p-5 border-r border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                >
                  <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    {item.label}
                  </p>
                  <p
                    className={`text-sm font-semibold text-[var(--text-primary)] ${
                      item.tabular ? 'tabular-nums' : ''
                    }`}
                  >
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
