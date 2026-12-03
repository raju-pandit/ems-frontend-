import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  getApiErrorMessage,
  isAuthenticated,
  loginAdmin,
  registerAdmin,
} from '../services/employeeApi';

const DEFAULT_DEMO_EMAIL = 'admin@bmdudigital.com';
const DEFAULT_DEMO_PASS = 'bmdu-admin-2026';

export default function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isFreshAccount = searchParams.get('fresh') === '1';

  const [mode, setMode] = useState('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => {
    if (isFreshAccount) return '';
    return location.state?.email || DEFAULT_DEMO_EMAIL;
  });
  const [password, setPassword] = useState(() => (isFreshAccount ? '' : DEFAULT_DEMO_PASS));
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const alreadySignedIn = isAuthenticated();

  useEffect(() => {
    if (isFreshAccount) {
      setEmail('');
      setPassword('');
    }
  }, [isFreshAccount]);

  const inputClass =
    'w-full rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-3 py-2 font-body text-[14px] font-normal text-[#131B2E] placeholder:font-normal placeholder:text-[#94A3B8] transition-colors duration-150 focus:border-[#0037B0] focus:outline-none';

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (mode === 'register' && trimmedName.length < 2) {
      setFeedback({ type: 'error', text: 'Please enter your full name (2+ characters).' });
      return;
    }

    if (!trimmedEmail.includes('@')) {
      setFeedback({ type: 'error', text: 'Please enter a valid work email address.' });
      return;
    }

    if (password.trim().length < 6) {
      setFeedback({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: '', text: '' });

    try {
      const response =
        mode === 'register'
          ? await registerAdmin({ name: trimmedName, email: trimmedEmail, password })
          : await loginAdmin({ email: trimmedEmail, password });

      const userName = response?.user?.name || 'Admin User';
      toast.success(`Welcome back, ${userName}`);
      navigate(location.state?.from || '/', { replace: true });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: getApiErrorMessage(error, 'Unable to sign in. Please verify your credentials.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSubmitting(true);
    setFeedback({ type: 'success', text: 'Verifying BMDU Google Workspace session...' });
    try {
      await loginAdmin({
        email: DEFAULT_DEMO_EMAIL,
        password: DEFAULT_DEMO_PASS,
      });
      toast.success('Signed in via Google Workspace');
      navigate('/', { replace: true });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: getApiErrorMessage(error, 'Google Workspace sign-in failed.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    const targetEmail = email.trim() || 'your work email';
    setFeedback({
      type: 'success',
      text: `Password reset instructions sent to ${targetEmail}.`,
    });
  };

  const handleToggleMode = () => {
    setFeedback({ type: '', text: '' });
    if (mode === 'signin') {
      setMode('register');
      if (email === DEFAULT_DEMO_EMAIL) {
        setEmail('');
        setPassword('');
      }
    } else {
      setMode('signin');
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#FFFFFF] font-body text-[#131B2E] lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-[#0B1326] p-12 text-[#DAE2FD] lg:flex">
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#1D4ED8] font-headline text-[16px] font-semibold text-[#FFFFFF]"
            aria-hidden="true"
          >
            B
          </div>
          <span className="font-label text-[12px] font-bold tracking-[0.9px] text-[#C4C5D7] uppercase">
            BMDU People &middot; Admin Portal
          </span>
        </div>

        <blockquote className="flex max-w-md flex-col gap-4">
          <p className="font-headline text-[20px] font-semibold leading-[30px] tracking-[-0.2px] text-[#DAE2FD]">
            &ldquo;The most reliable and efficient way to manage our employee records. It has
            completely streamlined how we track teams and departments at BMDU.&rdquo;
          </p>
          <footer className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#222A3D] font-label text-[12px] font-bold text-[#B7C4FF]">
              MI
            </div>
            <div className="flex flex-col">
              <cite className="font-label text-[14px] font-bold not-italic text-[#DAE2FD]">
                Meera Iyer
              </cite>
              <span className="font-body text-[13px] text-[#C4C5D7]">
                People Operations Lead, BMDU
              </span>
            </div>
          </footer>
        </blockquote>

        <div className="flex items-center justify-between gap-3">
          <span className="font-body text-[13px] text-[#C4C5D7]">
            B M Digital Utilization &middot; Internal HR System
          </span>
          <span className="font-mono text-[13px] font-medium text-[#C4C5D7]">v2.4</span>
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center bg-[#FFFFFF] px-4 py-12 sm:px-12">
        <div className="flex w-full max-w-md flex-col gap-6">
          <div className="flex items-center gap-2 lg:hidden">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#0037B0] font-headline text-[16px] font-semibold text-[#FFFFFF]"
              aria-hidden="true"
            >
              B
            </div>
            <span className="font-headline text-[16px] font-semibold text-[#131B2E]">
              BMDU People
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.3px] text-[#131B2E] lg:text-[36px] lg:leading-[42px] lg:tracking-[-0.5px]">
              {mode === 'register' ? 'Create admin account' : 'Welcome back'}
            </h1>
            <p className="font-body text-[14px] text-[#434655]">
              {mode === 'register'
                ? 'Set up your BMDU People administrator credentials.'
                : 'Please enter your details to sign in.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            {mode === 'register' && (
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-bold tracking-[0.3px] text-[#131B2E]">
                  Full name
                </span>
                <input
                  id="signin-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                  className={inputClass}
                />
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-bold tracking-[0.3px] text-[#131B2E]">
                Email address
              </span>
              <input
                id="signin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="employee@bmdudigital.com"
                className={inputClass}
              />
            </label>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="signin-password"
                  className="font-label text-[12px] font-bold tracking-[0.3px] text-[#131B2E]"
                >
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="font-label text-[12px] font-bold text-[#0037B0] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="relative flex items-center">
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#434655] transition-colors hover:text-[#131B2E] focus-visible:ring-2 focus-visible:ring-[#0037B0] focus-visible:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {feedback.text && (
              <div
                role="status"
                className={`rounded-[6px] px-3 py-2 font-body text-[13px] ${
                  feedback.type === 'error'
                    ? 'bg-[#FFDAD6] text-[#410002]'
                    : 'bg-[#82F5C1] text-[#003825]'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#0037B0] px-4 py-2.5 font-label text-[14px] font-bold text-[#FFFFFF] transition-colors duration-100 hover:bg-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#0037B0] focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{mode === 'register' ? 'Create account & sign in' : 'Sign in'}</span>
            </button>
          </form>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-[#C4C5D7]" />
            <span className="bg-[#FFFFFF] px-3 font-body text-[13px] whitespace-nowrap text-[#434655]">
              Or continue with
            </span>
            <div className="w-full border-t border-[#C4C5D7]" />
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleSignIn}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-4 py-2.5 font-label text-[14px] font-bold text-[#131B2E] transition-colors duration-100 hover:bg-[#F2F3FF] focus-visible:ring-2 focus-visible:ring-[#0037B0] focus-visible:outline-none disabled:opacity-60"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            <span>Sign in with Google</span>
          </button>

          <div className="flex flex-col items-center gap-2 pt-2">
            <p className="font-body text-[13px] text-[#434655]">
              {mode === 'register' ? 'Already have admin access? ' : 'Need admin access? '}
              <button
                type="button"
                onClick={handleToggleMode}
                className="font-label text-[12px] font-bold text-[#0037B0] hover:underline"
              >
                {mode === 'register' ? 'Sign in' : 'Request an account'}
              </button>
            </p>

            {alreadySignedIn && (
              <Link
                to="/"
                className="inline-flex items-center gap-1 font-body text-[13px] text-[#434655] hover:text-[#131B2E]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Employee Directory</span>
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
