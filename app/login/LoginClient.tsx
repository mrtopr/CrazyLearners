'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  Mail,
} from 'lucide-react';
import { Logo } from '@/app/components/Logo';
import { ThemeToggle } from '@/app/components/ThemeToggle';
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/supabase/client';

type Mode = 'signin' | 'signup';
type Busy = 'password' | 'google' | 'magic' | 'signout' | null;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Incorrect email or password.';
  if (m.includes('email not confirmed'))
    return 'Please confirm your email first — we sent you a confirmation link.';
  if (m.includes('already registered') || m.includes('already been registered'))
    return 'An account with this email already exists. Try signing in instead.';
  if (m.includes('password should be at least') || m.includes('password is too short'))
    return 'Password must be at least 6 characters.';
  if (m.includes('rate limit') || m.includes('too many'))
    return 'Too many attempts. Please wait a minute and try again.';
  if (m.includes('provider is not enabled') || m.includes('unsupported provider'))
    return 'That sign-in method is not enabled right now. Use email and password instead.';
  if (m.includes('failed to fetch') || m.includes('network'))
    return 'Could not reach the sign-in service. Check your internet connection and try again.';
  return message;
}

export default function LoginClient() {
  const searchParams = useSearchParams();
  const { user, initialized, signOut } = useAuth();

  const rawNext = searchParams.get('next') ?? '';
  const nextPath = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard';

  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(
    searchParams.get('error') === 'link'
      ? 'That sign-in link has expired or was already used. Request a new one below.'
      : null
  );
  const [notice, setNotice] = useState<string | null>(null);

  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  const switchMode = (next: Mode) => {
    if (busy) return;
    setMode(next);
    setError(null);
    setNotice(null);
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!configured) {
      setError('Sign-in is not configured in this build. You can still use the study desk as a guest.');
      return;
    }

    const emailTrim = email.trim();
    if (!emailTrim) {
      setError('Enter your email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }
    if (mode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setBusy('password');
    try {
      const supabase = createClient();
      const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: emailTrim,
          password,
        });
        if (signInError) {
          setError(friendlyError(signInError.message));
          setBusy(null);
          return;
        }
        // Full navigation so the session cookie is picked up by middleware,
        // AuthProvider and the onboarding gate.
        window.location.assign(nextPath);
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: emailTrim,
        password,
        options: { emailRedirectTo: callbackUrl },
      });
      if (signUpError) {
        setError(friendlyError(signUpError.message));
        setBusy(null);
        return;
      }
      if (data.session) {
        window.location.assign(nextPath);
        return;
      }
      setNotice(
        `We sent a confirmation link to ${emailTrim}. Open it to activate your account, then sign in.`
      );
      setBusy(null);
    } catch (err) {
      setError(
        err instanceof Error ? friendlyError(err.message) : 'Something went wrong. Please try again.'
      );
      setBusy(null);
    }
  };

  const handleMagicLink = async () => {
    setError(null);
    setNotice(null);
    if (!configured) {
      setError('Sign-in is not configured in this build. You can still use the study desk as a guest.');
      return;
    }
    const emailTrim = email.trim();
    if (!emailTrim) {
      setError('Enter your email address first, then request a magic link.');
      return;
    }
    setBusy('magic');
    try {
      const supabase = createClient();
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: emailTrim,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (otpError) {
        setError(friendlyError(otpError.message));
      } else {
        setNotice(`We sent a sign-in link to ${emailTrim}. Open it on this device to continue.`);
      }
    } catch (err) {
      setError(
        err instanceof Error ? friendlyError(err.message) : 'Something went wrong. Please try again.'
      );
    }
    setBusy(null);
  };

  const handleGoogle = async () => {
    setError(null);
    setNotice(null);
    if (!configured) {
      setError('Sign-in is not configured in this build. You can still use the study desk as a guest.');
      return;
    }
    setBusy('google');
    try {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (oauthError) {
        setError(friendlyError(oauthError.message));
        setBusy(null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? friendlyError(err.message) : 'Something went wrong. Please try again.'
      );
      setBusy(null);
    }
  };

  const handleSignOut = async () => {
    setBusy('signout');
    try {
      await signOut();
    } finally {
      setBusy(null);
    }
  };

  const isBusy = busy !== null;

  return (
    <div
      className="min-h-dvh flex flex-col"
      style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--text-1)' }}
    >
      <header className="border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="mx-auto w-full max-w-5xl h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center" aria-label="CrazyLearners home">
            <Logo size="sm" subtitle="" />
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/" className="btn btn-ghost text-xs">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to home</span>
              <span className="sm:hidden">Home</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-start sm:items-center justify-center px-4 sm:px-6 py-8 sm:py-12 pb-28">
        <div className="w-full max-w-md space-y-4">
          <div className="surface-card p-5 sm:p-8">
            {!initialized ? (
              <div className="py-10 text-center space-y-2" role="status" aria-live="polite">
                <p className="text-sm font-semibold" style={{ color: 'var(--text-2)' }}>
                  Checking your session…
                </p>
                <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                  One moment.
                </p>
              </div>
            ) : user ? (
              <div className="text-center space-y-5">
                <div
                  className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
                >
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h1
                    className="font-display text-2xl sm:text-3xl tracking-tight"
                    style={{ color: 'var(--text-1)' }}
                  >
                    You&apos;re signed in
                  </h1>
                  <p className="text-sm break-all" style={{ color: 'var(--text-3)' }}>
                    {user.email}
                  </p>
                </div>
                <div className="space-y-2">
                  <Link href="/dashboard" className="btn btn-primary w-full py-2.5 text-sm">
                    Open study desk
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={isBusy}
                    className="btn btn-secondary w-full py-2.5 text-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    {busy === 'signout' ? 'Signing out…' : 'Sign out'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <h1
                    className="font-display text-2xl sm:text-3xl tracking-tight"
                    style={{ color: 'var(--text-1)' }}
                  >
                    {mode === 'signin' ? 'Welcome back' : 'Create your account'}
                  </h1>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)' }}>
                    {mode === 'signin'
                      ? 'Sign in to keep your study setup and progress with your account.'
                      : 'Create a free account to save your setup and progress across devices.'}
                  </p>
                </div>

                {!configured && (
                  <div
                    role="alert"
                    className="rounded-xl border px-3.5 py-3 text-xs leading-relaxed"
                    style={{
                      borderColor: 'var(--border-2)',
                      backgroundColor: 'var(--surface-inset)',
                      color: 'var(--text-2)',
                    }}
                  >
                    Sign-in is not configured in this build. You can still use the study desk as a
                    guest.
                  </div>
                )}

                <div
                  role="tablist"
                  aria-label="Sign in or create an account"
                  className="grid grid-cols-2 gap-1 p-1 rounded-xl"
                  style={{ backgroundColor: 'var(--surface-inset)' }}
                >
                  {(
                    [
                      ['signin', 'Sign in'],
                      ['signup', 'Create account'],
                    ] as const
                  ).map(([value, label]) => {
                    const active = mode === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="tab"
                        id={`login-tab-${value}`}
                        aria-selected={active}
                        aria-controls="login-panel"
                        onClick={() => switchMode(value)}
                        disabled={isBusy}
                        className="rounded-lg px-3 py-2 text-sm font-semibold transition-colors cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--surface-card)' : 'transparent',
                          color: active ? 'var(--text-1)' : 'var(--text-3)',
                          boxShadow: active ? 'var(--shadow-card)' : 'none',
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <form
                  id="login-panel"
                  role="tabpanel"
                  aria-labelledby={`login-tab-${mode}`}
                  onSubmit={handlePassword}
                  noValidate
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-email"
                      className="text-xs font-semibold block"
                      style={{ color: 'var(--text-2)' }}
                    >
                      Email address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-base py-2.5"
                      disabled={isBusy}
                      aria-required="true"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor="login-password"
                        className="text-xs font-semibold block"
                        style={{ color: 'var(--text-2)' }}
                      >
                        Password
                      </label>
                      {mode === 'signup' && (
                        <span className="text-[11px]" style={{ color: 'var(--text-3)' }}>
                          At least 6 characters
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={mode === 'signin' ? 'Your password' : 'Create a password'}
                        className="input-base py-2.5 pr-11"
                        disabled={isBusy}
                        aria-required="true"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg hover:bg-[var(--surface-hover)] cursor-pointer"
                        style={{ color: 'var(--text-3)' }}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        tabIndex={0}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
                      style={{
                        borderColor: 'var(--danger)',
                        backgroundColor: 'var(--danger-soft)',
                        color: 'var(--danger)',
                      }}
                    >
                      {error}
                    </p>
                  )}

                  {notice && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
                      style={{
                        borderColor: 'var(--border-2)',
                        backgroundColor: 'var(--surface-inset)',
                        color: 'var(--text-2)',
                      }}
                    >
                      {notice}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isBusy || !configured}
                    aria-busy={busy === 'password'}
                    className="btn btn-primary w-full py-2.5 text-sm"
                  >
                    {busy === 'password'
                      ? mode === 'signin'
                        ? 'Signing in…'
                        : 'Creating account…'
                      : mode === 'signin'
                        ? 'Sign in'
                        : 'Create account'}
                    {busy !== 'password' && <ArrowRight className="w-4 h-4" />}
                  </button>
                </form>

                <div className="flex items-center gap-3" aria-hidden="true">
                  <span className="h-px flex-1" style={{ backgroundColor: 'var(--border-1)' }} />
                  <span
                    className="text-[11px] font-medium uppercase tracking-wide"
                    style={{ color: 'var(--text-4)' }}
                  >
                    or
                  </span>
                  <span className="h-px flex-1" style={{ backgroundColor: 'var(--border-1)' }} />
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleGoogle}
                    disabled={isBusy || !configured}
                    className="btn btn-secondary w-full py-2.5 text-sm"
                  >
                    <GoogleIcon />
                    {busy === 'google' ? 'Opening Google…' : 'Continue with Google'}
                  </button>
                  <button
                    type="button"
                    onClick={handleMagicLink}
                    disabled={isBusy || !configured}
                    className="btn btn-secondary w-full py-2.5 text-sm"
                  >
                    <Mail className="w-4 h-4" />
                    {busy === 'magic' ? 'Sending link…' : 'Email me a magic link'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {initialized && !user && (
            <div className="text-center space-y-1.5">
              <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                No account needed to start.{' '}
                <Link
                  href="/onboarding"
                  className="font-semibold hover:underline"
                  style={{ color: 'var(--brand)' }}
                >
                  Continue as guest
                </Link>
              </p>
              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-4)' }}>
                By continuing you agree to our{' '}
                <Link href="/terms" className="underline hover:text-[var(--text-2)]">
                  Terms
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="underline hover:text-[var(--text-2)]">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
