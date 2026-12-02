import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { validateEmployeeForm } from '../services/employeeApi';

const COUNTRY_CODES = [
  { code: '+91', label: '+91 (IN)' },
  { code: '+1', label: '+1 (US)' },
  { code: '+44', label: '+44 (UK)' },
  { code: '+971', label: '+971 (UAE)' },
  { code: '+65', label: '+65 (SG)' },
  { code: '+61', label: '+61 (AU)' },
  { code: '+49', label: '+49 (DE)' },
];

const parsePhoneParts = (rawPhone = '') => {
  const cleaned = String(rawPhone || '').trim();
  const sortedCodes = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);
  for (const item of sortedCodes) {
    if (cleaned.startsWith(item.code)) {
      return {
        countryCode: item.code,
        localPhone: cleaned.slice(item.code.length).replace(/\D/g, ''),
      };
    }
  }
  return {
    countryCode: '+91',
    localPhone: cleaned.replace(/\D/g, ''),
  };
};

const SUGGESTED_DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Operations',
  'Human Resources',
  'Marketing',
  'Sales',
  'Finance',
];

const toDateInputValue = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  department: '',
  designation: '',
  joiningDate: '',
  status: 'Active',
};

export default function EmployeeForm({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  departments = [],
  submitting = false,
  serverError = '',
}) {
  const isEditing = Boolean(initialData?._id);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [countryCode, setCountryCode] = useState('+91');
  const [localPhone, setLocalPhone] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      const parsedPhone = parsePhoneParts(initialData.phone);
      setCountryCode(parsedPhone.countryCode);
      setLocalPhone(parsedPhone.localPhone);
      setFormData({
        name: initialData.name || '',
        email: initialData.email || '',
        phone: parsedPhone.localPhone ? `${parsedPhone.countryCode} ${parsedPhone.localPhone}` : '',
        department: initialData.department || '',
        designation: initialData.designation || '',
        joiningDate: toDateInputValue(initialData.joiningDate),
        status: initialData.status || 'Active',
      });
    } else {
      setCountryCode('+91');
      setLocalPhone('');
      setFormData({
        ...INITIAL_FORM,
        joiningDate: toDateInputValue(new Date()),
      });
    }
    setErrors({});
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

  const departmentSuggestions = Array.from(
    new Set([...departments, ...SUGGESTED_DEPARTMENTS])
  ).sort((a, b) => a.localeCompare(b));

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleCountryCodeChange = (event) => {
    const nextCode = event.target.value;
    const maxLen = nextCode === '+91' ? 10 : 12;
    const trimmedLocal = localPhone.slice(0, maxLen);
    setCountryCode(nextCode);
    setLocalPhone(trimmedLocal);
    setFormData((prev) => ({
      ...prev,
      phone: trimmedLocal ? `${nextCode} ${trimmedLocal}` : '',
    }));
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: '' }));
    }
  };

  const handleLocalPhoneChange = (event) => {
    const maxLen = countryCode === '+91' ? 10 : 12;
    const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, maxLen);
    setLocalPhone(digitsOnly);
    setFormData((prev) => ({
      ...prev,
      phone: digitsOnly ? `${countryCode} ${digitsOnly}` : '',
    }));
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: '' }));
    }
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    const validation = validateEmployeeForm(formData);
    if (!validation.success) {
      setErrors(validation.fieldErrors);
      return;
    }

    setErrors({});
    await onSubmit(validation.data);
  };

  const inputClass = (field, mono = false) =>
    `w-full rounded-[6px] border bg-[#FFFFFF] px-3 py-1.5 text-[#131B2E] placeholder:text-[#747686] focus:outline-none focus:ring-1 ${
      mono ? 'font-mono text-[13px]' : 'font-body text-[13px]'
    } ${
      errors[field]
        ? 'border-[#BA1A1A] focus:border-[#BA1A1A] focus:ring-[#BA1A1A]'
        : 'border-[#C4C5D7] focus:border-[#0037B0] focus:ring-[#0037B0]'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#131B2E]/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-modal-title"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-[8px] border border-[#C4C5D7] bg-[#FFFFFF] text-[#131B2E] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleFormSubmit} noValidate className="flex max-h-[90vh] flex-col">
          <header className="flex shrink-0 items-center justify-between border-b border-[#C4C5D7] px-5 py-3.5">
            <h2
              id="form-modal-title"
              className="font-headline text-[18px] font-semibold leading-[24px] tracking-[-0.2px] text-[#131B2E]"
            >
              {isEditing ? 'Edit Employee' : 'Add Employee'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              aria-label="Close employee form"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#434655] transition-colors duration-100 hover:bg-[#F2F3FF] hover:text-[#131B2E] disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3.5 overflow-y-auto p-5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-bold tracking-[0.2px] text-[#131B2E]">
                  Employee Name *
                </span>
                <input
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Priya Nair"
                  className={inputClass('name')}
                />
                {errors.name && <span className="text-[11.5px] text-[#BA1A1A]">{errors.name}</span>}
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-bold tracking-[0.2px] text-[#131B2E]">
                  Email Address *
                </span>
                <input
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@bmdudigital.com"
                  className={inputClass('email')}
                />
                {errors.email && (
                  <span className="text-[11.5px] text-[#BA1A1A]">{errors.email}</span>
                )}
              </label>

              <div className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-bold tracking-[0.2px] text-[#131B2E]">
                  Phone Number *
                </span>
                <div className="flex">
                  <select
                    aria-label="Country code"
                    value={countryCode}
                    onChange={handleCountryCodeChange}
                    className={`rounded-l-[6px] border border-r-0 bg-[#F2F3FF] px-2 py-1.5 font-mono text-[12.5px] font-medium text-[#131B2E] focus:outline-none focus:ring-1 ${
                      errors.phone
                        ? 'border-[#BA1A1A] focus:border-[#BA1A1A] focus:ring-[#BA1A1A]'
                        : 'border-[#C4C5D7] focus:border-[#0037B0] focus:ring-[#0037B0]'
                    }`}
                  >
                    {COUNTRY_CODES.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <input
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    value={localPhone}
                    onChange={handleLocalPhoneChange}
                    maxLength={countryCode === '+91' ? 10 : 12}
                    placeholder="9876543210"
                    aria-label="Phone Number *"
                    className={`w-full rounded-r-[6px] border bg-[#FFFFFF] px-3 py-1.5 font-mono text-[13px] text-[#131B2E] placeholder:text-[#747686] focus:outline-none focus:ring-1 ${
                      errors.phone
                        ? 'border-[#BA1A1A] focus:border-[#BA1A1A] focus:ring-[#BA1A1A]'
                        : 'border-[#C4C5D7] focus:border-[#0037B0] focus:ring-[#0037B0]'
                    }`}
                  />
                </div>
                {errors.phone && (
                  <span className="text-[11.5px] text-[#BA1A1A]">{errors.phone}</span>
                )}
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-bold tracking-[0.2px] text-[#131B2E]">
                  Joining Date *
                </span>
                <input
                  name="joiningDate"
                  type="date"
                  required
                  value={formData.joiningDate}
                  onChange={handleChange}
                  className={inputClass('joiningDate', true)}
                />
                {errors.joiningDate && (
                  <span className="text-[11.5px] text-[#BA1A1A]">{errors.joiningDate}</span>
                )}
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-bold tracking-[0.2px] text-[#131B2E]">
                  Department *
                </span>
                <input
                  name="department"
                  type="text"
                  list="department-options"
                  required
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="Engineering"
                  className={inputClass('department')}
                />
                <datalist id="department-options">
                  {departmentSuggestions.map((dept) => (
                    <option key={dept} value={dept} />
                  ))}
                </datalist>
                {errors.department && (
                  <span className="text-[11.5px] text-[#BA1A1A]">{errors.department}</span>
                )}
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-bold tracking-[0.2px] text-[#131B2E]">
                  Designation *
                </span>
                <input
                  name="designation"
                  type="text"
                  required
                  value={formData.designation}
                  onChange={handleChange}
                  placeholder="e.g. Senior MERN Developer"
                  className={inputClass('designation')}
                />
                {errors.designation && (
                  <span className="text-[11.5px] text-[#BA1A1A]">{errors.designation}</span>
                )}
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-bold tracking-[0.2px] text-[#131B2E]">
                Status *
              </span>
              <select
                name="status"
                required
                value={formData.status}
                onChange={handleChange}
                className={inputClass('status')}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>

            {serverError && (
              <p
                role="alert"
                className="rounded-[6px] bg-[#FFDAD6] px-3 py-2 font-body text-[13px] text-[#410002]"
              >
                {serverError}
              </p>
            )}
          </div>

          <footer className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#C4C5D7] bg-[#F2F3FF] px-5 py-3.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="inline-flex items-center justify-center rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] px-4 py-1.5 font-label text-[13px] font-bold text-[#131B2E] transition-colors duration-100 hover:bg-[#F2F3FF] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#0037B0] px-4 py-1.5 font-label text-[13px] font-bold text-[#FFFFFF] transition-colors duration-100 hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isEditing ? 'Save Changes' : 'Save Employee'}</span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
