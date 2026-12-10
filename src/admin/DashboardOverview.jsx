import {
  Award,
  CheckCircle2,
  Code2,
  Database,
  FolderGit2,
  Inbox,
  Mail,
  Wrench,
} from 'lucide-react';

export default function DashboardOverview({
  counts,
  adminData,
  isSeeded,
  seeding,
  onSeedData,
  onNavigateTab,
}) {
  const stats = [
    {
      label: 'Total Projects',
      value: counts.totalProjects,
      icon: FolderGit2,
      tab: 'projects',
    },
    {
      label: 'Total Skills',
      value: counts.totalSkills,
      icon: Wrench,
      tab: 'skills',
    },
    {
      label: 'Certifications',
      value: counts.totalCertifications,
      icon: Award,
      tab: 'highlights',
    },
    {
      label: 'Achievements',
      value: counts.totalAchievements,
      icon: CheckCircle2,
      tab: 'highlights',
    },
    {
      label: 'Total Messages',
      value: counts.totalMessages,
      icon: Mail,
      tab: 'messages',
    },
    {
      label: 'Unread Messages',
      value: counts.unreadMessages,
      icon: Inbox,
      tab: 'messages',
      highlight: counts.unreadMessages > 0,
    },
  ];

  const recentMessages = (adminData.contactMessages || []).slice(0, 5);

  const hasMissingCollections =
    !isSeeded ||
    (adminData.projects || []).length === 0 ||
    (adminData.skills || []).length === 0 ||
    (adminData.education || []).length === 0 ||
    (adminData.certifications || []).length === 0 ||
    (adminData.achievements || []).length === 0 ||
    (adminData.codingProfiles || []).length === 0;

  return (
    <div className="space-y-8">
      {/* Initialization Banner when Firestore is not yet populated */}
      {hasMissingCollections && (
        <div className="portfolio-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[var(--accent-lime-hover)]">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {isSeeded ? 'Sync Missing Portfolio Sections' : 'Initialize Portfolio Database'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Some Firestore portfolio collections (projects, skills, education, certifications, achievements, or coding profiles) are currently empty. Click to populate all verified resume and GitHub records into Firestore.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={onSeedData}
            className="portfolio-btn-primary shrink-0"
          >
            <Database className="w-4 h-4" />
            <span>{seeding ? 'Syncing...' : 'Sync Portfolio Data'}</span>
          </button>
        </div>
      )}

      {/* Summary Counts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onNavigateTab(stat.tab)}
              className="portfolio-card portfolio-card-interactive p-5 text-left flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)]">
                  {stat.label}
                </p>
                <p
                  className={`font-display text-3xl font-bold tabular-nums mt-1 ${
                    stat.highlight
                      ? 'text-[var(--accent-lime-text)]'
                      : 'text-[var(--text-primary)]'
                  }`}
                >
                  {stat.value}
                </p>
              </div>
              <div className="w-11 h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[var(--accent-lime-text)]" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Actions & Recent Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 portfolio-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Recent Contact Messages
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('messages')}
              className="text-xs font-semibold text-[var(--accent-lime-text)] hover:underline"
            >
              Open Inbox
            </button>
          </div>

          {recentMessages.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-6">
              No contact messages have been received yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {recentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="py-3.5 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {msg.fullName}
                      </p>
                      {!msg.isRead && (
                        <span className="text-xs font-mono-tabular text-[var(--accent-lime-text)]">
                          Unread
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {msg.subject} · {msg.inquiryType}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('messages')}
                    className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 portfolio-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Quick Management
          </h2>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onNavigateTab('projects')}
              className="w-full portfolio-btn-secondary justify-start"
            >
              <FolderGit2 className="w-4 h-4 text-[var(--accent-lime-text)]" />
              <span>Manage Projects & URLs</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('files')}
              className="w-full portfolio-btn-secondary justify-start"
            >
              <Database className="w-4 h-4 text-[var(--accent-lime-text)]" />
              <span>Upload or Replace Resume</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('coding')}
              className="w-full portfolio-btn-secondary justify-start"
            >
              <Code2 className="w-4 h-4 text-[var(--accent-lime-text)]" />
              <span>Update Coding Problem Counts</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
