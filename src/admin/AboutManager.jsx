import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatFirestoreErrorMessage } from '../services/firebase';
import { saveProfile } from '../services/firestoreService';

export default function AboutManager({ profile, onSaved }) {
  const [form, setForm] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      await saveProfile(form);
      await onSaved();
      setStatus({ type: 'success', text: 'About section updated in Firestore.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to save About details.'),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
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

      <div className="portfolio-card p-6 space-y-5">
        <h2 className="font-display text-lg font-bold">Professional Summary & Details</h2>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
            Professional Summary
          </label>
          <textarea
            rows={5}
            required
            value={form.professionalSummary || ''}
            onChange={handleField('professionalSummary')}
            className="portfolio-input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              University
            </label>
            <input
              type="text"
              value={form.university || ''}
              onChange={handleField('university')}
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Degree
            </label>
            <input
              type="text"
              value={form.degree || ''}
              onChange={handleField('degree')}
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Graduation Period
            </label>
            <input
              type="text"
              value={form.graduationPeriod || ''}
              onChange={handleField('graduationPeriod')}
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              CGPA
            </label>
            <input
              type="text"
              value={form.cgpa || ''}
              onChange={handleField('cgpa')}
              className="portfolio-input"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="portfolio-btn-primary">
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save About Section'}</span>
        </button>
      </div>
    </form>
  );
}
