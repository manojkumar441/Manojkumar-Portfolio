import { Save, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatFirestoreErrorMessage } from '../services/firebase';
import { saveMediaFileRecord, saveProfile } from '../services/firestoreService';
import { uploadPortfolioFile } from '../services/storageService';

export default function ProfileManager({ profile, onSaved }) {
  const [form, setForm] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const handleSocial = (key) => (e) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: { ...(prev.socialLinks || {}), [key]: e.target.value },
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProgress(0);
    setStatus({ type: '', text: '' });

    try {
      const uploaded = await uploadPortfolioFile(file, 'profile', setProgress);
      await saveMediaFileRecord(uploaded);
      const updatedProfile = { ...form, profileImage: uploaded.url };
      setForm(updatedProfile);
      await saveProfile(updatedProfile);
      await onSaved();
      setStatus({ type: 'success', text: 'Profile image uploaded and saved.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to upload image.'),
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      await saveProfile(form);
      await onSaved();
      setStatus({ type: 'success', text: 'Hero and profile settings saved to Firestore.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Failed to save profile.'),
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
        <h2 className="font-display text-lg font-bold">Hero & Identity</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={form.name || ''}
              onChange={handleField('name')}
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Role Title
            </label>
            <input
              type="text"
              required
              value={form.role || ''}
              onChange={handleField('role')}
              className="portfolio-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Highlighted Accent Phrase
            </label>
            <input
              type="text"
              value={form.headlineAccent || ''}
              onChange={handleField('headlineAccent')}
              placeholder="practical applications."
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Location
            </label>
            <input
              type="text"
              required
              value={form.location || ''}
              onChange={handleField('location')}
              className="portfolio-input"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
            Hero Introduction
          </label>
          <textarea
            rows={3}
            required
            value={form.introduction || ''}
            onChange={handleField('introduction')}
            className="portfolio-input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={form.email || ''}
              onChange={handleField('email')}
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Phone Number
            </label>
            <input
              type="text"
              value={form.phone || ''}
              onChange={handleField('phone')}
              className="portfolio-input"
            />
          </div>
        </div>
      </div>

      {/* Profile Image */}
      <div className="portfolio-card p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Profile Image</h2>
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 rounded-lg border border-[var(--border-hairline)] overflow-hidden bg-[var(--bg-canvas)] shrink-0">
            {form.profileImage ? (
              <img
                src={form.profileImage}
                alt="Profile preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : null}
          </div>
          <div className="flex-1 space-y-2.5">
            <input
              type="url"
              value={form.profileImage || ''}
              onChange={handleField('profileImage')}
              placeholder="https://..."
              className="portfolio-input"
            />
            <label className="portfolio-btn-secondary inline-flex cursor-pointer text-xs">
              <Upload className="w-3.5 h-3.5" />
              <span>
                {uploading ? `Uploading (${progress}%)...` : 'Upload New Image'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
                disabled={uploading}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="portfolio-card p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Social Profiles</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              GitHub URL
            </label>
            <input
              type="url"
              value={form.socialLinks?.github || ''}
              onChange={handleSocial('github')}
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={form.socialLinks?.linkedin || ''}
              onChange={handleSocial('linkedin')}
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              LeetCode URL
            </label>
            <input
              type="url"
              value={form.socialLinks?.leetcode || ''}
              onChange={handleSocial('leetcode')}
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              GeeksforGeeks URL
            </label>
            <input
              type="url"
              value={form.socialLinks?.geeksforgeeks || ''}
              onChange={handleSocial('geeksforgeeks')}
              className="portfolio-input"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="portfolio-btn-primary">
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
        </button>
      </div>
    </form>
  );
}
