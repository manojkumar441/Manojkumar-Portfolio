import {
  ArrowDown,
  ArrowDownToLine,
  ArrowRight,
  Code2,
  Github,
  Linkedin,
  Terminal,
} from 'lucide-react';
import { useState } from 'react';

export default function Hero({ profile }) {
  const [imgError, setImgError] = useState(false);
  const socialLinks = profile?.socialLinks || {};
  const resumeUrl = profile?.resumeUrl || '';
  const isLocalResume = resumeUrl.startsWith('/');
  const downloadFileName = profile?.resumeFileName || 'Ramagiri_Manoj_Kumar_Resume.pdf';

  const scrollToProjects = (e) => {
    e.preventDefault();
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="home" className="pt-14 pb-20 md:pt-20 md:pb-24">
      <div className="portfolio-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Editorial Introduction */}
          <div className="lg:col-span-7 space-y-6">
            <p className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-lime-text)]">
              HELLO, I&apos;M
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.08] text-balance">
              {profile?.name || 'Ramagiri Manoj Kumar'}
            </h1>

            <p className="font-display text-xl sm:text-2xl font-semibold text-[var(--text-secondary)] text-balance">
              {profile?.role || 'Software Developer'}{' '}
              <span className="text-[var(--text-muted)] font-normal">focused on</span>{' '}
              <span className="underline decoration-[var(--accent-lime)] decoration-[3px] underline-offset-4 text-[var(--text-primary)]">
                {profile?.headlineAccent || 'practical applications.'}
              </span>
            </p>

            <p className="max-w-xl text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {profile?.introduction}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#projects"
                onClick={scrollToProjects}
                className="portfolio-btn-primary"
              >
                <span>View Projects</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              {resumeUrl && (
                <a
                  href={resumeUrl}
                  {...(isLocalResume
                    ? { download: downloadFileName }
                    : { target: '_blank', rel: 'noopener noreferrer' })}
                  className="portfolio-btn-secondary"
                >
                  <ArrowDownToLine className="w-4 h-4" />
                  <span>Download Resume</span>
                </a>
              )}
            </div>

            {/* Verified Social Links */}
            <div className="pt-3 flex flex-wrap items-center gap-5 text-sm text-[var(--text-secondary)]">
              {socialLinks.github && (
                <a
                  href={socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[var(--text-primary)] transition-colors py-1"
                >
                  <Github className="w-4 h-4 text-[var(--accent-lime-text)]" />
                  <span>GitHub</span>
                </a>
              )}
              {socialLinks.linkedin && (
                <a
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[var(--text-primary)] transition-colors py-1"
                >
                  <Linkedin className="w-4 h-4 text-[var(--accent-lime-text)]" />
                  <span>LinkedIn</span>
                </a>
              )}
              {socialLinks.leetcode && (
                <a
                  href={socialLinks.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[var(--text-primary)] transition-colors py-1"
                >
                  <Code2 className="w-4 h-4 text-[var(--accent-lime-text)]" />
                  <span>LeetCode</span>
                </a>
              )}
              {socialLinks.geeksforgeeks && (
                <a
                  href={socialLinks.geeksforgeeks}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[var(--text-primary)] transition-colors py-1"
                >
                  <Terminal className="w-4 h-4 text-[var(--accent-lime-text)]" />
                  <span>GeeksforGeeks</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Profile Portrait */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[290px] sm:max-w-[340px]">
              <div className="aspect-square w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
                <div className="w-full h-full rounded-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                  {profile?.profileImage && !imgError ? (
                    <img
                      src={profile.profileImage}
                      alt={`${profile?.name || 'Ramagiri Manoj Kumar'} profile portrait`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)]">
                      <span className="font-display text-5xl font-extrabold tracking-tight">
                        MK<span className="text-[var(--accent-lime-text)]">.</span>
                      </span>
                      <span className="text-xs text-[var(--text-muted)] mt-2">
                        {profile?.location || 'Hyderabad, India'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-muted)] px-2">
                <span>{profile?.location || 'Hyderabad, Telangana, India'}</span>
                <span className="font-mono-tabular">Python · React.js · SQL</span>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle Scroll Indicator */}
        <div className="mt-14 pt-6 border-t border-[var(--border-hairline)] flex items-center justify-between">
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <ArrowDown className="w-3.5 h-3.5 text-[var(--accent-lime-text)]" />
            <span>Scroll to explore</span>
          </a>
          <span className="text-xs font-mono-tabular text-[var(--text-muted)] hidden sm:inline">
            01 / Introduction
          </span>
        </div>
      </div>
    </section>
  );
}
