import { Edit2, Eye, EyeOff, Plus, Trash2, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { formatFirestoreErrorMessage } from '../services/firebase';
import {
  deleteProject,
  saveMediaFileRecord,
  upsertProject,
} from '../services/firestoreService';
import { uploadPortfolioFile } from '../services/storageService';

const EMPTY_PROJECT = {
  id: null,
  title: '',
  slug: '',
  description: '',
  featuresText: '',
  technologiesText: '',
  imageUrl: '',
  githubUrl: '',
  liveDemoUrl: '',
  displayOrder: 1,
  isPublished: true,
};

export default function ProjectsManager({ projects, onSaved }) {
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleEdit = (proj) => {
    setForm({
      id: proj.id,
      title: proj.title || '',
      slug: proj.slug || '',
      description: proj.description || '',
      featuresText: (proj.features || []).join('\n'),
      technologiesText: (proj.technologies || []).join(', '),
      imageUrl: proj.imageUrl || '',
      githubUrl: proj.githubUrl || '',
      liveDemoUrl: proj.liveDemoUrl || '',
      displayOrder: proj.displayOrder ?? 1,
      isPublished: proj.isPublished !== false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProgress(0);
    setStatus({ type: '', text: '' });
    try {
      const uploaded = await uploadPortfolioFile(file, 'project', setProgress);
      await saveMediaFileRecord(uploaded);
      setForm((p) => ({ ...p, imageUrl: uploaded.url }));
      setStatus({ type: 'success', text: 'Project image uploaded. Save project to apply.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Image upload failed.'),
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      setStatus({ type: 'error', text: 'Title and description are required.' });
      return;
    }

    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const features = form.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const technologies = form.technologiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await upsertProject(form.id, {
        title: form.title,
        slug: form.slug,
        description: form.description,
        features,
        technologies,
        imageUrl: form.imageUrl,
        githubUrl: form.githubUrl,
        liveDemoUrl: form.liveDemoUrl,
        displayOrder: form.displayOrder,
        isPublished: form.isPublished,
      });

      setForm(EMPTY_PROJECT);
      await onSaved();
      setStatus({ type: 'success', text: 'Project saved to Firestore.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to save project.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (proj) => {
    try {
      await upsertProject(proj.id, {
        ...proj,
        isPublished: !(proj.isPublished !== false),
      });
      await onSaved();
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to update status.'),
      });
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteProject(id);
      setConfirmDeleteId(null);
      await onSaved();
      setStatus({ type: 'success', text: 'Project deleted.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to delete project.'),
      });
    }
  };

  return (
    <div className="space-y-6">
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

      {/* Add / Edit Project Form */}
      <form onSubmit={handleSubmit} className="portfolio-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">
            {form.id ? 'Edit Project' : 'Add New Project'}
          </h2>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(EMPTY_PROJECT)}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Project Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Habit Tracker Application"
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
              value={form.displayOrder}
              onChange={(e) =>
                setForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))
              }
              className="portfolio-input tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
            Description
          </label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="portfolio-input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Technologies (comma-separated)
            </label>
            <input
              type="text"
              value={form.technologiesText}
              onChange={(e) =>
                setForm((p) => ({ ...p, technologiesText: e.target.value }))
              }
              placeholder="React.js, JavaScript, Firebase, CSS"
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Slug (optional)
            </label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
              placeholder="auto-generated-from-title"
              className="portfolio-input"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
            Key Features (one per line)
          </label>
          <textarea
            rows={4}
            value={form.featuresText}
            onChange={(e) => setForm((p) => ({ ...p, featuresText: e.target.value }))}
            placeholder="User signup and login using Firebase Authentication."
            className="portfolio-input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              GitHub Repository URL
            </label>
            <input
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
              placeholder="Leave empty if not yet linked"
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Live Demo URL
            </label>
            <input
              type="url"
              value={form.liveDemoUrl}
              onChange={(e) => setForm((p) => ({ ...p, liveDemoUrl: e.target.value }))}
              placeholder="Leave empty if not yet deployed"
              className="portfolio-input"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Project Image URL or Upload
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
              placeholder="https://..."
              className="portfolio-input flex-1"
            />
            <label className="portfolio-btn-secondary cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>{uploading ? `Uploading ${progress}%` : 'Upload Image'}</span>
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

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
              className="w-4 h-4 accent-[var(--accent-lime-hover)]"
            />
            <span>Published on public portfolio</span>
          </label>

          <button type="submit" disabled={saving} className="portfolio-btn-primary">
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : form.id ? 'Update Project' : 'Save Project'}</span>
          </button>
        </div>
      </form>

      {/* Projects List */}
      <div className="space-y-3">
        {(projects || []).map((proj) => (
          <div
            key={proj.id}
            className="portfolio-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-mono-tabular text-[var(--text-muted)]">
                  #{proj.displayOrder}
                </span>
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {proj.title}
                </h3>
                <span
                  className={`text-xs font-mono-tabular ${
                    proj.isPublished !== false
                      ? 'text-[var(--accent-lime-text)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {proj.isPublished !== false ? 'Published' : 'Draft'}
                </span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] line-clamp-1">
                {proj.description}
              </p>
              <p className="text-xs font-mono-tabular text-[var(--text-muted)]">
                {(proj.technologies || []).join(' · ')}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleTogglePublish(proj)}
                className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
              >
                {proj.isPublished !== false ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Unpublish</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Publish</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleEdit(proj)}
                className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              {confirmDeleteId === proj.id ? (
                <button
                  type="button"
                  onClick={() => handleDelete(proj.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white min-h-[36px]"
                >
                  Confirm Delete
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(proj.id)}
                  className="p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-red-600"
                  aria-label={`Delete ${proj.title}`}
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
