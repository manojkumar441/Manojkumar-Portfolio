import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { useState } from 'react';

function ProjectArchitecturalVisual({ title, indexLabel }) {
  return (
    <div className="relative w-full h-full flex flex-col justify-between p-5 bg-[var(--bg-canvas)] overflow-hidden select-none">
      {/* Subtle architectural grid lines */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full text-[var(--border-hairline)] opacity-80"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`grid-${indexLabel}`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.75" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${indexLabel})`} />
      </svg>

      <div className="relative flex items-center justify-between">
        <span className="font-mono-tabular text-xs font-medium text-[var(--accent-lime-text)]">
          Project {indexLabel}
        </span>
        <span className="w-6 h-[2px] bg-[var(--accent-lime)]" aria-hidden="true" />
      </div>

      <div className="relative pt-4">
        <p className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] line-clamp-2">
          {title}
        </p>
      </div>
    </div>
  );
}

export default function ProjectCard({ project, index, onOpenDetails }) {
  const [imgError, setImgError] = useState(false);
  const indexLabel = String(index + 1).padStart(2, '0');
  const hasImage = Boolean(project.imageUrl) && !imgError;

  return (
    <article className="group portfolio-card portfolio-card-interactive flex flex-col overflow-hidden h-full">
      {/* Visual Preview Slot */}
      <button
        type="button"
        onClick={() => onOpenDetails(project)}
        className="relative aspect-[16/10] w-full border-b border-[var(--border-hairline)] overflow-hidden text-left focus-visible:outline-none"
        aria-label={`View details for ${project.title}`}
      >
        {hasImage ? (
          <img
            src={project.imageUrl}
            alt={`${project.title} preview`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full transition-transform duration-300 group-hover:scale-[1.02]">
            <ProjectArchitecturalVisual title={project.title} indexLabel={indexLabel} />
          </div>
        )}
      </button>

      {/* Content Body */}
      <div className="flex flex-col flex-1 p-6">
        {/* Zero-Pill Technology Line */}
        {project.technologies && project.technologies.length > 0 && (
          <p className="text-xs font-mono-tabular text-[var(--text-muted)] mb-2.5 truncate">
            {project.technologies.join(' · ')}
          </p>
        )}

        <h3 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] mb-2.5">
          {project.title}
        </h3>

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5 flex-1">
          {project.description}
        </p>

        {/* Actions */}
        <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenDetails(project)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-lime-text)] transition-colors whitespace-nowrap"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
                aria-label={`${project.title} GitHub repository`}
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="portfolio-btn-primary text-xs px-3 py-1.5 min-h-[36px]"
                aria-label={`${project.title} Live Demo`}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Live Demo</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
