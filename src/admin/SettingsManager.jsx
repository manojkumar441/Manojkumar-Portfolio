import { Save, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatFirestoreErrorMessage } from '../services/firebase';
import { saveSiteSettings } from '../services/firestoreService';

const SECTION_LABELS = [
  { key: 'about', label: '02 / About Section' },
  { key: 'skills', label: '03 / Skills Section' },
  { key: 'projects', label: '04 / Projects Section' },
  { key: 'education', label: '05 / Education Section' },
  { key: 'highlights', label: '06 / Certifications, Achievements & Coding Profiles' },
  { key: 'contact', label: '07 / Contact Section' },
  { key: 'experience', label: 'Optional Experience Section (shows when entries exist)' },
];

export default function SettingsManager({ siteSettings, onSaved }) {
  const [form, setForm] = useState(siteSettings);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    setForm(siteSettings);
  }, [siteSettings]);

  const handleToggleSection = (key) => {
    setForm((prev) => ({
      ...prev,
      sectionVisibility: {
        ...(prev.sectionVisibility || {}),
        [key]: !(prev.sectionVisibility?.[key] ?? true),
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      await saveSiteSettings(form);
      await onSaved();
      setStatus({ type: 'success', text: 'Site settings and SEO metadata updated.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to save settings.'),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {status.text && (
        <div
          className={`p-3.5 rounded-lg border text-sm ${
            status.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
          }`}
        >
          {status.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="portfolio-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">SEO & Metadata</h2>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Website Title
            </label>
            <input
              type="text"
              required
              value={form.websiteTitle || ''}
              onChange={(e) =>
                setForm((p) => ({ ...p, websiteTitle: e.target.value }))
              }
              className="portfolio-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Meta Description
            </label>
            <textarea
              rows={3}
              required
              value={form.metaDescription || ''}
              onChange={(e) =>
                setForm((p) => ({ ...p, metaDescription: e.target.value }))
              }
              className="portfolio-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Default Theme Preference
            </label>
            <select
              value={form.defaultTheme || 'system'}
              onChange={(e) =>
                setForm((p) => ({ ...p, defaultTheme: e.target.value }))
              }
              className="portfolio-input sm:w-64"
            >
              <option value="system">System Preference</option>
              <option value="light">Light Theme</option>
              <option value="dark">Dark Theme</option>
            </select>
          </div>
        </div>

        <div className="portfolio-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">Section Visibility</h2>
          <div className="divide-y divide-[var(--border-hairline)]">
            {SECTION_LABELS.map((sec) => {
              const checked = form.sectionVisibility?.[sec.key] ?? true;
              return (
                <label
                  key={sec.key}
                  className="py-3 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {sec.label}
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleSection(sec.key)}
                    className="w-4 h-4 accent-[var(--accent-lime-hover)]"
                  />
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="portfolio-btn-primary">
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>

      {/* Admin Security & Role Assignment Guide */}
      <div className="portfolio-card p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[var(--accent-lime-text)]" />
          <h2 className="font-display text-lg font-bold">Administrator Security Setup</h2>
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Public admin registration is disabled. All reads and writes to protected collections (such as Contact Messages and Portfolio Content) are enforced server-side in <code className="font-mono-tabular text-xs">firestore.rules</code> and <code className="font-mono-tabular text-xs">storage.rules</code>.
        </p>
        <ol className="list-decimal list-inside space-y-1.5 text-sm text-[var(--text-secondary)]">
          <li>
            In Firebase Console &rarr; Authentication &rarr; Sign-in method, ensure Email/Password and Google providers are enabled.
          </li>
          <li>
            Create the owner user in Authentication &rarr; Users (or sign in via Google with the verified owner email).
          </li>
          <li>
            To authorize additional admin UIDs, add a document at <code className="font-mono-tabular text-xs">/portfolio_admins/&lt;UID&gt;</code> with <code className="font-mono-tabular text-xs">{`{ email, role: "admin", createdAt }`}</code>.
          </li>
        </ol>
      </div>
    </div>
  );
}
