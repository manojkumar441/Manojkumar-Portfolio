import {
  ArrowDownToLine,
  ArrowRight,
  Copy,
  FolderGit2,
  Lock,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function CommandMenu({
  isOpen,
  onClose,
  navItems,
  projects,
  profile,
  onSelectProject,
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef(null);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setCopiedEmail(false);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const commands = useMemo(() => {
    const items = [];

    navItems.forEach((nav) => {
      items.push({
        id: `nav-${nav.id}`,
        group: 'Sections',
        label: `Go to ${nav.label}`,
        hint: `#${nav.id}`,
        icon: ArrowRight,
        action: () => {
          onClose();
          const el = document.getElementById(nav.id);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
      });
    });

    [
      { id: 'certifications', label: 'Certifications' },
      { id: 'achievements', label: 'Achievements' },
      { id: 'coding-profiles', label: 'Coding Profiles' },
    ].forEach((sub) => {
      items.push({
        id: `sub-${sub.id}`,
        group: 'Sections',
        label: `Go to ${sub.label}`,
        hint: `#${sub.id}`,
        icon: ArrowRight,
        action: () => {
          onClose();
          const el = document.getElementById(sub.id);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
      });
    });

    (projects || []).forEach((proj) => {
      items.push({
        id: `proj-${proj.id}`,
        group: 'Projects',
        label: proj.title,
        hint: (proj.technologies || []).slice(0, 3).join(' · '),
        icon: FolderGit2,
        action: () => {
          onClose();
          if (onSelectProject) {
            onSelectProject(proj);
          } else {
            document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
          }
        },
      });
    });

    items.push({
      id: 'action-theme',
      group: 'Actions',
      label: theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme',
      hint: 'Appearance',
      icon: theme === 'dark' ? Sun : Moon,
      action: () => {
        toggleTheme();
        onClose();
      },
    });

    if (profile?.email) {
      items.push({
        id: 'action-email',
        group: 'Actions',
        label: copiedEmail ? 'Copied Email Address' : `Copy Email (${profile.email})`,
        hint: 'Clipboard',
        icon: Copy,
        action: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            setCopiedEmail(true);
            setTimeout(() => onClose(), 650);
          } catch {
            onClose();
          }
        },
      });
    }

    if (profile?.resumeUrl) {
      items.push({
        id: 'action-resume',
        group: 'Actions',
        label: 'Download Resume',
        hint: 'PDF',
        icon: ArrowDownToLine,
        action: () => {
          onClose();
          const link = document.createElement('a');
          link.href = profile.resumeUrl;
          if (profile.resumeUrl.startsWith('/')) {
            link.download = profile.resumeFileName || 'Ramagiri_Manoj_Kumar_Resume.pdf';
          } else {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
          }
          link.click();
        },
      });
    }

    items.push({
      id: 'action-admin',
      group: 'Actions',
      label: 'Admin Dashboard Login',
      hint: '/admin/login',
      icon: Lock,
      action: () => {
        onClose();
        navigate('/admin/login');
      },
    });

    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint && item.hint.toLowerCase().includes(q))
    );
  }, [navItems, projects, profile, theme, copiedEmail, query, onClose, onSelectProject, toggleTheme, navigate]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (commands.length ? (prev + 1) % commands.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          commands.length ? (prev - 1 + commands.length) % commands.length : 0
        );
      } else if (e.key === 'Enter' && commands[selectedIndex]) {
        e.preventDefault();
        commands[selectedIndex].action();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, commands, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Command menu"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-hairline)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, project, or action..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            aria-label="Search commands"
          />
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
            aria-label="Close command menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2">
          {commands.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-muted)]">
              No matching sections or actions found.
            </p>
          ) : (
            commands.map((cmd, index) => {
              const Icon = cmd.icon;
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={cmd.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left text-sm transition-colors ${
                    isSelected
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected
                          ? 'text-[var(--accent-lime-text)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    />
                    <span className="truncate font-medium">{cmd.label}</span>
                  </span>
                  <span className="text-xs text-[var(--text-muted)] font-mono-tabular shrink-0">
                    {cmd.hint}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Use Up/Down arrows and Enter to select</span>
          <span className="font-mono-tabular">ESC to close</span>
        </div>
      </div>
    </div>
  );
}
