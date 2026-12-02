import { useEffect } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';

const getInitials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'EM';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function EmployeeDetails({ employee, onClose, onEdit, onDelete }) {
  useEffect(() => {
    if (!employee) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [employee, onClose]);

  if (!employee) return null;

  const isActive = employee.status === 'Active';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#131B2E]/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-[8px] border border-[#C4C5D7] bg-[#FFFFFF] text-[#131B2E] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex shrink-0 items-center justify-between border-b border-[#C4C5D7] px-5 py-3.5">
          <div className="flex flex-col">
            <h2
              id="detail-modal-title"
              className="font-headline text-[18px] font-semibold leading-[24px] tracking-[-0.2px] text-[#131B2E]"
            >
              Employee Details
            </h2>
            <span className="font-mono text-[12px] font-medium text-[#434655]">
              ID: {employee._id?.slice(-8).toUpperCase() || '—'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close employee details"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#434655] transition-colors duration-100 hover:bg-[#F2F3FF] hover:text-[#131B2E]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
          <div className="flex items-center gap-3.5 border-b border-[#C4C5D7] pb-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E2E7FF] font-headline text-[15px] font-semibold text-[#0037B0]">
              {getInitials(employee.name)}
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="truncate font-headline text-[18px] font-semibold leading-[24px] text-[#131B2E]">
                {employee.name}
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-body text-[13px] text-[#434655]">{employee.designation}</span>
                {isActive ? (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1 rounded-full bg-[#82F5C1] px-2 py-0.5 font-label text-[11px] font-bold text-[#003825]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#006C4A]" aria-hidden="true" />
                    Active
                  </span>
                ) : (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1 rounded-full bg-[#E0E1F4] px-2 py-0.5 font-label text-[11px] font-bold text-[#434655]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#747686]" aria-hidden="true" />
                    Inactive
                  </span>
                )}
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3.5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-[11.5px] font-bold tracking-[0.2px] text-[#434655]">
                  Email Address
                </dt>
                <dd className="truncate font-body text-[13px] text-[#131B2E]">
                  <a
                    href={`mailto:${employee.email}`}
                    className="hover:text-[#0037B0] hover:underline"
                  >
                    {employee.email}
                  </a>
                </dd>
              </div>

              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-[11.5px] font-bold tracking-[0.2px] text-[#434655]">
                  Phone Number
                </dt>
                <dd className="font-mono text-[12.5px] font-medium tabular-nums text-[#131B2E]">
                  <a href={`tel:${employee.phone}`} className="hover:text-[#0037B0] hover:underline">
                    {employee.phone}
                  </a>
                </dd>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-[11.5px] font-bold tracking-[0.2px] text-[#434655]">
                  Department
                </dt>
                <dd className="font-body text-[13px] text-[#131B2E]">{employee.department}</dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-[11.5px] font-bold tracking-[0.2px] text-[#434655]">
                  Joining Date
                </dt>
                <dd className="font-mono text-[12.5px] font-medium tabular-nums text-[#131B2E]">
                  {formatDate(employee.joiningDate)}
                </dd>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5 border-t border-[#C4C5D7] pt-3.5">
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-[11.5px] font-bold tracking-[0.2px] text-[#434655]">
                  Created
                </dt>
                <dd className="font-mono text-[12.5px] tabular-nums text-[#434655]">
                  {formatDate(employee.createdAt)}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-label text-[11.5px] font-bold tracking-[0.2px] text-[#434655]">
                  Last Updated
                </dt>
                <dd className="font-mono text-[12.5px] tabular-nums text-[#434655]">
                  {formatDate(employee.updatedAt)}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <footer className="flex shrink-0 items-center justify-between gap-2.5 border-t border-[#C4C5D7] bg-[#F2F3FF] px-5 py-3.5">
          <button
            type="button"
            onClick={() => onDelete(employee)}
            className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#BA1A1A] px-3.5 py-1.5 font-label text-[13px] font-bold text-[#FFFFFF] transition-opacity duration-100 hover:opacity-90"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" />
            <span>Delete Record</span>
          </button>
          <button
            type="button"
            onClick={() => onEdit(employee)}
            className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#0037B0] px-3.5 py-1.5 font-label text-[13px] font-bold text-[#FFFFFF] transition-colors duration-100 hover:bg-[#1D4ED8]"
          >
            <Pencil className="h-3.5 w-3.5 shrink-0" />
            <span>Edit Details</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
