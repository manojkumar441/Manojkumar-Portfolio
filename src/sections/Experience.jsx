import { Briefcase } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import { useReveal } from '../hooks/useReveal';

export default function Experience({ experience, sectionNumber = '06' }) {
  const { ref, isVisible } = useReveal();
  const visibleExp = (experience || []).filter((e) => e.isVisible !== false);

  // Automatically hide empty Experience section until verified entries exist
  if (visibleExp.length === 0) return null;

  return (
    <section id="experience" className="portfolio-section">
      <div
        ref={ref}
        className={`portfolio-container reveal-block ${isVisible ? 'is-visible' : ''}`}
      >
        <SectionHeading
          number={sectionNumber}
          label="Experience"
          title="Work & collaborations."
        />

        <div className="space-y-4">
          {visibleExp.map((item) => (
            <article
              key={item.id || `${item.company}-${item.role}`}
              className="portfolio-card p-6 sm:p-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <Briefcase className="w-4 h-4 text-[var(--accent-lime-text)] shrink-0" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {item.role}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">{item.company}</p>
                  </div>
                </div>
                <span className="text-xs font-mono-tabular text-[var(--text-muted)] tabular-nums">
                  {item.duration}
                </span>
              </div>
              {item.description && (
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {item.description}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
