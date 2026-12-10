import {
  ArrowDownToLine,
  ArrowUp,
  Code2,
  Github,
  Linkedin,
  Terminal,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const FOOTER_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'coding-profiles', label: 'Coding Profiles' },
  { id: 'contact', label: 'Contact' },
];

export default function Footer({ profile }) {
  const year = new Date().getFullYear();
  const socialLinks = profile?.socialLinks || {};
  const resumeUrl = profile?.resumeUrl || '';
  const isLocalResume = resumeUrl.startsWith('/');
  const downloadFileName = profile?.resumeFileName || 'Ramagiri_Manoj_Kumar_Resume.pdf';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-12">
      <div className="portfolio-container flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToTop();
              }}
              className="font-display text-xl font-extrabold tracking-tight text-[var(--text-primary)] inline-block mb-2"
            >
              MK<span className="text-[var(--accent-lime-text)]">.</span>
            </a>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {profile?.name || 'Ramagiri Manoj Kumar'}
            </p>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Focused on responsive web interfaces and practical software solutions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {socialLinks.github && (
              <a
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                aria-label="GitHub Profile"
                title="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
            )}
            {socialLinks.linkedin && (
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                aria-label="LinkedIn Profile"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {socialLinks.leetcode && (
              <a
                href={socialLinks.leetcode}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                aria-label="LeetCode Profile"
                title="LeetCode"
              >
                <Code2 className="w-4 h-4" />
              </a>
            )}
            {socialLinks.geeksforgeeks && (
              <a
                href={socialLinks.geeksforgeeks}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                aria-label="GeeksforGeeks Profile"
                title="GeeksforGeeks"
              >
                <Terminal className="w-4 h-4" />
              </a>
            )}

            {resumeUrl && (
              <a
                href={resumeUrl}
                {...(isLocalResume
                  ? { download: downloadFileName }
                  : { target: '_blank', rel: 'noopener noreferrer' })}
                className="portfolio-btn-secondary text-xs px-3.5 py-2"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                <span>Resume</span>
              </a>
            )}

            <button
              type="button"
              onClick={scrollToTop}
              className="portfolio-btn-secondary text-xs px-3.5 py-2"
              aria-label="Back to top"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Back to top</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Footer Section Navigation"
          className="pt-6 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[var(--text-secondary)]"
        >
          {FOOTER_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(item.id);
              }}
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="pt-6 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <p className="tabular-nums">
            &copy; {year} {profile?.name || 'Ramagiri Manoj Kumar'}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span>{profile?.location || 'Hyderabad, Telangana, India'}</span>
            <span aria-hidden="true">·</span>
            <Link
              to="/admin/login"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
