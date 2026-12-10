import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { formatFirestoreErrorMessage } from '../services/firebase';
import {
  deleteEducation,
  deleteExperience,
  upsertEducation,
  upsertExperience,
} from '../services/firestoreService';

const EMPTY_EDU = {
  id: null,
  institution: '',
  degree: '',
  duration: '',
  cgpa: '',
  displayOrder: 1,
  isVisible: true,
};

const EMPTY_EXP = {
  id: null,
  role: '',
  company: '',
  duration: '',
  description: '',
  displayOrder: 1,
  isVisible: true,
};

export default function EducationManager({ education, experience, onSaved }) {
  const [eduForm, setEduForm] = useState(EMPTY_EDU);
  const [expForm, setExpForm] = useState(EMPTY_EXP);
  const [savingEdu, setSavingEdu] = useState(false);
  const [savingExp, setSavingExp] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [confirmDeleteEdu, setConfirmDeleteEdu] = useState(null);
  const [confirmDeleteExp, setConfirmDeleteExp] = useState(null);

  const handleSaveEdu = async (e) => {
    e.preventDefault();
    if (!eduForm.institution.trim() || !eduForm.degree.trim() || !eduForm.duration.trim()) {
      setStatus({ type: 'error', text: 'Institution, degree, and duration are required.' });
      return;
    }
    setSavingEdu(true);
    setStatus({ type: '', text: '' });
    try {
      await upsertEducation(eduForm.id, eduForm);
      setEduForm(EMPTY_EDU);
      await onSaved();
      setStatus({ type: 'success', text: 'Education record saved.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to save education.'),
      });
    } finally {
      setSavingEdu(false);
    }
  };

  const handleDeleteEdu = async (id) => {
    try {
      await deleteEducation(id);
      setConfirmDeleteEdu(null);
      await onSaved();
      setStatus({ type: 'success', text: 'Education record deleted.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to delete record.'),
      });
    }
  };

  const handleSaveExp = async (e) => {
    e.preventDefault();
    if (!expForm.role.trim() || !expForm.company.trim() || !expForm.duration.trim()) {
      setStatus({ type: 'error', text: 'Role, company, and duration are required.' });
      return;
    }
    setSavingExp(true);
    setStatus({ type: '', text: '' });
    try {
      await upsertExperience(expForm.id, expForm);
      setExpForm(EMPTY_EXP);
      await onSaved();
      setStatus({ type: 'success', text: 'Experience entry saved.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to save experience.'),
      });
    } finally {
      setSavingExp(false);
    }
  };

  const handleDeleteExp = async (id) => {
    try {
      await deleteExperience(id);
      setConfirmDeleteExp(null);
      await onSaved();
      setStatus({ type: 'success', text: 'Experience entry deleted.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to delete experience.'),
      });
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

      {/* Education Form & List */}
      <div className="space-y-4">
        <form onSubmit={handleSaveEdu} className="portfolio-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">
              {eduForm.id ? 'Edit Education Record' : 'Add Education Record'}
            </h2>
            {eduForm.id && (
              <button
                type="button"
                onClick={() => setEduForm(EMPTY_EDU)}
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
                Institution
              </label>
              <input
                type="text"
                required
                value={eduForm.institution}
                onChange={(e) =>
                  setEduForm((p) => ({ ...p, institution: e.target.value }))
                }
                className="portfolio-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Degree
              </label>
              <input
                type="text"
                required
                value={eduForm.degree}
                onChange={(e) => setEduForm((p) => ({ ...p, degree: e.target.value }))}
                className="portfolio-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Duration
              </label>
              <input
                type="text"
                required
                value={eduForm.duration}
                onChange={(e) =>
                  setEduForm((p) => ({ ...p, duration: e.target.value }))
                }
                placeholder="2022 – 2026"
                className="portfolio-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                CGPA
              </label>
              <input
                type="text"
                value={eduForm.cgpa}
                onChange={(e) => setEduForm((p) => ({ ...p, cgpa: e.target.value }))}
                placeholder="7.16/10"
                className="portfolio-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Display Order
              </label>
              <input
                type="number"
                min={1}
                value={eduForm.displayOrder}
                onChange={(e) =>
                  setEduForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))
                }
                className="portfolio-input tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={eduForm.isVisible}
                onChange={(e) =>
                  setEduForm((p) => ({ ...p, isVisible: e.target.checked }))
                }
                className="w-4 h-4 accent-[var(--accent-lime-hover)]"
              />
              <span>Visible on public portfolio</span>
            </label>

            <button type="submit" disabled={savingEdu} className="portfolio-btn-primary">
              <Plus className="w-4 h-4" />
              <span>{savingEdu ? 'Saving...' : eduForm.id ? 'Update' : 'Add Education'}</span>
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {(education || []).map((item) => (
            <div
              key={item.id}
              className="portfolio-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-display text-base font-bold">{item.degree}</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {item.institution} · {item.duration}
                  {item.cgpa ? ` · CGPA: ${item.cgpa}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setEduForm({
                      id: item.id,
                      institution: item.institution || '',
                      degree: item.degree || '',
                      duration: item.duration || '',
                      cgpa: item.cgpa || '',
                      displayOrder: item.displayOrder ?? 1,
                      isVisible: item.isVisible !== false,
                    })
                  }
                  className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                {confirmDeleteEdu === item.id ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteEdu(item.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteEdu(item.id)}
                    className="p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-red-600"
                    aria-label="Delete education record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Optional Verified Experience Section */}
      <div className="pt-6 border-t border-[var(--border-hairline)] space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold">
            Optional Verified Experience
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            The Experience section and navigation link remain automatically hidden on the public site until you add a verified entry here.
          </p>
        </div>

        <form onSubmit={handleSaveExp} className="portfolio-card p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Role
              </label>
              <input
                type="text"
                required
                value={expForm.role}
                onChange={(e) => setExpForm((p) => ({ ...p, role: e.target.value }))}
                className="portfolio-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Company / Organization
              </label>
              <input
                type="text"
                required
                value={expForm.company}
                onChange={(e) => setExpForm((p) => ({ ...p, company: e.target.value }))}
                className="portfolio-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Duration
              </label>
              <input
                type="text"
                required
                value={expForm.duration}
                onChange={(e) => setExpForm((p) => ({ ...p, duration: e.target.value }))}
                className="portfolio-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={expForm.description}
              onChange={(e) =>
                setExpForm((p) => ({ ...p, description: e.target.value }))
              }
              className="portfolio-input"
            />
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingExp} className="portfolio-btn-secondary">
              <Plus className="w-4 h-4" />
              <span>{savingExp ? 'Saving...' : 'Add Experience Entry'}</span>
            </button>
          </div>
        </form>

        {(experience || []).length > 0 && (
          <div className="space-y-3">
            {experience.map((exp) => (
              <div
                key={exp.id}
                className="portfolio-card p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <h3 className="font-display text-base font-bold">
                    {exp.role} — {exp.company}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">{exp.duration}</p>
                </div>
                {confirmDeleteExp === exp.id ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteExp(exp.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteExp(exp.id)}
                    className="p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-red-600"
                    aria-label="Delete experience"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
