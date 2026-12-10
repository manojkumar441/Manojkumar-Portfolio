import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="max-w-md w-full portfolio-card p-8 text-center space-y-5">
        <p className="font-mono-tabular text-xs uppercase tracking-widest text-[var(--accent-lime-text)]">
          404 / Not Found
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Page not found
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          The page you requested does not exist or has been moved.
        </p>
        <div className="pt-2">
          <Link to="/" className="portfolio-btn-primary">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
