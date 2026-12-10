import {
  Atom,
  Boxes,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Github,
  Layers,
  Layout,
  Lightbulb,
  Network,
  Palette,
  Server,
  Table,
  Terminal,
} from 'lucide-react';

const ICON_MAP = {
  code: Code2,
  layout: Layout,
  palette: Palette,
  atom: Atom,
  database: Database,
  table: Table,
  server: Server,
  'git-branch': GitBranch,
  github: Github,
  terminal: Terminal,
  cpu: Cpu,
  boxes: Boxes,
  sparkles: Lightbulb,
};

/**
 * Renders a recognizable, skill-specific SVG icon for each technology/concept,
 * falling back cleanly to the configured Lucide icon for custom admin entries.
 */
function SkillIcon({ skillName, iconKey }) {
  const name = (skillName || '').toLowerCase().trim();

  if (name.includes('python')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <path
          d="M11.9 2.5c-4.2 0-3.9 1.8-3.9 1.8v1.9h4v.6H6.4S3.5 6.5 3.5 11s2.5 4.4 2.5 4.4h1.5v-2.1s-.1-2.5 2.5-2.5h4.3s2.4 0 2.4-2.3V4.6S17 2.5 11.9 2.5zm-2.3 1.3a.75.75 0 110 1.5.75.75 0 010-1.5z"
          fill="#3776AB"
        />
        <path
          d="M12.1 21.5c4.2 0 3.9-1.8 3.9-1.8v-1.9h-4v-.6h5.6s2.9.3 2.9-4.2-2.5-4.4-2.5-4.4h-1.5v2.1s.1 2.5-2.5 2.5H9.7s-2.4 0-2.4 2.3v3.9S7 21.5 12.1 21.5zm2.3-1.3a.75.75 0 110-1.5.75.75 0 010 1.5z"
          fill="#FFD43B"
        />
      </svg>
    );
  }

  if (name.includes('typescript') || name === 'ts') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="3" fill="#3178C6" />
        <path
          d="M6.8 11.2h5.2v1.3h-1.9v6.2H8.7v-6.2H6.8v-1.3zm6.6 5.9c.5.4 1.2.6 1.9.6.8 0 1.3-.3 1.3-.9 0-.5-.4-.8-1.4-1.2-1.4-.5-2.1-1.1-2.1-2.3 0-1.3 1-2.2 2.6-2.2.9 0 1.6.2 2.1.5l-.4 1.2c-.4-.3-1-.5-1.6-.5-.7 0-1.1.3-1.1.8 0 .5.4.8 1.4 1.1 1.4.5 2.1 1.2 2.1 2.4 0 1.3-1 2.3-2.8 2.3-1 0-1.9-.3-2.4-.7l.4-1.1z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (name.includes('javascript') || name === 'js') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="3" fill="#F7DF1E" />
        <path
          d="M11.1 17.6c0 1.4-.8 2.1-2 2.1-.9 0-1.5-.4-1.9-1.1l1-.6c.2.4.4.7.9.7.5 0 .8-.2.8-1V12h1.2v5.6zm3.8 2.1c-1.2 0-2-.6-2.4-1.4l1-.6c.3.5.7.8 1.4.8.6 0 1-.3.9-.7 0-.5-.4-.7-1.1-1l-.4-.2c-1-.4-1.7-1-1.7-2.1 0-1.1.8-1.9 2.1-1.9.9 0 1.6.3 2 1.2l-1 .6c-.2-.4-.5-.6-1-.6-.4 0-.7.3-.7.6 0 .4.3.6.9.9l.4.2c1.2.5 1.9 1 1.9 2.2 0 1.3-1 2-2.3 2z"
          fill="#111315"
        />
      </svg>
    );
  }

  if (name.includes('html')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <path d="M4 3l1.5 16.5L12 21.5l6.5-2L20 3H4z" fill="#E34F26" />
        <path d="M12 4.5v15.4l5.2-1.6L18.4 4.5H12z" fill="#EF652A" />
        <path
          d="M7.5 7.5h9l-.3 2.2H9.9l.2 2.1h5.8l-.5 5-3.4 1-3.4-1-.2-2.4h2.1l.1 1.1 1.4.4 1.4-.4.2-1.8H8.1L7.5 7.5z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (name.includes('tailwind')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <path
          d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.47 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.47 12 7 12z"
          fill="#06B6D4"
        />
      </svg>
    );
  }

  if (name.includes('css')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <path d="M4 3l1.5 16.5L12 21.5l6.5-2L20 3H4z" fill="#1572B6" />
        <path d="M12 4.5v15.4l5.2-1.6L18.4 4.5H12z" fill="#33A9DC" />
        <path
          d="M7.4 7.5h9.2l-.3 2.1H9.7l.2 2h6.1l-.5 5.1-3.5 1-3.5-1-.2-2.3h2.1l.1 1.1 1.5.4 1.5-.4.2-1.8H8l-.6-6.2z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (name.includes('react')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="2.1" fill="#0EA5E9" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#0EA5E9" strokeWidth="1.5" />
        <ellipse
          cx="12"
          cy="12"
          rx="9.5"
          ry="3.8"
          transform="rotate(60 12 12)"
          stroke="#0EA5E9"
          strokeWidth="1.5"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="9.5"
          ry="3.8"
          transform="rotate(120 12 12)"
          stroke="#0EA5E9"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  if (name.includes('node')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <path
          d="M12 2.2l8.5 4.9v9.8L12 21.8l-8.5-4.9V7.1L12 2.2z"
          fill="none"
          stroke="#339933"
          strokeWidth="1.8"
        />
        <circle cx="12" cy="12" r="3" fill="#339933" />
      </svg>
    );
  }

  if (name.includes('express')) {
    return <Server className="w-4 h-4 text-[var(--text-primary)]" aria-hidden="true" />;
  }

  if (name.includes('django')) {
    return <Server className="w-4 h-4 text-[#092E20] dark:text-[#44B78B]" aria-hidden="true" />;
  }

  if (name.includes('firebase')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <path d="M4.5 18.2L7 4.5l3.7 6.8L4.5 18.2z" fill="#FFA000" />
        <path d="M4.5 18.2l11-10.7 2 10.7L12 21.3l-7.5-3.1z" fill="#FFCA28" />
        <path d="M4.5 18.2l6.2-6.9 4.8-3.8-11 10.7z" fill="#F57C00" />
      </svg>
    );
  }

  if (name.includes('vite')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <path d="M20.5 4.5L12.4 19.6a.5.5 0 01-.9 0L3.5 4.5a.5.5 0 01.5-.7l8 1.5 8-1.5a.5.5 0 01.5.7z" fill="#646CFF" />
        <path d="M15.2 3.4l-5.6 1.1-.4 6.2 2.6-.6-.7 3.8 2.2-4.6-2.4.5.6-3.7 3.7-2.7z" fill="#FFD62E" />
      </svg>
    );
  }

  if (name.includes('postgres')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
        <ellipse cx="12" cy="6.5" rx="7" ry="3" stroke="#336791" strokeWidth="1.8" />
        <path
          d="M5 6.5v5.5c0 1.66 3.13 3 7 3s7-1.34 7-3V6.5"
          stroke="#336791"
          strokeWidth="1.8"
        />
        <path
          d="M5 12v5.5c0 1.66 3.13 3 7 3s7-1.34 7-3V12"
          stroke="#336791"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (name.includes('mysql')) {
    return <Database className="w-4 h-4 text-[#00758F]" aria-hidden="true" />;
  }

  if (name === 'sql' || name.includes('sql')) {
    return <Table className="w-4 h-4 text-[var(--accent-lime-text)]" aria-hidden="true" />;
  }

  if (name.includes('rest') || name.includes('api')) {
    return <Server className="w-4 h-4 text-[var(--accent-lime-text)]" aria-hidden="true" />;
  }

  if (name === 'git') {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
        <path
          d="M21.4 11.1L12.9 2.6a1.3 1.3 0 00-1.8 0L9.3 4.4l2.3 2.3a1.5 1.5 0 011.9 1.9l2.2 2.2a1.5 1.5 0 11-.9.9l-2.1-2.1v5.5a1.5 1.5 0 11-1.2 0V9.5a1.5 1.5 0 01-.8-2L8.4 5.2l-5.8 5.9a1.3 1.3 0 000 1.8l8.5 8.5a1.3 1.3 0 001.8 0l8.5-8.5a1.3 1.3 0 000-1.8z"
          fill="#F05032"
        />
      </svg>
    );
  }

  if (name.includes('github')) {
    return <Github className="w-4 h-4 text-[var(--text-primary)]" aria-hidden="true" />;
  }

  if (name.includes('vs code') || name.includes('vscode')) {
    return (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" aria-hidden="true">
        <path
          d="M17.5 2.5L9.7 9.8 5.2 6.4 3.5 7.3v9.4l1.7.9 4.5-3.4 7.8 7.3 3-1.4V3.9l-3-1.4zm0 4.4v10.2l-5.2-5.1 5.2-5.1z"
          fill="#007ACC"
        />
      </svg>
    );
  }

  if (name.includes('data structure')) {
    return <Network className="w-4 h-4 text-[var(--accent-lime-text)]" aria-hidden="true" />;
  }

  if (name.includes('object-oriented') || name.includes('oop')) {
    return <Boxes className="w-4 h-4 text-[var(--accent-lime-text)]" aria-hidden="true" />;
  }

  if (name.includes('problem solving')) {
    return <Lightbulb className="w-4 h-4 text-[var(--accent-lime-text)]" aria-hidden="true" />;
  }

  const FallbackIcon = ICON_MAP[iconKey] || Layers;
  return <FallbackIcon className="w-4 h-4 text-[var(--accent-lime-text)]" aria-hidden="true" />;
}

export default function SkillGroup({ category, skills }) {
  return (
    <div className="portfolio-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
      <div className="md:w-56 shrink-0">
        <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
          {category}
        </h3>
      </div>

      <ul className="flex-1 flex flex-wrap items-center gap-2.5">
        {skills.map((skill) => (
          <li
            key={skill.id || skill.skillName}
            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
          >
            <span className="w-6 h-6 rounded-md flex items-center justify-center shrink-0">
              <SkillIcon skillName={skill.skillName} iconKey={skill.icon} />
            </span>
            <span className="whitespace-nowrap">{skill.skillName}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
