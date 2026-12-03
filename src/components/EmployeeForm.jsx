import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Loader2, Plus, X } from 'lucide-react';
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
];

const SUGGESTED_DESIGNATIONS = [
  'Senior MERN Developer',
  'Frontend Developer',
  'Backend Developer',
  'UI/UX Designer',
  'Product Manager',
];

// Deduplicate suggestions case-insensitively while preserving priority order.
const mergeSuggestions = (...lists) => {
  const unique = new Map();
  lists.flat().forEach((item) => {
    const trimmed = String(item || '').trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (!unique.has(key)) {
      unique.set(key, trimmed);
    }
  });
  return Array.from(unique.values());
};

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

function SuggestionInput({
  id,
  name,
  label,
  value,
  placeholder,
  suggestions,
  error,
  inputClassName,
  onChangeValue,
  onAddCustom,
}) {
  const [open, setOpen] = useState(false);
  const [filterActive, setFilterActive] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
        setFilterActive(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  const trimmedValue = String(value || '').trim();
  const normalizedQuery = trimmedValue.toLowerCase();
  const exactMatch = suggestions.some((item) => item.toLowerCase() === normalizedQuery);
  const filteredOptions =
    filterActive && normalizedQuery
      ? suggestions.filter((item) => item.toLowerCase().includes(normalizedQuery))
      : suggestions;
  const visibleOptions = filteredOptions.slice(0, 5);
  const canAddCustom = trimmedValue.length >= 2 && !exactMatch;

  const handleSelectOption = (option) => {
    onChangeValue(option);
    setFilterActive(false);
    setOpen(false);
  };

  const handleCreateCustom = () => {
    if (!canAddCustom) return;
    onAddCustom(trimmedValue);
    onChangeValue(trimmedValue);
    setFilterActive(false);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1">
      <label
        htmlFor={id}
        className="font-label text-[12px] font-medium tracking-[0.1px] text-[#434655]"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-autocomplete="list"
          autoComplete="off"
          required
          value={value}
          onFocus={() => {
            setOpen(true);
            setFilterActive(false);
          }}
          onChange={(event) => {
            onChangeValue(event.target.value);
            setFilterActive(true);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && open) {
              event.preventDefault();
              event.stopPropagation();
              setOpen(false);
              setFilterActive(false);
            } else if (event.key === 'Enter' && open && canAddCustom) {
              event.preventDefault();
              handleCreateCustom();
            }
          }}
          placeholder={placeholder}
          className={`${inputClassName} pr-8`}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={open ? 'Hide options' : 'Show options'}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            setFilterActive(false);
            setOpen((prev) => !prev);
          }}
          className="absolute inset-y-0 right-0 flex items-center px-2.5 text-[#747686] transition-colors hover:text-[#131B2E]"
        >
          <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {open && (visibleOptions.length > 0 || canAddCustom) && (
        <div
          id={`${id}-listbox`}
          role="listbox"
          aria-label="Suggestions"
          className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-[6px] border border-[#C4C5D7] bg-[#FFFFFF] shadow-lg"
        >
          {visibleOptions.length > 0 && (
            <div className="max-h-40 overflow-y-auto py-1">
              {visibleOptions.map((option) => {
                const isSelected = option.toLowerCase() === normalizedQuery;
                return (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleSelectOption(option)}
                    className={`flex w-full items-center justify-between px-3 py-1.5 text-left font-body text-[12.5px] transition-colors ${
                      isSelected
                        ? 'bg-[#EEF2FF] font-medium text-[#0037B0]'
                        : 'font-normal text-[#131B2E] hover:bg-[#F2F3FF]'
                    }`}
                  >
                    <span className="truncate">{option}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#0037B0]" />}
                  </button>
                );
              })}
            </div>
          )}

          {canAddCustom && (
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={handleCreateCustom}
              className={`flex w-full items-center gap-1.5 px-3 py-2 text-left font-body text-[12.5px] font-medium text-[#0037B0] transition-colors hover:bg-[#EEF2FF] ${
                visibleOptions.length > 0 ? 'border-t border-[#E1E2EC]' : ''
              }`}
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Add "{trimmedValue}"</span>
            </button>
          )}
        </div>
      )}

      {error && <span className="text-[11.5px] text-[#BA1A1A]">{error}</span>}
    </div>
  );
}

export default function EmployeeForm({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  departments = [],
  designations = [],
  submitting = false,
  serverError = '',
}) {
  const isEditing = Boolean(initialData?._id);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [countryCode, setCountryCode] = useState('+91');
  const [localPhone, setLocalPhone] = useState('');
  const [customDepartments, setCustomDepartments] = useState([]);
  const [customDesignations, setCustomDesignations] = useState([]);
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
      if (event.defaultPrevented) return;
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

  const departmentSuggestions = mergeSuggestions(
    customDepartments,
    SUGGESTED_DEPARTMENTS,
    departments
  );

  const designationSuggestions = mergeSuggestions(
    customDesignations,
    SUGGESTED_DESIGNATIONS,
    designations
  );

  const updateFieldValue = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    updateFieldValue(name, value);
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
    `w-full rounded-[6px] border bg-[#FFFFFF] px-3 py-1.5 font-normal text-[13px] text-[#131B2E] placeholder:font-body placeholder:font-normal placeholder:text-[#94A3B8] transition-colors duration-150 focus:outline-none ${
      mono ? 'font-mono' : 'font-body'
    } ${
      errors[field]
        ? 'border-[#BA1A1A] focus:border-[#BA1A1A]'
        : 'border-[#C4C5D7] focus:border-[#0037B0]'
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
        className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-[8px] border border-[#C4C5D7] bg-[#FFFFFF] text-[#131B2E] shadow-xl sm:overflow-visible"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleFormSubmit} noValidate className="flex max-h-[90vh] flex-col sm:overflow-visible">
          <header className="flex shrink-0 items-center justify-between rounded-t-[8px] border-b border-[#E1E2EC] px-5 py-3.5">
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

          <div className="flex-1 space-y-3.5 overflow-y-auto p-5 sm:overflow-visible">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium tracking-[0.1px] text-[#434655]">
                  Employee Name *
                </span>
                <input
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  className={inputClass('name')}
                />
                {errors.name && <span className="text-[11.5px] text-[#BA1A1A]">{errors.name}</span>}
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium tracking-[0.1px] text-[#434655]">
                  Email Address *
                </span>
                <input
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="employee@bmdudigital.com"
                  className={inputClass('email')}
                />
                {errors.email && (
                  <span className="text-[11.5px] text-[#BA1A1A]">{errors.email}</span>
                )}
              </label>

              <div className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium tracking-[0.1px] text-[#434655]">
                  Phone Number *
                </span>
                <div
                  className={`flex overflow-hidden rounded-[6px] border bg-[#FFFFFF] transition-colors duration-150 ${
                    errors.phone
                      ? 'border-[#BA1A1A] focus-within:border-[#BA1A1A]'
                      : 'border-[#C4C5D7] focus-within:border-[#0037B0]'
                  }`}
                >
                  <div className="relative flex shrink-0 items-center border-r border-[#E1E2EC] bg-[#F8F9FF]">
                    <div className="flex items-center gap-1 px-2 py-1.5 font-mono text-[12.5px] font-normal text-[#131B2E]">
                      <span>{countryCode}</span>
                      <ChevronDown className="h-3 w-3 text-[#747686]" aria-hidden="true" />
                    </div>
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={handleCountryCodeChange}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus:outline-none"
                    >
                      {COUNTRY_CODES.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    value={localPhone}
                    onChange={handleLocalPhoneChange}
                    maxLength={countryCode === '+91' ? 10 : 12}
                    placeholder={
                      countryCode === '+91' ? '10-digit number' : 'Mobile number'
                    }
                    aria-label="Phone Number *"
                    className="w-full bg-transparent px-3 py-1.5 font-mono text-[13px] font-normal text-[#131B2E] placeholder:font-body placeholder:font-normal placeholder:text-[#94A3B8] focus:outline-none"
                  />
                </div>
                {errors.phone && (
                  <span className="text-[11.5px] text-[#BA1A1A]">{errors.phone}</span>
                )}
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-medium tracking-[0.1px] text-[#434655]">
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

              <SuggestionInput
                id="employee-department-input"
                name="department"
                label="Department *"
                value={formData.department}
                placeholder="Select or type department"
                suggestions={departmentSuggestions}
                error={errors.department}
                inputClassName={inputClass('department')}
                onChangeValue={(nextVal) => updateFieldValue('department', nextVal)}
                onAddCustom={(customVal) =>
                  setCustomDepartments((prev) => mergeSuggestions(customVal, prev))
                }
              />

              <SuggestionInput
                id="employee-designation-input"
                name="designation"
                label="Designation *"
                value={formData.designation}
                placeholder="Select or type designation"
                suggestions={designationSuggestions}
                error={errors.designation}
                inputClassName={inputClass('designation')}
                onChangeValue={(nextVal) => updateFieldValue('designation', nextVal)}
                onAddCustom={(customVal) =>
                  setCustomDesignations((prev) => mergeSuggestions(customVal, prev))
                }
              />
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-medium tracking-[0.1px] text-[#434655]">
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

          <footer className="flex shrink-0 items-center justify-end gap-2.5 rounded-b-[8px] border-t border-[#E1E2EC] bg-[#F2F3FF] px-5 py-3.5">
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
