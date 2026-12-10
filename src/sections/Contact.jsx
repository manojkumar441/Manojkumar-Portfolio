import {
  Check,
  Code2,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
  Terminal,
} from 'lucide-react';
import { useState } from 'react';
import { useReveal } from '../hooks/useReveal';
import { submitContactMessage } from '../services/firestoreService';

const INQUIRY_TYPES = [
  'Job Opportunity',
  'Project Collaboration',
  'General Inquiry',
  'Other',
];

const INITIAL_FORM = {
  fullName: '',
  email: '',
  subject: '',
  inquiryType: 'Job Opportunity',
  message: '',
};

export default function Contact({ profile, sectionNumber = '07' }) {
  const { ref, isVisible } = useReveal();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ type: '', text: '' });
  const [copiedEmail, setCopiedEmail] = useState(false);

  const email = profile?.email || 'ramagiri.manojkumar77@gmail.com';
  const phone = profile?.phone || '+91 6300318265';
  const location = profile?.location || 'Hyderabad, Telangana, India';
  const socialLinks = profile?.socialLinks || {};

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const validate = () => {
    const next = {};
    if (form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.subject.trim().length < 2) {
      next.subject = 'Please enter a subject.';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Please include a message of at least 10 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitStatus({ type: '', text: '' });

    if (!validate()) return;

    setSubmitting(true);
    try {
      await submitContactMessage(form);
      setForm(INITIAL_FORM);
      setSubmitStatus({
        type: 'success',
        text: 'Thank you for reaching out. Your message has been delivered.',
      });
    } catch (error) {
      setSubmitStatus({
        type: 'error',
        text:
          error?.message && !error.message.startsWith('{')
            ? error.message
            : 'Unable to send your message right now. Please try emailing directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="portfolio-section">
      <div
        ref={ref}
        className={`portfolio-container reveal-block ${isVisible ? 'is-visible' : ''}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-mono-tabular tracking-wider text-[var(--text-muted)] mb-3">
                <span className="text-[var(--accent-lime-text)] font-semibold">
                  {sectionNumber}
                </span>
                <span aria-hidden="true">/</span>
                <span className="uppercase">LET&apos;S CONNECT</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.15] text-balance">
                Have an interesting idea? Let&apos;s build something{' '}
                <span className="text-[var(--accent-lime-text)]">meaningful.</span>
              </h2>
            </div>

            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              I&apos;m open to software development opportunities, collaborations, and conversations about building useful digital products.
            </p>

            {/* Contact Info Rows */}
            <div className="space-y-3 pt-2">
              <div className="portfolio-card p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Mail className="w-4 h-4 text-[var(--accent-lime-text)] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--text-muted)]">Email</p>
                    <a
                      href={`mailto:${email}`}
                      className="text-sm font-medium text-[var(--text-primary)] hover:underline truncate block"
                    >
                      {email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
                  aria-label="Copy email address"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--accent-lime-text)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {phone && (
                <div className="portfolio-card p-4 flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[var(--accent-lime-text)] shrink-0" />
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">Phone</p>
                    <a
                      href={`tel:${phone.replace(/\s+/g, '')}`}
                      className="text-sm font-medium text-[var(--text-primary)] tabular-nums hover:underline"
                    >
                      {phone}
                    </a>
                  </div>
                </div>
              )}

              {location && (
                <div className="portfolio-card p-4 flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-[var(--accent-lime-text)] shrink-0" />
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">Location</p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {location}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Social Icons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {socialLinks.github && (
                <a
                  href={socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-btn-secondary text-xs px-3.5 py-2"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
              )}
              {socialLinks.linkedin && (
                <a
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-btn-secondary text-xs px-3.5 py-2"
                >
                  <Linkedin className="w-4 h-4" />
                  <span>LinkedIn</span>
                </a>
              )}
              {socialLinks.leetcode && (
                <a
                  href={socialLinks.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-btn-secondary text-xs px-3.5 py-2"
                >
                  <Code2 className="w-4 h-4" />
                  <span>LeetCode</span>
                </a>
              )}
              {socialLinks.geeksforgeeks && (
                <a
                  href={socialLinks.geeksforgeeks}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portfolio-btn-secondary text-xs px-3.5 py-2"
                >
                  <Terminal className="w-4 h-4" />
                  <span>GeeksforGeeks</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="portfolio-card p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-fullName"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-fullName"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={handleChange('fullName')}
                    placeholder="Your full name"
                    className="portfolio-input"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1.5">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange('email')}
                    placeholder="you@example.com"
                    className="portfolio-input"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1.5">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={form.subject}
                    onChange={handleChange('subject')}
                    placeholder="Brief topic"
                    className="portfolio-input"
                  />
                  {errors.subject && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1.5">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-inquiryType"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Inquiry Type
                  </label>
                  <select
                    id="contact-inquiryType"
                    value={form.inquiryType}
                    onChange={handleChange('inquiryType')}
                    className="portfolio-input"
                  >
                    {INQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                >
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={handleChange('message')}
                  placeholder="Share details about the opportunity, project, or inquiry..."
                  className="portfolio-input resize-y min-h-[120px]"
                />
                {errors.message && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1.5">
                    {errors.message}
                  </p>
                )}
              </div>

              {submitStatus.text && (
                <div
                  role="status"
                  className={`p-3.5 rounded-lg border text-sm ${
                    submitStatus.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                      : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
                  }`}
                >
                  {submitStatus.text}
                </div>
              )}

              <div className="flex items-center justify-end pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="portfolio-btn-primary w-full sm:w-auto"
                >
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-[var(--accent-ink)] border-t-transparent animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
