import { ArrowLeft, Eye, EyeOff, Lock, Mail, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  loginAdminWithEmail,
  loginAdminWithGoogle,
  requestAdminPasswordReset,
} from '../services/authService';
import { isFirebaseConfigured } from '../services/firebase';

export default function AdminLogin() {
  const { user, isAdmin, authReady, refreshAuth } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState('login'); // 'login' | 'reset'
  const [loading, setLoading] = useState(false);
  const [errorCode, setErrorCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (authReady && user && isAdmin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [authReady, user, isAdmin, navigate]);

  const mapAuthError = (err) => {
    const code = err?.code || '';
    const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return 'Invalid email or password. Make sure this user exists under Firebase Console -> Authentication -> Users, or try Sign in with Google below.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Too many failed attempts. Please wait a moment and try again.';
    }
    if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
      return 'This sign-in provider is not enabled in Firebase Console (habit-tracker-8b20e) -> Authentication -> Sign-in method.';
    }
    if (code === 'auth/unauthorized-domain') {
      return `Domain "${hostname}" is not authorized in Firebase Console (habit-tracker-8b20e) -> Authentication -> Settings -> Authorized domains. Add this domain there to enable Google Sign-In.`;
    }
    if (code === 'auth/popup-blocked') {
      return 'Your browser or embedded preview blocked the Google Sign-In popup. Allow popups or open the login page in a full browser tab.';
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return 'Sign-in window was closed before completing authentication.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network request failed while contacting Firebase Authentication. Check your connection and try again.';
    }
    return err?.message || 'Unable to sign in. Please verify your credentials.';
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    setErrorCode('');
    setInfo('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid administrator email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await loginAdminWithEmail(email, password);
      await refreshAuth();
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setErrorCode(err?.code || '');
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setErrorCode('');
    setInfo('');
    setLoading(true);
    try {
      await loginAdminWithGoogle();
      await refreshAuth();
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setErrorCode(err?.code || '');
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setError('');
    setErrorCode('');
    setInfo('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter your administrator email address.');
      return;
    }

    setLoading(true);
    try {
      await requestAdminPasswordReset(email);
      setInfo('If an account exists for that email, a password reset link has been sent.');
    } catch (err) {
      setErrorCode(err?.code || '');
      setError(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Minimal Top Bar */}
      <header className="border-b border-[var(--border-hairline)] px-6 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2">
            <p className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--accent-lime-text)]">
              Portfolio Administration
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              {mode === 'login' ? 'Admin Sign In' : 'Reset Password'}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {mode === 'login'
                ? 'Sign in with an authorized administrator account to manage portfolio content and contact messages.'
                : 'Enter your administrator email address to receive a Firebase password reset link.'}
            </p>
          </div>

          <div className="portfolio-card p-6 sm:p-8 space-y-5">
            {!isFirebaseConfigured && (
              <div
                role="alert"
                className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-sm text-amber-900 dark:text-amber-200"
              >
                Firebase environment variables (<code className="font-mono-tabular text-xs">VITE_FIREBASE_*</code>) are not configured yet. Add them to your environment secrets or local <code className="font-mono-tabular text-xs">.env</code> file to enable administrator sign-in.
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-sm text-red-800 dark:text-red-200 space-y-2"
              >
                <p>{error}</p>
                {errorCode === 'auth/popup-blocked' && typeof window !== 'undefined' && (
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs font-semibold underline hover:opacity-80"
                  >
                    Open Admin Login in New Tab
                  </a>
                )}
              </div>
            )}

            {info && (
              <div
                role="status"
                className="p-3.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-sm text-emerald-800 dark:text-emerald-200"
              >
                {info}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleEmailLogin} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@example.com"
                      className="portfolio-input pr-10"
                    />
                    <Mail className="w-4 h-4 text-[var(--text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setInfo('');
                        setMode('reset');
                      }}
                      className="text-xs font-medium text-[var(--accent-lime-text)] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="portfolio-input pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="portfolio-btn-primary w-full"
                >
                  <Lock className="w-4 h-4" />
                  <span>{loading ? 'Signing In...' : 'Sign In with Email'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handlePasswordReset} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2"
                  >
                    Administrator Email
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="portfolio-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="portfolio-btn-primary w-full"
                >
                  <span>{loading ? 'Sending...' : 'Send Password Reset Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setInfo('');
                    setMode('login');
                  }}
                  className="portfolio-btn-secondary w-full"
                >
                  Back to Sign In
                </button>
              </form>
            )}

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--border-hairline)]" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-2.5 bg-[var(--bg-surface)] text-[var(--text-muted)]">
                  Or continue with
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleLogin}
              className="portfolio-btn-secondary w-full"
            >
              <span>Sign in with Google</span>
            </button>
          </div>

          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Public registration is disabled. Administrator accounts must be provisioned in Firebase Authentication and authorized in Firestore Security Rules.
          </p>
        </div>
      </main>
    </div>
  );
}
