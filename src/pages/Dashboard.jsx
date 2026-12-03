import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileUp,
  Loader2,
  LogOut,
  MinusCircle,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import EmployeeTable from '../components/EmployeeTable';
import EmployeeForm from '../components/EmployeeForm';
import EmployeeDetails from '../components/EmployeeDetails';
import {
  bulkDeleteEmployees,
  clearAuthSession,
  createEmployee,
  deleteEmployee,
  employeeFormSchema,
  fetchEmployees,
  getApiErrorMessage,
  getAuthSession,
  importEmployeesBulk,
  updateEmployee,
} from '../services/employeeApi';

const STATUS_FILTERS = ['All', 'Active', 'Inactive'];

const DEPARTMENT_DOT_COLORS = {
  engineering: '#0037B0',
  product: '#006C4A',
  design: '#9A3412',
  operations: '#747686',
  'human resources': '#2563EB',
  marketing: '#7C3AED',
  'ui/ux': '#0891B2',
};

const FALLBACK_DOT_COLORS = ['#0037B0', '#006C4A', '#9A3412', '#747686', '#2563EB', '#7C3AED'];

const getDepartmentDotColor = (dept = '', index = 0) =>
  DEPARTMENT_DOT_COLORS[dept.trim().toLowerCase()] ||
  FALLBACK_DOT_COLORS[index % FALLBACK_DOT_COLORS.length];

const HEADER_ALIASES = {
  name: 'name',
  employeename: 'name',
  fullname: 'name',
  email: 'email',
  emailaddress: 'email',
  phone: 'phone',
  phonenumber: 'phone',
  mobile: 'phone',
  contact: 'phone',
  department: 'department',
  dept: 'department',
  designation: 'designation',
  role: 'designation',
  title: 'designation',
  jobtitle: 'designation',
  joiningdate: 'joiningDate',
  joindate: 'joiningDate',
  dateofjoining: 'joiningDate',
  status: 'status',
};

const REQUIRED_IMPORT_FIELDS = [
  'name',
  'email',
  'phone',
  'department',
  'designation',
  'joiningDate',
];

const normalizeHeaderKey = (key) =>
  String(key || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const formatDateToISO = (value, xlsxModule = null) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().split('T')[0];
  }
  if (typeof value === 'number' && xlsxModule?.SSF?.parse_date_code) {
    const parsed = xlsxModule.SSF.parse_date_code(value);
    if (parsed) {
      const month = String(parsed.m).padStart(2, '0');
      const day = String(parsed.d).padStart(2, '0');
      return `${parsed.y}-${month}-${day}`;
    }
  }
  const str = String(value ?? '').trim();
  if (!str) return '';
  const date = new Date(str);
  if (Number.isNaN(date.getTime())) return str;
  return date.toISOString().split('T')[0];
};

const escapeCsvField = (value) => {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export default function Dashboard() {
  const navigate = useNavigate();
  const currentUser = getAuthSession()?.user || null;
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    inactiveEmployees: 0,
    totalDepartments: 0,
  });
  const [departments, setDepartments] = useState([]);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formServerError, setFormServerError] = useState('');

  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null); // { mode: 'single', employee } | { mode: 'bulk', ids }
  const [deleting, setDeleting] = useState(false);

  const [exporting, setExporting] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importFileName, setImportFileName] = useState('');
  const [parsedRows, setParsedRows] = useState([]);
  const [importParseError, setImportParseError] = useState('');
  const [importing, setImporting] = useState(false);
  const [importSummary, setImportSummary] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextSearch = searchInput.trim();
      setDebouncedSearch((prev) => {
        if (prev !== nextSearch) {
          setPage(1);
        }
        return nextSearch;
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadEmployees = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    if (hasLoadedRef.current) {
      setRefreshing(true);
    }
    setFetchError('');
    try {
      const response = await fetchEmployees({
        search: debouncedSearch,
        status: statusFilter,
        department: departmentFilter,
        sortBy,
        sortOrder,
        page,
        limit,
      });

      if (requestId !== requestIdRef.current) return;

      const nextEmployees = response.data || [];
      setEmployees(nextEmployees);
      setStats(
        response.stats || {
          totalEmployees: 0,
          activeEmployees: 0,
          inactiveEmployees: 0,
          totalDepartments: 0,
        }
      );
      setDepartments(response.departments || []);
      setTotal(response.total ?? 0);
      setTotalPages(response.totalPages ?? 1);
      setSelectedIds((prev) =>
        prev.filter((id) => nextEmployees.some((emp) => emp._id === id))
      );
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      const message = getApiErrorMessage(error, 'Failed to fetch employees.');
      setFetchError(message);
    } finally {
      if (requestId === requestIdRef.current) {
        hasLoadedRef.current = true;
        setInitialLoading(false);
        setRefreshing(false);
      }
    }
  }, [debouncedSearch, statusFilter, departmentFilter, sortBy, sortOrder, page, limit]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  useEffect(() => {
    if (!importOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !importing) {
        setImportOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [importOpen, importing]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setDepartmentFilter('All');
    setPage(1);
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    const visibleIds = employees.map((emp) => emp._id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const openAddModal = () => {
    setEditingEmployee(null);
    setFormServerError('');
    setFormOpen(true);
  };

  const openEditModal = (employee) => {
    setSelectedEmployee(null);
    setEditingEmployee(employee);
    setFormServerError('');
    setFormOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setFormSubmitting(true);
    setFormServerError('');
    try {
      if (editingEmployee?._id) {
        await updateEmployee(editingEmployee._id, payload);
        toast.success(`Updated ${payload.name}'s employee record`);
      } else {
        await createEmployee(payload);
        toast.success(`Added ${payload.name} to directory`);
      }
      setFormOpen(false);
      setEditingEmployee(null);
      await loadEmployees();
    } catch (error) {
      const message = getApiErrorMessage(error, 'Unable to save employee.');
      setFormServerError(message);
      toast.error(message);
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.mode === 'bulk') {
        const count = deleteTarget.ids.length;
        await bulkDeleteEmployees(deleteTarget.ids);
        toast.success(`Deleted ${count} selected employee${count === 1 ? '' : 's'}`);
        setSelectedIds([]);
        setDeleteTarget(null);
        if (employees.length === count && page > 1) {
          setPage((prev) => prev - 1);
        } else {
          await loadEmployees();
        }
      } else if (deleteTarget.employee?._id) {
        const emp = deleteTarget.employee;
        await deleteEmployee(emp._id);
        toast.success(`Removed ${emp.name} from directory`);
        if (selectedEmployee?._id === emp._id) {
          setSelectedEmployee(null);
        }
        setSelectedIds((prev) => prev.filter((id) => id !== emp._id));
        setDeleteTarget(null);
        if (employees.length === 1 && page > 1) {
          setPage((prev) => prev - 1);
        } else {
          await loadEmployees();
        }
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to delete employee.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const response = await fetchEmployees({
        search: debouncedSearch,
        status: statusFilter,
        department: departmentFilter,
        sortBy,
        sortOrder,
        all: 'true',
      });

      const records = response.data || [];
      if (records.length === 0) {
        toast.error('No employee records to export');
        return;
      }

      const headers = [
        'Name',
        'Email',
        'Phone',
        'Department',
        'Designation',
        'Joining Date',
        'Status',
      ];
      const rows = records.map((emp) => [
        emp.name,
        emp.email,
        emp.phone,
        emp.department,
        emp.designation,
        formatDateToISO(emp.joiningDate),
        emp.status,
      ]);

      const csvContent = [
        headers.map(escapeCsvField).join(','),
        ...rows.map((row) => row.map(escapeCsvField).join(',')),
      ].join('\r\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStamp = new Date().toISOString().split('T')[0];
      link.href = url;
      link.setAttribute('download', `bmdu_employees_${dateStamp}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(
        `Exported ${records.length} employee record${records.length === 1 ? '' : 's'} to CSV`
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to export employees.'));
    } finally {
      setExporting(false);
    }
  };

  const resetImportDrawer = () => {
    setImportFileName('');
    setParsedRows([]);
    setImportParseError('');
    setImportSummary(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownloadSampleTemplate = () => {
    const sampleLines = [
      'name,email,phone,department,designation,joiningDate,status',
      'Aarav Mehta,aarav.mehta@bmdudigital.com,+91 98765 43210,Engineering,Frontend Developer,2025-01-15,Active',
      'Sneha Iyer,sneha.iyer@bmdudigital.com,+91 98234 56789,Design,Product Designer,2025-02-01,Active',
    ].join('\r\n');

    const blob = new Blob([sampleLines], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'employees_sample_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportFileName(file.name);
    setImportParseError('');
    setImportSummary(null);
    setParsedRows([]);

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'xlsx', 'xls'].includes(ext)) {
      setImportParseError('Unsupported file type. Please upload a .csv or .xlsx file.');
      return;
    }

    try {
      const XLSX = await import('xlsx');
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        setImportParseError('The uploaded file contains no readable sheets.');
        return;
      }

      const sheet = workbook.Sheets[firstSheetName];
      const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
      if (!matrix || matrix.length < 2) {
        setImportParseError('The file must include a header row and at least one employee row.');
        return;
      }

      const rawHeaders = matrix[0];
      const mappedHeaders = rawHeaders.map(
        (header) => HEADER_ALIASES[normalizeHeaderKey(header)] || null
      );
      const presentFields = new Set(mappedHeaders.filter(Boolean));
      const missingColumns = REQUIRED_IMPORT_FIELDS.filter((field) => !presentFields.has(field));

      if (missingColumns.length > 0) {
        setImportParseError(
          `Missing required column${missingColumns.length > 1 ? 's' : ''}: ${missingColumns.join(
            ', '
          )}.`
        );
        return;
      }

      const rows = [];
      for (let i = 1; i < matrix.length; i += 1) {
        const rawRow = matrix[i];
        const hasAnyValue = rawRow.some((cell) => String(cell ?? '').trim() !== '');
        if (!hasAnyValue) continue;

        const record = { rowNumber: i + 1 };
        mappedHeaders.forEach((field, colIdx) => {
          if (!field) return;
          const cellVal = rawRow[colIdx];
          if (field === 'joiningDate') {
            record[field] = formatDateToISO(cellVal, XLSX);
          } else if (field === 'email') {
            record[field] = String(cellVal ?? '').trim().toLowerCase();
          } else {
            record[field] = String(cellVal ?? '').trim();
          }
        });
        if (!record.status) {
          record.status = 'Active';
        }
        rows.push(record);
      }

      if (rows.length === 0) {
        setImportParseError('No non-empty employee rows were found below the header.');
        return;
      }

      setParsedRows(rows);
    } catch (error) {
      setImportParseError(error?.message || 'Failed to parse the uploaded file.');
    }
  };

  const handleRunImport = async () => {
    if (parsedRows.length === 0) return;
    setImporting(true);
    setImportParseError('');
    try {
      const response = await importEmployeesBulk(parsedRows);
      const summary = response.data || { importedCount: 0, failedCount: 0, failures: [] };
      setImportSummary(summary);
      toast.success(response.message || `Imported ${summary.importedCount} employees`);
      if (summary.importedCount > 0) {
        setPage(1);
        await loadEmployees();
      }
    } catch (error) {
      const serverData = error?.response?.data?.data;
      if (serverData) {
        setImportSummary(serverData);
      }
      const message = getApiErrorMessage(error, 'Import failed.');
      setImportParseError(message);
      toast.error(message);
    } finally {
      setImporting(false);
    }
  };

  const invalidPreviewCount = parsedRows.filter((row) => {
    const normalizedStatus =
      typeof row.status === 'string' && row.status.toLowerCase() === 'inactive'
        ? 'Inactive'
        : 'Active';
    return !employeeFormSchema.safeParse({ ...row, status: normalizedStatus }).success;
  }).length;

  const hasActiveFilters =
    Boolean(debouncedSearch) || statusFilter !== 'All' || departmentFilter !== 'All';

  const summaryCards = [
    {
      label: 'Total Employees',
      value: stats.totalEmployees,
      labelColor: 'text-[#434655]',
      valueColor: 'text-[#131B2E]',
    },
    {
      label: 'Active Employees',
      value: stats.activeEmployees,
      labelColor: 'text-[#006C4A]',
      valueColor: 'text-[#006C4A]',
    },
    {
      label: 'Inactive Employees',
      value: stats.inactiveEmployees,
      labelColor: 'text-[#434655]',
      valueColor: 'text-[#434655]',
    },
    {
      label: 'Total Departments',
      value: stats.totalDepartments,
      labelColor: 'text-[#0037B0]',
      valueColor: 'text-[#0037B0]',
    },
  ];

  const handleSelectDirectory = (nextStatus) => {
    setStatusFilter(nextStatus);
    setDepartmentFilter('All');
    setPage(1);
    setMobileSidebarOpen(false);
  };

  const handleSelectDepartment = (dept) => {
    setDepartmentFilter((prev) => (prev === dept ? 'All' : dept));
    setStatusFilter('All');
    setPage(1);
    setMobileSidebarOpen(false);
  };

  const renderSidebarContent = (isMobile = false) => {
    const collapsed = !isMobile && sidebarCollapsed;
    const directoryItems = [
      {
        id: 'All',
        label: 'All Employees',
        count: stats.totalEmployees,
        icon: Users,
        active: statusFilter === 'All' && departmentFilter === 'All',
      },
      {
        id: 'Active',
        label: 'Active',
        count: stats.activeEmployees,
        icon: CheckCircle2,
        active: statusFilter === 'Active' && departmentFilter === 'All',
      },
      {
        id: 'Inactive',
        label: 'Inactive',
        count: stats.inactiveEmployees,
        icon: MinusCircle,
        active: statusFilter === 'Inactive' && departmentFilter === 'All',
      },
    ];

    return (
      <>
        <div
          className={`flex h-14 shrink-0 items-center border-b border-[#C4C5D7] ${
            collapsed ? 'justify-center px-2' : 'justify-between px-3'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#0037B0] font-headline text-[14px] font-semibold text-[#FFFFFF]"
              aria-hidden="true"
            >
              B
            </div>
            {!collapsed && (
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-headline text-[15px] font-semibold leading-tight tracking-[-0.1px] text-[#131B2E]">
                  BMDU People
                </span>
                <span className="truncate font-body text-[11px] leading-[14px] text-[#434655]">
                  HR Admin Portal
                </span>
              </div>
            )}
          </div>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close navigation sidebar"
              className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-[#434655] hover:bg-[#F2F3FF] hover:text-[#131B2E]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav
          aria-label="Directory navigation"
          className={`flex-1 overflow-y-auto py-3.5 ${collapsed ? 'px-1.5' : 'px-2.5'}`}
        >
          <div>
            {!collapsed && (
              <p className="mb-1.5 px-2.5 font-label text-[10.5px] font-bold tracking-[0.6px] text-[#434655] uppercase">
                Directory
              </p>
            )}
            <ul className="space-y-0.5">
              {directoryItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectDirectory(item.id)}
                      title={collapsed ? `${item.label} (${item.count})` : undefined}
                      className={`flex w-full items-center rounded-[6px] py-1.5 font-body text-[13px] transition-colors duration-100 ${
                        collapsed ? 'justify-center px-2' : 'justify-between px-2.5'
                      } ${
                        item.active
                          ? 'bg-[#F2F3FF] font-bold text-[#0037B0]'
                          : 'text-[#131B2E] hover:bg-[#F2F3FF]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            item.active ? 'text-[#0037B0]' : 'text-[#434655]'
                          }`}
                          aria-hidden="true"
                        />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!collapsed && (
                        <span
                          className={`font-mono text-[12px] tabular-nums ${
                            item.active ? 'font-bold text-[#0037B0]' : 'text-[#434655]'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-4">
            {!collapsed && (
              <p className="mb-1.5 px-2.5 font-label text-[10.5px] font-bold tracking-[0.6px] text-[#434655] uppercase">
                Departments
              </p>
            )}
            {departments.length === 0 ? (
              !collapsed && (
                <p className="px-2.5 py-1 font-body text-[12px] text-[#747686]">
                  No departments yet
                </p>
              )
            ) : (
              <ul className="space-y-0.5">
                {departments.map((dept, index) => {
                  const isDeptActive = departmentFilter.toLowerCase() === dept.toLowerCase();
                  const dotColor = getDepartmentDotColor(dept, index);
                  return (
                    <li key={dept}>
                      <button
                        type="button"
                        onClick={() => handleSelectDepartment(dept)}
                        title={collapsed ? dept : undefined}
                        className={`flex w-full items-center rounded-[6px] py-1.5 font-body text-[13px] transition-colors duration-100 ${
                          collapsed ? 'justify-center px-2' : 'gap-2.5 px-2.5 text-left'
                        } ${
                          isDeptActive
                            ? 'bg-[#F2F3FF] font-bold text-[#0037B0]'
                            : 'text-[#131B2E] hover:bg-[#F2F3FF]'
                        }`}
                      >
                        <span
                          className={`shrink-0 rounded-full ${
                            collapsed ? 'h-2.5 w-2.5' : 'h-2 w-2'
                          }`}
                          style={{ backgroundColor: dotColor }}
                          aria-hidden="true"
                        />
                        {!collapsed && <span className="truncate">{dept}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </nav>

        <div className="border-t border-[#E1E2EC] p-2.5">
          <button
            type="button"
            onClick={() => {
              toast.dismiss();
              clearAuthSession();
              navigate('/signout', { replace: true });
            }}
            title={collapsed ? 'Sign out' : undefined}
            className={`flex w-full items-center rounded-[6px] py-1.5 font-label text-[13px] font-bold text-[#434655] transition-colors duration-100 hover:bg-[#F2F3FF] hover:text-[#131B2E] ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-2.5 text-left'
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0 text-[#747686]" aria-hidden="true" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#FAF8FF] text-[#131B2E]">
      <aside
        aria-label="Sidebar"
        className={`relative z-30 hidden shrink-0 flex-col border-r border-[#C4C5D7] bg-[#FFFFFF] transition-all duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen ${
          sidebarCollapsed ? 'w-[60px]' : 'w-52'
        }`}
      >
        {renderSidebarContent(false)}

        <button
          type="button"
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute top-4 -right-3 z-40 flex h-6 w-6 items-center justify-center rounded-full border border-[#C4C5D7] bg-[#FFFFFF] text-[#434655] shadow-sm transition-colors duration-100 hover:bg-[#F2F3FF] hover:text-[#0037B0]"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </aside>

      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-[#131B2E]/35 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation sidebar"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <aside
            className="flex h-full w-56 flex-col border-r border-[#C4C5D7] bg-[#FFFFFF] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          currentUser={currentUser}
          onSignOut={() => {
            toast.dismiss();
            clearAuthSession();
            navigate('/signout', { replace: true });
          }}
        />

        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4 md:px-5">
        <section className="flex flex-col justify-between gap-3 xl:flex-row xl:items-end">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-headline text-[20px] font-bold leading-[26px] tracking-[-0.2px] text-[#131B2E]">
              Employee Directory
            </h1>
            <p className="font-body text-[13px] leading-[18px] text-[#434655]">
              Manage employee records, department assignments, and active status across BMDU.
            </p>
          </div>

          <div
            aria-label="Employee statistics"
            className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4 xl:w-auto"
          >
            {summaryCards.map((card) => (
              <div
                key={card.label}
                className="flex min-w-[116px] flex-col gap-0.5 rounded-[8px] border border-[#C4C5D7] bg-[#FFFFFF] px-3 py-2"
              >
                <span
                  className={`whitespace-nowrap font-label text-[11px] font-bold tracking-[0.2px] ${card.labelColor}`}
                >
                  {card.label}
                </span>
                <span
                  className={`font-headline text-[20px] font-bold leading-[26px] tabular-nums ${card.valueColor}`}
                >
                  {card.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col items-stretch justify-between gap-2.5 rounded-[8px] border border-[#C4C5D7] bg-[#FFFFFF] p-3 xl:flex-row xl:items-center">
          <div className="flex flex-1 flex-col items-stretch gap-2 sm:flex-row sm:items-center">
            <label className="relative flex min-w-[190px] max-w-sm flex-1 items-center">
              <span className="sr-only">Search employees</span>
              <Search
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#747686]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search employees..."
                aria-label="Search employees"
                className="w-full rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] py-1.5 pr-2.5 pl-8 font-body text-[13px] text-[#131B2E] placeholder:text-[#747686] focus:border-[#0037B0] focus:ring-1 focus:ring-[#0037B0] focus:outline-none"
              />
            </label>

            <div
              className="inline-flex items-center self-start rounded-[6px] border border-[#C4C5D7] bg-[#F2F3FF] p-0.5 sm:self-auto"
              role="group"
              aria-label="Filter by status"
            >
              {STATUS_FILTERS.map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      setStatusFilter(status);
                      setPage(1);
                    }}
                    className={`rounded-[4px] px-2.5 py-1 font-label text-[12px] font-bold transition-colors duration-100 ${
                      active
                        ? 'bg-[#FFFFFF] text-[#0037B0] shadow-xs'
                        : 'text-[#434655] hover:text-[#131B2E]'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by department"
              className="rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-2.5 py-1.5 font-body text-[13px] text-[#131B2E] focus:border-[#0037B0] focus:ring-1 focus:ring-[#0037B0] focus:outline-none"
            >
              <option value="All">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                resetImportDrawer();
                setImportOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-2.5 py-1.5 font-label text-[13px] font-bold text-[#131B2E] transition-colors duration-100 hover:bg-[#F2F3FF] focus-visible:ring-2 focus-visible:ring-[#0037B0] focus-visible:outline-none"
            >
              <Upload className="h-3.5 w-3.5 shrink-0 text-[#434655]" aria-hidden="true" />
              <span>Import Employees</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={exporting || initialLoading}
              className="inline-flex items-center justify-center gap-1.5 rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-2.5 py-1.5 font-label text-[13px] font-bold text-[#131B2E] transition-colors duration-100 hover:bg-[#F2F3FF] focus-visible:ring-2 focus-visible:ring-[#0037B0] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {exporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0037B0]" aria-hidden="true" />
              ) : (
                <Download className="h-3.5 w-3.5 shrink-0 text-[#434655]" aria-hidden="true" />
              )}
              <span>Export Employees</span>
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#0037B0] px-3 py-1.5 font-label text-[13px] font-bold text-[#FFFFFF] transition-colors duration-100 hover:bg-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#0037B0] focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Add Employee</span>
            </button>
          </div>
        </section>

        {selectedIds.length > 0 && (
          <section className="flex items-center justify-between gap-3 rounded-[8px] border border-[#C4C5D7] bg-[#EAEDFF] px-4 py-2">
            <div className="flex items-center gap-3">
              <span className="font-label text-[14px] font-bold text-[#0037B0]">
                {selectedIds.length} selected
              </span>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="font-label text-[12px] font-bold text-[#434655] underline hover:text-[#131B2E]"
              >
                Clear selection
              </button>
            </div>
            <button
              type="button"
              onClick={() => setDeleteTarget({ mode: 'bulk', ids: selectedIds })}
              className="inline-flex items-center justify-center gap-1 rounded-[6px] bg-[#BA1A1A] px-3 py-1 font-label text-[12px] font-bold text-[#FFFFFF] hover:opacity-90"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Delete Selected</span>
            </button>
          </section>
        )}

        {fetchError && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-[8px] border border-[#BA1A1A] bg-[#FFDAD6] px-4 py-3 text-[13px] text-[#410002] sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#BA1A1A]" />
              <span>{fetchError}</span>
            </div>
            <button
              type="button"
              onClick={loadEmployees}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#BA1A1A]/30 bg-[#FFFFFF] px-3 py-1 font-label text-[12px] font-bold text-[#BA1A1A] hover:bg-[#FAF8FF]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        <section className="flex flex-col gap-3">
          <EmployeeTable
            employees={employees}
            loading={initialLoading}
            fetching={refreshing}
            hasActiveFilters={hasActiveFilters}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
            page={page}
            totalPages={totalPages}
            total={total}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleSelectAll={handleToggleSelectAll}
            onView={(emp) => setSelectedEmployee(emp)}
            onEdit={openEditModal}
            onDelete={(emp) => setDeleteTarget({ mode: 'single', employee: emp })}
            onClearFilters={handleClearFilters}
            onAddEmployee={openAddModal}
          />
        </section>
        </main>
      </div>

      <EmployeeForm
        isOpen={formOpen}
        onClose={() => {
          if (!formSubmitting) {
            setFormOpen(false);
            setEditingEmployee(null);
            setFormServerError('');
          }
        }}
        onSubmit={handleFormSubmit}
        initialData={editingEmployee}
        departments={departments}
        designations={Array.from(
          new Set(employees.map((item) => item.designation).filter(Boolean))
        )}
        submitting={formSubmitting}
        serverError={formServerError}
      />

      <EmployeeDetails
        employee={selectedEmployee}
        onClose={() => setSelectedEmployee(null)}
        onEdit={openEditModal}
        onDelete={(emp) => setDeleteTarget({ mode: 'single', employee: emp })}
      />

      {importOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#131B2E]/35 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-modal-title"
          onClick={() => !importing && setImportOpen(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-[8px] border border-[#C4C5D7] bg-[#FFFFFF] text-[#131B2E] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex shrink-0 items-center justify-between border-b border-[#C4C5D7] px-5 py-3.5">
              <div className="flex flex-col">
                <h2
                  id="import-modal-title"
                  className="font-headline text-[18px] font-semibold leading-[24px] tracking-[-0.2px] text-[#131B2E]"
                >
                  Import Employees
                </h2>
                <span className="font-body text-[12.5px] text-[#434655]">
                  Upload a CSV or Excel spreadsheet
                </span>
              </div>
              <button
                type="button"
                disabled={importing}
                onClick={() => setImportOpen(false)}
                aria-label="Close import modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#434655] transition-colors duration-100 hover:bg-[#F2F3FF] hover:text-[#131B2E] disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[8px] border-2 border-dashed border-[#C4C5D7] p-6 text-center transition-colors duration-100 hover:bg-[#F2F3FF]">
                <FileUp className="h-8 w-8 text-[#0037B0]" aria-hidden="true" />
                <span className="font-label text-[14px] font-bold text-[#131B2E]">
                  {importFileName || 'Choose a .csv or .xlsx file'}
                </span>
                <span className="font-body text-[13px] text-[#434655]">
                  Columns: Name, Email, Phone, Department, Designation, Joining Date, Status
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleImportFileChange}
                  className="sr-only"
                />
              </label>

              <div className="flex flex-col gap-2 rounded-[8px] border border-[#C4C5D7] bg-[#F2F3FF] p-4">
                <span className="font-label text-[12px] font-bold tracking-[0.3px] text-[#131B2E]">
                  Sample CSV Template
                </span>
                <p className="font-body text-[13px] text-[#434655]">
                  Download a ready-to-use CSV template with all required columns before uploading.
                </p>
                <button
                  type="button"
                  onClick={handleDownloadSampleTemplate}
                  className="inline-flex items-center gap-1.5 self-start rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-3 py-1.5 font-label text-[12px] font-bold text-[#0037B0] hover:bg-[#EAEDFF]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Sample CSV Template</span>
                </button>
              </div>

              {importParseError && (
                <div className="flex items-start gap-2 rounded-[6px] border border-[#BA1A1A] bg-[#FFDAD6] px-3 py-2.5 text-[13px] text-[#410002]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#BA1A1A]" />
                  <span>{importParseError}</span>
                </div>
              )}

              {parsedRows.length > 0 && !importSummary && (
                <div className="rounded-[8px] border border-[#C4C5D7] bg-[#F2F3FF] px-4 py-3 text-[13px] text-[#131B2E]">
                  <p>
                    Ready to process <strong>{parsedRows.length}</strong> row
                    {parsedRows.length === 1 ? '' : 's'} from <strong>{importFileName}</strong>.
                  </p>
                  {invalidPreviewCount > 0 && (
                    <p className="mt-1 text-[#7F2500]">
                      Note: {invalidPreviewCount} row{invalidPreviewCount === 1 ? '' : 's'} appear
                      to have missing fields or invalid email formatting and will be reported in the
                      summary.
                    </p>
                  )}
                </div>
              )}

              {importSummary && (
                <div className="space-y-3 rounded-[8px] border border-[#C4C5D7] bg-[#FFFFFF] p-4">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#82F5C1] px-3 py-1 text-[#003825]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#006C4A]" />
                      Imported: {importSummary.importedCount}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFDAD6] px-3 py-1 text-[#410002]">
                      <AlertTriangle className="h-3.5 w-3.5 text-[#BA1A1A]" />
                      Failed / Skipped: {importSummary.failedCount}
                    </span>
                  </div>

                  {importSummary.failures?.length > 0 && (
                    <div className="max-h-48 overflow-y-auto rounded-[6px] border border-[#C4C5D7]">
                      <table className="w-full text-left text-[12px]">
                        <thead className="bg-[#F2F3FF] text-[#434655]">
                          <tr>
                            <th className="px-3 py-2">Row</th>
                            <th className="px-3 py-2">Email</th>
                            <th className="px-3 py-2">Reason</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#C4C5D7]">
                          {importSummary.failures.map((item, idx) => (
                            <tr key={`${item.row}-${idx}`}>
                              <td className="px-3 py-1.5 font-mono font-medium text-[#131B2E]">
                                {item.row}
                              </td>
                              <td className="px-3 py-1.5 text-[#434655]">{item.email}</td>
                              <td className="px-3 py-1.5 text-[#BA1A1A]">{item.reason}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>

            <footer className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#C4C5D7] bg-[#F2F3FF] px-5 py-3.5">
              <button
                type="button"
                disabled={importing}
                onClick={() => setImportOpen(false)}
                className="inline-flex items-center justify-center rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-4 py-1.5 font-label text-[13px] font-bold text-[#131B2E] hover:bg-[#F2F3FF] disabled:opacity-50"
              >
                Close
              </button>
              <button
                type="button"
                disabled={importing || parsedRows.length === 0 || Boolean(importSummary)}
                onClick={handleRunImport}
                className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#0037B0] px-4 py-1.5 font-label text-[13px] font-bold text-[#FFFFFF] hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {importing && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Upload &amp; Import</span>
              </button>
            </footer>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#131B2E]/35 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-[8px] border border-[#C4C5D7] bg-[#FFFFFF] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFDAD6] text-[#BA1A1A]">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="delete-modal-title"
                  className="font-headline text-[16px] font-semibold text-[#131B2E]"
                >
                  {deleteTarget.mode === 'bulk'
                    ? 'Delete Selected Employees'
                    : 'Delete Employee Record'}
                </h3>
                <p className="mt-1.5 font-body text-[14px] text-[#434655]">
                  {deleteTarget.mode === 'bulk' ? (
                    <>
                      Are you sure you want to permanently remove{' '}
                      <strong className="text-[#131B2E]">
                        {deleteTarget.ids.length} selected employee
                        {deleteTarget.ids.length === 1 ? '' : 's'}
                      </strong>
                      ? This action cannot be undone.
                    </>
                  ) : (
                    <>
                      Are you sure you want to permanently remove{' '}
                      <strong className="text-[#131B2E]">{deleteTarget.employee.name}</strong> (
                      {deleteTarget.employee.email})? This action cannot be undone.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-4 py-2 font-label text-[14px] font-bold text-[#131B2E] hover:bg-[#F2F3FF] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-[6px] bg-[#BA1A1A] px-4 py-2 font-label text-[14px] font-bold text-[#FFFFFF] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
