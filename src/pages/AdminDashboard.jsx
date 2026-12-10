import {
  Award,
  Check,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Settings,
  ShieldAlert,
  Sun,
  User,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import firestoreRulesRaw from '../../firestore.rules?raw';
import AboutManager from '../admin/AboutManager';
import CodingProfilesManager from '../admin/CodingProfilesManager';
import DashboardOverview from '../admin/DashboardOverview';
import EducationManager from '../admin/EducationManager';
import FilesManager from '../admin/FilesManager';
import HighlightsManager from '../admin/HighlightsManager';
import MessagesManager from '../admin/MessagesManager';
import ProfileManager from '../admin/ProfileManager';
import ProjectsManager from '../admin/ProjectsManager';
import SettingsManager from '../admin/SettingsManager';
import SkillsManager from '../admin/SkillsManager';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import { useTheme } from '../context/ThemeContext';
import { logoutAdmin } from '../services/authService';
import {
  formatFirestoreErrorMessage,
  isPermissionDeniedError,
} from '../services/firebase';
import {
  fetchAdminAllCollections,
  fetchAdminSummaryCounts,
  seedInitialPortfolioToFirestore,
} from '../services/firestoreService';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'Hero / Profile', icon: User },
  { id: 'about', label: 'About', icon: UserCheck },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'highlights', label: 'Certifications & Achievements', icon: Award },
  { id: 'coding', label: 'Coding Profiles', icon: Code2 },
  { id: 'messages', label: 'Contact Messages', icon: Inbox },
  { id: 'files', label: 'Resume & Files', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const { refreshPortfolio } = usePortfolio();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState('');
  const [permissionHelpNeeded, setPermissionHelpNeeded] = useState(false);
  const [adminData, setAdminData] = useState(null);
  const [counts, setCounts] = useState({
    totalProjects: 0,
    totalSkills: 0,
    totalCertifications: 0,
    totalAchievements: 0,
    totalMessages: 0,
    unreadMessages: 0,
  });

  const [copiedRules, setCopiedRules] = useState(false);

  const getPortfolioRulesSnippet = () => {
    const startMarker = '// --- BEGIN PORTFOLIO RULES';
    const endMarker = '// --- END PORTFOLIO RULES ---';
    const startIdx = firestoreRulesRaw.indexOf(startMarker);
    const endIdx = firestoreRulesRaw.indexOf(endMarker);
    if (startIdx !== -1 && endIdx !== -1) {
      return firestoreRulesRaw.slice(startIdx, endIdx + endMarker.length).trim();
    }
    return firestoreRulesRaw;
  };

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(getPortfolioRulesSnippet());
      setCopiedRules(true);
      setTimeout(() => setCopiedRules(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    setPermissionHelpNeeded(false);
    try {
      const allData = await fetchAdminAllCollections();
      const summaryCounts = await fetchAdminSummaryCounts();
      setAdminData(allData);
      if (summaryCounts) {
        setCounts(summaryCounts);
      }
      await refreshPortfolio();
    } catch (err) {
      setPermissionHelpNeeded(isPermissionDeniedError(err));
      setError(formatFirestoreErrorMessage(err, 'Unable to load admin data from Firestore.'));
    } finally {
      setLoading(false);
    }
  }, [refreshPortfolio]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSeedInitialData = async () => {
    setSeeding(true);
    setError('');
    setPermissionHelpNeeded(false);
    try {
      await seedInitialPortfolioToFirestore();
      await loadAll();
    } catch (err) {
      setPermissionHelpNeeded(isPermissionDeniedError(err));
      setError(formatFirestoreErrorMessage(err, 'Unable to initialize Firestore data.'));
    } finally {
      setSeeding(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const activeItem = SIDEBAR_ITEMS.find((i) => i.id === activeTab) || SIDEBAR_ITEMS[0];

  const renderContent = () => {
    if (loading && !adminData) {
      return (
        <div className="space-y-4">
          <div className="h-24 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="h-28 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] animate-pulse" />
            <div className="h-28 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] animate-pulse" />
            <div className="h-28 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] animate-pulse" />
          </div>
        </div>
      );
    }

    if (!adminData) {
      if (error) {
        return (
          <div className="portfolio-card p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Firestore Rules Merge Required
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Signed in as <span className="font-medium text-[var(--text-primary)]">{user?.email}</span>{' '}
                  ({user?.emailVerified ? 'verified' : 'unverified'}). Your{' '}
                  <code className="font-mono-tabular text-xs">habit-tracker-8b20e</code>{' '}
                  Firestore Rules need the isolated <code className="font-mono-tabular text-xs">portfolio_*</code>{' '}
                  rules merged before admin reads and seeding are allowed.
                </p>
              </div>
            </div>

            <ol className="list-decimal list-inside space-y-1.5 text-sm text-[var(--text-secondary)]">
              <li>
                Open <strong>Firebase Console → habit-tracker-8b20e → Firestore Database → Rules</strong> (database <code className="font-mono-tabular text-xs">(default)</code>).
              </li>
              <li>
                Keep your existing Habit Tracker rules intact, and paste the portfolio rules block inside{' '}
                <code className="font-mono-tabular text-xs">{'match /databases/{database}/documents { ... }'}</code>.
              </li>
              <li>
                Click <strong>Publish</strong> in Firebase Console, then click <strong>Retry Connection</strong> below.
              </li>
            </ol>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyRules}
                className="portfolio-btn-primary"
              >
                {copiedRules ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copied Portfolio Rules Block</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Portfolio Rules Block</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={loadAll}
                disabled={loading}
                className="portfolio-btn-secondary"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Retry Connection</span>
              </button>
            </div>
          </div>
        );
      }
      return null;
    }

    switch (activeTab) {
      case 'overview':
        return (
          <DashboardOverview
            counts={counts}
            adminData={adminData}
            isSeeded={adminData.isSeeded}
            seeding={seeding}
            onSeedData={handleSeedInitialData}
            onNavigateTab={setActiveTab}
          />
        );
      case 'profile':
        return <ProfileManager profile={adminData.profile} onSaved={loadAll} />;
      case 'about':
        return <AboutManager profile={adminData.profile} onSaved={loadAll} />;
      case 'skills':
        return <SkillsManager skills={adminData.skills} onSaved={loadAll} />;
      case 'projects':
        return <ProjectsManager projects={adminData.projects} onSaved={loadAll} />;
      case 'education':
        return (
          <EducationManager
            education={adminData.education}
            experience={adminData.experience}
            onSaved={loadAll}
          />
        );
      case 'highlights':
        return (
          <HighlightsManager
            certifications={adminData.certifications}
            achievements={adminData.achievements}
            onSaved={loadAll}
          />
        );
      case 'coding':
        return (
          <CodingProfilesManager
            codingProfiles={adminData.codingProfiles}
            onSaved={loadAll}
          />
        );
      case 'messages':
        return (
          <MessagesManager
            messages={adminData.contactMessages}
            onSaved={loadAll}
          />
        );
      case 'files':
        return (
          <FilesManager
            profile={adminData.profile}
            mediaFiles={adminData.mediaFiles}
            onSaved={loadAll}
          />
        );
      case 'settings':
        return (
          <SettingsManager
            siteSettings={adminData.siteSettings}
            onSaved={loadAll}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[270px] shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <Link
            to="/"
            className="font-display text-lg font-extrabold tracking-tight"
          >
            MK<span className="text-[var(--accent-lime-text)]">.</span>{' '}
            <span className="text-xs font-mono-tabular font-normal text-[var(--text-muted)] ml-1">
              Admin
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Admin Sidebar">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                  isActive
                    ? 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-[var(--accent-lime-text)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'messages' && counts.unreadMessages > 0 && (
                  <span className="text-xs font-mono-tabular font-semibold text-[var(--accent-lime-text)] tabular-nums shrink-0">
                    {counts.unreadMessages}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--border-hairline)] space-y-2">
          <div className="px-3 py-1.5">
            <p className="text-xs text-[var(--text-muted)] truncate">Signed in as</p>
            <p className="text-xs font-medium text-[var(--text-primary)] truncate">
              {user?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
              aria-label="Open admin sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-mono-tabular text-[var(--text-muted)] truncate">
                Admin / {activeItem.label}
              </p>
              <h1 className="font-display text-lg font-bold truncate">
                {activeItem.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              aria-label="Refresh dashboard data"
              title="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="portfolio-btn-secondary text-xs px-3 py-2"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {error && (
            <div
              role="alert"
              className="mb-6 p-4 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-sm text-red-800 dark:text-red-200 space-y-3"
            >
              <p>{error}</p>
              {permissionHelpNeeded && adminData && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyRules}
                    className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
                  >
                    {copiedRules ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied Portfolio Rules Block</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Portfolio Rules Block</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={loadAll}
                    disabled={loading}
                    className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>Retry Connection</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {renderContent()}
        </main>
      </div>
    </div>
  );
}
