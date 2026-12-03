import axios from 'axios';
import { z } from 'zod';

const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  .trim()
  .replace(/\/+$/, '');
const API_BASE_URL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;
const PHONE_ALLOWED_CHARS_REGEX = /^[+\d\s().-]+$/;
const NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]*$/;
const DEPARTMENT_REGEX = /^(?=.*[A-Za-z]{2,})[A-Za-z\s&/.-]+$/;
const DESIGNATION_REGEX = /^(?=.*[A-Za-z]{2,})[A-Za-z0-9\s&/.,'-]+$/;

const isValidPhone = (value) => {
  if (!PHONE_ALLOWED_CHARS_REGEX.test(value)) return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('+91')) {
    const localDigits = trimmed.slice(3).replace(/\D/g, '');
    return /^[6-9]\d{9}$/.test(localDigits);
  }
  const digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('+')) {
    return digits.length >= 10 && digits.length <= 15;
  }
  return /^[6-9]\d{9}$/.test(digits);
};

export const employeeFormSchema = z.object({
  name: z
    .string({ error: 'Employee name is required.' })
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(100, 'Name cannot exceed 100 characters.')
    .regex(NAME_REGEX, 'Name must contain letters only (no numbers).'),
  email: z
    .string({ error: 'Email address is required.' })
    .trim()
    .toLowerCase()
    .max(150, 'Email address cannot exceed 150 characters.')
    .email('Enter a valid email address.'),
  phone: z
    .string({ error: 'Phone number is required.' })
    .trim()
    .max(25, 'Phone number cannot exceed 25 characters.')
    .refine(isValidPhone, 'Enter a valid 10-digit mobile number (e.g. +91 9876543210).'),
  department: z
    .string({ error: 'Department is required.' })
    .trim()
    .min(2, 'Department is required.')
    .max(80, 'Department cannot exceed 80 characters.')
    .regex(DEPARTMENT_REGEX, 'Department must contain valid letters (not random numbers).'),
  designation: z
    .string({ error: 'Designation is required.' })
    .trim()
    .min(2, 'Designation is required.')
    .max(80, 'Designation cannot exceed 80 characters.')
    .regex(DESIGNATION_REGEX, 'Designation must contain valid text (not random numbers).'),
  joiningDate: z
    .string({ error: 'Joining date is required.' })
    .trim()
    .min(1, 'Joining date is required.')
    .refine((value) => !Number.isNaN(new Date(value).getTime()), 'Enter a valid joining date.'),
  status: z.enum(['Active', 'Inactive'], {
    error: 'Status must be Active or Inactive.',
  }),
});

// Validate employee form fields with Zod and return per-field error messages
export const validateEmployeeForm = (values) => {
  const result = employeeFormSchema.safeParse(values);
  if (result.success) {
    return { success: true, data: result.data, fieldErrors: {} };
  }

  const fieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path?.[0];
    if (field && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return { success: false, data: null, fieldErrors };
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 75000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const AUTH_STORAGE_KEY = 'bmdu_auth_session';
const SIGNOUT_STORAGE_KEY = 'bmdu_last_signout';

const computeInitials = (name = 'Admin User') => {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getAuthSession = () => {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user?.email) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const isAuthenticated = () => Boolean(getAuthSession()?.token);

export const setAuthSession = (session) => {
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    window.sessionStorage.removeItem(SIGNOUT_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted environments
  }
};

export const clearAuthSession = () => {
  const existing = getAuthSession();
  const user = existing?.user || {
    name: 'Admin User',
    email: 'admin@bmdudigital.com',
  };
  const summary = {
    name: user.name || 'Admin User',
    email: user.email || 'admin@bmdudigital.com',
    initials: computeInitials(user.name || 'Admin User'),
    signedOutAt: new Date().toISOString(),
  };
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.setItem(SIGNOUT_STORAGE_KEY, JSON.stringify(summary));
  } catch {
    // Ignore storage errors in restricted environments
  }
  return summary;
};

export const getLastSignOutSummary = () => {
  try {
    const raw = window.sessionStorage.getItem(SIGNOUT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.email) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return {
    name: 'Admin User',
    email: 'admin@bmdudigital.com',
    initials: 'AD',
    signedOutAt: new Date().toISOString(),
  };
};

export const clearLastSignOutSummary = () => {
  try {
    window.sessionStorage.removeItem(SIGNOUT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
};

apiClient.interceptors.request.use((config) => {
  const session = getAuthSession();
  if (session?.token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});

// Authenticate user against backend API with safe demo fallback if auth route is not yet deployed
export const loginAdmin = async ({ email, password }) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  try {
    const { data } = await apiClient.post('/auth/login', {
      email: normalizedEmail,
      password,
    });
    if (data?.token && data?.user) {
      setAuthSession({ token: data.token, user: data.user });
    }
    return data;
  } catch (error) {
    if (
      error?.response?.status === 404 &&
      normalizedEmail === 'admin@bmdudigital.com' &&
      password === 'bmdu-admin-2026'
    ) {
      const fallbackSession = {
        token: `bmdu-session-${Date.now()}`,
        user: {
          id: 'default-admin',
          name: 'Admin User',
          email: 'admin@bmdudigital.com',
          role: 'Admin',
        },
      };
      setAuthSession(fallbackSession);
      return { success: true, ...fallbackSession };
    }
    throw error;
  }
};

export const registerAdmin = async ({ name, email, password }) => {
  const { data } = await apiClient.post('/auth/register', {
    name: String(name || '').trim(),
    email: String(email || '').trim().toLowerCase(),
    password,
  });
  if (data?.token && data?.user) {
    setAuthSession({ token: data.token, user: data.user });
  }
  return data;
};

// Extract a readable error message from Axios or generic errors
export const getApiErrorMessage = (error, fallback = 'An unexpected error occurred.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Server is waking up or request timed out. Please click Retry in a few seconds.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the server. Ensure the backend API is running and CORS allows this domain.';
  }
  return error?.message || fallback;
};

export const fetchEmployees = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
  );
  try {
    const { data } = await apiClient.get('/employees', { params: cleanParams });
    return data;
  } catch (error) {
    if (error?.code === 'ECONNABORTED') {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const { data } = await apiClient.get('/employees', { params: cleanParams });
      return data;
    }
    throw error;
  }
};

export const fetchEmployeeById = async (id) => {
  const { data } = await apiClient.get(`/employees/${id}`);
  return data;
};

export const createEmployee = async (payload) => {
  const { data } = await apiClient.post('/employees', payload);
  return data;
};

export const updateEmployee = async (id, payload) => {
  const { data } = await apiClient.put(`/employees/${id}`, payload);
  return data;
};

export const deleteEmployee = async (id) => {
  const { data } = await apiClient.delete(`/employees/${id}`);
  return data;
};

export const bulkDeleteEmployees = async (ids) => {
  const { data } = await apiClient.post('/employees/bulk-delete', { ids });
  return data;
};

export const importEmployeesBulk = async (employees) => {
  const { data } = await apiClient.post('/employees/import', { employees });
  return data;
};
