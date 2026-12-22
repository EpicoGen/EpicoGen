import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import type { PageRoute } from '../types/epicogen';
import { useAuth } from '../context/AuthContext';
import { mapFirebaseAuthError, validateAuthForm } from '../utils/minecraftStudio';

interface AuthPageProps {
  initialMode: 'login' | 'signup';
  onNavigate: (route: PageRoute) => void;
}

export function AuthPage({ initialMode, onNavigate }: AuthPageProps) {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, sendResetEmail, user } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (user) {
    return (
      <div className="max-w-md mx-auto px-5 py-20 text-center">
        <div className="bg-[#11121A] border border-white/[0.08] rounded-xl p-8">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-4" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold mb-2">You are signed in</h1>
          <p className="text-sm text-[#9CA3B4] mb-6">Signed in as {user.email}.</p>
          <button
            type="button"
            onClick={() => onNavigate('/dashboard')}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 cursor-pointer"
          >
            Go to Dashboard
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  const handleGoogle = async () => {
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
      onNavigate('/dashboard');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const validationError = validateAuthForm(mode, {
      displayName,
      email,
      password,
      confirmPassword,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'reset') {
        await sendResetEmail(email);
        setInfo('Password reset email sent. Check your inbox and spam folder.');
      } else if (mode === 'signup') {
        await signUpWithEmail(displayName, email, password);
        onNavigate('/dashboard');
      } else {
        await signInWithEmail(email, password);
        onNavigate('/dashboard');
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-5 py-14 sm:py-20">
      <div className="bg-[#11121A] border border-white/[0.08] rounded-xl p-7 sm:p-9">
        <div className="mb-7">
          <p className="text-xs font-medium text-[#A78BFA] mb-2">EPICOGEN Account</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F5F8]">
            {mode === 'signup'
              ? 'Create your studio account'
              : mode === 'reset'
                ? 'Reset your password'
                : 'Welcome back'}
          </h1>
          <p className="text-sm text-[#9CA3B4] mt-2">
            {mode === 'signup'
              ? 'Save character references, thumbnail prompts, and history privately.'
              : mode === 'reset'
                ? 'Enter your account email and we will send a reset link.'
                : 'Sign in to access your Minecraft thumbnail workspace.'}
          </p>
        </div>

        {mode !== 'reset' && (
          <>
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogle}
              className="w-full py-2.5 px-4 bg-[#F4F5F8] text-[#09090D] text-sm font-semibold rounded-lg hover:bg-white transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>

            <div className="my-6 flex items-center gap-3 text-xs text-[#6B7280]">
              <span className="h-px flex-1 bg-white/[0.08]" />
              <span>or continue with email</span>
              <span className="h-px flex-1 bg-white/[0.08]" />
            </div>
          </>
        )}

        {error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-200 leading-relaxed" role="alert">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-5 p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200 leading-relaxed" role="status">
            {info}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
                Display Name
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. EpicoPlaysYT"
                maxLength={80}
                className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="creator@example.com"
              maxLength={160}
              className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="auth-password" className="text-xs font-medium text-[#D1D5E0]">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setInfo(null);
                      setMode('reset');
                    }}
                    className="text-xs text-[#A78BFA] hover:text-[#C4B5FD] cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'Minimum 6 characters' : 'Enter your password'}
                className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
              />
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-confirm" className="block text-xs font-medium text-[#D1D5E0] mb-1.5">
                Confirm Password
              </label>
              <input
                id="auth-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full px-3.5 py-2.5 text-sm bg-[#09090D] border border-white/[0.12] rounded-lg text-[#F4F5F8] placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white brand-gradient rounded-lg hover:opacity-95 transition-opacity flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {mode === 'signup'
              ? 'Create Account'
              : mode === 'reset'
                ? 'Send Reset Link'
                : 'Log In'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/[0.07] text-center text-xs text-[#9CA3B4] space-y-2">
          {mode === 'login' && (
            <p>
              New to EPICOGEN?{' '}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setInfo(null);
                  setMode('signup');
                  onNavigate('/signup');
                }}
                className="text-[#A78BFA] font-medium hover:text-[#C4B5FD] cursor-pointer"
              >
                Create an account
              </button>
            </p>
          )}
          {mode === 'signup' && (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setInfo(null);
                  setMode('login');
                  onNavigate('/login');
                }}
                className="text-[#A78BFA] font-medium hover:text-[#C4B5FD] cursor-pointer"
              >
                Log in
              </button>
            </p>
          )}
          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setInfo(null);
                setMode('login');
              }}
              className="text-[#A78BFA] font-medium hover:text-[#C4B5FD] cursor-pointer"
            >
              Back to Log In
            </button>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-[#6B7280] mt-5">
        Note: Google sign-in works immediately. Email/password requires enabling the Email/Password provider in Firebase Console.
      </p>
    </div>
  );
}
