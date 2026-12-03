import { LogOut, Menu, ShieldCheck } from 'lucide-react';

const getInitials = (name = 'Admin User') => {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function Navbar({ onOpenMobileSidebar, currentUser, onSignOut }) {
  const userName = currentUser?.name || 'Admin Workspace';
  const userEmail = currentUser?.email || 'admin@bmdudigital.com';
  const initials = getInitials(userName);
  return (
    <header className="sticky top-0 z-20 border-b border-[#C4C5D7] bg-[#FFFFFF]">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 md:px-5">
        <div className="flex items-center gap-2.5">
          {onOpenMobileSidebar && (
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              aria-label="Open navigation sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] text-[#131B2E] hover:bg-[#F2F3FF] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}

          <div className="flex items-center gap-2.5 lg:hidden">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#0037B0] font-headline text-[14px] font-semibold text-[#FFFFFF]"
              aria-hidden="true"
            >
              B
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-[15px] font-semibold leading-tight tracking-[-0.1px] text-[#131B2E]">
                BMDU People
              </span>
              <span className="font-body text-[11px] leading-[14px] text-[#434655]">
                Employee Management System
              </span>
            </div>
          </div>

          <div className="hidden flex-col pl-2 lg:flex">
            <span className="font-headline text-[14px] font-semibold leading-tight text-[#131B2E]">
              Employee Management System
            </span>
            <span className="font-body text-[11px] leading-[15px] text-[#434655]">
              Workforce Administration &amp; Directory
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full border border-[#C4C5D7] bg-[#F2F3FF] px-2.5 py-0.5 font-label text-[11px] font-bold tracking-[0.2px] text-[#434655] sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0037B0]" aria-hidden="true" />
            <span>{userName === 'Admin User' ? 'Admin Workspace' : userName}</span>
          </span>
          <div
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E2E7FF] font-label text-[11px] font-bold text-[#0037B0]"
            title={`${userName} (${userEmail})`}
          >
            {initials}
          </div>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-2.5 py-1 font-label text-[12px] font-bold text-[#434655] transition-colors duration-100 hover:bg-[#F2F3FF] hover:text-[#131B2E] focus-visible:ring-2 focus-visible:ring-[#0037B0] focus-visible:outline-none"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
