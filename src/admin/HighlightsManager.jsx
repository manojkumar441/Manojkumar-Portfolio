import { Edit2, Plus, Trash2, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { formatFirestoreErrorMessage } from '../services/firebase';
import {
  deleteAchievement,
  deleteCertification,
  saveMediaFileRecord,
  upsertAchievement,
  upsertCertification,
} from '../services/firestoreService';
import { uploadPortfolioFile } from '../services/storageService';

const EMPTY_CERT = {
  id: null,
  title: '',
  organization: '',
  achievement: '',
  score: '',
  issueDate: '',
  credentialUrl: '',
  certificateImageUrl: '',
  displayOrder: 1,
  isVisible: true,
};

const EMPTY_ACH = {
  id: null,
  title: '',
  description: '',
  category: '',
  displayOrder: 1,
  isVisible: true,
};

export default function HighlightsManager({ certifications, achievements, onSaved }) {
  const [certForm, setCertForm] = useState(EMPTY_CERT);
  const [achForm, setAchForm] = useState(EMPTY_ACH);
  const [savingCert, setSavingCert] = useState(false);
  const [savingAch, setSavingAch] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [confirmDeleteCert, setConfirmDeleteCert] = useState(null);
  const [confirmDeleteAch, setConfirmDeleteAch] = useState(null);

  const handleCertUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus({ type: '', text: '' });
    try {
      const uploaded = await uploadPortfolioFile(file, 'certificate');
      await saveMediaFileRecord(uploaded);
      setCertForm((p) => ({ ...p, certificateImageUrl: uploaded.url }));
      setStatus({
        type: 'success',
        text: 'Certificate file uploaded. Click Save Certification to attach it.',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Upload failed.'),
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCert = async (e) => {
    e.preventDefault();
    if (!certForm.title.trim() || !certForm.organization.trim()) {
      setStatus({ type: 'error', text: 'Certificate title and organization are required.' });
      return;
    }
    setSavingCert(true);
    setStatus({ type: '', text: '' });
    try {
      await upsertCertification(certForm.id, certForm);
      setCertForm(EMPTY_CERT);
      await onSaved();
      setStatus({ type: 'success', text: 'Certification saved.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to save certification.'),
      });
    } finally {
      setSavingCert(false);
    }
  };

  const handleDeleteCert = async (id) => {
    try {
      await deleteCertification(id);
      setConfirmDeleteCert(null);
      await onSaved();
      setStatus({ type: 'success', text: 'Certification deleted.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to delete certification.'),
      });
    }
  };

  const handleSaveAch = async (e) => {
    e.preventDefault();
    if (!achForm.title.trim()) {
      setStatus({ type: 'error', text: 'Achievement title is required.' });
      return;
    }
    setSavingAch(true);
    setStatus({ type: '', text: '' });
    try {
      await upsertAchievement(achForm.id, achForm);
      setAchForm(EMPTY_ACH);
      await onSaved();
      setStatus({ type: 'success', text: 'Achievement saved.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to save achievement.'),
      });
    } finally {
      setSavingAch(false);
    }
  };

  const handleDeleteAch = async (id) => {
    try {
      await deleteAchievement(id);
      setConfirmDeleteAch(null);
      await onSaved();
      setStatus({ type: 'success', text: 'Achievement deleted.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to delete achievement.'),
      });
    }
  };

  return (
    <div className="space-y-8">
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

      {/* Certifications Management */}
      <div className="space-y-4">
        <form onSubmit={handleSaveCert} className="portfolio-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">
              {certForm.id ? 'Edit Certification' : 'Add Certification'}
            </h2>
            {certForm.id && (
              <button
                type="button"
                onClick={() => setCertForm(EMPTY_CERT)}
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
                Certificate Title
              </label>
              <input
                type="text"
                required
                value={certForm.title}
                onChange={(e) => setCertForm((p) => ({ ...p, title: e.target.value }))}
                className="portfolio-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Issuing Organization
              </label>
              <input
                type="text"
                required
                value={certForm.organization}
                onChange={(e) =>
                  setCertForm((p) => ({ ...p, organization: e.target.value }))
                }
                className="portfolio-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Achievement (optional)
              </label>
              <input
                type="text"
                value={certForm.achievement}
                onChange={(e) =>
                  setCertForm((p) => ({ ...p, achievement: e.target.value }))
                }
                placeholder="Gold Category"
                className="portfolio-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Score (optional)
              </label>
              <input
                type="text"
                value={certForm.score}
                onChange={(e) => setCertForm((p) => ({ ...p, score: e.target.value }))}
                placeholder="90/100"
                className="portfolio-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Issue Date (optional)
              </label>
              <input
                type="text"
                value={certForm.issueDate}
                onChange={(e) =>
                  setCertForm((p) => ({ ...p, issueDate: e.target.value }))
                }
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
                value={certForm.displayOrder}
                onChange={(e) =>
                  setCertForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))
                }
                className="portfolio-input tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Credential URL (optional)
              </label>
              <input
                type="url"
                value={certForm.credentialUrl}
                onChange={(e) =>
                  setCertForm((p) => ({ ...p, credentialUrl: e.target.value }))
                }
                placeholder="https://..."
                className="portfolio-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Certificate Image / PDF
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={certForm.certificateImageUrl}
                  onChange={(e) =>
                    setCertForm((p) => ({ ...p, certificateImageUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  className="portfolio-input flex-1"
                />
                <label className="portfolio-btn-secondary cursor-pointer text-xs px-3">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleCertUpload}
                    className="sr-only"
                    disabled={uploading}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={certForm.isVisible}
                onChange={(e) =>
                  setCertForm((p) => ({ ...p, isVisible: e.target.checked }))
                }
                className="w-4 h-4 accent-[var(--accent-lime-hover)]"
              />
              <span>Visible on public portfolio</span>
            </label>

            <button type="submit" disabled={savingCert} className="portfolio-btn-primary">
              <Plus className="w-4 h-4" />
              <span>
                {savingCert
                  ? 'Saving...'
                  : certForm.id
                  ? 'Update Certification'
                  : 'Add Certification'}
              </span>
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {(certifications || []).map((cert) => (
            <div
              key={cert.id}
              className="portfolio-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-display text-base font-bold">{cert.title}</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {[cert.organization, cert.achievement, cert.score]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setCertForm({
                      id: cert.id,
                      title: cert.title || '',
                      organization: cert.organization || '',
                      achievement: cert.achievement || '',
                      score: cert.score || '',
                      issueDate: cert.issueDate || '',
                      credentialUrl: cert.credentialUrl || '',
                      certificateImageUrl: cert.certificateImageUrl || '',
                      displayOrder: cert.displayOrder ?? 1,
                      isVisible: cert.isVisible !== false,
                    })
                  }
                  className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                {confirmDeleteCert === cert.id ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteCert(cert.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteCert(cert.id)}
                    className="p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-red-600"
                    aria-label="Delete certification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements Management */}
      <div className="pt-6 border-t border-[var(--border-hairline)] space-y-4">
        <form onSubmit={handleSaveAch} className="portfolio-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">
              {achForm.id ? 'Edit Achievement' : 'Add Achievement'}
            </h2>
            {achForm.id && (
              <button
                type="button"
                onClick={() => setAchForm(EMPTY_ACH)}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Achievement Title
              </label>
              <input
                type="text"
                required
                value={achForm.title}
                onChange={(e) => setAchForm((p) => ({ ...p, title: e.target.value }))}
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
                value={achForm.displayOrder}
                onChange={(e) =>
                  setAchForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))
                }
                className="portfolio-input tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Supporting Description (optional)
            </label>
            <input
              type="text"
              value={achForm.description}
              onChange={(e) =>
                setAchForm((p) => ({ ...p, description: e.target.value }))
              }
              className="portfolio-input"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={achForm.isVisible}
                onChange={(e) =>
                  setAchForm((p) => ({ ...p, isVisible: e.target.checked }))
                }
                className="w-4 h-4 accent-[var(--accent-lime-hover)]"
              />
              <span>Visible on public portfolio</span>
            </label>

            <button type="submit" disabled={savingAch} className="portfolio-btn-primary">
              <Plus className="w-4 h-4" />
              <span>
                {savingAch ? 'Saving...' : achForm.id ? 'Update Achievement' : 'Add Achievement'}
              </span>
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {(achievements || []).map((ach) => (
            <div
              key={ach.id}
              className="portfolio-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-display text-base font-bold">{ach.title}</h3>
                {ach.description && (
                  <p className="text-sm text-[var(--text-secondary)]">{ach.description}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setAchForm({
                      id: ach.id,
                      title: ach.title || '',
                      description: ach.description || '',
                      category: ach.category || '',
                      displayOrder: ach.displayOrder ?? 1,
                      isVisible: ach.isVisible !== false,
                    })
                  }
                  className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                {confirmDeleteAch === ach.id ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteAch(ach.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteAch(ach.id)}
                    className="p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-red-600"
                    aria-label="Delete achievement"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
