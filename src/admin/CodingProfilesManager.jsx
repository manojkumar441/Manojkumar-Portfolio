import { Edit2, ExternalLink, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { formatFirestoreErrorMessage } from '../services/firebase';
import { deleteCodingProfile, upsertCodingProfile } from '../services/firestoreService';

const EMPTY_CP = {
  id: null,
  platform: '',
  profileUrl: '',
  problemsSolved: '',
  displayOrder: 1,
  isVisible: true,
};

export default function CodingProfilesManager({ codingProfiles, onSaved }) {
  const [form, setForm] = useState(EMPTY_CP);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.platform.trim() || !form.profileUrl.trim() || !form.problemsSolved.trim()) {
      setStatus({ type: 'error', text: 'Platform, profile URL, and problems solved are required.' });
      return;
    }
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      await upsertCodingProfile(form.id, form);
      setForm(EMPTY_CP);
      await onSaved();
      setStatus({ type: 'success', text: 'Coding profile saved.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to save coding profile.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteCodingProfile(id);
      setConfirmDeleteId(null);
      await onSaved();
      setStatus({ type: 'success', text: 'Coding profile removed.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to remove profile.'),
      });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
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

      <form onSubmit={handleSubmit} className="portfolio-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">
            {form.id ? 'Edit Coding Profile' : 'Add Coding Profile'}
          </h2>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(EMPTY_CP)}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              Cancel
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Platform Name
            </label>
            <input
              type="text"
              required
              value={form.platform}
              onChange={(e) => setForm((p) => ({ ...p, platform: e.target.value }))}
              placeholder="LeetCode"
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Problems Solved Count
            </label>
            <input
              type="text"
              required
              value={form.problemsSolved}
              onChange={(e) =>
                setForm((p) => ({ ...p, problemsSolved: e.target.value }))
              }
              placeholder="70+ problems solved"
              className="portfolio-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Profile URL
            </label>
            <input
              type="url"
              required
              value={form.profileUrl}
              onChange={(e) => setForm((p) => ({ ...p, profileUrl: e.target.value }))}
              placeholder="https://..."
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Order
            </label>
            <input
              type="number"
              min={1}
              value={form.displayOrder}
              onChange={(e) =>
                setForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))
              }
              className="portfolio-input tabular-nums"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={form.isVisible}
              onChange={(e) => setForm((p) => ({ ...p, isVisible: e.target.checked }))}
              className="w-4 h-4 accent-[var(--accent-lime-hover)]"
            />
            <span>Visible on public portfolio</span>
          </label>

          <button type="submit" disabled={saving} className="portfolio-btn-primary">
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : form.id ? 'Update Profile' : 'Add Profile'}</span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {(codingProfiles || []).map((cp) => (
          <div
            key={cp.id}
            className="portfolio-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold">{cp.platform}</h3>
              <p className="text-sm text-[var(--text-secondary)] tabular-nums">
                {cp.problemsSolved}
              </p>
              <a
                href={cp.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[var(--accent-lime-text)] hover:underline inline-flex items-center gap-1 mt-1"
              >
                <span className="truncate max-w-xs">{cp.profileUrl}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    id: cp.id,
                    platform: cp.platform || '',
                    profileUrl: cp.profileUrl || '',
                    problemsSolved: cp.problemsSolved || '',
                    displayOrder: cp.displayOrder ?? 1,
                    isVisible: cp.isVisible !== false,
                  })
                }
                className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              {confirmDeleteId === cp.id ? (
                <button
                  type="button"
                  onClick={() => handleDelete(cp.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white"
                >
                  Confirm
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(cp.id)}
                  className="p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-red-600"
                  aria-label={`Delete ${cp.platform}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
