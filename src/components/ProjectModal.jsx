import { Check, ExternalLink, Github, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function ProjectModal({ project, onClose }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
    if (!project) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <div>
            {project.technologies?.length > 0 && (
              <p className="text-xs font-mono-tabular text-[var(--text-muted)]">
                {project.technologies.join(' · ')}
              </p>
            )}
            <h3 className="font-display text-xl font-bold text-[var(--text-primary)] mt-0.5">
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] shrink-0"
            aria-label="Close project details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {project.imageUrl && !imgError && (
            <div className="aspect-[16/9] w-full rounded-lg border border-[var(--border-hairline)] overflow-hidden bg-[var(--bg-surface)]">
              <img
                src={project.imageUrl}
                alt={`${project.title} screenshot`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div>
            <h4 className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Overview
            </h4>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              {project.description}
            </p>
          </div>

          {project.features && project.features.length > 0 && (
            <div>
              <h4 className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)] mb-3">
                Key Features
              </h4>
              <ul className="space-y-2.5">
                {project.features.map((feat, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                  >
                    <Check className="w-4 h-4 text-[var(--accent-lime-text)] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-btn-secondary"
                >
                  <Github className="w-4 h-4" />
                  <span>View Source on GitHub</span>
                </a>
              )}
              {project.liveDemoUrl && (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-btn-primary"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Live Demo</span>
                </a>
              )}
              {!project.githubUrl && !project.liveDemoUrl && (
                <p className="text-xs text-[var(--text-muted)]">
                  Repository and live links can be configured in the admin dashboard.
                </p>
              )}
            </div>

            <button type="button" onClick={onClose} className="portfolio-btn-secondary">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
