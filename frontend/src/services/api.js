const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const TOKEN_KEY = 'spendwise_auth_token';
const USER_KEY = 'spendwise_auth_user';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthSession();
    }
    const firstValidationError = data?.errors
      ? Object.values(data.errors).flat()[0]
      : null;
    const message = firstValidationError || data?.message || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

function normalizeExpense(item) {
  return {
    ...item,
    amount: Number(item.amount),
    entry_date: String(item.entry_date || '').slice(0, 10),
  };
}

function normalizeBudget(b) {
  return {
    ...b,
    monthly_limit: Number(b.monthly_limit ?? b.limit ?? 0),
  };
}

export const api = {
  health: () => request('/health'),
  register: (payload) =>
    request('/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: async () => {
    const res = await request('/me');
    return { user: res.user ?? res };
  },
  logout: () => request('/logout', { method: 'POST' }),

  getExpenses: async (workspace) => {
    const res = await request(
      `/expenses${workspace ? `?workspace=${encodeURIComponent(workspace)}` : ''}`
    );
    const list = Array.isArray(res) ? res : res.data;
    return Array.isArray(list) ? list.map(normalizeExpense) : [];
  },
  createExpense: async (payload) => {
    const res = await request('/expenses', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return normalizeExpense(res.data ?? res);
  },
  deleteExpense: (id) =>
    request(`/expenses/${id}`, {
      method: 'DELETE',
    }),

  getBudgets: async (workspace) => {
    const res = await request(
      `/budgets${workspace ? `?workspace=${encodeURIComponent(workspace)}` : ''}`
    );
    const list = Array.isArray(res) ? res : res.data;
    return Array.isArray(list) ? list.map(normalizeBudget) : [];
  },
  saveBudget: async (payload) => {
    const res = await request('/budgets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return normalizeBudget(res.data ?? res);
  },
  deleteBudget: (id) =>
    request(`/budgets/${id}`, {
      method: 'DELETE',
    }),
};
