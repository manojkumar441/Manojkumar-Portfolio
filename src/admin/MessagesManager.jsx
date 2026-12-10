import {
  CheckCircle2,
  Inbox,
  Mail,
  MailOpen,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatFirestoreErrorMessage } from '../services/firebase';
import {
  deleteContactMessage,
  markContactMessageReadStatus,
} from '../services/firestoreService';

const INQUIRY_FILTERS = [
  'All',
  'Job Opportunity',
  'Project Collaboration',
  'General Inquiry',
  'Other',
];

function formatTimestamp(ts) {
  if (!ts) return 'Just now';
  try {
    const date = ts.toDate ? ts.toDate() : new Date(ts);
    return date.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Unknown date';
  }
}

export default function MessagesManager({ messages, onSaved }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [inquiryFilter, setInquiryFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [selectedId, setSelectedId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [status, setStatus] = useState({ type: '', text: '' });

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = (messages || []).filter((m) => {
      const matchesType =
        inquiryFilter === 'All' || m.inquiryType === inquiryFilter;
      const matchesSearch =
        !q ||
        (m.fullName || '').toLowerCase().includes(q) ||
        (m.email || '').toLowerCase().includes(q) ||
        (m.subject || '').toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });

    return list.sort((a, b) => {
      const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
      return sortOrder === 'newest' ? bMs - aMs : aMs - bMs;
    });
  }, [messages, searchQuery, inquiryFilter, sortOrder]);

  const selectedMessage = useMemo(
    () => filteredMessages.find((m) => m.id === selectedId) || filteredMessages[0] || null,
    [filteredMessages, selectedId]
  );

  const handleToggleRead = async (msg) => {
    try {
      await markContactMessageReadStatus(msg.id, !msg.isRead);
      await onSaved();
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to update read status.'),
      });
    }
  };

  const handleSelectMessage = async (msg) => {
    setSelectedId(msg.id);
    if (!msg.isRead) {
      try {
        await markContactMessageReadStatus(msg.id, true);
        await onSaved();
      } catch {
        // Silent
      }
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteContactMessage(id);
      setConfirmDeleteId(null);
      if (selectedId === id) setSelectedId(null);
      await onSaved();
      setStatus({ type: 'success', text: 'Contact message deleted.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: formatFirestoreErrorMessage(err, 'Unable to delete message.'),
      });
    }
  };

  return (
    <div className="space-y-5">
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

      {/* Search, Filter & Sort Toolbar */}
      <div className="portfolio-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by sender name, email, or subject..."
            className="portfolio-input pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={inquiryFilter}
            onChange={(e) => setInquiryFilter(e.target.value)}
            className="portfolio-input w-auto text-sm"
            aria-label="Filter by inquiry type"
          >
            {INQUIRY_FILTERS.map((f) => (
              <option key={f} value={f}>
                {f === 'All' ? 'All Inquiry Types' : f}
              </option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="portfolio-input w-auto text-sm"
            aria-label="Sort messages"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Inbox Split Pane */}
      {filteredMessages.length === 0 ? (
        <div className="portfolio-card p-12 text-center space-y-2">
          <Inbox className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
          <p className="font-display text-base font-bold">No messages match your filters</p>
          <p className="text-sm text-[var(--text-secondary)]">
            Messages submitted via the public Contact form appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Message List */}
          <div className="lg:col-span-5 portfolio-card divide-y divide-[var(--border-hairline)] overflow-hidden">
            {filteredMessages.map((msg) => {
              const isSelected = selectedMessage?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => handleSelectMessage(msg)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected
                      ? 'bg-[var(--bg-hover)]'
                      : 'hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-sm text-[var(--text-primary)] truncate">
                      {msg.fullName}
                    </span>
                    <span
                      className={`text-xs font-mono-tabular shrink-0 ${
                        msg.isRead
                          ? 'text-[var(--text-muted)]'
                          : 'text-[var(--accent-lime-text)] font-semibold'
                      }`}
                    >
                      {msg.isRead ? 'Read' : 'Unread'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] truncate">
                    {msg.subject}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>{msg.inquiryType}</span>
                    <span className="tabular-nums">{formatTimestamp(msg.createdAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Message Detail */}
          {selectedMessage && (
            <div className="lg:col-span-7 portfolio-card p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
                <div className="space-y-1">
                  <p className="text-xs font-mono-tabular uppercase tracking-wider text-[var(--accent-lime-text)]">
                    {selectedMessage.inquiryType}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {selectedMessage.subject}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">
                    From <span className="font-semibold">{selectedMessage.fullName}</span> (
                    <a
                      href={`mailto:${selectedMessage.email}`}
                      className="underline hover:text-[var(--text-primary)]"
                    >
                      {selectedMessage.email}
                    </a>
                    )
                  </p>
                  <p className="text-xs text-[var(--text-muted)] tabular-nums">
                    Received {formatTimestamp(selectedMessage.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleRead(selectedMessage)}
                    className="portfolio-btn-secondary text-xs px-3 py-1.5 min-h-[36px]"
                  >
                    {selectedMessage.isRead ? (
                      <>
                        <Mail className="w-3.5 h-3.5" />
                        <span>Mark Unread</span>
                      </>
                    ) : (
                      <>
                        <MailOpen className="w-3.5 h-3.5" />
                        <span>Mark Read</span>
                      </>
                    )}
                  </button>

                  {confirmDeleteId === selectedMessage.id ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(selectedMessage.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white min-h-[36px]"
                    >
                      Confirm Delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedMessage.id)}
                      className="p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-red-600"
                      aria-label="Delete message"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
                {selectedMessage.message}
              </div>

              <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-lime-text)]" />
                  Stored securely in Firestore
                </span>
                <a
                  href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                    `Re: ${selectedMessage.subject}`
                  )}`}
                  className="portfolio-btn-primary text-xs px-3.5 py-2"
                >
                  Reply via Email
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
