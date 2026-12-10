import { ArrowDown, ArrowUp, Edit2, Plus, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatFirestoreErrorMessage } from '../services/firebase';
import { deleteSkill, upsertSkill } from '../services/firestoreService';

const ICON_OPTIONS = [
  'code',
  'layout',
  'palette',
  'atom',
  'database',
  'table',
  'server',
  'git-branch',
  'github',
  'terminal',
  'cpu',
  'boxes',
  'sparkles',
];

const EMPTY_FORM = {
  id: null,
  category: '',
  skillName: '',
  icon: 'code',
  categoryOrder: 1,
  displayOrder: 1,
  isVisible: true,
};

export default function SkillsManager({ skills, onSaved }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const grouped = useMemo(() => {
    const map = new Map();
    (skills || []).forEach((s) => {
      const cat = s.category || 'Other';
      if (!map.has(cat)) {
        map.set(cat, {
          category: cat,
          categoryOrder: s.categoryOrder ?? 99,
          items: [],
        });
      }
      map.get(cat).items.push(s);
    });
    return Array.from(map.values())
      .sort((a, b) => a.categoryOrder - b.categoryOrder)
      .map((g) => ({
        ...g,
        items: [...g.items].sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99)),
      }));
  }, [skills]);

  const existingCategories = useMemo(
    () => grouped.map((g) => g.category),
    [grouped]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category.trim() || !form.skillName.trim()) {
      setStatus({ type: 'error', text: 'Category and skill name are required.' });
      return;
    }
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      await upsertSkill(form.id, form);
      setForm(EMPTY_FORM);
      await onSaved();
      setStatus({ type: 'success', text: 'Skill saved to Firestore.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to save skill.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (skill) => {
    setForm({
      id: skill.id,
      category: skill.category,
      skillName: skill.skillName,
      icon: skill.icon || 'code',
      categoryOrder: skill.categoryOrder ?? 1,
      displayOrder: skill.displayOrder ?? 1,
      isVisible: skill.isVisible !== false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMove = async (skill, delta) => {
    try {
      await upsertSkill(skill.id, {
        ...skill,
        displayOrder: Math.max(1, (skill.displayOrder ?? 1) + delta),
      });
      await onSaved();
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to reorder skill.'),
      });
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteSkill(id);
      setConfirmDeleteId(null);
      await onSaved();
      setStatus({ type: 'success', text: 'Skill removed.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to delete skill.'),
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

      {/* Add / Edit Skill Form */}
      <form onSubmit={handleSubmit} className="portfolio-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">
            {form.id ? 'Edit Skill' : 'Add Skill'}
          </h2>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(EMPTY_FORM)}
              className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Category
            </label>
            <input
              type="text"
              list="skill-categories-list"
              required
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              placeholder="e.g. Frontend Development"
              className="portfolio-input"
            />
            <datalist id="skill-categories-list">
              {existingCategories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Skill Name
            </label>
            <input
              type="text"
              required
              value={form.skillName}
              onChange={(e) => setForm((p) => ({ ...p, skillName: e.target.value }))}
              placeholder="e.g. React.js"
              className="portfolio-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Icon
            </label>
            <select
              value={form.icon}
              onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
              className="portfolio-input"
            >
              {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>
                  {ic}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Cat Order
              </label>
              <input
                type="number"
                min={1}
                value={form.categoryOrder}
                onChange={(e) =>
                  setForm((p) => ({ ...p, categoryOrder: Number(e.target.value) }))
                }
                className="portfolio-input tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Item Order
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
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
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
            <span>{saving ? 'Saving...' : form.id ? 'Update Skill' : 'Add Skill'}</span>
          </button>
        </div>
      </form>

      {/* Skills List by Category */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {grouped.map((group) => (
          <div key={group.category} className="portfolio-card p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-hairline)]">
              <h3 className="font-display text-base font-bold">{group.category}</h3>
              <span className="text-xs font-mono-tabular text-[var(--text-muted)]">
                Order #{group.categoryOrder}
              </span>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {group.items.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {item.skillName}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] font-mono-tabular">
                      #{item.displayOrder} · {item.isVisible !== false ? 'Visible' : 'Hidden'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMove(item, -1)}
                      className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                      aria-label={`Move ${item.skillName} up`}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(item, 1)}
                      className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                      aria-label={`Move ${item.skillName} down`}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                      aria-label={`Edit ${item.skillName}`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteId === item.id ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="px-2 py-1 rounded text-xs font-semibold bg-red-600 text-white"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-red-600 hover:bg-[var(--bg-hover)]"
                        aria-label={`Delete ${item.skillName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
