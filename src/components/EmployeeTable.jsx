import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
  UserSearch,
} from 'lucide-react';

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

function SortIcon({ field, sortBy, sortOrder }) {
  if (sortBy !== field) {
    return <ArrowUpDown className="h-3.5 w-3.5 text-[#747686]" aria-hidden="true" />;
  }
  return sortOrder === 'asc' ? (
    <ArrowUp className="h-3.5 w-3.5 text-[#0037B0]" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-[#0037B0]" aria-hidden="true" />
  );
}

function StatusBadge({ status }) {
  if (status === 'Active') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1 rounded-full bg-[#82F5C1] px-2 py-0.5 font-label text-[11px] font-bold leading-none text-[#003825]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#006C4A]" aria-hidden="true" />
        <span>Active</span>
      </span>
    );
  }
  return (
    <span
      role="status"
      className="inline-flex items-center gap-1 rounded-full bg-[#E0E1F4] px-2 py-0.5 font-label text-[11px] font-bold leading-none text-[#434655]"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#747686]" aria-hidden="true" />
      <span>Inactive</span>
    </span>
  );
}

function LoadingSkeleton() {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-[#C4C5D7] bg-[#F2F3FF]">
            <tr>
              <th className="w-10 px-4 py-3" />
              <th className="px-4 py-3 font-label text-[12px] font-bold text-[#434655]">
                Employee Name
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-bold text-[#434655]">
                Phone Number
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-bold text-[#434655]">
                Department
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-bold text-[#434655]">
                Designation
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-bold text-[#434655]">
                Joining Date
              </th>
              <th className="px-4 py-3 font-label text-[12px] font-bold text-[#434655]">
                Status
              </th>
              <th className="px-4 py-3 text-right font-label text-[12px] font-bold text-[#434655]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#C4C5D7]">
            {Array.from({ length: 5 }).map((_, idx) => (
              <tr key={idx} className="animate-pulse">
                <td className="px-4 py-3">
                  <div className="h-4 w-4 rounded-[4px] bg-[#E2E7FF]" />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-[#E2E7FF]" />
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-32 rounded bg-[#E2E7FF]" />
                      <div className="h-3 w-40 rounded bg-[#F2F3FF]" />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="h-3.5 w-28 rounded bg-[#E2E7FF]" />
                </td>
                <td className="px-4 py-3">
                  <div className="h-3.5 w-24 rounded bg-[#E2E7FF]" />
                </td>
                <td className="px-4 py-3">
                  <div className="h-3.5 w-32 rounded bg-[#E2E7FF]" />
                </td>
                <td className="px-4 py-3">
                  <div className="h-3.5 w-24 rounded bg-[#E2E7FF]" />
                </td>
                <td className="px-4 py-3">
                  <div className="h-6 w-16 rounded-full bg-[#E2E7FF]" />
                </td>
                <td className="px-4 py-3">
                  <div className="ml-auto h-7 w-24 rounded bg-[#E2E7FF]" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-[#C4C5D7] md:hidden">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="animate-pulse space-y-3 p-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-[#E2E7FF]" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 w-36 rounded bg-[#E2E7FF]" />
                <div className="h-3 w-44 rounded bg-[#F2F3FF]" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-3 w-24 rounded bg-[#F2F3FF]" />
              <div className="h-3 w-24 rounded bg-[#F2F3FF]" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default function EmployeeTable({
  employees = [],
  loading = false,
  fetching = false,
  hasActiveFilters = false,
  sortBy = 'createdAt',
  sortOrder = 'desc',
  onSort,
  page = 1,
  totalPages = 1,
  total = 0,
  limit = 10,
  onPageChange,
  onLimitChange,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  onView,
  onEdit,
  onDelete,
  onClearFilters,
  onAddEmployee,
}) {
  if (loading) {
    return (
      <div className="w-full overflow-hidden rounded-[8px] border border-[#C4C5D7] bg-[#FFFFFF]">
        <LoadingSkeleton />
      </div>
    );
  }

  const selectedSet = new Set(selectedIds);
  const allVisibleSelected =
    employees.length > 0 && employees.every((emp) => selectedSet.has(emp._id));
  const someVisibleSelected =
    !allVisibleSelected && employees.some((emp) => selectedSet.has(emp._id));

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  const renderSortButton = (label, field) => (
    <button
      type="button"
      onClick={() => onSort(field)}
      className="inline-flex items-center gap-1 font-label text-[11.5px] font-bold tracking-[0.2px] text-[#434655] hover:text-[#131B2E]"
    >
      <span>{label}</span>
      <SortIcon field={field} sortBy={sortBy} sortOrder={sortOrder} />
    </button>
  );

  return (
    <div
      className={`w-full overflow-hidden rounded-[8px] border border-[#C4C5D7] bg-[#FFFFFF] transition-opacity duration-150 ${
        fetching ? 'opacity-75' : 'opacity-100'
      }`}
    >
      {employees.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F2F3FF] text-[#747686]">
            <UserSearch className="h-6 w-6" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-headline text-[16px] font-semibold text-[#131B2E]">
              No employees found
            </p>
            <p className="font-body text-[14px] text-[#434655]">
              {hasActiveFilters
                ? 'Try adjusting your search or filter criteria, or add a new employee record.'
                : 'No employee records yet. Add an employee or import a CSV/XLSX spreadsheet to get started.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center justify-center rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-4 py-2 font-label text-[14px] font-bold text-[#131B2E] hover:bg-[#F2F3FF]"
              >
                Clear filters
              </button>
            )}
            <button
              type="button"
              onClick={onAddEmployee}
              className="inline-flex items-center justify-center rounded-[6px] bg-[#0037B0] px-4 py-2 font-label text-[14px] font-bold text-[#FFFFFF] hover:bg-[#1D4ED8]"
            >
              Add Employee
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-[#C4C5D7] bg-[#F2F3FF]">
                <tr>
                  <th scope="col" className="w-9 px-3 py-2.5">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = someVisibleSelected;
                      }}
                      onChange={onToggleSelectAll}
                      aria-label="Select all visible employees"
                      className="h-3.5 w-3.5 rounded-[4px] border-[#C4C5D7] text-[#0037B0] focus:ring-[#0037B0]"
                    />
                  </th>
                  <th
                    scope="col"
                    aria-sort={
                      sortBy === 'name'
                        ? sortOrder === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : 'none'
                    }
                    className="whitespace-nowrap px-3 py-2.5"
                  >
                    {renderSortButton('Employee Name', 'name')}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-2.5 font-label text-[11.5px] font-bold tracking-[0.2px] text-[#434655]"
                  >
                    Phone Number
                  </th>
                  <th
                    scope="col"
                    aria-sort={
                      sortBy === 'department'
                        ? sortOrder === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : 'none'
                    }
                    className="whitespace-nowrap px-3 py-2.5"
                  >
                    {renderSortButton('Department', 'department')}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-2.5 font-label text-[11.5px] font-bold tracking-[0.2px] text-[#434655]"
                  >
                    Designation
                  </th>
                  <th
                    scope="col"
                    aria-sort={
                      sortBy === 'joiningDate'
                        ? sortOrder === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : 'none'
                    }
                    className="whitespace-nowrap px-3 py-2.5"
                  >
                    {renderSortButton('Joining Date', 'joiningDate')}
                  </th>
                  <th
                    scope="col"
                    aria-sort={
                      sortBy === 'status'
                        ? sortOrder === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : 'none'
                    }
                    className="whitespace-nowrap px-3 py-2.5"
                  >
                    {renderSortButton('Status', 'status')}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-2.5 text-right font-label text-[11.5px] font-bold tracking-[0.2px] text-[#434655]"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C4C5D7] bg-[#FFFFFF]">
                {employees.map((employee) => {
                  const isSelected = selectedSet.has(employee._id);
                  return (
                    <tr
                      key={employee._id}
                      aria-selected={isSelected}
                      onClick={() => onView(employee)}
                      className={`cursor-pointer transition-colors duration-100 hover:bg-[#F2F3FF] ${
                        isSelected ? 'bg-[#F2F3FF]' : ''
                      }`}
                    >
                      <td
                        className="px-3 py-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelect(employee._id)}
                          aria-label={`Select ${employee.name}`}
                          className="h-3.5 w-3.5 rounded-[4px] border-[#C4C5D7] text-[#0037B0] focus:ring-[#0037B0]"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E2E7FF] font-label text-[11px] font-bold text-[#0037B0]">
                            {getInitials(employee.name)}
                          </div>
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate font-label text-[13px] font-bold leading-4 text-[#131B2E]">
                              {employee.name}
                            </span>
                            <span className="truncate font-body text-[12px] leading-4 text-[#434655]">
                              {employee.email}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        <span className="font-mono text-[12px] font-medium tabular-nums text-[#434655]">
                          {employee.phone}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 font-body text-[13px] text-[#131B2E]">
                        {employee.department}
                      </td>
                      <td className="px-3 py-2 font-body text-[13px] text-[#434655]">
                        {employee.designation}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        <span className="font-mono text-[12px] font-medium tabular-nums text-[#434655]">
                          {formatDate(employee.joiningDate)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        <StatusBadge status={employee.status} />
                      </td>
                      <td
                        className="whitespace-nowrap px-3 py-2 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end gap-0.5">
                          <button
                            type="button"
                            onClick={() => onView(employee)}
                            title="View employee details"
                            aria-label={`View ${employee.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-[#434655] transition-colors duration-100 hover:bg-[#EAEDFF] hover:text-[#0037B0]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(employee)}
                            title="Edit employee"
                            aria-label={`Edit ${employee.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-[#434655] transition-colors duration-100 hover:bg-[#EAEDFF] hover:text-[#0037B0]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(employee)}
                            title="Delete employee"
                            aria-label={`Delete ${employee.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-[#434655] transition-colors duration-100 hover:bg-[#FFDAD6] hover:text-[#BA1A1A]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-[#C4C5D7] md:hidden">
            {employees.map((employee) => {
              const isSelected = selectedSet.has(employee._id);
              return (
                <div
                  key={employee._id}
                  onClick={() => onView(employee)}
                  className={`space-y-3 p-4 ${isSelected ? 'bg-[#F2F3FF]' : 'bg-[#FFFFFF]'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => onToggleSelect(employee._id)}
                        aria-label={`Select ${employee.name}`}
                        className="h-4 w-4 shrink-0 rounded-[4px] border-[#C4C5D7] text-[#0037B0] focus:ring-[#0037B0]"
                      />
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E2E7FF] font-label text-[12px] font-bold text-[#0037B0]">
                        {getInitials(employee.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-label text-[14px] font-bold text-[#131B2E]">
                          {employee.name}
                        </p>
                        <p className="truncate font-body text-[13px] text-[#434655]">
                          {employee.email}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={employee.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-[6px] border border-[#C4C5D7] bg-[#F2F3FF] p-3 text-[13px]">
                    <div>
                      <span className="font-label text-[11px] font-bold text-[#434655]">
                        Department
                      </span>
                      <p className="mt-0.5 text-[#131B2E]">{employee.department}</p>
                    </div>
                    <div>
                      <span className="font-label text-[11px] font-bold text-[#434655]">
                        Designation
                      </span>
                      <p className="mt-0.5 text-[#131B2E]">{employee.designation}</p>
                    </div>
                    <div>
                      <span className="font-label text-[11px] font-bold text-[#434655]">
                        Phone
                      </span>
                      <p className="mt-0.5 font-mono text-[12px] tabular-nums text-[#434655]">
                        {employee.phone}
                      </p>
                    </div>
                    <div>
                      <span className="font-label text-[11px] font-bold text-[#434655]">
                        Joined
                      </span>
                      <p className="mt-0.5 font-mono text-[12px] tabular-nums text-[#434655]">
                        {formatDate(employee.joiningDate)}
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-end gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onView(employee)}
                      className="inline-flex items-center gap-1 rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-2.5 py-1.5 font-label text-[12px] font-bold text-[#131B2E] hover:bg-[#F2F3FF]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(employee)}
                      className="inline-flex items-center gap-1 rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-2.5 py-1.5 font-label text-[12px] font-bold text-[#0037B0] hover:bg-[#EAEDFF]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(employee)}
                      className="inline-flex items-center gap-1 rounded-[6px] bg-[#FFDAD6] px-2.5 py-1.5 font-label text-[12px] font-bold text-[#BA1A1A] hover:opacity-90"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <div className="flex flex-col items-center justify-between gap-2 border-t border-[#C4C5D7] bg-[#F2F3FF] px-3 py-2.5 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <span className="font-body text-[12px] text-[#434655]">
            {total === 0
              ? 'Showing 0 employees'
              : `Showing ${startItem}–${endItem} of ${total} employees`}
          </span>
          <label className="inline-flex items-center gap-1.5 font-body text-[12px] text-[#434655]">
            <span>Rows:</span>
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              aria-label="Rows per page"
              className="rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[12px] font-medium text-[#131B2E] focus:border-[#0037B0] focus:ring-1 focus:ring-[#0037B0] focus:outline-none"
            >
              {[10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[12px] font-medium tabular-nums text-[#434655]">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
            className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] text-[#131B2E] hover:bg-[#EAEDFF] disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
            className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] text-[#131B2E] hover:bg-[#EAEDFF] disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
