import {
  Award,
  CheckCircle2,
  Code2,
  ExternalLink,
  Eye,
  FileText,
  Github,
  Terminal,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import SectionHeading from '../components/SectionHeading';
import { useReveal } from '../hooks/useReveal';

export default function Highlights({
  certifications,
  achievements,
  codingProfiles,
  sectionNumber = '06',
}) {
  const { ref, isVisible } = useReveal();
  const [previewCert, setPreviewCert] = useState(null);

  const visibleCerts = (certifications || []).filter((c) => c.isVisible !== false);
  const visibleAchievements = (achievements || []).filter((a) => a.isVisible !== false);
  const visibleCoding = (codingProfiles || []).filter((p) => p.isVisible !== false);

  useEffect(() => {
    if (!previewCert) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setPreviewCert(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewCert]);

  if (
    visibleCerts.length === 0 &&
    visibleAchievements.length === 0 &&
    visibleCoding.length === 0
  ) {
    return null;
  }

  return (
    <section id="highlights" className="portfolio-section">
      <div
        ref={ref}
        className={`portfolio-container reveal-block ${isVisible ? 'is-visible' : ''}`}
      >
        <SectionHeading
          number={sectionNumber}
          label="Highlights"
          title="Milestones along the way."
          subtitle="Verified assessments, certifications, problem-solving milestones, and active coding profiles."
        />

        <div className="space-y-12">
          {/* A. Certifications */}
          {visibleCerts.length > 0 && (
            <div id="certifications" className="scroll-mt-24">
              <h3 className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)] mb-5">
                Certifications
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {visibleCerts.map((cert) => {
                  const metaParts = [
                    cert.organization,
                    cert.achievement,
                    cert.score ? `Score: ${cert.score}` : '',
                    cert.issueDate,
                  ].filter(Boolean);

                  return (
                    <article
                      key={cert.id || cert.title}
                      className="portfolio-card p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <Award className="w-5 h-5 text-[var(--accent-lime-text)] shrink-0 mt-0.5" />
                          {cert.score && (
                            <span className="text-xs font-mono-tabular font-semibold text-[var(--accent-lime-text)] tabular-nums">
                              {cert.score}
                            </span>
                          )}
                        </div>
                        <h4 className="font-display text-base font-bold text-[var(--text-primary)] mb-1.5">
                          {cert.title}
                        </h4>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {metaParts.join(' · ')}
                        </p>
                      </div>

                      {(cert.certificateImageUrl || cert.credentialUrl) && (
                        <div className="pt-4 mt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-3">
                          {cert.certificateImageUrl && (
                            <button
                              type="button"
                              onClick={() => setPreviewCert(cert)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-lime-text)] transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Preview</span>
                            </button>
                          )}
                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Credential</span>
                            </a>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* B. Achievements & C. Coding Profiles Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* B. Achievements */}
            {visibleAchievements.length > 0 && (
              <div
                id="achievements"
                className={`scroll-mt-24 ${
                  visibleCoding.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
                }`}
              >
                <h3 className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)] mb-5">
                  Achievements
                </h3>
                <div className="portfolio-card divide-y divide-[var(--border-hairline)]">
                  {visibleAchievements.map((ach) => (
                    <div key={ach.id || ach.title} className="p-5 flex items-start gap-3.5">
                      <CheckCircle2 className="w-4 h-4 text-[var(--accent-lime-text)] shrink-0 mt-1" />
                      <div>
                        <p className="text-sm sm:text-base font-medium text-[var(--text-primary)]">
                          {ach.title}
                        </p>
                        {ach.description && (
                          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                            {ach.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* C. Coding Profiles */}
            {visibleCoding.length > 0 && (
              <div
                id="coding-profiles"
                className={`scroll-mt-24 ${
                  visibleAchievements.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'
                }`}
              >
                <h3 className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)] mb-5">
                  Coding Profiles
                </h3>
                <div className="space-y-4">
                  {visibleCoding.map((cp) => {
                    const lower = (cp.platform || '').toLowerCase();
                    const Icon = lower.includes('github')
                      ? Github
                      : lower.includes('leet')
                        ? Code2
                        : Terminal;
                    return (
                      <article
                        key={cp.id || cp.platform}
                        className="portfolio-card portfolio-card-interactive p-5 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4 text-[var(--accent-lime-text)]" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-display text-base font-bold text-[var(--text-primary)] truncate">
                              {cp.platform}
                            </h4>
                            <p className="text-xs sm:text-sm text-[var(--text-secondary)] tabular-nums">
                              {cp.problemsSolved}
                            </p>
                          </div>
                        </div>

                        <a
                          href={cp.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="portfolio-btn-secondary text-xs px-3 py-2 min-h-[38px]"
                        >
                          <span>Visit Profile</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Certificate Preview Modal */}
      {previewCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Certificate preview: ${previewCert.title}`}
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="w-full max-w-2xl rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-hairline)]">
              <div>
                <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {previewCert.title}
                </h4>
                <p className="text-xs text-[var(--text-muted)]">
                  {previewCert.organization}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                aria-label="Close certificate preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 bg-[var(--bg-surface)] flex flex-col items-center justify-center">
              {previewCert.certificateImageUrl.toLowerCase().includes('.pdf') ? (
                <div className="py-10 text-center space-y-4">
                  <FileText className="w-10 h-10 mx-auto text-[var(--accent-lime-text)]" />
                  <p className="text-sm text-[var(--text-secondary)]">
                    Certificate document is stored as a PDF file.
                  </p>
                  <a
                    href={previewCert.certificateImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portfolio-btn-primary"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open PDF Document</span>
                  </a>
                </div>
              ) : (
                <img
                  src={previewCert.certificateImageUrl}
                  alt={previewCert.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[65vh] w-auto rounded-lg border border-[var(--border-hairline)] object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
