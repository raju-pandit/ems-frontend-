import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { clearLastSignOutSummary, getLastSignOutSummary } from '../services/employeeApi';

const formatSignedOutTime = (isoTimestamp) => {
  const date = isoTimestamp ? new Date(isoTimestamp) : new Date();
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function SignOut() {
  const navigate = useNavigate();
  const summary = useMemo(() => getLastSignOutSummary(), []);
  const formattedTime = useMemo(
    () => formatSignedOutTime(summary?.signedOutAt),
    [summary?.signedOutAt]
  );

  const handleSignInAgain = () => {
    navigate('/signin', { state: { email: summary?.email } });
  };

  const handleUseDifferentAccount = () => {
    clearLastSignOutSummary();
    navigate('/signin?fresh=1');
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

        <div className="flex flex-col gap-4 max-w-md">
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#222A3D] px-2.5 py-1 font-label text-[12px] font-bold text-[#68DBA9]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Session Secured</span>
          </span>
          <h2 className="font-headline text-[24px] font-bold leading-[30px] tracking-[-0.3px] text-[#DAE2FD]">
            Your admin session has been safely closed.
          </h2>
          <p className="font-body text-[14px] leading-[22px] text-[#C4C5D7]">
            All local workspace tokens have been cleared. Sign back in anytime to manage employee
            records, departments, and status updates.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="font-body text-[13px] text-[#C4C5D7]">
            B M Digital Utilization &middot; Internal HR System
          </span>
          <span className="font-mono text-[13px] font-medium text-[#C4C5D7]">v2.4</span>
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center bg-[#FFFFFF] px-4 py-12 sm:px-12">
        <div className="flex w-full max-w-md flex-col gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#82F5C1] text-[#006C4A]">
              <LogOut className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.3px] text-[#131B2E] lg:text-[36px] lg:leading-[42px] lg:tracking-[-0.5px]">
                You&rsquo;re signed out
              </h1>
              <p className="font-body text-[14px] text-[#434655]">
                Thanks for using BMDU People. Your administrator session ended cleanly.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-[8px] border border-[#C4C5D7] bg-[#F2F3FF] p-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#C4C5D7] pb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E2E7FF] font-label text-[12px] font-bold text-[#0037B0]">
                  {summary?.initials || 'AD'}
                </div>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-label text-[14px] font-bold text-[#131B2E]">
                    {summary?.name || 'Admin User'}
                  </span>
                  <span className="truncate font-body text-[13px] text-[#434655]">
                    {summary?.email || 'admin@bmdudigital.com'}
                  </span>
                </div>
              </div>

              <span
                role="status"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#E0E1F4] px-2.5 py-1 font-label text-[12px] font-bold text-[#434655]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#747686]" aria-hidden="true" />
                <span>Signed out</span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="font-body text-[13px] text-[#434655]">Session ended</span>
              <span className="font-mono text-[13px] font-medium tabular-nums text-[#131B2E]">
                {formattedTime}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleSignInAgain}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#0037B0] px-4 py-2.5 font-label text-[14px] font-bold text-[#FFFFFF] transition-colors duration-100 hover:bg-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#0037B0] focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Sign in again</span>
            </button>

            <button
              type="button"
              onClick={handleUseDifferentAccount}
              className="inline-flex w-full items-center justify-center rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-4 py-2.5 font-label text-[14px] font-bold text-[#131B2E] transition-colors duration-100 hover:bg-[#F2F3FF] focus-visible:ring-2 focus-visible:ring-[#0037B0] focus-visible:outline-none"
            >
              <span>Use a different account</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
