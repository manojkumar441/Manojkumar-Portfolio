import { GraduationCap } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import { useReveal } from '../hooks/useReveal';

export default function Education({ education, sectionNumber = '05' }) {
  const { ref, isVisible } = useReveal();
  const visibleEdu = (education || []).filter((e) => e.isVisible !== false);

  if (visibleEdu.length === 0) return null;

  return (
    <section id="education" className="portfolio-section">
      <div
        ref={ref}
        className={`portfolio-container reveal-block ${isVisible ? 'is-visible' : ''}`}
      >
        <SectionHeading
          number={sectionNumber}
          label="Education"
          title="The learning journey."
        />

        <div className="space-y-4">
          {visibleEdu.map((item) => (
            <article
              key={item.id || item.institution}
              className="portfolio-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5 text-[var(--accent-lime-text)]" />
                </div>
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                    {item.degree}
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-1">
                    {item.institution}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 md:text-right shrink-0 pl-15 md:pl-0">
                <div>
                  <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)]">
                    Duration
                  </p>
                  <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                    {item.duration}
                  </p>
                </div>
                {item.cgpa && (
                  <div className="pl-6 border-l border-[var(--border-hairline)]">
                    <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)]">
                      CGPA
                    </p>
                    <p className="text-sm font-semibold text-[var(--accent-lime-text)] tabular-nums mt-0.5">
                      {item.cgpa}
                    </p>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
