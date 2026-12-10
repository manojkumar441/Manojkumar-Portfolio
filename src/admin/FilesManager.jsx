import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatFirestoreErrorMessage } from '../services/firebase';
import {
  deleteMediaFileRecord,
  saveMediaFileRecord,
  saveProfile,
} from '../services/firestoreService';
import { deletePortfolioFile, uploadPortfolioFile } from '../services/storageService';

export default function FilesManager({ profile, mediaFiles, onSaved }) {
  const [resumeUrl, setResumeUrl] = useState(profile?.resumeUrl || '');
  const [resumeFileName, setResumeFileName] = useState(profile?.resumeFileName || '');
  const [uploadCategory, setUploadCategory] = useState('project');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copiedId, setCopiedId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    setResumeUrl(profile?.resumeUrl || '');
    setResumeFileName(profile?.resumeFileName || '');
  }, [profile]);

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    setProgress(0);
    setStatus({ type: '', text: '' });
    try {
      const uploaded = await uploadPortfolioFile(file, 'resume', setProgress);
      await saveMediaFileRecord(uploaded);
      await saveProfile({
        ...profile,
        resumeUrl: uploaded.url,
        resumeFileName: uploaded.fileName,
      });
      setResumeUrl(uploaded.url);
      setResumeFileName(uploaded.fileName);
      await onSaved();
      setStatus({
        type: 'success',
        text: 'Resume PDF uploaded and published to Download Resume buttons.',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to upload resume.'),
      });
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSaveResumeLink = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    try {
      await saveProfile({
        ...profile,
        resumeUrl: resumeUrl.trim(),
        resumeFileName: resumeFileName.trim() || 'Resume.pdf',
      });
      await onSaved();
      setStatus({ type: 'success', text: 'Resume link updated in Firestore.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to save resume link.'),
      });
    }
  };

  const handleAssetUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAsset(true);
    setProgress(0);
    setStatus({ type: '', text: '' });
    try {
      const uploaded = await uploadPortfolioFile(file, uploadCategory, setProgress);
      await saveMediaFileRecord(uploaded);
      await onSaved();
      setStatus({ type: 'success', text: `Uploaded ${uploaded.fileName} to Firebase Storage.` });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to upload file.'),
      });
    } finally {
      setUploadingAsset(false);
    }
  };

  const handleDeleteFile = async (file) => {
    try {
      if (file.storagePath) {
        await deletePortfolioFile(file.storagePath);
      }
      await deleteMediaFileRecord(file.id);
      setConfirmDeleteId(null);
      await onSaved();
      setStatus({ type: 'success', text: 'File removed from storage and registry.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to delete file.'),
      });
    }
  };

  const handleCopyUrl = async (id, url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore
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

      {/* Active Resume Configuration */}
      <form onSubmit={handleSaveResumeLink} className="portfolio-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold">Active Portfolio Resume</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Upload a PDF resume to Firebase Storage or paste a direct resume URL.
            </p>
          </div>
          <label className="portfolio-btn-primary cursor-pointer shrink-0">
            <Upload className="w-4 h-4" />
            <span>
              {uploadingResume ? `Uploading ${progress}%` : 'Upload Resume PDF'}
            </span>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleResumeUpload}
              className="sr-only"
              disabled={uploadingResume}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Resume URL
            </label>
            <input
              type="url"
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
              placeholder="https://..."
              className="portfolio-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Display File Name
            </label>
            <input
              type="text"
              value={resumeFileName}
              onChange={(e) => setResumeFileName(e.target.value)}
              placeholder="Ramagiri_Manoj_Kumar_Resume.pdf"
              className="portfolio-input"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {resumeUrl ? (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[var(--accent-lime-text)] hover:underline inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview Active Resume</span>
            </a>
          ) : (
            <span className="text-xs text-[var(--text-muted)]">No resume URL set</span>
          )}

          <button type="submit" className="portfolio-btn-secondary">
            <Save className="w-4 h-4" />
            <span>Save Resume URL</span>
          </button>
        </div>
      </form>

      {/* Media Asset Uploader */}
      <div className="portfolio-card p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Upload Media Assets</h2>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <select
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            className="portfolio-input sm:w-48"
          >
            <option value="project">Project Image</option>
            <option value="certificate">Certificate</option>
            <option value="profile">Profile Image</option>
            <option value="other">Other Asset</option>
          </select>

          <label className="portfolio-btn-secondary cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>
              {uploadingAsset ? `Uploading (${progress}%)...` : 'Select Image or PDF'}
            </span>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleAssetUpload}
              className="sr-only"
              disabled={uploadingAsset}
            />
          </label>
        </div>
      </div>

      {/* Uploaded Files Registry */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold">Uploaded Files Registry</h2>
        {(mediaFiles || []).length === 0 ? (
          <div className="portfolio-card p-8 text-center text-sm text-[var(--text-muted)]">
            No files uploaded to Firebase Storage yet.
          </div>
        ) : (
          mediaFiles.map((file) => {
            const isPdf = (file.fileType || '').includes('pdf');
            return (
              <div
                key={file.id}
                className="portfolio-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center justify-center shrink-0">
                    {isPdf ? (
                      <FileText className="w-4 h-4 text-[var(--accent-lime-text)]" />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-[var(--accent-lime-text)]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {file.fileName}
                    </p>
                    <p className="text-xs font-mono-tabular text-[var(--text-muted)]">
                      {file.category}
                      {file.sizeBytes ? ` · ${Math.round(file.sizeBytes / 1024)} KB` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(file.id, file.url)}
                    className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
                  >
                    {copiedId === file.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--accent-lime-text)]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </a>
                  {confirmDeleteId === file.id ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(file)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(file.id)}
                      className="p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-red-600"
                      aria-label={`Delete ${file.fileName}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
