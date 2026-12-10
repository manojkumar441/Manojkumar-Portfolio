import { ArrowDownToLine, Command, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({
  navItems,
  activeSection,
  resumeUrl,
  resumeFileName,
  onOpenCommand,
}) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLocalResume = Boolean(resumeUrl && resumeUrl.startsWith('/'));
  const downloadFileName = resumeFileName || 'Ramagiri_Manoj_Kumar_Resume.pdf';

  const handleNavClick = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
      <div className="portfolio-container flex h-16 items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Minimal Monogram Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="font-display text-xl font-extrabold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
          aria-label="Ramagiri Manoj Kumar Home"
        >
          MK<span className="text-[var(--accent-lime-text)]">.</span>
        </a>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-6"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[var(--accent-lime-hover)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Utilities & Primary Resume Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCommand}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-mono-tabular text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
            aria-label="Open command menu (Ctrl+K or Command+K)"
            title="Quick navigation (Ctrl+K)"
          >
            <Command className="w-3.5 h-3.5" />
            <span>K</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors shrink-0"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {resumeUrl && (
            <a
              href={resumeUrl}
              {...(isLocalResume
                ? { download: downloadFileName }
                : { target: '_blank', rel: 'noopener noreferrer' })}
              className="hidden md:inline-flex portfolio-btn-primary text-xs px-3.5 py-2"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              <span>Download Resume</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] shrink-0"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <nav
            aria-label="Mobile Navigation"
            className="portfolio-container py-4 flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`flex items-center justify-between px-3 py-3 rounded-lg text-sm font-medium min-h-[44px] transition-colors ${
                    isActive
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="text-xs font-mono-tabular text-[var(--accent-lime-text)]">
                      Active
                    </span>
                  )}
                </a>
              );
            })}

            <div className="pt-3 mt-2 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenCommand();
                }}
                className="portfolio-btn-secondary w-full sm:w-auto justify-center"
              >
                <Command className="w-4 h-4" />
                <span>Quick Search</span>
              </button>

              {resumeUrl && (
                <a
                  href={resumeUrl}
                  {...(isLocalResume
                    ? { download: downloadFileName }
                    : { target: '_blank', rel: 'noopener noreferrer' })}
                  onClick={() => setMobileOpen(false)}
                  className="portfolio-btn-primary w-full sm:w-auto justify-center"
                >
                  <ArrowDownToLine className="w-4 h-4" />
                  <span>Download Resume</span>
                </a>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
